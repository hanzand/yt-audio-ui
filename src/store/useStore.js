import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const defaultSettings = {
  audioFormat: 'mp3',
  audioQuality: '0',
  outputDir: '',
  embedThumbnail: true,
  embedMetadata: true,
  embedSubs: false,
  sponsorBlockEnabled: true,
  sponsorBlockCategories: ['sponsor', 'intro', 'outro'],
  twitchSkipAds: false,
}

const useStore = create(
  persist(
    (set, get) => ({
      url: '',
      setUrl: (url) => set({ url }),
      isFetching: false,
      fetchError: null,
      formats: [],
      isPlaylist: false,
      tracks: [],
      selectedFormatId: 'bestaudio',
      setSelectedFormatId: (id) => set({ selectedFormatId: id }),

      fetchFormats: async () => {
        const { url } = get()
        if (!url.trim()) return
        set({ isFetching: true, fetchError: null, formats: [], tracks: [], isPlaylist: false })
        try {
          const result = await window.electronAPI.fetchFormats(url.trim())
          if (result.error) {
            set({ fetchError: result.error, isFetching: false })
          } else {
            set({
              formats: result.formats || [],
              isPlaylist: result.isPlaylist || false,
              tracks: result.tracks || [],
              selectedFormatId: result.formats?.find(f => f.type === 'audio')?.id || 'bestaudio',
              isFetching: false,
            })
          }
        } catch (err) {
          set({ fetchError: err.message, isFetching: false })
        }
      },

      toggleTrack: (index) => set((s) => ({
        tracks: s.tracks.map(t => t.index === index ? { ...t, selected: !t.selected } : t)
      })),
      selectAllTracks: (val) => set((s) => ({
        tracks: s.tracks.map(t => ({ ...t, selected: val }))
      })),

      settings: defaultSettings,
      updateSetting: (key, val) => set((s) => ({ settings: { ...s.settings, [key]: val } })),
      toggleSponsorCategory: (cat) => set((s) => {
        const cats = s.settings.sponsorBlockCategories
        const next = cats.includes(cat) ? cats.filter(c => c !== cat) : [...cats, cat]
        return { settings: { ...s.settings, sponsorBlockCategories: next } }
      }),

      queue: [],
      addToQueue: () => {
        const s = get()
        const jobId = Date.now().toString()
        const entry = {
          jobId, url: s.url,
          formatId: s.selectedFormatId,
          isPlaylist: s.isPlaylist,
          tracks: s.tracks,
          settings: { ...s.settings },
          status: 'queued',
          percent: 0, speed: '', eta: '',
          title: s.isPlaylist
            ? `Playlist (${s.tracks.filter(t=>t.selected).length} tracks)`
            : s.url,
          error: null, log: [],
        }
        set((prev) => ({ queue: [...prev.queue, entry] }))
        return jobId
      },
      updateQueueItem: (jobId, patch) => set((s) => ({
        queue: s.queue.map(item => item.jobId === jobId ? { ...item, ...patch } : item)
      })),
      appendLog: (jobId, msg) => set((s) => ({
        queue: s.queue.map(item =>
          item.jobId === jobId ? { ...item, log: [...item.log.slice(-199), msg] } : item
        )
      })),
      removeFromQueue: (jobId) => set((s) => ({
        queue: s.queue.filter(item => item.jobId !== jobId)
      })),
      clearDoneQueue: () => set((s) => ({
        queue: s.queue.filter(item => !['done','error','aborted'].includes(item.status))
      })),

      deps: null,
      setDeps: (deps) => set({ deps }),
    }),
    {
      name: 'yt-audio-store',
      partialize: (s) => ({ settings: s.settings }),
    }
  )
)

export default useStore
