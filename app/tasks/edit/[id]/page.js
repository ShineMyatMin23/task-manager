'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'

function toLocalDatetime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function EditTaskPage() {
  const router = useRouter()
  const params = useParams()
  const id = params?.id
  const [form, setForm] = useState({ title: '', description: '', status: 'Pending', startDate: '', endDate: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { if (id) fetchTask() }, [id])

  async function fetchTask() {
    try {
      const res = await fetch(`/api/tasks/${id}`)
      if (!res.ok) throw new Error('Not found')
      const data = await res.json()
      setForm({
        title: data.title,
        description: data.description || '',
        status: data.status,
        startDate: toLocalDatetime(data.startDate),
        endDate: toLocalDatetime(data.endDate),
      })
    } catch { setError('Could not load task.') }
    finally { setLoading(false) }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.title.trim()) { setError('Title is required!'); return }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError('End date cannot be before start date!'); return
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
          endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
        })
      })
      if (res.ok) router.push('/tasks')
      else throw new Error('Failed')
    } catch { setError('Failed to update task.'); setSaving(false) }
  }

  if (loading) return <div className="loading">Loading task...</div>

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <h1>Edit Task</h1>
          <p>Update the details of your task.</p>
        </div>
        <Link href="/tasks">
          <button className="btn btn-outline">← Back</button>
        </Link>
      </div>

      <div className="form-card" style={{ maxWidth: '640px' }}>
        {error && <div className="error-msg">⚠️ {error}</div>}
        <div className="form-group">
          <label>Task Title *</label>
          <input name="title" placeholder="e.g. Complete lab report" value={form.title} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea name="description" placeholder="Add more details..." value={form.description} onChange={handleChange} rows={3} />
        </div>
        <div className="form-group">
          <label>Status</label>
          <select name="status" value={form.status} onChange={handleChange}>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Done</option>
          </select>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label>Start Date & Time</label>
            <input type="datetime-local" name="startDate" value={form.startDate} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Deadline</label>
            <input type="datetime-local" name="endDate" value={form.endDate} onChange={handleChange} />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <Link href="/tasks">
            <button className="btn btn-outline">Cancel</button>
          </Link>
        </div>
      </div>
    </>
  )
}