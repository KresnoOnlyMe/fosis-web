import React, { useState } from 'react'
import {
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  User,
  Activity,
  FileCheck,
  Truck,
  Lock
} from 'lucide-react'
import { authService } from '../services/authService'

export default function LoginPage({ onLoginSuccess }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()

    const cleanId = identifier.trim()
    const cleanPw = password.trim()

    if (!cleanId) {
      setError('Username or Email is required.')
      return
    }

    if (!cleanPw) {
      setError('PIN / Access Key is required.')
      return
    }

    setError('')
    setLoading(true)

    try {
      await new Promise((r) => setTimeout(r, 250))
      const user = await authService.login(cleanId, cleanPw, true)
      onLoginSuccess?.(user)
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please verify your username and PIN.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fosis-login-page"
      style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        overflowX: 'hidden',
        overflowY: 'auto',
        background: `linear-gradient(rgba(11, 35, 84, 0.85), rgba(15, 23, 42, 0.92)), url('/assets/login-technician.jpg') center/cover no-repeat fixed`,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      }}
    >
      {/* LEFT 58% ENTERPRISE IDENTITY & TECHNICIAN VISUAL PANEL */}
      <section
        className="fosis-login-left"
        style={{
          flex: '1 1 58%',
          background: 'transparent',
          padding: '48px 56px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#FFFFFF',
          position: 'relative'
        }}
      >
        <div>
          {/* Official Logo & Company Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
            <img
              src="/assets/fosis-icon.png"
              alt="FOSIS"
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                objectFit: 'cover',
                background: 'transparent',
                overflow: 'hidden',
                flexShrink: 0,
                boxShadow: '0 4px 14px rgba(0, 0, 0, 0.35)'
              }}
            />
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 8,
                background: 'rgba(255, 255, 255, 0.12)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                fontSize: 11,
                fontWeight: 700,
                color: '#93C5FD',
                letterSpacing: '0.4px'
              }}
            >
              <ShieldCheck size={14} color="#60A5FA" />
              <span>PT NAP INFO LINTAS NUSA</span>
            </div>
          </div>

          <h1 style={{ margin: 0, fontSize: 32, fontWeight: 900, lineHeight: 1.25, color: '#FFFFFF', letterSpacing: '-0.5px' }}>
            Field Operation Support &amp; Integrated System
          </h1>

          <p style={{ fontSize: 13.5, color: '#CBD5E1', lineHeight: 1.6, maxWidth: 520, marginTop: 14 }}>
            Pusat operasional terintegrasi pemantauan tiket gangguan fiber optik, pemeliharaan preventif, perizinan kerja (SIK), pelacakan armada armada lapangan, dan rantai otorisasi bertingkat.
          </p>

          {/* 3 Operational Pillars */}
          <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 520 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'rgba(37, 99, 235, 0.25)',
                  border: '1px solid rgba(96, 165, 250, 0.35)',
                  color: '#60A5FA',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0
                }}
              >
                <Activity size={18} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#F1F5F9' }}>
                  Incident &amp; SLA Compliance Tracking
                </div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2, lineHeight: 1.45 }}>
                  Monitoring real-time MTTR, titik putus FO, redaman kabel, dan indikator SLA tanpa toleransi risiko.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'rgba(16, 185, 129, 0.25)',
                  border: '1px solid rgba(52, 211, 153, 0.35)',
                  color: '#34D399',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0
                }}
              >
                <FileCheck size={18} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#F1F5F9' }}>
                  Rantai Otorisasi 4-Tier &amp; Work Permits (SIK)
                </div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2, lineHeight: 1.45 }}>
                  Validasi digital berjenjang dari Field Engineer, IC Leader, Admin Operasional, hingga Dept. Head.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: 'rgba(245, 158, 11, 0.25)',
                  border: '1px solid rgba(251, 191, 36, 0.35)',
                  color: '#FBBF24',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0
                }}
              >
                <Truck size={18} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#F1F5F9' }}>
                  Fleet Logistics &amp; Live Radar GPS
                </div>
                <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 2, lineHeight: 1.45 }}>
                  Pelacakan armada darat, serah-terima peminjaman, serta status BBM dan odometer real-time.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ fontSize: 11, color: '#94A3B8', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: 16 }}>
         &bull; Secured Enterprise Network Operations &bull; Hak Cipta Dilindungi Muhammad Kresno Nur Hidayat
        </div>
      </section>

      {/* RIGHT 42% ENTERPRISE LOGIN FORM */}
      <section
        className="fosis-login-right"
        style={{
          flex: '0 1 42%',
          background: 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '36px 28px',
          overflowY: 'auto'
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 400,
            padding: '36px 30px',
            borderRadius: 18,
            background: '#FFFFFF',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.45)'
          }}
        >
          {/* Header Mobile / Brand */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <img
              src="/assets/fosis-icon.png"
              alt="FOSIS"
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                objectFit: 'cover',
                background: 'transparent',
                overflow: 'hidden',
                marginBottom: 12,
                boxShadow: '0 4px 14px rgba(11, 35, 84, 0.25)'
              }}
            />
            <h2 style={{ fontSize: 20, fontWeight: 900, color: '#0F172A', margin: '0 0 6px 0', letterSpacing: '-0.3px' }}>
              Sign In to FOSIS Portal
            </h2>
            <p style={{ fontSize: 12.5, color: '#64748B', margin: 0 }}>
              Enter your official operational staff credentials.
            </p>
          </div>

          {/* Semantic Error Alert (Zero-Red Policy: Amber/Yellow Tone) */}
          {error && (
            <div
              style={{
                borderRadius: 10,
                background: '#FEF3C7',
                border: '1px solid #FDE68A',
                padding: '10px 14px',
                fontSize: 12,
                color: '#B45309',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                marginBottom: 18
              }}
            >
              <AlertCircle size={16} color="#D97706" style={{ flexShrink: 0 }} />
              <span style={{ fontWeight: 600 }}>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label
                htmlFor="login-identifier"
                style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#334155',
                  marginBottom: 6
                }}
              >
                Staff Username / Email
              </label>
              <div
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: 10,
                  height: 44,
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'border-color 0.15s ease'
                }}
              >
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  required
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter staff username or email..."
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    fontSize: 12.5,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
                <User size={16} color="#94A3B8" style={{ flexShrink: 0, marginLeft: 6 }} />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                style={{
                  display: 'block',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#334155',
                  marginBottom: 6
                }}
              >
                PIN / Access Key
              </label>
              <div
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  borderRadius: 10,
                  height: 44,
                  padding: '0 12px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter access PIN / password..."
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    fontSize: 12.5,
                    color: '#0F172A',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    marginLeft: 6
                  }}
                  aria-label={showPassword ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: 8,
                height: 44,
                borderRadius: 10,
                border: 'none',
                background: '#1E3A8A',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                cursor: loading ? 'wait' : 'pointer',
                boxShadow: '0 4px 12px rgba(30, 58, 138, 0.25)',
                transition: 'background 0.15s ease'
              }}
            >
              <span>{loading ? 'Validating Credentials...' : 'Sign In to Operational Portal'}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid #F1F5F9', textAlign: 'center', fontSize: 11, color: '#64748B' }}>
            Restricted Access &bull; SSL-Encrypted Session
          </div>
        </div>
      </section>
    </div>
  )
}
