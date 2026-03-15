const INSTALL = {
  ytdlp: {
    win32:  'winget install yt-dlp  OR  pip install yt-dlp',
    darwin: 'brew install yt-dlp   OR  pip install yt-dlp',
    linux:  'pip install yt-dlp    OR  sudo apt install yt-dlp',
  },
  ffmpeg: {
    win32:  'winget install ffmpeg  OR  choco install ffmpeg',
    darwin: 'brew install ffmpeg',
    linux:  'sudo apt install ffmpeg  OR  sudo dnf install ffmpeg',
  },
}

export default function DepsBar({ deps }) {
  const platform = window.electronAPI?.platform || 'linux'
  const missing = []
  if (!deps.ytdlp.found) missing.push('ytdlp')
  if (!deps.ffmpeg.found) missing.push('ffmpeg')

  return (
    <div className="deps-bar">
      <span style={{ flexShrink: 0 }}>⚠</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontWeight: 500 }}>
          Missing system {missing.length > 1 ? 'dependencies' : 'dependency'}:{' '}
          {missing.map(k => k === 'ytdlp' ? 'yt-dlp' : 'ffmpeg').join(' and ')}
        </span>
        {missing.map(key => (
          <span key={key} style={{ fontSize: 11 }}>
            <strong>{key === 'ytdlp' ? 'yt-dlp' : 'ffmpeg'}:</strong>{' '}
            <code style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>
              {INSTALL[key][platform] || INSTALL[key].linux}
            </code>
          </span>
        ))}
        <span style={{ fontSize: 11, opacity: 0.7 }}>Restart the app after installing.</span>
      </div>
    </div>
  )
}
