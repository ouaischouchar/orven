const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gymElectron', {
  isElectron: true,
  openAccessWindow: () => ipcRenderer.invoke('window:open-access'),
  showScanOverlay: (payload) => ipcRenderer.invoke('window:show-scan-overlay', payload),
  closeScanOverlay: () => ipcRenderer.invoke('window:close-scan-overlay'),
  onOverlayData: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on('overlay:data', handler);
    return () => ipcRenderer.removeListener('overlay:data', handler);
  }
});
