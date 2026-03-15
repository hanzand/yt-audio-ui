const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  checkDeps: () => ipcRenderer.invoke('check-deps'),
  fetchFormats: (url) => ipcRenderer.invoke('fetch-formats', url),
  startDownload: (opts) => ipcRenderer.invoke('start-download', opts),
  abortDownload: (jobId) => ipcRenderer.invoke('abort-download', jobId),
  onDownloadProgress: (cb) => {
    ipcRenderer.on('download-progress', (_event, data) => cb(data))
    return () => ipcRenderer.removeAllListeners('download-progress')
  },
  pickFolder: () => ipcRenderer.invoke('pick-folder'),
  openFolder: (path) => ipcRenderer.invoke('open-folder', path),
  platform: process.platform,
})
