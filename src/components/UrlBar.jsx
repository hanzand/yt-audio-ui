import { useRef } from 'react'
import useStore from '../store/useStore'

export default function UrlBar() {
  const { url, setUrl, fetchFormats, isFetching, fetchError } = useStore()
  const inputRef = useRef(null)

  const handleKeyDown = (e) => { if (e.key === 'Enter') fetchFormats() }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').trim()
    setUrl(text)
    setTimeout(() => fetchFormats(), 50)
    e.preventDefault()
  }

  return (
    <div>
      <div className="section-label">Source URL</div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          ref={inputRef}
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="Paste a YouTube, SoundCloud, Twitch or other URL…"
          style={{ flex: 1, height: 38, padding: '0 12px' }}
          disabled={isFetching}
          autoFocus
        />
        <button className="btn" onClick={fetchFormats}
          disabled={isFetching || !url.trim()} style={{ minWidth: 110 }}>
          {isFetching ? 'Fetching…' : 'Fetch formats'}
        </button>
      </div>
      {fetchError && (
        <div style={{ marginTop: 6, fontSize: 12, color: 'var(--red)' }}>⚠ {fetchError}</div>
      )}
    </div>
  )
}
