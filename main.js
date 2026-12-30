const { app, BrowserWindow, dialog, ipcMain } = require("electron");
const fs = require("fs");

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 680,
    backgroundColor: "#17191C",
    webPreferences: {
      preload: __dirname + "/preload.js",
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  win.loadFile("src/index.html");
}

app.whenReady().then(() => {
  ipcMain.handle("pdf:open", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openFile"],
      filters: [{ name: "PDF", extensions: ["pdf"] }]
    });
    if (result.canceled || !result.filePaths[0]) return null;
    return {
      path: result.filePaths[0],
      bytes: fs.readFileSync(result.filePaths[0]).toString("base64")
    };
  });

  ipcMain.handle("pdf:save", async (_event, { bytes, suggestedName }) => {
    const result = await dialog.showSaveDialog({
      defaultPath: suggestedName || "edited.pdf",
      filters: [{ name: "PDF", extensions: ["pdf"] }]
    });
    if (result.canceled || !result.filePath) return { canceled: true };
    fs.writeFileSync(result.filePath, Buffer.from(bytes, "base64"));
    return { canceled: false, path: result.filePath };
  });

  createWindow();
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});