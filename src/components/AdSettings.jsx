import useStore from '../store/useStore'

const SB_CATEGORIES = [
  { value: 'sponsor',        label: 'Sponsor reads',    color: '#C03030' },
  { value: 'intro',          label: 'Intros',           color: '#BA7517' },
  { value: 'outro',          label: 'Outros',           color: '#BA7517' },
  { value: 'selfpromo',      label: 'Self-promo',       color: '#534AB7' },
  { value: 'interaction',    label: 'Like / subscribe', color: '#888780' },
  { value: 'preview',        label: 'Preview / recap',  color: '#185FA5' },
  { value: 'music_offtopic', label: 'Non-music talk',   color: '#1D9E75' },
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

export default function AdSettings() {
  const { settings, updateSetting, toggleSponsorCategory } = useStore()

  return (
    <div className="card" style={{ padding: '14px' }}>

      {/* Platform ads */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)' }}>Platform ads</span>
          <span style={{
            fontSize: 11, padding: '2px 8px', borderRadius: 4,
            background: 'rgba(29,158,117,0.12)', color: 'var(--green)'
          }}>Auto for YouTube</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Toggle
            on={true}
            onClick={() => {}}
            label="Skip YouTube injected ads"
            sub="yt-dlp fetches raw streams — browser-style pre/mid-roll ads are never present"
          />
          <Toggle
            on={settings.twitchSkipAds}
            onClick={() => updateSetting('twitchSkipAds', !settings.twitchSkipAds)}
            label="Skip Twitch ad breaks"
            sub="Adds --extractor-args twitch:skip_ad_breaks=true"
          />
        </div>
      </div>

      <div className="divider" />

      {/* SponsorBlock */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text)' }}>SponsorBlock</span>
          <span style={{
            fontSize: 11, padding: '2px 8px', borderRadius: 4,
            background: 'rgba(24,95,165,0.12)', color: 'var(--blue)'
          }}>Crowdsourced</span>
        </div>

        <Toggle
          on={settings.sponsorBlockEnabled}
          onClick={() => updateSetting('sponsorBlockEnabled', !settings.sponsorBlockEnabled)}
          label="Enable SponsorBlock segment removal"
          sub="Cuts marked segments from the downloaded audio using yt-dlp's built-in support"
        />

        {settings.sponsorBlockEnabled && (
          <div style={{ marginTop: 12 }}>
            <div className="section-label" style={{ marginBottom: 8 }}>Segment types to remove</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {SB_CATEGORIES.map(cat => {
                const on = settings.sponsorBlockCategories.includes(cat.value)
                return (
                  <button
                    key={cat.value}
                    type="button"
                    className={`chip ${on ? 'on' : ''}`}
                    onClick={() => toggleSponsorCategory(cat.value)}
                  >
                    <span className="chip-dot" style={{ background: cat.color }} />
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
