'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const PRESET_COLORS = [
  '#1a5c38', '#2563eb', '#7c3aed', '#db2777',
  '#ea580c', '#0891b2', '#92400e', '#64748b'
]

function getSubjectStyle(color) {
  return { color, background: color + '18', border: `1px solid ${color}40` }
}

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (mins > 0) return `${mins}m ago`
  return 'Just now'
}

export default function NotesPage() {
  const [notes, setNotes] = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState('All')
  const [showAddSubject, setShowAddSubject] = useState(false)
  const [newSubject, setNewSubject] = useState({ name: '', color: '#1a5c38' })
  const [subjectError, setSubjectError] = useState('')
  const [savingSubject, setSavingSubject] = useState(false)
  const router = useRouter()

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [notesRes, subjectsRes] = await Promise.all([
      fetch('/api/notes'),
      fetch('/api/subjects')
    ])
    const notesData = await notesRes.json()
    const subjectsData = await subjectsRes.json()
    if (Array.isArray(notesData)) setNotes(notesData)
    if (Array.isArray(subjectsData)) setSubjects(subjectsData)
    setLoading(false)
  }

  async function deleteNote(id) {
    if (!confirm('Delete this note?')) return
    await fetch(`/api/notes/${id}`, { method: 'DELETE' })
    fetchAll()
  }

  async function addSubject() {
    setSubjectError('')
    if (!newSubject.name.trim()) { setSubjectError('Name is required'); return }
    setSavingSubject(true)
    const res = await fetch('/api/subjects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSubject)
    })
    const data = await res.json()
    if (res.ok) {
      setNewSubject({ name: '', color: '#1a5c38' })
      setShowAddSubject(false)
      fetchAll()
    } else {
      setSubjectError(data.error || 'Failed to create subject')
    }
    setSavingSubject(false)
  }

  async function deleteSubject(id, name) {
    if (!confirm(`Delete subject "${name}"? Notes with this subject will be unassigned.`)) return
    await fetch(`/api/subjects/${id}`, { method: 'DELETE' })
    if (filterSubject === name) setFilterSubject('All')
    fetchAll()
  }

  const filtered = notes.filter(n => {
    const matchSearch = n.title.toLowerCase().includes(search.toLowerCase()) ||
      (n.content || '').toLowerCase().includes(search.toLowerCase())
    const matchSubject = filterSubject === 'All' || n.subject === filterSubject
    return matchSearch && matchSubject
  })

  function getSubjectColor(name) {
    const s = subjects.find(s => s.name === name)
    return s?.color || '#64748b'
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <h1 style={{ color: 'var(--primary)' }}>Notes Library</h1>
          <p>Organize your thoughts and study materials effortlessly.</p>
        </div>
        <Link href="/notes/new">
          <button className="btn btn-primary">📝 Create New Note</button>
        </Link>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '1.5rem' }}>
        <input
          placeholder="🔍 Search notes..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '0.65rem 1rem',
            border: '1px solid var(--border)', borderRadius: '8px',
            fontSize: '0.875rem', background: 'white',
            outline: 'none', fontFamily: 'inherit', color: 'var(--text)'
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem' }}>

        {/* Left — Subjects Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="section-card">
            <div className="section-header">
              <h2>📁 Subjects</h2>
              <button
                onClick={() => { setShowAddSubject(!showAddSubject); setSubjectError('') }}
                className="btn btn-primary btn-sm"
              >
                {showAddSubject ? '✕ Cancel' : '+ Add'}
              </button>
            </div>

            {/* Add Subject Form */}
            {showAddSubject && (
              <div style={{
                background: 'var(--bg)', borderRadius: '10px',
                padding: '1rem', marginBottom: '1rem',
                border: '1px solid var(--border)'
              }}>
                <div style={{ marginBottom: '0.6rem' }}>
                  <input
                    placeholder="Subject name..."
                    value={newSubject.name}
                    onChange={e => setNewSubject({ ...newSubject, name: e.target.value })}
                    onKeyDown={e => e.key === 'Enter' && addSubject()}
                    style={{
                      width: '100%', padding: '0.55rem 0.75rem',
                      border: '1px solid var(--border)', borderRadius: '7px',
                      fontSize: '0.875rem', outline: 'none',
                      fontFamily: 'inherit', background: 'white'
                    }}
                    autoFocus
                  />
                </div>

                {/* Color Picker */}
                <div style={{ marginBottom: '0.75rem' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--muted)', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    Pick a color
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {PRESET_COLORS.map(color => (
                      <div
                        key={color}
                        onClick={() => setNewSubject({ ...newSubject, color })}
                        style={{
                          width: '24px', height: '24px', borderRadius: '50%',
                          background: color, cursor: 'pointer',
                          border: newSubject.color === color ? '3px solid #1a202c' : '2px solid transparent',
                          transition: 'transform 0.15s',
                          transform: newSubject.color === color ? 'scale(1.2)' : 'scale(1)'
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Preview */}
                {newSubject.name && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <span style={{
                      ...getSubjectStyle(newSubject.color),
                      fontSize: '0.75rem', fontWeight: 700,
                      padding: '0.2rem 0.7rem', borderRadius: '999px',
                      display: 'inline-block'
                    }}>
                      {newSubject.name}
                    </span>
                  </div>
                )}

                {subjectError && (
                  <div style={{ color: '#ef4444', fontSize: '0.78rem', marginBottom: '0.5rem' }}>
                    ⚠️ {subjectError}
                  </div>
                )}

                <button
                  onClick={addSubject}
                  disabled={savingSubject}
                  className="btn btn-primary btn-sm"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {savingSubject ? 'Saving...' : '✅ Create Subject'}
                </button>
              </div>
            )}

            {/* All filter */}
            <div
              onClick={() => setFilterSubject('All')}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.55rem 0.75rem', borderRadius: '8px', cursor: 'pointer',
                background: filterSubject === 'All' ? 'var(--primary-bg)' : 'transparent',
                marginBottom: '0.25rem', transition: 'background 0.15s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span>📚</span>
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: filterSubject === 'All' ? 'var(--primary)' : 'var(--text)' }}>
                  All Notes
                </span>
              </div>
              <span style={{
                background: filterSubject === 'All' ? 'var(--primary)' : 'var(--border)',
                color: filterSubject === 'All' ? 'white' : 'var(--muted)',
                fontSize: '0.72rem', fontWeight: 700,
                padding: '0.1rem 0.5rem', borderRadius: '999px'
              }}>
                {notes.length}
              </span>
            </div>

            {/* Subject list */}
            {subjects.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.8rem', padding: '0.5rem', textAlign: 'center' }}>
                No subjects yet. Add one!
              </p>
            ) : (
              subjects.map(subject => (
                <div
                  key={subject.id}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '0.55rem 0.75rem', borderRadius: '8px',
                    background: filterSubject === subject.name ? subject.color + '18' : 'transparent',
                    marginBottom: '0.25rem', transition: 'background 0.15s',
                    group: 'true'
                  }}
                >
                  <div
                    onClick={() => setFilterSubject(filterSubject === subject.name ? 'All' : subject.name)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1, cursor: 'pointer' }}
                  >
                    <div style={{
                      width: '10px', height: '10px', borderRadius: '50%',
                      background: subject.color, flexShrink: 0
                    }} />
                    <span style={{
                      fontSize: '0.875rem', fontWeight: 600,
                      color: filterSubject === subject.name ? subject.color : 'var(--text)'
                    }}>
                      {subject.name}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{
                      background: filterSubject === subject.name ? subject.color : 'var(--border)',
                      color: filterSubject === subject.name ? 'white' : 'var(--muted)',
                      fontSize: '0.72rem', fontWeight: 700,
                      padding: '0.1rem 0.5rem', borderRadius: '999px'
                    }}>
                      {notes.filter(n => n.subject === subject.name).length}
                    </span>
                    <button
                      onClick={() => deleteSubject(subject.id, subject.name)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#ef4444', fontSize: '0.75rem', padding: '0.1rem 0.3rem',
                        borderRadius: '4px', opacity: 0.6, transition: 'opacity 0.15s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '0.6'}
                      title="Delete subject"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Stats */}
          <div className="section-card">
            <div className="section-header"><h2>📊 Stats</h2></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {[
                { label: 'Total Notes', value: notes.length, icon: '📝' },
                { label: 'Subjects', value: subjects.length, icon: '📁' },
              ].map(({ label, value, icon }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{icon} {label}</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--primary)' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — Notes Grid */}
        <div>
          {/* Subject filter tabs */}
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
            <button className={`filter-tab ${filterSubject === 'All' ? 'active' : ''}`} onClick={() => setFilterSubject('All')}>All</button>
            {subjects.map(s => (
              <button
                key={s.id}
                onClick={() => setFilterSubject(filterSubject === s.name ? 'All' : s.name)}
                style={{
                  padding: '0.35rem 0.9rem', borderRadius: '999px',
                  border: `1px solid ${filterSubject === s.name ? s.color : 'var(--border)'}`,
                  background: filterSubject === s.name ? s.color + '18' : 'transparent',
                  color: filterSubject === s.name ? s.color : 'var(--muted)',
                  fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s'
                }}
              >
                {s.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading">Loading notes...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>{search ? 'No notes match your search.' : 'No notes yet.'}</p>
              <Link href="/notes/new">
                <button className="btn btn-primary">Create your first note</button>
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
              {filtered.map(note => {
                const color = getSubjectColor(note.subject)
                return (
                  <div key={note.id}
                    style={{
                      background: 'white', border: '1px solid var(--border)',
                      borderRadius: '12px', padding: '1.25rem',
                      cursor: 'pointer', transition: 'all 0.2s',
                      borderTop: `3px solid ${color}`
                    }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none' }}
                    onClick={() => router.push(`/notes/${note.id}`)}
                  >
                    {note.subject && (
                      <span style={{
                        ...getSubjectStyle(color),
                        fontSize: '0.7rem', fontWeight: 700,
                        padding: '0.2rem 0.6rem', borderRadius: '999px',
                        display: 'inline-block', marginBottom: '0.6rem'
                      }}>
                        {note.subject}
                      </span>
                    )}
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.4rem', lineHeight: 1.3 }}>
                      {note.title}
                    </h3>
                    <p style={{
                      fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.5, marginBottom: '0.75rem',
                      display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                    }}>
                      {note.content || 'No content yet...'}
                    </p>
                    {note.tags && (
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                        {note.tags.split(',').filter(Boolean).map(tag => (
                          <span key={tag} style={{ fontSize: '0.68rem', background: '#f1f5f9', color: 'var(--muted)', padding: '0.15rem 0.5rem', borderRadius: '999px', fontWeight: 500 }}>
                            #{tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Edited {timeAgo(note.updatedAt)}</span>
                      <div style={{ display: 'flex', gap: '0.3rem' }} onClick={e => e.stopPropagation()}>
                        <button className="btn btn-warning btn-sm" onClick={() => router.push(`/notes/${note.id}/edit`)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteNote(note.id)}>🗑️</button>
                      </div>
                    </div>
                  </div>
                )
              })}

              {/* New Note Card */}
              <div
                onClick={() => router.push('/notes/new')}
                style={{
                  background: 'white', border: '2px dashed var(--border)',
                  borderRadius: '12px', padding: '1.25rem', cursor: 'pointer',
                  transition: 'all 0.2s', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  minHeight: '180px', color: 'var(--muted)'
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted)' }}
              >
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>+</div>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>Start a new note</div>
                <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', opacity: 0.7 }}>Quick capture thought</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}