import React from 'react'
import { useFosis } from '../../context/FosisContext'

export default function WelcomeBanner({ user }) {
  const { activeUser } = useFosis()
  const currentUser = user || activeUser
  const displayName = (currentUser?.name || 'SANDERLINA IMELDA').toUpperCase()
  const displayRole = currentUser?.role || 'Administration Hub'

  return (
    <section
      style={{
        background: 'linear-gradient(125deg, #071936 0%, #0B2354 55%, #163C7A 100%)',
        borderRadius: 16,
        padding: '28px 32px',
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(11, 35, 84, 0.14)'
      }}
    >
      {/* Decorative Network Grid / Fiber Silhouette */}
      <div
        style={{
          position: 'absolute',
          right: -15,
          top: '50%',
          transform: 'translateY(-50%)',
          opacity: 0.14,
          pointerEvents: 'none',
          width: 260,
          height: 260
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
          <circle cx="100" cy="100" r="92" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="6 6" />
          <circle cx="100" cy="100" r="68" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="100" cy="100" r="44" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="4 4" />
          <circle cx="100" cy="100" r="16" fill="#38BDF8" />
          <path d="M100 8 L100 192 M8 100 L192 100" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M35 35 L165 165 M35 165 L165 35" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="4 4" />
          <circle cx="165" cy="35" r="6" fill="#FBBF24" />
          <circle cx="35" cy="165" r="6" fill="#FBBF24" />
          <circle cx="165" cy="165" r="5" fill="#38BDF8" />
          <circle cx="35" cy="35" r="5" fill="#38BDF8" />
        </svg>
      </div>

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '100%' }}>
        {/* Baris 1: Kicker Kuning Emas */}
        <div
          style={{
            color: '#FBBF24',
            fontSize: '13px',
            fontWeight: 800,
            letterSpacing: '0.05em',
            textTransform: 'uppercase'
          }}
        >
          WELCOME,
        </div>

        {/* Baris 2: Nama Lengkap Pengguna Huruf Kapital Besar */}
        <h1
          style={{
            color: '#FFFFFF',
            fontSize: 'clamp(22px, 2.6vw, 30px)',
            fontWeight: 800,
            margin: '4px 0 6px',
            letterSpacing: '-0.01em',
            lineHeight: 1.2
          }}
        >
          {displayName}!
        </h1>

        {/* Baris 3: Subjudul Kuning Emas */}
        <div
          style={{
            color: '#FBBF24',
            fontSize: 13.5,
            fontWeight: 700,
            marginBottom: 12
          }}
        >
          FOSIS  Field Operation Support &amp; Information System ({displayRole})
        </div>

        {/* Baris 4: Paragraf Sambutan */}
        <p
          style={{
            color: '#E2E8F0',
            fontSize: 13,
            lineHeight: 1.65,
            maxWidth: 680,
            margin: 0
          }}
        >
          Welcome to the Field Operation Support &amp; Information System (FOSIS) of PT NAP Info Lintas Nusa. FOSIS provides a centralized platform to streamline and manage incident troubleshooting tickets, preventive maintenance, work permits (SIK), fleet operations, and 4-tier workflow verification.
        </p>
      </div>
    </section>
  )
}
