# Primers Vault

**Zero-knowledge encrypted knowledge & password vault for hackers / devs.**

## Features

- **Zero-Knowledge Architecture:** Your password never leaves your device. Data is encrypted using AES-256-GCM with a key derived from your password via PBKDF2 (100,000 iterations).
- **Offline-First:** All data is stored locally in your browser. No cloud servers, no tracking.
- **Secure Handling:** Keys are held in memory only and cleared on lock/refresh.
- **Auto-Lock:** Vault automatically locks after 5 minutes of inactivity.
- **Advanced Tools:**
  - **Syntax Highlighting:** Secure code snippets with language detection.
  - **Password Generator:** Built-in cryptographic strong password generator.
- **Cross-Platform:** Web-ready and Desktop (Electron) compatible.

## Tech Stack

- **Core:** React 19, Vite, Electron
- **Crypto:** Web Crypto API (SubtleCrypto)
- **Styling:** Vanilla CSS (Deep Space Theme)
- **Icons:** Lucide React

## Getting Started

### Web
1. Run `npm install`.
2. Run `npm run dev`.

### Desktop (Windows/Mac/Linux)
1. Run `npm run electron:dev` for development.
2. Run `npm run electron:build` to create a portable executable or installer.
   - Output will be in the `release/` directory.

## Security Note

This is a local-only vault. If you clear your browser data or lose your password, **your data is unrecoverable**. There is no "Forgot Password" feature because we don't know your password.
