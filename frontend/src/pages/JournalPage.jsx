import { useState, useEffect } from 'react'
import axios from 'axios'

export default function JournalPage() {
  const [entries,  setEntries]  = useState([])
  const [title,    setTitle]    = useState('')
  const [content,  setContent]  = useState('')
  const [loading,  setLoading]  = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState('')
  const [selected, setSelected] = useState(null)

  const fetchEntries = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get('/api/journal')
      setEntries(data.entries)
    } catch {
      setError('Failed to load journal entries')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchEntries() }, [])

  const save = async () => {
    if (!content.trim()) return
    setSaving(true)
    setError('')
    try {
      await axios.post('/api/journal', {
        title:   title.trim() || 'Untitled',
        content: content.trim(),
      })
      setTitle('')
      setContent('')
      setSuccess('Entry saved ✓')
      setTimeout(() => setSuccess(''), 3000)
      fetchEntries()
    } catch {
      setError('Failed to save entry')
    } finally {
      setSaving(false)
    }
  }

  const deleteEntry = async (id, e) => {
    e.stopPropagation()
    try {
      await axios.delete(`/api/journal/${id}`)
      setEntries(prev => prev.filter(e => e.id !== id))
      if (selected?.id === id) setSelected(null)
    } catch {
      setError('Failed to delete entry')
    }
  }

  const formatDate = (iso) => {
    const d = new Date(iso)
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="fade-up">
      <div style={{ marginBottom: '1.5rem' }}>
        <h2>My Journal</h2>
        <p style={{ marginTop: '0.3rem', fontSize: '0.85rem' }}>
          Your entries are encrypted end-to-end. Only you can read them.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '1.5rem' }}>
        {/* left — entry list */}
        <div>
          <h3 style={{ marginBottom: '1rem' }}>Past Entries</h3>
          {loading && <p style={{ color: 'var(--text-muted)' }}>Loading…</p>}
          {!loading && entries.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ fontSize: '2.5rem' }}>📓</div>
              <p style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>No entries yet. Write your first one!</p>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {entries.map(entry => (
              <div
                key={entry.id}
                className="card"
                onClick={() => setSelected(entry)}
                style={{
                  cursor:      'pointer',
                  border:      selected?.id === entry.id ? '1px solid var(--accent)' : '1px solid var(--border)',
                  padding:     '1rem',
                  transition:  'border-color 0.2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{entry.title}</div>
                  <button
                    onClick={(e) => deleteEntry(entry.id, e)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
                  >✕</button>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {formatDate(entry.timestamp)}
                </div>
                <div style={{
                  fontSize: '0.82rem', color: 'var(--neutral)',
                  marginTop: '0.5rem', overflow: 'hidden',
                  display: '-webkit-box', WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}>
                  {entry.content}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* right — write / read */}
        <div>
          {selected ? (
            <div className="card" style={{ height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3>{selected.title}</h3>
                <button onClick={() => setSelected(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  ← New Entry
                </button>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                {formatDate(selected.timestamp)}
              </p>
              <p style={{ fontSize: '0.92rem', lineHeight: 1.8, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
                {selected.content}
              </p>
            </div>
          ) : (
            <div className="card">
              <h3 style={{ marginBottom: '1.25rem' }}>New Entry</h3>
              {error   && <p style={{ color: 'var(--depression)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{error}</p>}
              {success && <p style={{ color: 'var(--stress)',     fontSize: '0.85rem', marginBottom: '0.75rem' }}>{success}</p>}
              <input
                type="text"
                placeholder="Title (optional)"
                value={title}
                onChange={e => setTitle(e.target.value)}
                style={{ marginBottom: '0.75rem' }}
              />
              <textarea
                placeholder="What's on your mind today? Write freely — this is just for you."
                value={content}
                onChange={e => setContent(e.target.value)}
                rows={10}
                style={{ marginBottom: '1rem' }}
              />
              <button
                className="btn btn-primary"
                onClick={save}
                disabled={saving || !content.trim()}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {saving ? 'Saving…' : '💾 Save Entry'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
