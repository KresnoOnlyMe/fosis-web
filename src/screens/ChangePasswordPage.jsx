import React, { useState } from 'react'
import {
  KeyRound,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Lock,
  ChevronRight,
  ArrowLeft
} from 'lucide-react'
import { useFosis } from '../context/FosisContext'
import { useToast } from '../context/ToastContext'

export default function ChangePasswordPage({ onNavigate, onCancel }) {
  const { activeUser, changePassword } = useFosis()
  const { success, warning, error } = useToast()

  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const [loading, setLoading] = useState(false)
  const [validationError, setValidationError] = useState('')

  // Check password match dynamically
  const isMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword

  const handleConfirmChange = (val) => {
    setConfirmPassword(val)
    if (newPassword && val && newPassword !== val) {
      setValidationError('New password confirmation does not match.')
    } else {
      setValidationError('')
    }
  }

  const handleNewChange = (val) => {
    setNewPassword(val)
    if (confirmPassword && val && val !== confirmPassword) {
      setValidationError('New password confirmation does not match.')
    } else {
      setValidationError('')
    }
  }

  const handleReset = () => {
    setOldPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setValidationError('')
    if (onCancel) {
      onCancel()
    } else if (onNavigate) {
      onNavigate('dashboard')
    }
  }

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()

    if (!oldPassword.trim()) {
      setValidationError('Please enter your current password first.')
      warning('Please enter your current password.')
      return
    }

    if (!newPassword.trim()) {
      setValidationError('Please enter your new password first.')
      warning('Please enter your new password.')
      return
    }

    if (newPassword.trim().length < 6) {
      setValidationError('New password must be at least 6 characters long.')
      warning('New password must be at least 6 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setValidationError('New password confirmation does not match.')
      warning('New password confirmation does not match.')
      return
    }

    setValidationError('')
    setLoading(true)

    try {
      const res = await changePassword(oldPassword, newPassword, confirmPassword)
      success(res?.message || 'Password updated successfully.')
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      // Return to dashboard after successful update
      setTimeout(() => {
        if (onNavigate) onNavigate('dashboard')
      }, 1000)
    } catch (err) {
      const msg = err.message || 'Failed to update password. Please verify your current password.'
      setValidationError(msg)
      warning(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="page change-password-page"
      style={{
        padding: '24px',
        maxWidth: 1040,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 20
      }}
    >
      {/* 1. Header Halaman dengan Aksen Garis Vertikal & Breadcrumb */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 16,
          borderBottom: '1px solid #E2E8F0'
        }}
      >
        {/* Left: Judul dengan Aksen Garis Vertikal di Kiri */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 5,
              height: 38,
              borderRadius: 4,
              background: 'linear-gradient(180deg, #1E3A8A 0%, #2563EB 100%)',
              flexShrink: 0
            }}
          />
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 900,
                color: '#0F172A',
                letterSpacing: '-0.02em',
                lineHeight: 1.2
              }}
            >
              Change Password
            </h1>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 3 }}>
              Update your account password to maintain secure access to the FOSIS operational system
            </div>
          </div>
        </div>

        {/* Right: Breadcrumb Home / Change Password / Form */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            fontWeight: 600,
            color: '#64748B',
            background: '#F8FAFC',
            padding: '6px 14px',
            borderRadius: 8,
            border: '1px solid #E2E8F0'
          }}
        >
          <span
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{ cursor: 'pointer', color: '#2563EB' }}
          >
            Home
          </span>
          <ChevronRight size={13} color="#94A3B8" />
          <span style={{ color: '#475569' }}>Change Password</span>
          <ChevronRight size={13} color="#94A3B8" />
          <span style={{ color: '#0F172A', fontWeight: 700 }}>Form</span>
        </div>
      </div>

      {/* 2. Card Utama dengan Border Atas Beraksen Biru / Amber (Zero-Red) */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          borderTop: '4px solid #2563EB',
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)',
          overflow: 'hidden'
        }}
      >
        {/* Card Header Sub-Judul */}
        <div
          style={{
            padding: '16px 24px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: '#EFF6FF',
                color: '#2563EB',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <KeyRound size={17} />
            </div>
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 900,
                  color: '#1E3A8A',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase'
                }}
              >
                CHANGE PASSWORD FORM
              </div>
              <div style={{ fontSize: 11, color: '#64748B', marginTop: 1 }}>
                Registered Account:{' '}
                <strong>{activeUser?.name || 'FOSIS Staff'}</strong> ({activeUser?.role || 'Operational Staff'})
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 6,
              background: '#F0FDF4',
              color: '#166534',
              border: '1px solid #BBF7D0'
            }}
          >
            <ShieldCheck size={14} color="#16A34A" />
            <span>BCRYPT Encrypted Standard</span>
          </div>
        </div>

        {/* Card Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Mismatch / Backend Validation Alert in Amber / Yellow (Zero-Red) */}
          {validationError && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 10,
                background: '#FEF3C7',
                border: '1px solid #FCD34D',
                color: '#92400E',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 12.5,
                fontWeight: 600
              }}
            >
              <AlertTriangle size={18} color="#D97706" style={{ flexShrink: 0 }} />
              <span>{validationError}</span>
            </div>
          )}

          {/* Grid 3 Kolom Input Wajib */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 18
            }}
          >
            {/* 1. Masukkan Password Lama */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#334155'
                }}
              >
                Current Password <span style={{ color: '#D97706', fontWeight: 900 }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showOld ? 'text' : 'password'}
                  value={oldPassword}
                  onChange={(e) => {
                    setOldPassword(e.target.value)
                    setValidationError('')
                  }}
                  required
                  placeholder="Enter current password"
                  style={{
                    width: '100%',
                    height: 42,
                    padding: '0 40px 0 12px',
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: 13,
                    color: '#0F172A',
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#CBD5E1')}
                />
                <button
                  type="button"
                  onClick={() => setShowOld(!showOld)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    background: 'transparent',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'grid',
                    placeItems: 'center'
                  }}
                  title={showOld ? 'Hide password' : 'Show password'}
                >
                  {showOld ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span style={{ fontSize: 11, color: '#94A3B8' }}>
                Enter your current PIN or password
              </span>
            </div>

            {/* 2. New Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#334155'
                }}
              >
                New Password <span style={{ color: '#D97706', fontWeight: 900 }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => handleNewChange(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Enter new password"
                  style={{
                    width: '100%',
                    height: 42,
                    padding: '0 40px 0 12px',
                    borderRadius: 8,
                    border: '1px solid #CBD5E1',
                    background: '#FFFFFF',
                    fontSize: 13,
                    color: '#0F172A',
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = '#CBD5E1')}
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    background: 'transparent',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'grid',
                    placeItems: 'center'
                  }}
                  title={showNew ? 'Hide password' : 'Show password'}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <span style={{ fontSize: 11, color: '#94A3B8' }}>
                Minimum 6 characters (letters and/or numbers)
              </span>
            </div>

            {/* 3. Confirm New Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#334155'
                }}
              >
                Confirm New Password <span style={{ color: '#D97706', fontWeight: 900 }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => handleConfirmChange(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  style={{
                    width: '100%',
                    height: 42,
                    padding: '0 40px 0 12px',
                    borderRadius: 8,
                    border: `1px solid ${isMismatch ? '#F59E0B' : '#CBD5E1'}`,
                    background: isMismatch ? '#FFFBEB' : '#FFFFFF',
                    fontSize: 13,
                    color: '#0F172A',
                    outline: 'none',
                    transition: 'border-color 0.15s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = isMismatch ? '#F59E0B' : '#2563EB')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = isMismatch ? '#F59E0B' : '#CBD5E1')}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    background: 'transparent',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'grid',
                    placeItems: 'center'
                  }}
                  title={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {isMismatch ? (
                <span style={{ fontSize: 11, fontWeight: 700, color: '#D97706' }}>
                  New password confirmation does not match
                </span>
              ) : (
                <span style={{ fontSize: 11, color: '#94A3B8' }}>
                  Re-enter the exact same new password
                </span>
              )}
            </div>
          </div>

          {/* Garis Pemisah Tipis */}
          <div style={{ margin: '10px 0', borderTop: '1px solid #F1F5F9' }} />

          {/* 2 Tombol Aksi di Bawah Form */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: 12,
              flexWrap: 'wrap'
            }}
          >
            {/* Tombol Batal (warna abu-abu / outline) */}
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              style={{
                height: 42,
                padding: '0 20px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontSize: 13,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.background = '#F8FAFC')}
              onMouseLeave={(e) => !loading && (e.currentTarget.style.background = '#FFFFFF')}
            >
              <RotateCcw size={15} />
              <span>Cancel</span>
            </button>

            {/* Save Button */}
            <button
              type="submit"
              disabled={loading || Boolean(isMismatch) || !oldPassword || !newPassword || !confirmPassword}
              style={{
                height: 42,
                padding: '0 24px',
                borderRadius: 8,
                border: 'none',
                background: loading || Boolean(isMismatch) || !oldPassword || !newPassword || !confirmPassword ? '#93C5FD' : '#2563EB',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                cursor: loading || Boolean(isMismatch) || !oldPassword || !newPassword || !confirmPassword ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.35)',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                if (!loading && !isMismatch && oldPassword && newPassword && confirmPassword) {
                  e.currentTarget.style.background = '#1D4ED8'
                }
              }}
              onMouseLeave={(e) => {
                if (!loading && !isMismatch && oldPassword && newPassword && confirmPassword) {
                  e.currentTarget.style.background = '#2563EB'
                }
              }}
            >
              <Save size={16} />
              <span>{loading ? 'Saving...' : 'Save'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
