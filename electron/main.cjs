const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
    app.quit();
}

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        backgroundColor: '#0f1115', // Match app background
        titleBarStyle: 'hidden', // Custom title bar style if we wanted (keeping standard for now but dark)
        titleBarOverlay: {
            color: '#0f1115',
            symbolColor: '#ffffff',
            height: 30
        },
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // For local file access if needed later (simplified for now)
            devTools: true
        },
        show: false, // Don't show until ready-to-show
        icon: path.join(__dirname, '../public/icon.png') // We'll need an icon later
    });

    // Load the index.html of the app.
    const isDev = process.env.IS_DEV === 'true';
    const startUrl = isDev
        ? 'http://localhost:5173'
        : `file://${path.join(__dirname, '../dist/index.html')}`;

    mainWindow.loadURL(startUrl);

    // Show window when ready to prevent flickering
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    // Open external links in browser
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
