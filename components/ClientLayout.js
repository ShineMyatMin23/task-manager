'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

export default function ClientLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, status } = useSession()

  const isAuthPage = pathname === '/login' || pathname === '/register'

  useEffect(() => {
    if (!isAuthPage && status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, isAuthPage, router])

  if (isAuthPage) return <>{children}</>
  if (!isAuthPage && status === 'unauthenticated') return null

  if (status === 'loading') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', color: '#64748b' }}>
        Loading...
      </div>
    )
  }

  const navLinks = [
    { href: '/', icon: '🏠', label: 'Dashboard' },
    { href: '/tasks', icon: '✅', label: 'My Tasks' },
    { href: '/calendar', icon: '📅', label: 'Calendar' },
    { href: '/notes', icon: '📝', label: 'Notes' },
  ]

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <Link href="/" className="sidebar-brand">📋 TaskFlow</Link>
        <p className="sidebar-subtitle">Task Planner</p>

        {/* User info */}
        <div style={{
          background: '#f0faf4', borderRadius: '10px',
          padding: '0.75rem', marginBottom: '1rem',
          display: 'flex', alignItems: 'center', gap: '0.6rem'
        }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%',
            background: '#1a5c38', color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.9rem', fontWeight: 700, flexShrink: 0
          }}>
            {session?.user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1a202c', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {session?.user?.name}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {session?.user?.email}
            </div>
          </div>
        </div>

        <Link href="/tasks/new" className="sidebar-new-btn">+ New Task</Link>

        <nav className="sidebar-nav">
          {navLinks.map(({ href, icon, label }) => (
            <Link
              key={href}
              href={href}
              className={`sidebar-link ${pathname === href ? 'active' : ''}`}
            >
              <span className="sidebar-icon">{icon}</span> {label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="sidebar-link"
            style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <span className="sidebar-icon">🚪</span> Logout
          </button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  )
}