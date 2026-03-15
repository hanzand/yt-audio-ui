import { useState } from 'react'
import useStore from '../store/useStore'
import { useDownload } from '../hooks/useDownload'

const STATUS_LABELS = {
  queued: 'Queued',
  downloading: 'Downloading',
  converting: 'Converting',
  done: 'Done',
  error: 'Error',
  aborted: 'Aborted',
}

function QueueItem({ item, onAbort, onRemove, onOpenFolder }) {
  const [showLog, setShowLog] = useState(false)
  const { jobId, title, status, percent, speed, eta, error, log, settings } = item

  const dotClass = {
    queued: 'sdot sdot-queued',
    downloading: 'sdot sdot-active',
    converting: 'sdot sdot-converting',
    done: 'sdot sdot-done',
    error: 'sdot sdot-error',
    aborted: 'sdot sdot-queued',
  }[status] || 'sdot sdot-queued'

  const fillClass = {
    done: 'progress-fill done',
    error: 'progress-fill error',
    converting: 'progress-fill converting',
  }[status] || 'progress-fill'

  const pct = status === 'done' ? 100 : status === 'error' ? 100 : (percent || 0)

  return (
    <div style={{ padding: '12px 16px', borderBottom: '0.5px solid var(--border)', opacity: status === 'aborted' ? 0.45 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className={dotClass} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, color: 'var(--text)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            marginBottom: 3,
          }}>
            {title}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
            {settings?.audioFormat?.toUpperCase()} · {
              status === 'downloading' && speed ? `${speed} · ETA ${eta}` :
              status === 'converting' ? 'Converting with ffmpeg…' :
              status === 'done' ? 'Complete' :
              status === 'error' ? (error || 'Failed') :
              STATUS_LABELS[status]
            }
          </div>
        </div>

        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {log.length > 0 && (
            <button className="btn btn-sm btn-ghost" style={{ fontSize: 11 }}
              onClick={() => setShowLog(v => !v)}>
              {showLog ? 'Hide log' : 'Log'}
            </button>
          )}
          {status === 'done' && (
            <button className="btn btn-sm btn-ghost" style={{ fontSize: 11 }}
              onClick={() => onOpenFolder(settings?.outputDir)}>
              Open folder
            </button>
          )}
          {['downloading', 'converting'].includes(status) && (
            <button className="btn btn-sm btn-danger" onClick={() => onAbort(jobId)}>Abort</button>
          )}
          {['done', 'error', 'aborted'].includes(status) && (
            <button className="btn btn-sm btn-ghost" onClick={() => onRemove(jobId)}>✕</button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-track" style={{ marginTop: 8 }}>
        <div className={fillClass} style={{ width: `${pct}%` }} />
      </div>

      {/* Log output */}
      {showLog && log.length > 0 && (
        <div className="cmd-block" style={{ marginTop: 8, maxHeight: 120, overflowY: 'auto', fontSize: 10 }}>
          {log.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      )}
    </div>
  )
}

export default function DownloadQueue() {
  const { queue, clearDoneQueue, removeFromQueue } = useStore()
  const { abortJob } = useDownload()

  const openFolder = async (dir) => {
    await window.electronAPI?.openFolder(dir || (
      navigator.platform.startsWith('Win') ? '%USERPROFILE%\\Music\\yt-dlp' : '~/Music/yt-dlp'
    ))
  }

  if (!queue.length) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-3)', fontSize: 13 }}>
        No downloads yet. Go to Extract to start one.
      </div>
    )
  }

  const hasDone = queue.some(q => ['done','error','aborted'].includes(q.status))

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <div className="section-label" style={{ marginBottom: 0 }}>
          {queue.length} item{queue.length !== 1 ? 's' : ''}
        </div>
        {hasDone && (
          <button className="btn btn-sm btn-ghost" onClick={clearDoneQueue} style={{ fontSize: 11 }}>
            Clear done
          </button>
        )}
      </div>
      <div className="card">
        {queue.map(item => (
          <QueueItem
            key={item.jobId}
            item={item}
            onAbort={abortJob}
            onRemove={removeFromQueue}
            onOpenFolder={openFolder}
          />
        ))}
      </div>
    </div>
  )
}
