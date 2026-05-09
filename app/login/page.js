'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm({ ...form, [e.target.name]: val })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.email.trim()) { setError('Email is required.'); return }
    if (!form.password.trim()) { setError('Password is required.'); return }
    setLoading(true)

    const result = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    })

    if (result?.ok) {
      router.push('/')
      router.refresh()
    } else {
      setError('Invalid email or password.')
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '0.7rem 0.9rem',
    border: '1px solid #e2e8f0', borderRadius: '8px',
    fontSize: '0.92rem', outline: 'none',
    background: '#f8fafc', color: '#1a202c',
    fontFamily: 'inherit', transition: 'border-color 0.2s'
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0faf4 0%, #e8f5ee 50%, #f4f6f8 100%)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '1rem', fontFamily: "'Segoe UI', system-ui, sans-serif"
    }}>

      {/* Logo */}
      <div style={{ marginBottom: '1.75rem', textAlign: 'center' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>📋</div>
        <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1a5c38' }}>TaskFlow</div>
      </div>

      {/* Card */}
      <div style={{
        background: 'white', borderRadius: '16px',
        padding: '2.5rem', width: '100%', maxWidth: '420px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        border: '1px solid #e2e8f0'
      }}>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1a202c', marginBottom: '0.35rem', textAlign: 'center' }}>
          Welcome Back
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', textAlign: 'center', marginBottom: '2rem' }}>
          Sign in to continue your session.
        </p>

        {error && (
          <div style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#ef4444', padding: '0.7rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ marginBottom: '1.1rem' }}>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#64748b', marginBottom: '0.4rem' }}>
            Email Address
          </label>
          <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#1a5c38'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        </div>

        <div style={{ marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>Password</label>
            <a href="#" style={{ fontSize: '0.78rem', color: '#1a5c38', textDecoration: 'none', fontWeight: 500 }}>
              Forgot password?
            </a>
          </div>
          <input name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#1a5c38'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <input type="checkbox" name="remember" id="remember" checked={form.remember} onChange={handleChange}
            style={{ accentColor: '#1a5c38', width: '15px', height: '15px', cursor: 'pointer' }} />
          <label htmlFor="remember" style={{ fontSize: '0.85rem', color: '#64748b', cursor: 'pointer' }}>
            Remember me
          </label>
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', padding: '0.8rem',
          background: loading ? '#6b9e80' : '#1a5c38',
          color: 'white', border: 'none', borderRadius: '10px',
          fontSize: '0.95rem', fontWeight: 700,
          cursor: loading ? 'not-allowed' : 'pointer',
          transition: 'background 0.2s', marginBottom: '1.25rem',
          fontFamily: 'inherit'
        }}>
          {loading ? 'Signing in...' : 'Login'}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>OR</span>
          <div style={{ flex: 1, height: '1px', background: '#e2e8f0' }} />
        </div>

        <button style={{
          width: '100%', padding: '0.7rem', background: 'white',
          border: '1px solid #e2e8f0', borderRadius: '10px',
          fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          gap: '0.6rem', color: '#1a202c', fontFamily: 'inherit'
        }}>
          <span>🌐</span> Continue with Google
        </button>
      </div>

      <p style={{ marginTop: '1.5rem', fontSize: '0.875rem', color: '#64748b' }}>
        Don't have an account?{' '}
        <Link href="/register" style={{ color: '#1a5c38', fontWeight: 600, textDecoration: 'none' }}>
          Create an account
        </Link>
      </p>
    </div>
  )
}