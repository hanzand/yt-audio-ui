import { useEffect, useState } from 'react'
import useStore from './store/useStore'
import { useDownload } from './hooks/useDownload'
import UrlBar from './components/UrlBar'
import FormatTable from './components/FormatTable'
import PlaylistPicker from './components/PlaylistPicker'
import OutputSettings from './components/OutputSettings'
import AdSettings from './components/AdSettings'
import CommandPreview from './components/CommandPreview'
import DownloadQueue from './components/DownloadQueue'
import DepsBar from './components/DepsBar'
import './App.css'

export default function App() {
  const { deps, setDeps, formats } = useStore()
  const { startDownload } = useDownload()
  const [tab, setTab] = useState('extract')

  useEffect(() => {
    window.electronAPI?.checkDeps().then(setDeps)
  }, [])

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title">
          <span className="app-icon">♪</span>
          <span>YT Audio</span>
        </div>
        <nav className="app-nav">
          <button className={`nav-tab ${tab==='extract'?'active':''}`} onClick={() => setTab('extract')}>Extract</button>
          <button className={`nav-tab ${tab==='queue'?'active':''}`} onClick={() => setTab('queue')}>Queue</button>
        </nav>
      </header>

      {deps && !deps.allGood && <DepsBar deps={deps} />}

      <main className="app-main">
        {tab === 'extract' && (
          <div className="extract-layout">
            <section className="section"><UrlBar /></section>
            {formats.length > 0 && (
              <section className="section">
                <div className="section-label">Available streams</div>
                <FormatTable />
              </section>
            )}
            <PlaylistPicker />
            <section className="section">
              <div className="section-label">Output settings</div>
              <OutputSettings />
            </section>
            <section className="section">
              <div className="section-label">Ad &amp; segment handling</div>
              <AdSettings />
            </section>
            <section className="section"><CommandPreview /></section>
            <div className="action-row">
              <button className="btn btn-ghost" onClick={() => { startDownload(); setTab('queue') }}>Add to queue</button>
              <button className="btn btn-primary" onClick={() => { startDownload(true); setTab('queue') }}>Download now ↓</button>
            </div>
          </div>
        )}
        {tab === 'queue' && (
          <section className="section"><DownloadQueue /></section>
        )}
      </main>
    </div>
  )
}
