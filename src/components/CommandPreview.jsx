import { useMemo, useState } from 'react'
import useStore from '../store/useStore'
import { buildCommandPreview } from '../utils/command'

export default function CommandPreview() {
  const { url, selectedFormatId, settings, isPlaylist, tracks } = useStore()
  const [copied, setCopied] = useState(false)

  const cmd = useMemo(() => buildCommandPreview({
    url,
    formatId: selectedFormatId,
    audioFormat: settings.audioFormat,
    audioQuality: settings.audioQuality,
    outputDir: settings.outputDir,
    embedThumbnail: settings.embedThumbnail,
    embedMetadata: settings.embedMetadata,
    embedSubs: settings.embedSubs,
    sponsorBlockEnabled: settings.sponsorBlockEnabled,
    sponsorBlockCategories: settings.sponsorBlockCategories,
    twitchSkipAds: settings.twitchSkipAds,
    isPlaylist,
    selectedTrackCount: tracks.filter(t => t.selected).length || undefined,
  }), [url, selectedFormatId, settings, isPlaylist, tracks])

  const copy = () => {
    navigator.clipboard.writeText(cmd)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div className="section-label" style={{ marginBottom: 0 }}>Generated command</div>
        <button className="btn btn-sm btn-ghost" onClick={copy} style={{ fontSize: 11 }}>
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <div className="cmd-block">{cmd}</div>
    </div>
  )
}
