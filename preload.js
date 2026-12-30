const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("shukla", {
  openPdf: () => ipcRenderer.invoke("pdf:open"),
  savePdf: payload => ipcRenderer.invoke("pdf:save", payload)
});