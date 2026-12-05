import React from 'react'
import { NAV_SECTIONS } from '../../constants/navigation'
import { canViewModule } from '../../utils/permissions'

export default function Sidebar({
  active,
  onNavigate,
  user,
  collapsed = false,
  isMobileOpen = false,
  onCloseMobile
}) {
  const handleItemClick = (id) => {
    onNavigate(id)
    if (onCloseMobile) {
      onCloseMobile()
    }
  }

  return (
    <aside className={`sidebar ops-sidebar ${collapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-top">
        {/* LOGO RESMI FOSIS */}
        <div className="sidebar-brand-wrap" style={{ padding: '8px 4px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/assets/fosis-icon.png"
            alt="PORTAL FOSIS"
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              objectFit: 'cover',
              background: 'transparent',
              flexShrink: 0,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)'
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={{ fontSize: 13.5, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.03em', lineHeight: 1.2 }}>
              FOSIS PORTAL
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#E2E8F0', lineHeight: 1.2, marginTop: 2 }}>
              FIELD OPERATIONS
            </span>
            <span style={{ fontSize: 10.5, fontWeight: 500, color: '#93C5FD', lineHeight: 1.2, marginTop: 2 }}>
              PT NAP Info Lintas Nusa
            </span>
          </div>
        </div>

        {/* FULL LABELED NAVIGATION MENU WITH GROUP TITLES */}
        <nav className="sidebar-nav-grouped">
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter((item) => {
              return canViewModule(user, item.id)
            })

            if (visibleItems.length === 0) return null

            return (
              <div key={section.title} className="sidebar-section">
                <div className="sidebar-section-title">{section.title}</div>
                <div className="sidebar-section-items">
                  {visibleItems.map(({ id, label, icon: Icon }) => {
                    const isActive = active === id
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
                        onClick={() => handleItemClick(id)}
                        title={label}
                      >
                        <Icon size={19} className="nav-icon" active={isActive} />
                        <span>{label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
