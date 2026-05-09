'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const STATUS_NEXT = { 'Pending': 'In Progress', 'In Progress': 'Done', 'Done': null }

function formatTime(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

function formatDate(iso) {
  if (!iso) return null
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function Home() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => { fetchTasks() }, [])

  async function fetchTasks() {
    const res = await fetch('/api/tasks')
    const data = await res.json()
    setTasks(data)
    setLoading(false)
  }

  async function updateStatus(task) {
    const next = STATUS_NEXT[task.status]
    if (!next) return
    await fetch(`/api/tasks/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...task, status: next })
    })
    fetchTasks()
  }

  async function deleteTask(id) {
    if (!confirm('Delete this task?')) return
    await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
    fetchTasks()
  }

  const pending = tasks.filter(t => t.status === 'Pending')
  const inProgress = tasks.filter(t => t.status === 'In Progress')
  const done = tasks.filter(t => t.status === 'Done')
  const upcoming = tasks.filter(t => t.endDate && t.status !== 'Done')
    .sort((a, b) => new Date(a.endDate) - new Date(b.endDate))
    .slice(0, 4)

  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <h1>{greeting} 👋</h1>
          <p>You have {pending.length + inProgress.length} task{pending.length + inProgress.length !== 1 ? 's' : ''} remaining. Keep it up!</p>
        </div>
        <Link href="/tasks/new">
          <button className="btn btn-primary">+ Add Task</button>
        </Link>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Total Tasks</div>
          <div className="stat-value primary">{tasks.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value yellow">{pending.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">In Progress</div>
          <div className="stat-value" style={{color:'#2563eb'}}>{inProgress.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value green">{done.length}</div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="content-grid">

        {/* To-Do List */}
        <div className="section-card">
          <div className="section-header">
            <h2>📋 To-Do List</h2>
            <Link href="/tasks">
              <button className="btn btn-outline btn-sm">View All</button>
            </Link>
          </div>

          {loading ? (
            <div className="loading">Loading tasks...</div>
          ) : tasks.filter(t => t.status !== 'Done').length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🎉</div>
              <p>All tasks completed!</p>
              <Link href="/tasks/new">
                <button className="btn btn-primary">Add a new task</button>
              </Link>
            </div>
          ) : (
            tasks.filter(t => t.status !== 'Done').map(task => (
              <div className="task-item" key={task.id}>
                <div
                  className={`task-circle ${task.status === 'Done' ? 'done' : ''}`}
                  onClick={() => updateStatus(task)}
                  title="Mark as next status"
                />
                <div className="task-info">
                  <div className={`task-title ${task.status === 'Done' ? 'done-text' : ''}`}>
                    {task.title}
                  </div>
                  <div className="task-meta">
                    {task.startDate && (
                      <span className="task-time">🕐 {formatTime(task.startDate)}</span>
                    )}
                    {task.endDate && (
                      <span className="task-time">→ {formatDate(task.endDate)}</span>
                    )}
                    <span className={`badge ${task.status === 'In Progress' ? 'in-progress' : 'pending'}`}>
                      {task.status}
                    </span>
                  </div>
                </div>
                <div className="task-actions">
                  <button className="btn btn-warning btn-sm" onClick={() => router.push(`/tasks/edit/${task.id}`)}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteTask(task.id)}>🗑️</button>
                </div>
              </div>
            ))
          )}

          {/* Recently Done */}
          {done.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                ✅ Recently Done
              </h3>
              {done.slice(0, 3).map(task => (
                <div className="task-item" key={task.id} style={{ opacity: 0.6 }}>
                  <div className="task-circle done" />
                  <div className="task-info">
                    <div className="task-title done-text">{task.title}</div>
                  </div>
                  <div className="task-actions">
                    <button className="btn btn-danger btn-sm" onClick={() => deleteTask(task.id)}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel - Upcoming Deadlines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="section-card">
            <div className="section-header">
              <h2>⏰ Deadlines</h2>
            </div>
            {upcoming.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>No upcoming deadlines.</p>
            ) : (
              upcoming.map(task => (
                <div className="deadline-item" key={task.id}>
                  <div className="deadline-date">
                    <div className="month">{new Date(task.endDate).toLocaleDateString('en-US', { month: 'short' })}</div>
                    <div className="day">{new Date(task.endDate).getDate()}</div>
                  </div>
                  <div className="deadline-info">
                    <div className="name">{task.title}</div>
                    <div className="sub">{formatTime(task.endDate)}</div>
                  </div>
                </div>
              ))
            )}
            <Link href="/tasks">
              <button className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}>
                View All Tasks
              </button>
            </Link>
          </div>

          {/* Weekly Progress */}
          <div className="section-card">
            <div className="section-header">
              <h2>📊 Weekly Progress</h2>
            </div>
            {tasks.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>No tasks yet.</p>
            ) : (
              <>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.25rem' }}>
                  {Math.round((done.length / tasks.length) * 100)}%
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.75rem' }}>
                  {done.length} of {tasks.length} tasks completed
                </p>
                <div style={{ background: 'var(--border)', borderRadius: '999px', height: '8px', overflow: 'hidden' }}>
                  <div style={{
                    background: 'var(--primary)',
                    height: '100%',
                    borderRadius: '999px',
                    width: `${Math.round((done.length / tasks.length) * 100)}%`,
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </>
  )
}