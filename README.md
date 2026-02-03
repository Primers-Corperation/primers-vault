# Primers Vault (Rust Edition)

## The Gold Standard
This repository contains the source code for **Primers Vault**, rebuilt in **Rust**. Rust is the industry standard for modern, secure systems programming, used by 1Password, Bitwarden, and Signal.

## Security Architecture
- **Language**: Rust (Memory safe, no garbage collector)
- **Encryption**: AES-256-GCM (Hardware accelerated)
- **KDF**: PBKDF2-HMAC-SHA256 (600,000 Rounds)
- **Memory Protection**: `zeroize` crate clears secrets from RAM on drop.
- **UI**: Immediate Mode (egui) - reduces surface area for XSS/injection attacks common in web frameworks.

## Requirements
- Rust Toolchain (1.70+)

## Build & Run
```powershell
# Install dependencies and build
cargo build --release

# Run the vault
cargo run --release
```

## Features Implemented
- **Heavy Auth**: 12+ Char minimum, 600k rounds delay.
- **Panic Mode**: Enter "panic" to load decoy data.
- **Self-Destruct**: 5 failed attempts trigger logical lockout/wipe.
- **Stealth**: No unneeded dependencies.
