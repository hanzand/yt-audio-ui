import useStore from '../store/useStore'

const FORMATS = ['mp3','aac','flac','wav','opus','ogg']
const QUALITIES = [
  { value: '0',    label: 'Best  (VBR 0)' },
  { value: '2',    label: 'High  (VBR 2)' },
  { value: '5',    label: 'Medium (VBR 5)' },
  { value: '9',    label: 'Small  (VBR 9)' },
  { value: '128k', label: '128 kbps' },
  { value: '192k', label: '192 kbps' },
  { value: '320k', label: '320 kbps' },
]

function Toggle({ on, onClick, label, sub }) {
  return (
    <div>
      <div className="toggle-wrap" onClick={onClick}>
        <button type="button" className={`toggle ${on ? 'on' : ''}`} />
        <span className="toggle-label">{label}</span>
      </div>
      {sub && <div className="toggle-sub">{sub}</div>}
    </div>
  )
}

export default function OutputSettings() {
  const { settings, updateSetting } = useStore()

  const pickFolder = async () => {
    const folder = await window.electronAPI?.pickFolder()
    if (folder) updateSetting('outputDir', folder)
  }

  return (
    <div className="card" style={{ padding: '14px' }}>
      {/* Format + Quality row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
        <div>
          <div className="section-label">Output format</div>
          <select
            value={settings.audioFormat}
            onChange={e => updateSetting('audioFormat', e.target.value)}
            style={{ width: '100%', height: 34, padding: '0 10px' }}
          >
            {FORMATS.map(f => <option key={f} value={f}>{f.toUpperCase()}</option>)}
          </select>
        </div>
        <div>
          <div className="section-label">Audio quality</div>
          <select
            value={settings.audioQuality}
            onChange={e => updateSetting('audioQuality', e.target.value)}
            style={{ width: '100%', height: 34, padding: '0 10px' }}
          >
            {QUALITIES.map(q => <option key={q.value} value={q.value}>{q.label}</option>)}
          </select>
        </div>
      </div>

      {/* Output folder */}
      <div style={{ marginBottom: 14 }}>
        <div className="section-label">Output folder</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={settings.outputDir}
            onChange={e => updateSetting('outputDir', e.target.value)}
            placeholder="~/Music/yt-dlp"
            style={{ flex: 1, height: 34, padding: '0 10px' }}
          />
          <button className="btn btn-sm" onClick={pickFolder}>Browse</button>
        </div>
      </div>

      <div className="divider" />

      {/* Toggles */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Toggle
          on={settings.embedThumbnail}
          onClick={() => updateSetting('embedThumbnail', !settings.embedThumbnail)}
          label="Embed thumbnail"
          sub="Writes cover art into the audio file"
        />
        <Toggle
          on={settings.embedMetadata}
          onClick={() => updateSetting('embedMetadata', !settings.embedMetadata)}
          label="Embed metadata"
          sub="Title, artist, album, track number from video info"
        />
        <Toggle
          on={settings.embedSubs}
          onClick={() => updateSetting('embedSubs', !settings.embedSubs)}
          label="Embed subtitles"
          sub="English subtitles if available (useful for podcasts)"
        />
      </div>
    </div>
  )
}
