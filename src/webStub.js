/**
 * Web mode stub — replaces window.electronAPI when running as a web app.
 * Commands are printed to console; downloads would be handled by a
 * backend server (e.g. a small Express/FastAPI wrapper around yt-dlp).
 */

const webAPI = {
  platform: 'web',

  checkDeps: async () => ({
    ytdlp: { found: true, version: 'system' },
    ffmpeg: { found: true, version: 'system' },
    allGood: true,
  }),

  fetchFormats: async (url) => {
    console.log('[web] would run: yt-dlp -F', url)
    // In production, POST to /api/formats and return the JSON
    return { error: 'Web backend not connected. See README for server setup.' }
  },

  startDownload: async (opts) => {
    console.log('[web] would run download with opts:', opts)
    return { error: 'Web backend not connected. See README for server setup.' }
  },

  abortDownload: async (jobId) => {
    console.log('[web] abort', jobId)
  },

  onDownloadProgress: (cb) => {
    // No-op in stub — real implementation uses SSE or WebSocket from backend
    console.log('[web] progress listener registered (stub)')
    return () => {}
  },

  pickFolder: async () => {
    // Web: use showDirectoryPicker if available, else prompt
    if ('showDirectoryPicker' in window) {
      try {
        const handle = await window.showDirectoryPicker()
        return handle.name
      } catch {
        return null
      }
    }
    return prompt('Output folder path:')
  },

  openFolder: async (folderPath) => {
    console.log('[web] open folder:', folderPath)
  },
}

// Install stub only in web mode
if (typeof window !== 'undefined' && window.__WEB_MODE__) {
  window.electronAPI = webAPI
}

export default webAPI
