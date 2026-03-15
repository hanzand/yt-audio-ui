/**
 * Builds a human-readable yt-dlp command preview string.
 * Mirrors the logic in electron/ytdlp.js buildArgs().
 */
export function buildCommandPreview({
  url,
  formatId,
  audioFormat,
  audioQuality,
  outputDir,
  embedThumbnail,
  embedMetadata,
  embedSubs,
  sponsorBlockEnabled,
  sponsorBlockCategories,
  twitchSkipAds,
  isPlaylist,
  selectedTrackCount,
}) {
  const parts = ['yt-dlp']

  parts.push('-f', formatId || 'bestaudio')
  parts.push('--extract-audio')
  parts.push('--audio-format', audioFormat || 'mp3')
  parts.push('--audio-quality', audioQuality || '0')

  if (embedThumbnail) parts.push('--embed-thumbnail')
  if (embedMetadata) parts.push('--add-metadata')
  if (embedSubs) parts.push('--embed-subs', '--sub-langs en')

  if (sponsorBlockEnabled && sponsorBlockCategories?.length) {
    parts.push('--sponsorblock-remove', sponsorBlockCategories.join(','))
  }

  if (twitchSkipAds) {
    parts.push('--extractor-args', '"twitch:skip_ad_breaks=true"')
  }

  if (isPlaylist) {
    if (selectedTrackCount != null) parts.push('--playlist-items', `1-${selectedTrackCount}`)
    parts.push('--yes-playlist')
  } else {
    parts.push('--no-playlist')
  }

  const out = outputDir || '~/Music/yt-dlp'
  if (isPlaylist) {
    parts.push('-o', `"${out}/%(playlist_title)s/%(playlist_index)s - %(title)s.%(ext)s"`)
  } else {
    parts.push('-o', `"${out}/%(title)s.%(ext)s"`)
  }

  parts.push(`"${url || '<URL>'}"`)

  // Wrap long commands for readability
  return parts.join(' ')
}

export function formatBytes(str) {
  return str || '—'
}

export function qualityLabel(q) {
  const map = {
    '0': 'Best (VBR 0)', '2': 'High (VBR 2)', '5': 'Medium (VBR 5)',
    '9': 'Small (VBR 9)', '128k': '128 kbps', '192k': '192 kbps', '320k': '320 kbps',
  }
  return map[q] || q
}
