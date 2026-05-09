'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function NewTaskPage() {
  const router = useRouter()
  const [form, setForm] = useState({ title: '', description: '', status: 'Pending', startDate: '', endDate: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
    setLoading(true)
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        startDate: form.startDate ? new Date(form.startDate).toISOString() : null,
        endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
      })
    })
    if (res.ok) router.push('/tasks')
    else { setError('Failed to create task.'); setLoading(false) }
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <h1>Create New Task</h1>
          <p>Fill in the details below to add a new task.</p>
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
          <textarea name="description" placeholder="Add more details about this task..." value={form.description} onChange={handleChange} rows={3} />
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
          <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Creating...' : 'Create Task'}
          </button>
          <Link href="/tasks">
            <button className="btn btn-outline">Cancel</button>
          </Link>
        </div>
      </div>
    </>
  )
}