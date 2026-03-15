import { useEffect, useRef } from 'react'
import useStore from '../store/useStore'

export function useDownload() {
  const { queue, addToQueue, updateQueueItem, appendLog, settings, url,
          selectedFormatId, isPlaylist, tracks } = useStore()
  const listenerRef = useRef(null)

  // Subscribe to progress events from main process
  useEffect(() => {
    const api = window.electronAPI
    if (!api?.onDownloadProgress) return

    const unsub = api.onDownloadProgress((data) => {
      const { jobId, type, percent, speed, eta, message } = data

      if (type === 'start') {
        updateQueueItem(jobId, { status: 'downloading' })
      } else if (type === 'progress') {
        updateQueueItem(jobId, { percent, speed, eta, status: 'downloading' })
      } else if (type === 'converting') {
        updateQueueItem(jobId, { status: 'converting', percent: 100 })
        appendLog(jobId, message)
      } else if (type === 'sponsorblock') {
        appendLog(jobId, message)
      } else if (type === 'done') {
        updateQueueItem(jobId, { status: 'done', percent: 100 })
      } else if (type === 'error') {
        updateQueueItem(jobId, { status: 'error', error: message })
      } else if (type === 'log') {
        appendLog(jobId, message)
      }
    })

    listenerRef.current = unsub
    return () => { if (listenerRef.current) listenerRef.current() }
  }, [])

  const startDownload = async (immediate = false) => {
    const jobId = addToQueue()

    // Build opts for this job
    const selectedTracks = isPlaylist
      ? tracks.filter(t => t.selected).map(t => t.index)
      : []

    const opts = {
      jobId,
      url,
      formatId: selectedFormatId,
      isPlaylist,
      selectedTracks,
      audioFormat: settings.audioFormat,
      audioQuality: settings.audioQuality,
      outputDir: settings.outputDir,
      embedThumbnail: settings.embedThumbnail,
      embedMetadata: settings.embedMetadata,
      embedSubs: settings.embedSubs,
      sponsorBlockEnabled: settings.sponsorBlockEnabled,
      sponsorBlockCategories: settings.sponsorBlockCategories,
      twitchSkipAds: settings.twitchSkipAds,
    }

    window.electronAPI.startDownload(opts)
    return jobId
  }

  const abortJob = async (jobId) => {
    await window.electronAPI.abortDownload(jobId)
    updateQueueItem(jobId, { status: 'aborted' })
  }

  return { startDownload, abortJob, queue }
}
