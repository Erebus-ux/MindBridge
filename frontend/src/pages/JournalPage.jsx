import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}
    >
      <header>
        <h1 style={{ fontSize: '2.5rem' }}>Mood Journal</h1>
        <p style={{ marginTop: '0.4rem', fontSize: '1rem', color: 'var(--text-muted)' }}>
          Write your thoughts down. Your entries are private and secure.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '2rem', minHeight: '600px' }}>
        {/* left — entry list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.2rem', paddingLeft: '0.5rem' }}>Reflections</h3>
          {loading && <p style={{ color: 'var(--text-muted)', paddingLeft: '0.5rem' }}>Syncing journal...</p>}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto', maxHeight: '70vh', paddingRight: '0.5rem' }}>
            <AnimatePresence mode="popLayout">
              {entries.map((entry, idx) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelected(entry)}
                  className={`zenith-card zenith-glass`}
                  style={{
                    cursor:      'pointer',
                    padding:     '1.25rem',
                    borderColor: selected?.id === entry.id ? 'var(--accent)' : 'var(--glass-border)',
                    background:  selected?.id === entry.id ? 'var(--accent-soft)' : 'rgba(255, 255, 255, 0.03)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{entry.title}</div>
                    <button
                      onClick={(e) => deleteEntry(entry.id, e)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.8rem' }}
                    >✕</button>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600 }}>
                    {formatDate(entry.timestamp)}
                  </div>
                  <div style={{
                    fontSize: '0.85rem', color: 'var(--text-muted)',
                    marginTop: '0.8rem', overflow: 'hidden',
                    display: '-webkit-box', WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    lineHeight: 1.5,
                  }}>
                    {entry.content}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {!loading && entries.length === 0 && (
              <div className="zenith-card zenith-glass" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✍️</div>
                <p style={{ color: 'var(--text-muted)' }}>No entries yet. Start your journey today.</p>
              </div>
            )}
          </div>
        </div>

        {/* right — write / read */}
        <div style={{ position: 'sticky', top: '2rem' }}>
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div 
                key="read"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="zenith-card zenith-glass" 
                style={{ height: '100%', minHeight: '500px', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{selected.title}</h2>
                    <div className="badge badge-neutral">{formatDate(selected.timestamp)}</div>
                  </div>
                  <button 
                    onClick={() => setSelected(null)}
                    className="zenith-btn-ghost"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                  >
                    ← New Entry
                  </button>
                </div>
                <div style={{ 
                  flex: 1, 
                  fontSize: '1.05rem', 
                  lineHeight: 1.8, 
                  color: 'var(--text)', 
                  whiteSpace: 'pre-wrap', 
                  padding: '1.5rem',
                  background: 'rgba(255,255,255,0.02)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--glass-border)',
                }}>
                  {selected.content}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="write"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="zenith-card zenith-glass"
                style={{ height: '100%', minHeight: '500px', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '1.4rem' }}>New Reflection</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>What's on your mind?</p>
                </div>

                {error   && <div style={{ background: 'var(--depression)', color: 'white', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}
                {success && <div style={{ background: 'var(--accent)', color: 'white', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', fontSize: '0.85rem' }}>{success}</div>}
                
                <input
                  type="text"
                  placeholder="Give it a title..."
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="zenith-glass"
                  style={{ marginBottom: '1rem', padding: '1rem', fontSize: '1.1rem', fontWeight: 600 }}
                />
                
                <textarea
                  placeholder="Start writing here. Be honest, be you."
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="zenith-glass"
                  rows={12}
                  style={{ flex: 1, marginBottom: '1.5rem', padding: '1.5rem', fontSize: '1rem', lineHeight: 1.6 }}
                />
                
                <button
                  className="zenith-btn zenith-btn-primary"
                  onClick={save}
                  disabled={saving || !content.trim()}
                  style={{ width: '100%', padding: '1rem' }}
                >
                  {saving ? 'Saving...' : '✦ Save to Vault'}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  )
}
