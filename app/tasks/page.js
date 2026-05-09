'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const STATUS_NEXT = { 'Pending': 'In Progress', 'In Progress': 'Done', 'Done': null }

function formatDuration(start, end) {
  if (!start || !end) return null
  const ms = new Date(end) - new Date(start)
  if (ms <= 0) return null
  const mins = Math.floor(ms / 60000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days}d ${hours % 24}h`
  if (hours > 0) return `${hours}h ${mins % 60}m`
  return `${mins}m`
}

function formatDate(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')
  const router = useRouter()

  useEffect(() => { fetchTasks() }, [])

  async function fetchTasks() {
    const res = await fetch('/api/tasks')
    const data = await res.json()
    setTasks(data)
    setLoading(false)
  }

  async function deleteTask(id) {
    if (!confirm('Delete this task?')) return
    const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    if (res.ok) fetchTasks()
    else alert('Failed to delete task.')
  }

  async function updateStatus(task) {
    const next = STATUS_NEXT[task.status]
    if (!next) return
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, status: next })
    })
    if (res.ok) fetchTasks()
  }

  const filtered = filter === 'All' ? tasks : tasks.filter(t => t.status === filter)

  if (loading) return (
    <div className="loading">Loading tasks...</div>
  )

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <h1>My Tasks</h1>
          <p>{tasks.length} task{tasks.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link href="/tasks/new">
          <button className="btn btn-primary">+ New Task</button>
        </Link>
      </div>

      <div className="filter-tabs">
        {['All', 'Pending', 'In Progress', 'Done'].map(f => (
          <button
            key={f}
            className={`filter-tab ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
            <span style={{ marginLeft: '0.3rem', opacity: 0.7 }}>
              ({f === 'All' ? tasks.length : tasks.filter(t => t.status === f).length})
            </span>
          </button>
        ))}
      </div>

      <div className="section-card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No tasks found.</p>
            <Link href="/tasks/new">
              <button className="btn btn-primary">Create your first task</button>
            </Link>
          </div>
        ) : (
          filtered.map(task => (
            <div className="task-item" key={task.id}>
              <div
                className={`task-circle ${task.status === 'Done' ? 'done' : ''}`}
                onClick={() => updateStatus(task)}
                title={STATUS_NEXT[task.status] ? `Mark as ${STATUS_NEXT[task.status]}` : 'Completed'}
              />
              <div className="task-info">
                <div className={`task-title ${task.status === 'Done' ? 'done-text' : ''}`}>
                  {task.title}
                </div>
                {task.description && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.3rem' }}>{task.description}</p>
                )}
                <div className="task-meta">
                  <span className={`badge ${task.status === 'In Progress' ? 'in-progress' : task.status === 'Done' ? 'done' : 'pending'}`}>
                    {task.status}
                  </span>
                  {STATUS_NEXT[task.status] && (
                    <button
                      onClick={() => updateStatus(task)}
                      style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem', borderRadius: '999px', border: '1px solid var(--border)', background: 'transparent', color: 'var(--muted)', cursor: 'pointer' }}
                    >
                      → {STATUS_NEXT[task.status]}
                    </button>
                  )}
                </div>

                {/* Schedule */}
                {(task.startDate || task.endDate) && (
                  <div className="schedule-box">
                    {task.startDate && <span>🟢 Start: {formatDate(task.startDate)}</span>}
                    {task.endDate && <span>🔴 Deadline: {formatDate(task.endDate)}</span>}
                    {task.startDate && task.endDate && (
                      <span className="duration">
                        ⏱️ {task.status === 'Done' ? 'Time spent' : 'Duration'}: {formatDuration(task.startDate, task.endDate)}
                      </span>
                    )}
                  </div>
                )}

                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.35rem' }}>
                  Created {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </div>

              <div className="task-actions" style={{ opacity: 1 }}>
                <button className="btn btn-warning btn-sm" onClick={() => router.push(`/tasks/edit/${task.id}`)}>✏️ Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteTask(task.id)}>🗑️</button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}