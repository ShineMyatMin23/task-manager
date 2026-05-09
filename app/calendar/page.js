'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}

export default function CalendarPage() {
  const today = new Date()
  const [current, setCurrent] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const [tasks, setTasks] = useState([])
  const [selectedDay, setSelectedDay] = useState(null)

  useEffect(() => { fetchTasks() }, [])

  async function fetchTasks() {
    const res = await fetch('/api/tasks')
    const data = await res.json()
    if (Array.isArray(data)) setTasks(data)
  }

  function prevMonth() {
    setCurrent(c => {
      if (c.month === 0) return { year: c.year - 1, month: 11 }
      return { year: c.year, month: c.month - 1 }
    })
    setSelectedDay(null)
  }

  function nextMonth() {
    setCurrent(c => {
      if (c.month === 11) return { year: c.year + 1, month: 0 }
      return { year: c.year, month: c.month + 1 }
    })
    setSelectedDay(null)
  }

  function getTasksForDay(day) {
    return tasks.filter(t => {
      if (!t.startDate && !t.endDate) return false
      const start = t.startDate ? new Date(t.startDate) : null
      const end = t.endDate ? new Date(t.endDate) : null
      const check = (d) => d && d.getFullYear() === current.year && d.getMonth() === current.month && d.getDate() === day
      return check(start) || check(end)
    })
  }

  function getUpcomingTasks() {
    const now = new Date()
    return tasks
      .filter(t => t.endDate && new Date(t.endDate) >= now && t.status !== 'Done')
      .sort((a, b) => new Date(a.endDate) - new Date(b.endDate))
      .slice(0, 5)
  }

  function getTasksThisMonth() {
    return tasks.filter(t => {
      const d = t.endDate ? new Date(t.endDate) : null
      return d && d.getFullYear() === current.year && d.getMonth() === current.month
    }).length
  }

  const daysInMonth = getDaysInMonth(current.year, current.month)
  const firstDay = getFirstDayOfMonth(current.year, current.month)
  const selectedTasks = selectedDay ? getTasksForDay(selectedDay) : []
  const upcoming = getUpcomingTasks()

  function statusColor(status) {
    if (status === 'Done') return '#16a34a'
    if (status === 'In Progress') return '#2563eb'
    return '#f59e0b'
  }

  function statusBg(status) {
    if (status === 'Done') return '#dcfce7'
    if (status === 'In Progress') return '#dbeafe'
    return '#fef9c3'
  }

  return (
    <>
      <div className="topbar">
        <div className="topbar-title">
          <h1>Calendar</h1>
          <p>You have {getTasksThisMonth()} task{getTasksThisMonth() !== 1 ? 's' : ''} due this month</p>
        </div>
        <Link href="/tasks/new">
          <button className="btn btn-primary">+ New Task</button>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem' }}>

        {/* Calendar */}
        <div className="section-card">
          {/* Month Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <button onClick={prevMonth} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', cursor: 'pointer', color: 'var(--muted)', fontSize: '1rem' }}>‹</button>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>
              {MONTHS[current.month]} {current.year}
            </h2>
            <button onClick={nextMonth} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.4rem 0.75rem', cursor: 'pointer', color: 'var(--muted)', fontSize: '1rem' }}>›</button>
          </div>

          {/* Day Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '0.5rem' }}>
            {DAYS.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', padding: '0.4rem 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {/* Empty cells */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} style={{ minHeight: '100px', border: '1px solid var(--border)', borderRadius: '8px', background: '#fafafa' }} />
            ))}

            {/* Day cells */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const dayTasks = getTasksForDay(day)
              const isToday = today.getDate() === day && today.getMonth() === current.month && today.getFullYear() === current.year
              const isSelected = selectedDay === day

              return (
                <div
                  key={day}
                  onClick={() => setSelectedDay(isSelected ? null : day)}
                  style={{
                    minHeight: '100px',
                    padding: '0.5rem 0.4rem',
                    borderRadius: '8px',
                    border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                    background: isSelected ? 'var(--primary-bg)' : isToday ? '#f0fdf4' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    overflow: 'hidden'
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f8fafc' }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = isToday ? '#f0fdf4' : 'white' }}
                >
                  {/* Day number */}
                  <div style={{
                    width: '24px', height: '24px', borderRadius: '50%',
                    background: isToday ? 'var(--primary)' : 'transparent',
                    color: isToday ? 'white' : isSelected ? 'var(--primary)' : '#374151',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.78rem', fontWeight: isToday || isSelected ? 700 : 500,
                    marginBottom: '0.35rem'
                  }}>
                    {day}
                  </div>

                  {/* Task pills */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    {dayTasks.slice(0, 3).map(task => (
                      <div key={task.id} style={{
                        fontSize: '0.67rem',
                        fontWeight: 600,
                        background: statusBg(task.status),
                        color: statusColor(task.status),
                        borderLeft: `3px solid ${statusColor(task.status)}`,
                        borderRadius: '3px',
                        padding: '2px 5px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        lineHeight: '1.4'
                      }}>
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div style={{
                        fontSize: '0.65rem', color: 'var(--primary)',
                        fontWeight: 600, paddingLeft: '2px'
                      }}>
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Selected Day Tasks */}
          {selectedDay && (
            <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text)' }}>
                📅 {MONTHS[current.month]} {selectedDay} — {selectedTasks.length} task{selectedTasks.length !== 1 ? 's' : ''}
              </h3>
              {selectedTasks.length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>No tasks on this day.</p>
              ) : (
                selectedTasks.map(task => (
                  <div key={task.id} style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.75rem', borderRadius: '8px',
                    background: 'var(--bg)', marginBottom: '0.5rem'
                  }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: statusColor(task.status), flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{task.title}</div>
                      {task.startDate && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                          🕐 {new Date(task.startDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          {task.endDate && ` → ${new Date(task.endDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`}
                        </div>
                      )}
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, background: statusBg(task.status), color: statusColor(task.status), padding: '0.2rem 0.6rem', borderRadius: '999px' }}>
                      {task.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Upcoming This Week */}
          <div className="section-card">
            <div className="section-header">
              <h2>⏰ Upcoming</h2>
            </div>
            {upcoming.length === 0 ? (
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>No upcoming deadlines.</p>
            ) : (
              upcoming.map(task => {
                const d = new Date(task.endDate)
                const isOverdue = d < today
                return (
                  <div key={task.id} style={{
                    borderLeft: `3px solid ${isOverdue ? '#ef4444' : statusColor(task.status)}`,
                    paddingLeft: '0.75rem', marginBottom: '1rem'
                  }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '0.2rem' }}>
                      {isOverdue ? '⚠️ OVERDUE' : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.2rem' }}>{task.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, background: statusBg(task.status), color: statusColor(task.status), padding: '0.15rem 0.5rem', borderRadius: '999px' }}>
                        {task.status}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                        {d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
            <Link href="/tasks/new">
              <button className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                + Schedule Task
              </button>
            </Link>
          </div>

          {/* Legend */}
          <div className="section-card">
            <div className="section-header"><h2>🏷️ Legend</h2></div>
            {[['Pending', '#f59e0b', '#fef9c3'], ['In Progress', '#2563eb', '#dbeafe'], ['Done', '#16a34a', '#dcfce7']].map(([label, color, bg]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: bg, border: `2px solid ${color}` }} />
                <span style={{ fontSize: '0.82rem', color: 'var(--muted)', fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}