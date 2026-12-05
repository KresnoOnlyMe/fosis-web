import React, { useEffect, useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function AppShell({
  active,
  onNavigate,
  user,
  onLogout,
  // ONLINE STATUS
  online,
  onToggleOnline,
  // HEADER INFO
  pendingSync,
  runningJobs,
  runningJobsList,
  onSelectTicket,
  children
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('fosis-sidebar-collapsed') === '1'
    } catch {
      return false
    }
  })

  // Persist desktop sidebar collapsed state
  useEffect(() => {
    try {
      localStorage.setItem('fosis-sidebar-collapsed', sidebarCollapsed ? '1' : '0')
    } catch {}
  }, [sidebarCollapsed])

  // Handle responsive sidebar toggle
  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setMobileDrawerOpen((prev) => !prev)
    } else {
      setSidebarCollapsed((prev) => !prev)
    }
  }

  const handleCloseMobile = () => {
    setMobileDrawerOpen(false)
  }

  return (
    <div className={`shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* MOBILE BACKDROP */}
      {mobileDrawerOpen && (
        <div
          className="sidebar-mobile-backdrop"
          onClick={handleCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR (DESKTOP & MOBILE DRAWER) */}
      <Sidebar
        active={active}
        onNavigate={onNavigate}
        user={user}
        collapsed={sidebarCollapsed}
        isMobileOpen={mobileDrawerOpen}
        onCloseMobile={handleCloseMobile}
      />

      {/* MAIN CONTENT */}
      <main className="main">
        {/* TOPBAR */}
        <TopBar
          active={active}
          onNavigate={onNavigate}
          user={user}
          onLogout={onLogout}
          online={online}
          onToggleOnline={onToggleOnline}
          pendingSync={pendingSync}
          runningJobs={runningJobs}
          runningJobsList={runningJobsList}
          onSelectTicket={onSelectTicket}
          onMenu={handleToggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        {/* PAGE CONTENT */}
        <div className="content">
          {children}
        </div>
      </main>
    </div>
  )
}
