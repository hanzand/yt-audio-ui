import useStore from '../store/useStore'

export default function PlaylistPicker() {
  const { isPlaylist, tracks, toggleTrack, selectAllTracks } = useStore()
  if (!isPlaylist || !tracks.length) return null

  const selectedCount = tracks.filter(t => t.selected).length

  return (
    <section className="section">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <div className="section-label" style={{ marginBottom: 0 }}>
          Playlist — {selectedCount} of {tracks.length} tracks selected
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-sm btn-ghost" onClick={() => selectAllTracks(true)}>All</button>
          <button className="btn btn-sm btn-ghost" onClick={() => selectAllTracks(false)}>None</button>
        </div>
      </div>
      <div className="card" style={{ maxHeight: 240, overflowY: 'auto' }}>
        {tracks.map(t => (
          <div
            key={t.index}
            onClick={() => toggleTrack(t.index)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '8px 14px', borderBottom: '0.5px solid var(--border)',
              cursor: 'pointer', fontSize: 13,
              opacity: t.selected ? 1 : 0.45,
              transition: 'opacity 0.1s',
            }}
          >
            <span style={{ width: 20, textAlign: 'right', fontSize: 11, color: 'var(--text-3)', flexShrink: 0 }}>
              {t.index}
            </span>
            <input
              type="checkbox"
              checked={t.selected}
              onChange={() => toggleTrack(t.index)}
              onClick={e => e.stopPropagation()}
              style={{ width: 14, height: 14, cursor: 'pointer', flexShrink: 0 }}
            />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {t.title}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-3)', flexShrink: 0 }}>{t.duration}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
