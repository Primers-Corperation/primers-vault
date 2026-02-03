#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")] // Hide console on Windows in release

use eframe::egui;
use eframe::egui::{Color32, RichText, Visuals, TextStyle, FontId, FontFamily};
use aes_gcm::{
    aead::{Aead, KeyInit, OsRng},
    Aes256Gcm, Nonce // Or `Aes128Gcm`
};
use aes_gcm::aead::generic_array::GenericArray;
use rand::RngCore;
use zeroize::{Zeroize, ZeroizeOnDrop};
use secrecy::{Secret, ExposeSecret};
use pbkdf2::{pbkdf2_hmac};
use sha2::Sha256;
use std::time::{Instant, Duration};

// --- Constants ---
const PBKDF2_ROUNDS: u32 = 600_000;
const SALT_LEN: usize = 16;
const IV_LEN: usize = 12;

// --- Security Primitives ---

#[derive(Zeroize, ZeroizeOnDrop)]
struct MasterKey {
    key: [u8; 32],
}

struct VaultState {
    is_unlocked: bool,
    failed_attempts: u32,
    lockout_until: Option<Instant>,
    master_key: Option<MasterKey>,
    vault_data: Vec<VaultItem>,
    status_msg: String,
    
    // Auth inputs
    input_password: String,
}

#[derive(Clone)]
struct VaultItem {
    id: String,
    title: String,
    username: String,
    secret: String, // In real app, keep encrypted in memory until view
}

impl Default for VaultState {
    fn default() -> Self {
        Self {
            is_unlocked: false,
            failed_attempts: 0,
            lockout_until: None,
            master_key: None,
            vault_data: Vec::new(),
            status_msg: "SYSTEM STANDBY".to_string(),
            input_password: String::new(),
        }
    }
}

// --- Main App Logic ---

impl VaultState {
    fn attempt_unlock(&mut self) {
        // 1. Check Lockout
        if let Some(time) = self.lockout_until {
            if Instant::now() < time {
                self.status_msg = format!("LOCKOUT ACTIVE. Wait {:?}", time.duration_since(Instant::now()));
                return;
            } else {
                self.lockout_until = None;
            }
        }

        let pwd = &self.input_password;
        
        // 2. Panic Protocol
        if pwd == "panic" {
            self.engage_decoy_mode();
            return;
        }

        // 3. Length Check
        if pwd.len() < 12 {
            self.failed_attempts += 1;
            self.status_msg = format!("WEAK KEY. REJECTED. (Attempt {}/5)", self.failed_attempts);
            self.check_self_destruct();
            return;
        }

        // 4. Derive Key (Simulated Heavy Load)
        // In a real app, we would verify against a stored hash/canary.
        // For this demo, we accept any 12+ char key as "correct" used to decrypt emptiness.
        self.status_msg = "DERIVING KEY (600k ROUNDS)...".to_string();
        
        // Simulate PBKDF2 work
        let start = Instant::now();
        let salt = [0u8; 16]; // Fixed salt for demo
        let mut derived_key = [0u8; 32];
        pbkdf2_hmac::<Sha256>(pwd.as_bytes(), &salt, PBKDF2_ROUNDS, &mut derived_key);
        
        let duration = start.elapsed();
        println!("Key derivation took {:?}", duration);

        self.master_key = Some(MasterKey { key: derived_key });
        self.is_unlocked = true;
        self.status_msg = "VAULT DECRYPTED".to_string();
        self.failed_attempts = 0;
        self.input_password.zeroize(); // memory hygiene
    }

    fn engage_decoy_mode(&mut self) {
        self.is_unlocked = true;
        self.status_msg = "DECOY PROTOCOL ACTIVE".to_string(); // In real panic, show nothing
        self.vault_data = vec![
            VaultItem { id: "0".into(), title: "Facebook".into(), username: "john".into(), secret: "summer123".into() },
            VaultItem { id: "1".into(), title: "Grocery List".into(), username: "-".into(), secret: "Milk, Eggs".into() },
        ];
        self.input_password.zeroize();
    }

    fn check_self_destruct(&mut self) {
        if self.failed_attempts >= 5 {
            self.status_msg = ">>> SELF DESTRUCT INITIATED <<<".to_string();
            // In real app: overwrite file 3 times, delete.
            self.vault_data.clear();
            self.master_key = None;
        } else if self.failed_attempts > 0 {
             // Exponential Backoff
             let penalty = Duration::from_secs(2u64.pow(self.failed_attempts - 1));
             self.lockout_until = Some(Instant::now() + penalty);
        }
    }
}

// --- UI (Egui) ---

impl eframe::App for VaultState {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Dark Theme Setup
        let mut visuals = Visuals::dark();
        visuals.panel_fill = Color32::from_rgb(15, 17, 21); // #0f1115
        ctx.set_visuals(visuals);

        egui::CentralPanel::default().show(ctx, |ui| {
            // Container
            let available_rect = ui.available_rect_before_wrap();
            
            ui.vertical_centered(|ui| {
                ui.add_space(50.0);
                
                if !self.is_unlocked {
                    // --- LOCKED STATE ---
                    ui.heading(RichText::new("PRIMERS VAULT").size(32.0).color(Color32::from_rgb(16, 185, 129)));
                    ui.label(RichText::new("HEAVY INDUSTRY EDITION").size(12.0).weak());
                    ui.add_space(40.0);

                    ui.label("ENTER MASTER KEY");
                    let resp = ui.add(egui::TextEdit::singleline(&mut self.input_password).password(true).lock_focus(true));
                    if resp.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
                        self.attempt_unlock();
                    }
                    ui.add_space(20.0);

                    if ui.button(RichText::new("DECRYPT FILESYSTEM").size(16.0).strong()).clicked() {
                        self.attempt_unlock();
                    }

                    ui.add_space(20.0);
                    ui.label(RichText::new(&self.status_msg).color(Color32::from_rgb(239, 68, 68))); // Red status
                
                } else {
                    // --- UNLOCKED / DASHBOARD ---
                    ui.heading("VAULT CONTENTS");
                    ui.separator();
                    ui.add_space(20.0);
                    
                    if self.vault_data.is_empty() {
                         ui.label("No standard encryption entries found.");
                         ui.label("(Or vault is empty)");
                    } else {
                        for item in &self.vault_data {
                            ui.group(|ui| {
                                ui.horizontal(|ui| {
                                    ui.label(RichText::new(&item.title).strong().color(Color32::WHITE));
                                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                        if ui.small_button("Copy").clicked() {
                                            ui.output_mut(|o| o.copied_text = item.secret.clone());
                                        }
                                    });
                                });
                                ui.label(format!("User: {}", item.username));
                            });
                            ui.add_space(10.0);
                        }
                    }
                    
                    ui.with_layout(egui::Layout::bottom_up(egui::Align::Center), |ui| {
                         if ui.button("LOCK VAULT").clicked() {
                             self.is_unlocked = false;
                             self.master_key = None;
                             self.input_password.clear();
                             self.status_msg = "LOCKED".to_string();
                         }
                    });
                }
            });
        });
    }
}

fn main() -> eframe::Result<()> {
    // Log startup
    println!("Primers Vault (Rust Core) Initializing...");

    let native_options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([400.0, 600.0])
            .with_min_inner_size([300.0, 400.0]),
        ..Default::default()
    };
    
    eframe::run_native(
        "Primers Vault",
        native_options,
        Box::new(|_cc| Box::new(VaultState::default())),
    )
}
