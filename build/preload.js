const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('host', {
  open: () => ipcRenderer.invoke('open-browser'),
  info: () => ipcRenderer.invoke('get-info'),
  lan: () => ipcRenderer.invoke('get-lan'),
  resetToken: () => ipcRenderer.invoke('reset-token'),
  hide: () => ipcRenderer.invoke('hide'),
  quit: () => ipcRenderer.invoke('quit'),
  setPort: (p) => ipcRenderer.invoke('set-port', p)
});
