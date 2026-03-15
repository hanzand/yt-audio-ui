const { execFile } = require('child_process')

// Probe a binary that is expected to be on the system PATH.
function probe(bin, args) {
  return new Promise((resolve) => {
    execFile(bin, args, { timeout: 8000 }, (err, stdout, stderr) => {
      const out = (stdout + stderr).trim()
      if (err && !out) {
        resolve({ found: false, version: null, bin })
      } else {
        const vMatch = out.match(/(\d+\.\d+[\w.]*)/)
        resolve({ found: true, version: vMatch ? vMatch[1] : 'unknown', bin })
      }
    })
  })
}

// On Windows yt-dlp may be installed as yt-dlp.exe or yt-dlp
const ytdlpBin = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'
const ffmpegBin = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'

async function checkDependencies() {
  const [ytdlp, ffmpeg] = await Promise.all([
    probe(ytdlpBin, ['--version']),
    probe(ffmpegBin, ['-version']),
  ])
  return {
    ytdlp,
    ffmpeg,
    allGood: ytdlp.found && ffmpeg.found,
  }
}

module.exports = { checkDependencies, ytdlpBin, ffmpegBin }
