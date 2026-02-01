# Primers Vault

**Zero-knowledge encrypted knowledge & password vault for hackers / devs.**

## ✨ Features

- **Zero-Knowledge Architecture:** Your password never leaves your device. Data is encrypted using AES-256-GCM with a key derived from your password via PBKDF2 (100,000 iterations).
- **Offline-First:** All data is stored locally in your browser. No cloud servers, no tracking.
- **Secure Handling:** Keys are held in memory only and cleared on lock/refresh.
- **Auto-Lock:** Vault automatically locks after 5 minutes of inactivity.
- **Import/Export:** Backup and restore your encrypted vault data securely.
- **Tag System:** Organize your secrets with tags for easy filtering and management.
- **Advanced Tools:**
  - **Syntax Highlighting:** Secure code snippets with language detection.
  - **Password Generator:** Built-in cryptographic strong password generator.
- **Cross-Platform:** Web-ready and Desktop (Electron) compatible.

## 🚀 Live Demo

Visit the live web app: [https://jothankato05.github.io/primers-vault](https://jothankato05.github.io/primers-vault)

## 🛠 Tech Stack

- **Core:** React 19, Vite, Electron
- **Crypto:** Web Crypto API (SubtleCrypto)
- **Styling:** Vanilla CSS (Deep Space Theme)
- **Icons:** Lucide React
- **Animations:** Framer Motion

## 📦 Getting Started

### Web Version
1. Run `npm install`.
2. Run `npm run dev`.
3. Visit `http://localhost:5173`

### Desktop (Windows/Mac/Linux)
1. Run `npm run electron:dev` for development.
2. Run `npm run electron:build` to create a portable executable or installer.
   - Output will be in the `release/` directory.

### Production Build
```bash
npm run build
```
The build output will be in the `dist/` directory.

## 🔐 Security Note

This is a local-only vault. If you clear your browser data or lose your password, **your data is unrecoverable**. There is no "Forgot Password" feature because we don't know your password.

**Best Practices:**
- Use the Export feature regularly to backup your encrypted vault
- Store backups in a secure location
- Remember your master password - it cannot be recovered

## 📤 Import/Export

- **Export:** Click the download icon to save your encrypted vault as JSON
- **Import:** Click the upload icon to restore from a backup file
- Exported data remains encrypted and requires your password to unlock

## 🏷️ Tags

Organize your secrets with tags:
- Add tags when creating items (comma-separated)
- Filter by clicking tags in the tag bar
- Search includes tag names

## 🌐 Deployment

### GitHub Pages (Automatic)
This repo is configured for automatic deployment to GitHub Pages. Every push to `master` triggers a deployment via GitHub Actions.

### Manual Deployment
Deploy `dist/` folder to any static hosting service:
- Vercel
- Netlify
- Cloudflare Pages
- Firebase Hosting

## 📄 License

MIT License - Feel free to use and modify!

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.
