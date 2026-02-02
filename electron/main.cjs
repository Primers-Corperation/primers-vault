const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { initJavaCore } = require('./java-bridge.cjs');

let mainWindow;

function createWindow() {
    const isDev = process.env.IS_DEV === 'true';

    // Determine icon path based on environment
    const iconPath = isDev
        ? path.join(__dirname, '../public/icon.png')
        : path.join(__dirname, '../dist/icon.png');

    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        backgroundColor: '#0f1115', // Match app background
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            color: '#0f1115',
            symbolColor: '#ffffff',
            height: 30
        },
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
            devTools: true
        },
        show: false,
        icon: iconPath
    });

    // Load the index.html of the app.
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

app.whenReady().then(async () => {
    // Initialize Java Core Bridge
    const javaStatus = await initJavaCore();
    if (javaStatus) {
        console.log("Vault Core: HEAVY_MODE_ACTIVE");
    }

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
