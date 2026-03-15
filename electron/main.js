const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron')
const path = require('path')
const { fetchFormats, downloadAudio, abortDownload } = require('./ytdlp')
const { checkDependencies } = require('./deps')

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged
let mainWindow

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900, height: 720, minWidth: 720, minHeight: 560,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    backgroundColor: '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(async () => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.handle('check-deps', async () => await checkDependencies())

ipcMain.handle('fetch-formats', async (_e, url) => {
  try { return await fetchFormats(url) }
  catch (err) { return { error: err.message } }
})

ipcMain.handle('start-download', async (_e, opts) => {
  try {
    await downloadAudio(opts, (progress) => {
      mainWindow.webContents.send('download-progress', progress)
    })
    return { success: true }
  } catch (err) { return { error: err.message } }
})

ipcMain.handle('abort-download', async (_e, jobId) => {
  abortDownload(jobId)
  return { success: true }
})

ipcMain.handle('pick-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory'],
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle('open-folder', async (_e, folderPath) => {
  await shell.openPath(folderPath)
})
