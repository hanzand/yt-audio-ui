import useStore from '../store/useStore'

const TYPE_LABELS = { audio: 'audio only', video: 'video only', av: 'video+audio' }

export default function FormatTable() {
  const { formats, selectedFormatId, setSelectedFormatId } = useStore()

  return (
    <div className="card">
      <div style={{
        display: 'grid', gridTemplateColumns: '64px 1fr 96px 80px 100px',
        padding: '7px 14px', borderBottom: '0.5px solid var(--border)',
        fontSize: 11, color: 'var(--text-3)', letterSpacing: '0.05em', textTransform: 'uppercase'
      }}>
        <span>ID</span><span>Format / codec</span><span>Quality</span><span>Size</span><span>Type</span>
      </div>

      {formats.map(f => (
        <div
          key={f.id}
          onClick={() => setSelectedFormatId(f.id)}
          style={{
            display: 'grid', gridTemplateColumns: '64px 1fr 96px 80px 100px',
            padding: '9px 14px', borderBottom: '0.5px solid var(--border)',
            cursor: 'pointer', fontSize: 13, alignItems: 'center',
            background: f.id === selectedFormatId ? 'var(--border)' : 'transparent',
            borderLeft: f.id === selectedFormatId ? '2px solid var(--accent)' : '2px solid transparent',
            transition: 'background 0.1s',
          }}
        >
          <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-2)' }}>{f.id}</span>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {f.ext}&nbsp;
            <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{f.note}</span>
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{f.tbr || f.resolution}</span>
          <span style={{ fontSize: 12, color: 'var(--text-2)' }}>{f.size}</span>
          <span>
            <span className={`badge badge-${f.type}`}>{TYPE_LABELS[f.type] || f.type}</span>
          </span>
        </div>
      ))}
    </div>
  )
}
