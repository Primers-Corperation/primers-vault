# 🧠 Primers Vault

**Zero-knowledge encrypted knowledge & password vault for hackers / devs.**

## Features

- **Zero-Knowledge Architecture:** Your password never leaves your device. Data is encrypted using AES-256-GCM with a key derived from your password via PBKDF2 (100,000 iterations).
- **Offline-First:** All data is stored locally in your browser. No cloud servers, no tracking.
- **Secure Handling:** Keys are held in memory only and cleared on lock/refresh.
- **Modern UI:** Glassmorphism, dark mode, and keyboard-friendly design.

## Tech Stack

- **Core:** React 19, Vite
- **Crypto:** Web Crypto API (SubtleCrypto)
- **Styling:** Vanilla CSS (Custom Variables)
- **Icons:** Lucide React

## Getting Started

1. Check out the repository.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local URL.

## Security Note

This is a local-only vault. If you clear your browser data or lose your password, **your data is unrecoverable**. There is no "Forgot Password" feature because we don't know your password.
