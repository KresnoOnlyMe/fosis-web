import React, { useState, useRef } from 'react'
import { X } from 'lucide-react'

function formatToIndonesianWhatsApp(rawPhone = '') {
  if (!rawPhone) return ''
  let clean = rawPhone.toString().replace(/\D/g, '')
  if (clean.startsWith('62')) {
    return `+${clean}`
  }
  if (clean.startsWith('0')) {
    return `+62${clean.substring(1)}`
  }
  return clean ? `+62${clean}` : ''
}

function AddEditStaffDialog({
  title,
  initialName,
  initialRole,
  initialTeam,
  initialPhone,
  initialPasswordPin,
  onDismiss,
  onSubmit
}) {
  const backdropMouseDownRef = useRef(false)
  const [name, setName] = useState(initialName || '')
  const [teamName, setTeamName] = useState(initialTeam || '')
  const [selectedRole, setSelectedRole] = useState(initialRole || '')
  const [phone, setPhone] = useState(initialPhone ? formatToIndonesianWhatsApp(initialPhone) : '')
  const [passwordPin, setPasswordPin] = useState(initialPasswordPin || '')

  const teamsList = [
    'Administration Hub',
    'Field Operations Team',
    'IC Service Operation',
    'IC Service Maintenance',
    'Administration',
    'Department Head'
  ]

  const handleTeamSelect = (team) => {
    setTeamName(team)
    if (team === 'Administration Hub') setSelectedRole('Administration Hub')
    else if (team === 'Field Operations Team') setSelectedRole('Field Operations Team')
    else if (team === 'IC Service Operation') setSelectedRole('IC Service Operation')
    else if (team === 'IC Service Maintenance') setSelectedRole('IC Service Maintenance')
    else if (team === 'Administration') setSelectedRole('Administration')
    else if (team === 'Department Head') setSelectedRole('Department Head')
  }

  const handlePhoneChange = (input) => {
    const clean = input.replace(/-/g, '').replace(/\s+/g, '')
    setPhone(clean)
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = (e.target === e.currentTarget)
      }}
      onMouseUp={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onDismiss?.()
        }
        backdropMouseDownRef.current = false
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.45)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 1200,
        padding: 16
      }}
    >
      <div
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(500px, 94vw)',
          background: '#FFFFFF',
          borderRadius: 18,
          boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
          border: '1px solid #CBD5E1',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#F8FAFC'
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 15, color: '#0F172A' }}>{title}</div>
          <button
            type="button"
            onClick={onDismiss}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* User Name */}
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
              User : Team / Staff Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name of staff member..."
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                fontSize: 12.5,
                outline: 'none'
              }}
            />
          </div>

          {/* Password PIN (Numbers Only) */}
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
              Password PIN (Numbers Only)
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={passwordPin}
              onChange={(e) => setPasswordPin(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter PIN / Password (min. 6 digits)..."
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                fontSize: 12.5,
                outline: 'none'
              }}
            />
          </div>

          {/* Select Team / Department Chips */}
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 6 }}>
              Select Division / Team:
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {teamsList.map((team) => {
                const isSelected = teamName === team
                return (
                  <button
                    key={team}
                    type="button"
                    onClick={() => handleTeamSelect(team)}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 700,
                      border: '1px solid',
                      borderColor: isSelected ? '#1E3A8A' : '#CBD5E1',
                      background: isSelected ? '#EFF6FF' : '#FFFFFF',
                      color: isSelected ? '#1E3A8A' : '#475569',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {team}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Phone Number / WhatsApp (+62) */}
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>
              Phone Number / WhatsApp (+62)
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              placeholder="Enter WhatsApp number (e.g., 08123456789)..."
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                fontSize: 12.5,
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid #E2E8F0',
            background: '#F8FAFC',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8
          }}
        >
          <button
            type="button"
            onClick={onDismiss}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#475569',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (!name.trim()) return
              const cleanPhone = formatToIndonesianWhatsApp(phone)
              onSubmit(name.trim(), selectedRole, teamName, cleanPhone, passwordPin)
            }}
            disabled={!name.trim()}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: 'none',
              background: name.trim() ? '#7E22CE' : '#94A3B8',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 700,
              cursor: name.trim() ? 'pointer' : 'default',
              boxShadow: name.trim() ? '0 2px 6px rgba(126, 34, 206, 0.25)' : 'none'
            }}
          >
            Save Access Settings
          </button>
        </div>
      </div>
    </div>
  )
}


export default AddEditStaffDialog
