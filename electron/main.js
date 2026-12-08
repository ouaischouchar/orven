const { app, BrowserWindow, ipcMain, nativeImage, screen, session } = require('electron');
const path = require('path');

let mainWindow = null;
let accessWindow = null;
let overlayWindow = null;
let overlayTimer = null;

const isDev = !app.isPackaged && process.env.NODE_ENV !== 'production';

function getAppIcon() {
  const iconPath = path.join(__dirname, '..', 'src', 'assets', 'app_logo.jpg');
  const img = nativeImage.createFromPath(iconPath);
  return img.isEmpty() ? undefined : img;
}

function getAppUrl(query = '') {
  if (isDev) {
    return `http://localhost:5173/${query}`;
  }
  const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
  return `file://${indexPath}${query}`;
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1100,
    minHeight: 720,
    title: "ORVEN GYM — Gestion & Contrôle d'Accès",
    icon: getAppIcon(),
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadURL(getAppUrl());
  mainWindow.on('closed', () => {
    mainWindow = null;
    if (accessWindow && !accessWindow.isDestroyed()) accessWindow.close();
    if (overlayWindow && !overlayWindow.isDestroyed()) overlayWindow.close();
  });
}

function openAccessWindow() {
  if (accessWindow && !accessWindow.isDestroyed()) {
    accessWindow.focus();
    return { ok: true };
  }

  const displays = screen.getAllDisplays();
  const secondary = displays.length > 1 ? displays[1] : displays[0];

  accessWindow = new BrowserWindow({
    x: secondary.bounds.x + 40,
    y: secondary.bounds.y + 40,
    width: 1100,
    height: 760,
    fullscreen: displays.length > 1,
    title: "ORVEN GYM — Écran d'Accès",
    icon: getAppIcon(),
    backgroundColor: '#090d16',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  accessWindow.loadURL(getAppUrl('?view=access'));
  accessWindow.on('closed', () => {
    accessWindow = null;
  });
  return { ok: true };
}

function showScanOverlay(payload) {
  if (overlayTimer) {
    clearTimeout(overlayTimer);
    overlayTimer = null;
  }

  const primary = screen.getPrimaryDisplay();
  const width = 460;
  const height = 260;
  const x = Math.round(primary.workArea.x + primary.workArea.width - width - 24);
  const y = Math.round(primary.workArea.y + 24);

  if (!overlayWindow || overlayWindow.isDestroyed()) {
    overlayWindow = new BrowserWindow({
      x,
      y,
      width,
      height,
      frame: false,
      resizable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      focusable: true,
      icon: getAppIcon(),
      backgroundColor: '#0f172a',
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });
    overlayWindow.loadURL(getAppUrl('?view=overlay'));
    overlayWindow.webContents.once('did-finish-load', () => {
      if (overlayWindow && !overlayWindow.isDestroyed()) {
        overlayWindow.webContents.send('overlay:data', payload);
        overlayWindow.showInactive();
      }
    });
    overlayWindow.on('closed', () => {
      overlayWindow = null;
    });
  } else {
    overlayWindow.setBounds({ x, y, width, height });
    overlayWindow.webContents.send('overlay:data', payload);
    overlayWindow.showInactive();
  }

  overlayTimer = setTimeout(() => {
    if (overlayWindow && !overlayWindow.isDestroyed()) {
      overlayWindow.close();
    }
    overlayTimer = null;
  }, 10000);

  return { ok: true };
}

function closeScanOverlay() {
  if (overlayTimer) {
    clearTimeout(overlayTimer);
    overlayTimer = null;
  }
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.close();
  }
  return { ok: true };
}

app.whenReady().then(() => {
  // Enforce offline-only policy: block any external HTTP(S) requests except local dev server
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    const url = details.url || '';
    const allowed =
      url.startsWith('file://') ||
      url.startsWith('data:') ||
      url.startsWith('blob:') ||
      url.startsWith('devtools://') ||
      (isDev && (url.startsWith('http://localhost:5173') || url.startsWith('ws://localhost:5173')));
    callback({ cancel: !allowed });
  });

  ipcMain.handle('window:open-access', () => openAccessWindow());
  ipcMain.handle('window:show-scan-overlay', (_e, payload) => showScanOverlay(payload));
  ipcMain.handle('window:close-scan-overlay', () => closeScanOverlay());

  createMainWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
