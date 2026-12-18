const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktopInfo', {
  platform: process.platform,
  appName: 'Meine Datenbank',
  searchHotelContacts: (query) => ipcRenderer.invoke('hotel:background-search', query)
});