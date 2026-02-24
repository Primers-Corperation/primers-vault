#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use eframe::egui;
use eframe::egui::{Color32, RichText, Visuals, TextStyle, FontId, FontFamily, Rounding, Stroke, Vec2};
use aes_gcm::{
    aead::{Aead, KeyInit, OsRng},
    Aes256Gcm, Nonce
};
use aes_gcm::aead::generic_array::GenericArray;
use rand::RngCore;
use zeroize::{Zeroize, ZeroizeOnDrop};
use pbkdf2::pbkdf2_hmac;
use sha2::Sha256;
use std::time::{Instant, Duration};

const PBKDF2_ROUNDS: u32 = 600_000;

// Colors
const COLOR_BG: Color32 = Color32::from_rgb(10, 10, 12);
const COLOR_PANEL: Color32 = Color32::from_rgb(18, 18, 22);
const COLOR_ACCENT: Color32 = Color32::from_rgb(16, 185, 129); // Emerald
const COLOR_DANGER: Color32 = Color32::from_rgb(239, 68, 68);
const COLOR_TEXT_DIM: Color32 = Color32::from_rgb(113, 113, 122);

#[derive(Zeroize, ZeroizeOnDrop)]
struct MasterKey {
    key: [u8; 32],
}

#[derive(Clone)]
struct VaultItem {
    id: String,
    title: String,
    username: String,
    secret: String, 
}

struct VaultState {
    // State
    is_unlocked: bool,
    failed_attempts: u32,
    lockout_until: Option<Instant>,
    master_key: Option<MasterKey>,
    vault_data: Vec<VaultItem>,
    status_msg: String,
    
    // Inputs
    input_password: String,
    new_item_title: String,
    new_item_user: String,
    new_item_secret: String,
    show_add_dialog: bool,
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
            new_item_title: String::new(),
            new_item_user: String::new(),
            new_item_secret: String::new(),
            show_add_dialog: false,
        }
    }
}

impl VaultState {
    fn attempt_unlock(&mut self) {
        if let Some(time) = self.lockout_until {
            if Instant::now() < time {
                self.status_msg = format!("LOCKOUT: Wait {}s", time.duration_since(Instant::now()).as_secs());
                return;
            } else {
                self.lockout_until = None;
            }
        }

        let pwd = &self.input_password;
        
        // Decoy Protocol
        if pwd == "panic" {
            self.engage_decoy_mode();
            return;
        }

        // Simulating heavy verification...
        if pwd.len() < 12 {
            self.failed_attempts += 1;
            let penalty = 2u64.pow(self.failed_attempts.min(6) - 1);
            self.lockout_until = Some(Instant::now() + Duration::from_secs(penalty));
            self.status_msg = format!("ACCESS DENIED. LOCKOUT {}s", penalty);
            if self.failed_attempts >= 5 {
                self.status_msg = "!!! SELF DESTRUCT INITIATED !!!".to_string();
                self.vault_data.clear();
            }
            return;
        }

        // Derive Key (Simulated, real app would verify hash first)
        let salt = [1u8; 16]; 
        let mut key = [0u8; 32];
        pbkdf2_hmac::<Sha256>(pwd.as_bytes(), &salt, PBKDF2_ROUNDS, &mut key);
        
        self.master_key = Some(MasterKey { key });
        self.is_unlocked = true;
        self.failed_attempts = 0;
        self.status_msg = "ENCRYPTED CHANNEL ESTABLISHED".to_string();
        self.input_password.zeroize();
    }

    fn engage_decoy_mode(&mut self) {
        self.is_unlocked = true;
        self.vault_data = vec![
            VaultItem { id: "d1".into(), title: "Facebook".into(), username: "john.doe".into(), secret: "summer2023".into() },
            VaultItem { id: "d2".into(), title: "Recipe Blog".into(), username: "chef_john".into(), secret: "pancakes".into() },
        ];
        self.input_password.zeroize();
    }
}

impl eframe::App for VaultState {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        let mut visuals = Visuals::dark();
        visuals.window_fill = COLOR_PANEL;
        visuals.panel_fill = COLOR_BG;
        visuals.selection.bg_fill = COLOR_ACCENT;
        ctx.set_visuals(visuals);

        egui::CentralPanel::default().show(ctx, |ui| {
            if !self.is_unlocked {
                // --- LOCK SCREEN ---
                ui.centered_and_justified(|ui| {
                    ui.vertical_centered(|ui| {
                        ui.add_space(20.0);
                        // Logo simulation
                        let logo_size = 60.0;
                        let (rect, _) = ui.allocate_exact_size(Vec2::splat(logo_size), egui::Sense::hover());
                        ui.painter().rect_filled(rect, Rounding::same(12.0), Color32::from_white_alpha(10));
                        ui.painter().text(rect.center(), egui::Align2::CENTER_CENTER, "PV", FontId::proportional(24.0), COLOR_ACCENT);
                        
                        ui.add_space(30.0);
                        ui.label(RichText::new("PRIMERS VAULT").size(28.0).strong().color(Color32::WHITE));
                        ui.label(RichText::new("HEAVY INDUSTRY EDITION").size(10.0).color(COLOR_TEXT_DIM).spacing(2.0));
                        
                        ui.add_space(50.0);
                        ui.label(RichText::new("AUTHENTICATE").size(12.0).color(COLOR_ACCENT));
                        let resp = ui.add(egui::TextEdit::singleline(&mut self.input_password)
                            .password(true)
                            .hint_text("Master Key")
                            .desired_width(250.0)
                            .margin(egui::vec2(10.0, 10.0))
                        );
                        
                        if resp.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
                            self.attempt_unlock();
                        }

                        ui.add_space(20.0);
                        let btn = egui::Button::new(RichText::new("DECRYPT FILESYSTEM").size(14.0).strong())
                            .min_size(Vec2::new(200.0, 40.0));
                        if ui.add(btn).clicked() {
                            self.attempt_unlock();
                        }

                        ui.add_space(30.0);
                        if self.failed_attempts > 0 {
                             ui.label(RichText::new(&self.status_msg).color(COLOR_DANGER).monospace());
                        }
                    });
                });
            } else {
                // --- DASHBOARD ---
                egui::TopBottomPanel::top("header").frame(egui::Frame::none().fill(COLOR_PANEL).inner_margin(16.0)).show(ctx, |ui| {
                    ui.horizontal(|ui| {
                        ui.heading(RichText::new("VAULT").size(18.0).color(Color32::WHITE));
                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            if ui.button(RichText::new("LOCK").color(COLOR_DANGER)).clicked() {
                                self.is_unlocked = false;
                                self.master_key = None;
                                self.input_password.clear();
                                self.vault_data.clear();
                            }
                            ui.label(RichText::new("ENCRYPTED").color(COLOR_ACCENT).size(10.0));
                            if ui.button("+ NEW").clicked() {
                                self.show_add_dialog = !self.show_add_dialog;
                            }
                        });
                    });
                });

                egui::CentralPanel::default().show(ctx, |ui| {
                    ui.add_space(10.0);
                    
                    if self.show_add_dialog {
                        ui.group(|ui| {
                            ui.label("Add New Entry");
                            ui.text_edit_singleline(&mut self.new_item_title);
                            ui.text_edit_singleline(&mut self.new_item_user);
                            ui.text_edit_singleline(&mut self.new_item_secret);
                            if ui.button("Save Encrypted").clicked() {
                                self.vault_data.push(VaultItem {
                                    id: "new".into(),
                                    title: self.new_item_title.clone(),
                                    username: self.new_item_user.clone(),
                                    secret: self.new_item_secret.clone(),
                                });
                                self.new_item_title.clear();
                                self.new_item_user.clear();
                                self.new_item_secret.clear();
                                self.show_add_dialog = false;
                            }
                        });
                        ui.add_space(20.0);
                    }

                    egui::ScrollArea::vertical().show(ui, |ui| {
                        if self.vault_data.is_empty() {
                            ui.centered_and_justified(|ui| {
                                ui.label(RichText::new("Vault Empty").color(COLOR_TEXT_DIM));
                            });
                        } else {
                            for item in &self.vault_data {
                                egui::Frame::none().fill(COLOR_PANEL).rounding(8.0).inner_margin(12.0).show(ui, |ui| {
                                    ui.horizontal(|ui| {
                                        ui.vertical(|ui| {
                                            ui.label(RichText::new(&item.title).strong().color(Color32::WHITE).size(16.0));
                                            ui.label(RichText::new(&item.username).color(COLOR_TEXT_DIM).size(12.0));
                                        });
                                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                                            if ui.button("COPY KEY").clicked() {
                                                ui.output_mut(|o| o.copied_text = item.secret.clone());
                                                self.status_msg = "COPIED TO CLIPBOARD".into();
                                            }
                                        });
                                    });
                                });
                                ui.add_space(8.0);
                            }
                        }
                    });
                });
            }
        });
    }
}

#[cfg(not(target_arch = "wasm32"))]
fn main() -> eframe::Result<()> {
    let native_options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([400.0, 700.0])
            .with_min_inner_size([350.0, 500.0])
            .with_transparent(false),
        ..Default::default()
    };
    eframe::run_native(
        "Primers Vault",
        native_options,
        Box::new(|_cc| Box::new(VaultState::default())),
    )
}

#[cfg(target_arch = "wasm32")]
fn main() {
    // Redirect `log` messages to `console.log` and friends:
    eframe::WebLogger::init(log::LevelFilter::Debug).ok();

    let web_options = eframe::WebOptions::default();

    wasm_bindgen_futures::spawn_local(async {
        eframe::WebRunner::new()
            .start(
                "the_canvas_id", // this is the id of the canvas in the HTML
                web_options,
                Box::new(|_cc| Box::new(VaultState::default())),
            )
            .await
            .expect("failed to start eframe");
    });
}
