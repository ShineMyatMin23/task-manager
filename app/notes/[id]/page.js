'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

const SUBJECT_COLORS = {
  'Math': '#2563eb', 'Science': '#16a34a', 'History': '#92400e',
  'English': '#7c3aed', 'Art': '#db2777', 'Psychology': '#0891b2',
  'Computer Science': '#1a5c38', 'Other': '#64748b', '': '#64748b'
}
const SUBJECT_BG = {
  'Math': '#dbeafe', 'Science': '#dcfce7', 'History': '#fef3c7',
  'English': '#ede9fe', 'Art': '#fce7f3', 'Psychology': '#e0f2fe',
  'Computer Science': '#e8f5ee', 'Other': '#f1f5f9', '': '#f1f5f9'
}

function renderContent(content) {
  if (!content) return '<p style="color:#94a3b8">No content yet.</p>'
  return content
    .replace(/^# (.+)$/gm, '<h1 style="font-size:1.5rem;font-weight:800;margin:1rem 0 0.5rem;color:#1a202c">$1</h1>')
    .replace(/^## (.+)$/gm, '<h2 style="font-size:1.2rem;font-weight:700;margin:0.9rem 0 0.4rem;color:#1a202c">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li style="margin-left:1.5rem;margin-bottom:0.25rem">$1</li>')
    .replace(/^\d+\. (.+)$/gm, '<li style="margin-left:1.5rem;margin-bottom:0.25rem;list-style-type:decimal">$1</li>')
    .replace(/\n/g, '<br/>')
}

export default function NoteViewPage() {
  const router = useRouter()
  const { id } = useParams()
  const [note, setNote] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { if (id) fetchNote() }, [id])

  async function fetchNote() {
    const res = await fetch(`/api/notes/${id}`)
    const data = await res.json()
    setNote(data)
    setLoading(false)
  }

  async function deleteNote() {
    if (!confirm('Delete this note?')) return
    await fetch(`/api/notes/${id}`, { method: 'DELETE' })
    router.push('/notes')
  }

  if (loading) return <div className="loading">Loading note...</div>
  if (!note || note.error) return (
    <div className="empty-state">
      <div className="empty-icon">📭</div>
      <p>Note not found.</p>
      <Link href="/notes"><button className="btn btn-primary">Back to Notes</button></Link>
    </div>
  )

  const wordCount = (note.content || '').trim().split(/\s+/).filter(Boolean).length
  const readTime = Math.max(1, Math.ceil(wordCount / 200))
  const tagList = note.tags ? note.tags.split(',').map(t => t.trim()).filter(Boolean) : []

  return (
    <>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.82rem', color: 'var(--muted)' }}>
        <Link href="/notes" style={{ color: 'var(--muted)', textDecoration: 'none' }}>Notes</Link>
        <span>›</span>
        {note.subject && <><span style={{ color: 'var(--muted)' }}>{note.subject}</span><span>›</span></>}
        <span style={{ color: 'var(--text)', fontWeight: 600 }}>{note.title}</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => router.push(`/notes/${id}/edit`)} className="btn btn-warning btn-sm">✏️ Edit</button>
          <button onClick={deleteNote} className="btn btn-danger btn-sm">🗑️ Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: '1.5rem' }}>

        {/* Note Content */}
        <div className="section-card">
          {/* Title */}
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.75rem', lineHeight: 1.2 }}>
            {note.title}
          </h1>

          {/* Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            {note.subject && (
              <span style={{
                background: SUBJECT_BG[note.subject] || '#f1f5f9',
                color: SUBJECT_COLORS[note.subject] || '#64748b',
                fontSize: '0.75rem', fontWeight: 700,
                padding: '0.25rem 0.75rem', borderRadius: '999px'
              }}>
                {note.subject}
              </span>
            )}
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              📅 Created {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              ⏱️ {readTime} min read
            </span>
            {tagList.map(tag => (
              <span key={tag} style={{
                background: '#f1f5f9', color: 'var(--muted)',
                fontSize: '0.72rem', padding: '0.15rem 0.5rem',
                borderRadius: '999px', fontWeight: 600
              }}>#{tag}</span>
            ))}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', marginBottom: '1.5rem' }} />

          {/* Content */}
          <div
            style={{ fontSize: '0.95rem', lineHeight: 1.8, color: '#374151' }}
            dangerouslySetInnerHTML={{ __html: renderContent(note.content) }}
          />
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="section-card">
            <div className="section-header"><h2>📋 Note Info</h2></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.82rem' }}>
              <div>
                <div style={{ color: 'var(--muted)', marginBottom: '0.2rem' }}>Subject</div>
                <div style={{ fontWeight: 600 }}>{note.subject || '—'}</div>
              </div>
              <div>
                <div style={{ color: 'var(--muted)', marginBottom: '0.2rem' }}>Words</div>
                <div style={{ fontWeight: 600 }}>{wordCount}</div>
              </div>
              <div>
                <div style={{ color: 'var(--muted)', marginBottom: '0.2rem' }}>Read Time</div>
                <div style={{ fontWeight: 600 }}>{readTime} min</div>
              </div>
              <div>
                <div style={{ color: 'var(--muted)', marginBottom: '0.2rem' }}>Last Updated</div>
                <div style={{ fontWeight: 600 }}>{new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
              </div>
            </div>
          </div>

          {tagList.length > 0 && (
            <div className="section-card">
              <div className="section-header"><h2>🏷️ Tags</h2></div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {tagList.map(tag => (
                  <span key={tag} style={{
                    background: 'var(--primary-bg)', color: 'var(--primary)',
                    fontSize: '0.75rem', fontWeight: 600,
                    padding: '0.25rem 0.6rem', borderRadius: '999px'
                  }}>#{tag}</span>
                ))}
              </div>
            </div>
          )}

          <button onClick={() => router.push(`/notes/${id}/edit`)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
            ✏️ Edit Note
          </button>
          <Link href="/notes">
            <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>← Back to Library</button>
          </Link>
        </div>
      </div>
    </>
  )
}