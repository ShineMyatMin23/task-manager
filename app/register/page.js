'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) { setError('Name is required.'); return }
    if (!form.email.trim()) { setError('Email is required.'); return }
    if (!form.password.trim()) { setError('Password is required.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return }

    setLoading(true)
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password })
    })
    const data = await res.json()

    if (res.ok) {
      setSuccess('Account created! Redirecting to login...')
      setTimeout(() => router.push('/login'), 1500)
    } else {
      setError(data.error || 'Failed to create account.')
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

  const labelStyle = {
    display: 'block', fontSize: '0.8rem',
    fontWeight: 600, color: '#64748b', marginBottom: '0.4rem'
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
          Create an Account
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', textAlign: 'center', marginBottom: '2rem' }}>
          Sign up to start managing your tasks.
        </p>

        {error && (
          <div style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#ef4444', padding: '0.7rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div style={{ background: '#dcfce7', border: '1px solid #bbf7d0', color: '#166534', padding: '0.7rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            ✅ {success}
          </div>
        )}

        <div style={{ marginBottom: '1.1rem' }}>
          <label style={labelStyle}>Full Name</label>
          <input name="name" placeholder="John Doe" value={form.name} onChange={handleChange} style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#1a5c38'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        </div>

        <div style={{ marginBottom: '1.1rem' }}>
          <label style={labelStyle}>Email Address</label>
          <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#1a5c38'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        </div>

        <div style={{ marginBottom: '1.1rem' }}>
          <label style={labelStyle}>Password</label>
          <input name="password" type="password" placeholder="Min. 6 characters" value={form.password} onChange={handleChange} style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#1a5c38'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={labelStyle}>Confirm Password</label>
          <input name="confirm" type="password" placeholder="Re-enter password" value={form.confirm} onChange={handleChange} style={inputStyle}
            onFocus={e => e.target.style.borderColor = '#1a5c38'}
            onBlur={e => e.target.style.borderColor = '#e2e8f0'} />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: '100%', padding: '0.8rem',
            background: loading ? '#6b9e80' : '#1a5c38',
            color: 'white', border: 'none', borderRadius: '10px',
            fontSize: '0.95rem', fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', transition: 'background 0.2s'
          }}
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
      </div>

      <p style={{ marginTop: '1.5rem', fontSize: '0.875rem', color: '#64748b' }}>
        Already have an account?{' '}
        <Link href="/login" style={{ color: '#1a5c38', fontWeight: 600, textDecoration: 'none' }}>
          Sign in
        </Link>
      </p>
    </div>
  )
}