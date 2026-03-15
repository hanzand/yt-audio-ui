const { spawn } = require('child_process')
const path = require('path')
const os = require('os')

// ── Binary resolution ────────────────────────────────────────────────────────
// yt-dlp and ffmpeg are expected on the system PATH — no bundling needed.
const getYtDlpBin = () => process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'
const getFfmpegBin = () => process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'

// ── Active job registry (for abort) ─────────────────────────────────────────
const activeJobs = new Map()

// ── Format line parser ───────────────────────────────────────────────────────
function parseFormatLine(line) {
  if (!line || line.startsWith('[') || line.startsWith('ID') || /^-+$/.test(line.trim())) return null
  const m = line.match(/^(\S+)\s+(\S+)\s+(\S+)\s+(.*)$/)
  if (!m) return null
  const [, id, ext, resolution] = m
  const rest = m[4] || ''
  const isAudioOnly = resolution === 'audio' || rest.includes('audio only')
  const isVideoOnly = rest.includes('video only')
  const sizeMatch = rest.match(/(\d+\.?\d*\s*(?:KiB|MiB|GiB))/)
  const size = sizeMatch ? sizeMatch[1] : '—'
  const tbrMatch = rest.match(/(\d+)k\s/)
  const tbr = tbrMatch ? tbrMatch[1] + 'kbps' : ''
  const note = rest.replace(/\s{2,}/g, ' ').trim()
  return {
    id, ext, resolution, note, size, tbr,
    type: isAudioOnly ? 'audio' : isVideoOnly ? 'video' : 'av',
  }
}

// ── Playlist JSON parser ─────────────────────────────────────────────────────
function parsePlaylistJson(raw) {
  try {
    const data = JSON.parse(raw)
    if (data._type === 'playlist' && Array.isArray(data.entries)) {
      return data.entries.map((e, i) => ({
        index: i + 1,
        id: e.id,
        title: e.title || `Track ${i + 1}`,
        duration: e.duration ? formatDuration(e.duration) : '—',
        url: e.url || e.webpage_url || '',
        selected: true,
      }))
    }
    return null
  } catch { return null }
}

function formatDuration(secs) {
  const m = Math.floor(secs / 60)
  const s = String(secs % 60).padStart(2, '0')
  return `${m}:${s}`
}

// ── Progress line parser ─────────────────────────────────────────────────────
function parseProgressLine(line) {
  const m = line.match(/\[download\]\s+([\d.]+)%\s+of\s+([\S]+)\s+at\s+([\S]+)\s+ETA\s+([\S]+)/)
  if (m) return { type: 'progress', percent: parseFloat(m[1]), total: m[2], speed: m[3], eta: m[4] }
  if (line.includes('[download] 100%') || line.includes('has already been downloaded'))
    return { type: 'progress', percent: 100 }
  if (line.includes('[ExtractAudio]') || line.includes('[ffmpeg]'))
    return { type: 'converting', message: line.trim() }
  if (line.includes('[SponsorBlock]'))
    return { type: 'sponsorblock', message: line.trim() }
  if (line.startsWith('ERROR:'))
    return { type: 'error', message: line.replace('ERROR:', '').trim() }
  return { type: 'log', message: line.trim() }
}

// ── fetchFormats ─────────────────────────────────────────────────────────────
function fetchFormats(url) {
  return new Promise((resolve, reject) => {
    const bin = getYtDlpBin()
    const isPlaylist = url.includes('list=') || url.includes('/playlist')
    const args = ['--no-warnings', '--no-color']

    if (isPlaylist) {
      args.push('--flat-playlist', '-J', url)
    } else {
      args.push('-F', '--no-playlist', url)
    }

    let stdout = '', stderr = ''
    const proc = spawn(bin, args, { env: { ...process.env } })
    proc.stdout.on('data', (d) => (stdout += d.toString()))
    proc.stderr.on('data', (d) => (stderr += d.toString()))

    proc.on('close', (code) => {
      if (isPlaylist) {
        const tracks = parsePlaylistJson(stdout)
        if (tracks) {
          fetchFormats(tracks[0]?.url || url).then((fmtResult) => {
            resolve({ ...fmtResult, isPlaylist: true, tracks })
          }).catch(reject)
        } else {
          reject(new Error('Could not parse playlist. Check the URL and try again.'))
        }
        return
      }
      if (code !== 0) {
        reject(new Error(stderr || `yt-dlp exited with code ${code}`))
        return
      }
      const formats = stdout.split('\n').map(parseFormatLine).filter(Boolean)
      if (!formats.length) {
        reject(new Error('No formats found. The URL may be unsupported or private.'))
        return
      }
      resolve({ formats, isPlaylist: false, tracks: null })
    })
  })
}

// ── buildArgs ────────────────────────────────────────────────────────────────
function buildArgs(opts) {
  const {
    url, formatId, audioFormat, audioQuality, outputDir,
    embedThumbnail, embedMetadata, embedSubs,
    sponsorBlockEnabled, sponsorBlockCategories,
    twitchSkipAds, isPlaylist, selectedTracks,
  } = opts

  const args = ['--no-warnings', '--no-color', '--newline']
  args.push('-f', formatId || 'bestaudio')
  args.push('--extract-audio', '--audio-format', audioFormat || 'mp3')
  args.push('--audio-quality', audioQuality || '0')

  if (embedThumbnail) args.push('--embed-thumbnail')
  if (embedMetadata) args.push('--add-metadata', '--parse-metadata', 'playlist_index:%(track_number)s')
  if (embedSubs) args.push('--embed-subs', '--sub-langs', 'en')

  if (sponsorBlockEnabled && sponsorBlockCategories?.length)
    args.push('--sponsorblock-remove', sponsorBlockCategories.join(','))

  if (twitchSkipAds)
    args.push('--extractor-args', 'twitch:skip_ad_breaks=true')

  if (isPlaylist) {
    if (selectedTracks?.length) args.push('--playlist-items', selectedTracks.join(','))
    args.push('--yes-playlist')
  } else {
    args.push('--no-playlist')
  }

  // Tell yt-dlp where to find ffmpeg (system PATH)
  args.push('--ffmpeg-location', getFfmpegBin())

  const outDir = outputDir || path.join(os.homedir(), 'Music', 'yt-dlp')
  if (isPlaylist) {
    args.push('-o', path.join(outDir, '%(playlist_title)s', '%(playlist_index)s - %(title)s.%(ext)s'))
  } else {
    args.push('-o', path.join(outDir, '%(title)s.%(ext)s'))
  }

  args.push(url)
  return args
}

// ── downloadAudio ────────────────────────────────────────────────────────────
function downloadAudio(opts, onProgress) {
  return new Promise((resolve, reject) => {
    const bin = getYtDlpBin()
    const args = buildArgs(opts)
    const jobId = opts.jobId || Date.now().toString()

    onProgress({ type: 'start', jobId, args: [bin, ...args].join(' ') })

    const proc = spawn(bin, args, { env: { ...process.env } })
    activeJobs.set(jobId, proc)

    proc.stdout.on('data', (d) => {
      d.toString().split('\n').forEach((line) => {
        if (!line.trim()) return
        const parsed = parseProgressLine(line)
        onProgress({ ...parsed, jobId })
      })
    })

    proc.stderr.on('data', (d) => {
      d.toString().split('\n').forEach((line) => {
        if (line.trim()) onProgress({ type: 'log', message: line.trim(), jobId })
      })
    })

    proc.on('close', (code) => {
      activeJobs.delete(jobId)
      if (code === 0 || code === null) {
        onProgress({ type: 'done', jobId })
        resolve()
      } else {
        const err = new Error(`yt-dlp exited with code ${code}`)
        onProgress({ type: 'error', message: err.message, jobId })
        reject(err)
      }
    })
  })
}

// ── abortDownload ────────────────────────────────────────────────────────────
function abortDownload(jobId) {
  const proc = activeJobs.get(jobId)
  if (proc) { proc.kill('SIGTERM'); activeJobs.delete(jobId) }
}

module.exports = { fetchFormats, downloadAudio, abortDownload, buildArgs }
