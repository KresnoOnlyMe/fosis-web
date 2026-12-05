import React, { useState, useMemo } from 'react'
import {
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  Presentation,
  MapPin,
  Plus,
  Upload,
  Download,
  CheckCircle2,
  Lock,
  ChevronDown,
  Navigation,
  Trash2,
  Check,
  Send,
  X,
  Search,
  ExternalLink,
  HardHat,
  Users,
  Calendar
} from 'lucide-react'
import PrintablePermit from '../components/dialogs/PrintablePermit'
import ConfirmDialog from '../components/dialogs/ConfirmDialog'
import {
  canManagePermit,
  canApproveRejectPermit,
  canShareTicketPdfToWA,
  canEditRecord,
  canDownloadPermit,
  isSuperAdmin
} from '../utils/permissions'

// Helper format nomor WA
function formatToIndonesianWhatsApp(rawPhone = '') {
  if (!rawPhone) return '+6281200000000'
  let clean = rawPhone.toString().replace(/\D/g, '')
  if (clean.startsWith('62')) return `+${clean}`
  if (clean.startsWith('0')) return `+62${clean.substring(1)}`
  return `+62${clean}`
}

// Helper kirim WA
function sendWhatsAppMessage(rawPhone, subject, bodyMessage) {
  const formattedPhone = formatToIndonesianWhatsApp(rawPhone).replace('+', '')
  const fullText = subject ? `*${subject}*\n\n${bodyMessage}` : bodyMessage
  const url = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(fullText)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

// SIK Lifecycle display status helper (calculates EXPIRED dynamically without corrupting historical APPROVED)
export function getPermitDisplayStatus(permit) {
  if (!permit) return 'DRAFT'
  const rawStatus = (permit.status || 'DRAFT').toUpperCase()
  if (rawStatus === 'APPROVED' && permit.endDate) {
    const todayStr = new Date().toISOString().slice(0, 10)
    if (permit.endDate < todayStr) {
      return 'EXPIRED'
    }
  }
  return rawStatus
}

// Status style mapping
function getStatusBadge(permitOrStatus) {
  const raw = typeof permitOrStatus === 'object' ? getPermitDisplayStatus(permitOrStatus) : (permitOrStatus || '').toUpperCase()
  if (raw === 'APPROVED' || raw === 'DISETUJUI_ADMIN' || raw === 'DISETUJUI') {
    return {
      label: 'APPROVED',
      color: '#16A34A',
      bg: '#DCFCE7',
      border: '#86EFAC'
    }
  }
  if (raw === 'WAITING_APPROVAL' || raw === 'PENDING' || raw === 'DIAJUKAN' || raw === 'MENUNGGU') {
    return {
      label: 'WAITING APPROVAL',
      color: '#EA580C',
      bg: '#FFEDD5',
      border: '#FDBA74'
    }
  }
  if (raw === 'REJECTED' || raw === 'DITOLAK') {
    return {
      label: 'REJECTED',
      color: '#B45309',
      bg: '#FEF3C7',
      border: '#FDE68A'
    }
  }
  if (raw === 'EXPIRED') {
    return {
      label: 'EXPIRED',
      color: '#64748B',
      bg: '#F1F5F9',
      border: '#CBD5E1'
    }
  }
  if (raw === 'SELESAI' || raw === 'DONE' || raw === 'COMPLETED') {
    return {
      label: 'COMPLETED',
      color: '#2563EB',
      bg: '#DBEAFE',
      border: '#93C5FD'
    }
  }
  return {
    label: 'DRAFT',
    color: '#4B5563',
    bg: '#F3F4F6',
    border: '#D1D5DB'
  }
}

import {
  AddPermitDialog,
  ImportPermitsAdminDialog
} from '../components/permit/PermitDialogs'

export default function PermitPage({
  permits = [],
  activeUser,
  onApprovePermit,
  onCreatePermit,
  onDeletePermit,
  onImportPermits,
  userLatitude = -7.2575,
  userLongitude = 112.7521
}) {
  const userRoleStr = (activeUser?.role || '').toLowerCase()
  const isAdmin =
    userRoleStr.includes('admin') ||
    userRoleStr === 'administrasi' ||
    activeUser?.canDelete === true
  const isDeptHead = userRoleStr.includes('dept') || userRoleStr.includes('head')

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showImportDialog, setShowImportDialog] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [selectedPermitForDetail, setSelectedPermitForDetail] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [filterMonth, setFilterMonth] = useState('ALL')
  const [filterYear, setFilterYear] = useState('ALL')
  const [filterSite, setFilterSite] = useState('ALL')

  // Reject Dialog state
  const [rejectDialogPermit, setRejectDialogPermit] = useState(null)
  const [rejectReasonInput, setRejectReasonInput] = useState('')

  // Delete Confirm Dialog state
  const [deleteConfirmPermit, setDeleteConfirmPermit] = useState(null)

  // Printable Permit state for window.print()
  const [printablePermitTarget, setPrintablePermitTarget] = useState(null)

  const [toastMessage, setToastMessage] = useState(null)

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Count summaries
  const approvedCount = permits.filter((p) => {
    const s = getPermitDisplayStatus(p)
    return s === 'APPROVED'
  }).length

  const pendingCount = permits.filter((p) => {
    const s = getPermitDisplayStatus(p)
    return s === 'WAITING_APPROVAL' || s === 'PENDING'
  }).length

  const draftCount = permits.filter((p) => {
    const s = getPermitDisplayStatus(p)
    return s === 'DRAFT'
  }).length

  const rejectedCount = permits.filter((p) => {
    const s = getPermitDisplayStatus(p)
    return s === 'REJECTED'
  }).length

  // Site options derived dynamically from permits
  const siteOptions = useMemo(() => {
    const set = new Set()
    permits.forEach((p) => {
      const s = p.siteLocation || p.site
      if (s) set.add(s)
    })
    return Array.from(set)
  }, [permits])

  // Filtered permits
  const filteredPermits = useMemo(() => {
    return permits.filter((p) => {
      const displayStatus = getPermitDisplayStatus(p)
      if (filterStatus === 'APPROVED' && displayStatus !== 'APPROVED') return false
      if (filterStatus === 'WAITING_APPROVAL' && displayStatus !== 'WAITING_APPROVAL' && displayStatus !== 'PENDING') return false
      if (filterStatus === 'DRAFT' && displayStatus !== 'DRAFT') return false
      if (filterStatus === 'REJECTED' && displayStatus !== 'REJECTED') return false
      if (filterStatus === 'EXPIRED' && displayStatus !== 'EXPIRED') return false

      if (filterSite !== 'ALL') {
        const site = p.siteLocation || p.site || ''
        if (site !== filterSite) return false
      }

      if (filterYear !== 'ALL') {
        const year = p.startDate ? p.startDate.slice(0, 4) : ''
        if (year !== filterYear) return false
      }

      if (filterMonth !== 'ALL') {
        const monthNum = p.startDate ? p.startDate.slice(5, 7) : ''
        if (monthNum !== filterMonth) return false
      }

      if (!searchQuery) return true
      const q = searchQuery.toLowerCase()
      return (
        (p.permitNo && p.permitNo.toLowerCase().includes(q)) ||
        (p.site && p.site.toLowerCase().includes(q)) ||
        (p.siteLocation && p.siteLocation.toLowerCase().includes(q)) ||
        (p.workType && p.workType.toLowerCase().includes(q)) ||
        (p.applicantName && p.applicantName.toLowerCase().includes(q))
      )
    })
  }, [permits, filterStatus, filterSite, filterYear, filterMonth, searchQuery])

  // Export handlers
  const handleExport = (type) => {
    setShowExportMenu(false)
    if (type === 'EXCEL') {
      const csvHeader = 'Permit No,Site Location,Work Type,Applicant,Company,Start Date,End Date,Work Hours,Status,HSE PPE\n'
      const csvRows = permits
        .map(
          (p) =>
            `"${p.permitNo || p.pfNo || ''}","${p.site || p.siteLocation || p.address || ''}","${p.workType || p.typeOfService || ''}","${p.applicantName || p.engineerSignName || ''}","${p.company || p.companyName || ''}","${p.startDate || p.rfsDate || ''}","${p.endDate || ''}","${p.hours || p.workHours || ''}","${p.status || ''}","${p.safety || p.equipment || ''}"`
        )
        .join('\n')
      const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `FOSIS_Permit_SIK_${new Date().toISOString().slice(0, 10)}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      showToast('Excel report (.csv) downloaded successfully!')
    } else if (type === 'PDF') {
      const target = filteredPermits[0] || permits[0]
      if (target) {
        setPrintablePermitTarget(target)
      } else {
        showToast('No permit records available to export.')
      }
    } else if (type === 'PPT') {
      showToast('Export Slide Presentation (.pptx) downloaded (Simulated)')
    }
  }

  const openGoogleMaps = (lat, lng) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="page" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.92)',
            color: '#FFFFFF',
            padding: '10px 20px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            zIndex: 1000,
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backdropFilter: 'blur(6px)'
          }}
        >
          <CheckCircle2 size={16} color="#4ADE80" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Clean Modern Page Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          padding: '4px 0'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 4, height: 26, background: '#1E3A8A', borderRadius: 2 }} />
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 900, color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>
              Work Permits (SIK)
            </h1>
            <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>
              Surat Ijin Kerja &amp; Otorisasi Operasional Lapangan PT NAP Info Lintas Nusa
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {!isDeptHead && (
            <button
              onClick={() => setShowAddDialog(true)}
              style={{
                height: 38,
                borderRadius: 10,
                background: '#1E3A8A',
                color: '#FFFFFF',
                border: 'none',
                padding: '0 16px',
                fontSize: 12,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(30, 58, 138, 0.25)'
              }}
            >
              <Plus size={16} />
              <span>Ajukan Izin</span>
            </button>
          )}

          <button
            onClick={() => setShowImportDialog(true)}
            style={{
              height: 38,
              borderRadius: 10,
              background: '#EFF6FF',
              color: '#1D4ED8',
              border: '1px solid #93C5FD',
              padding: '0 14px',
              fontSize: 12,
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer'
            }}
          >
            <Upload size={16} />
            <span>Izin Impor</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Toolbar: Status, Bulan, Tahun, Site, Search */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 16,
          border: '1px solid #E2E8F0',
          padding: '12px 16px',
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap',
          alignItems: 'center'
        }}
      >
        {/* Bulan */}
        <select
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          style={{
            height: 38,
            padding: '0 10px',
            borderRadius: 10,
            border: '1px solid #CBD5E1',
            background: '#FFFFFF',
            fontSize: 12,
            fontWeight: 600,
            color: '#334155'
          }}
        >
          <option value="ALL">All Months</option>
          <option value="01">January</option>
          <option value="02">February</option>
          <option value="03">March</option>
          <option value="04">April</option>
          <option value="05">May</option>
          <option value="06">June</option>
          <option value="07">July</option>
          <option value="08">August</option>
          <option value="09">September</option>
          <option value="10">October</option>
          <option value="11">November</option>
          <option value="12">December</option>
        </select>

        {/* Year */}
        <select
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
          style={{
            height: 38,
            padding: '0 10px',
            borderRadius: 10,
            border: '1px solid #CBD5E1',
            background: '#FFFFFF',
            fontSize: 12,
            fontWeight: 600,
            color: '#334155'
          }}
        >
          <option value="ALL">All Years</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
          <option value="2027">2027</option>
        </select>

        {/* Site Location */}
        <select
          value={filterSite}
          onChange={(e) => setFilterSite(e.target.value)}
          style={{
            height: 38,
            padding: '0 10px',
            borderRadius: 10,
            border: '1px solid #CBD5E1',
            background: '#FFFFFF',
            fontSize: 12,
            fontWeight: 600,
            color: '#334155',
            maxWidth: 220
          }}
        >
          <option value="ALL">All Site Locations</option>
          {siteOptions.map((site) => (
            <option key={site} value={site}>
              {site}
            </option>
          ))}
        </select>

        {/* Search Bar - Stretches proportionally to fill remaining toolbar space */}
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari Nomor Izin, lokasi situs, jenis pekerjaan..."
            style={{
              width: '100%',
              height: 38,
              padding: '0 10px 0 32px',
              borderRadius: 10,
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              fontSize: 12,
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Permit Cards List (Empty or Grid) */}
      {filteredPermits.length === 0 ? (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: 20,
            padding: '36px 20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: '#F1F5F9',
              color: '#94A3B8',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            <ClipboardCheck size={28} />
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
            No Working Permits Found
          </div>
          <div style={{ fontSize: 12, color: '#64748B', maxWidth: 480, lineHeight: 1.5 }}>
            No working permit authorizations match the current filter criteria.
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filteredPermits.map((permit) => (
            <PermitCardItem
              key={permit.id}
              permit={permit}
              activeUser={activeUser}
              onDelete={() => {
                setDeleteConfirmPermit(permit)
              }}
              onExportPdf={() => {
                setPrintablePermitTarget(permit)
              }}
              onOpenMaps={openGoogleMaps}
              showToast={showToast}
            />
          ))}
        </div>
      )}

      {/* Modal: New Permit Form */}
      {showAddDialog && (
        <AddPermitDialog
          activeUser={activeUser}
          userLatitude={userLatitude}
          userLongitude={userLongitude}
          onDismiss={() => setShowAddDialog(false)}
          onSubmit={(newPermitData) => {
            const autoNo = newPermitData.projectName || newPermitData.pfNo || `SIK-${new Date().getFullYear()}-${String(permits.length + 1).padStart(4, '0')}`
            const newPermit = {
              id: Date.now(),
              permitNo: autoNo,
              pfNo: autoNo,
              projectName: newPermitData.projectName || autoNo,
              ...newPermitData,
              status: 'APPROVED',
              latitude: userLatitude,
              longitude: userLongitude,
              createdBy: activeUser?.id || null,
              creatorName: activeUser?.name || null,
              importedByAdmin: false
            }
            if (onCreatePermit) onCreatePermit(newPermit)
            setShowAddDialog(false)
            showToast(`Work Permit ${newPermit.permitNo} saved and activated successfully.`)
          }}
        />
      )}

      {/* Confirm Dialog: Delete Permit */}
      <ConfirmDialog
        isOpen={Boolean(deleteConfirmPermit)}
        title={`Delete Work Permit ${deleteConfirmPermit?.permitNo || ''}?`}
        message="Deleted working permit authorizations cannot be recovered. Do you wish to proceed?"
        confirmText="Delete Permit"
        confirmTone="danger"
        onConfirm={async () => {
          if (deleteConfirmPermit && onDeletePermit) {
            const targetPermit = deleteConfirmPermit
            const res = await onDeletePermit(targetPermit)
            if (res && res.success === false) {
              showToast(res.message || 'Failed to delete work permit.')
            } else {
              showToast(`Work Permit ${targetPermit.permitNo} deleted.`)
            }
          }
          setDeleteConfirmPermit(null)
        }}
        onCancel={() => setDeleteConfirmPermit(null)}
      />

      {/* Real Printable SIK rendered into DOM for window.print() / A4 preview */}
      {printablePermitTarget && (
        <PrintablePermit
          permit={printablePermitTarget}
          onClose={() => setPrintablePermitTarget(null)}
          currentUser={activeUser}
        />
      )}

      {/* Modal: Import Permits Admin */}
      {showImportDialog && (
        <ImportPermitsAdminDialog
          activeUser={activeUser}
          onDismiss={() => setShowImportDialog(false)}
          onImport={(importedList) => {
            if (onImportPermits) onImportPermits(importedList)
            setShowImportDialog(false)
            showToast('Batch work permit authorizations imported successfully!')
            if (importedList && importedList.length > 0) {
              setPrintablePermitTarget(importedList[0])
            }
          }}
        />
      )}
    </div>
  )
}

function PermitCardItem({
  permit,
  activeUser,
  onDelete,
  onExportPdf,
  onOpenMaps,
  showToast
}) {
  const canManage = canManagePermit(activeUser)
  const canDeletePermitBtn = isSuperAdmin(activeUser)
  const canShareWA = canShareTicketPdfToWA(activeUser, permit)
  const canDownload = canDownloadPermit(activeUser, permit)

  const statusInfo = {
    label: 'SIK AKTIF',
    color: '#16A34A',
    bg: '#DCFCE7',
    border: '#86EFAC'
  }

  const siteName = permit.siteLocation || permit.site || permit.address || 'Site FOSIS'
  const workType = permit.workType || permit.typeOfService || 'Optical Fiber & Splicing'
  const applicant = permit.applicantName || permit.engineerSignName || 'Tim Lapangan'
  const company = permit.company || permit.companyName || permit.companyOrVendor || 'Internal'
  const period = `${permit.startDate || permit.rfsDate || '-'} s/d ${permit.endDate || '-'} • ${permit.hours || permit.workHours || '08:00 - 17:00 WIB'}`
  const lat = permit.latitude || -7.2575
  const lng = permit.longitude || 112.7521
  const jsa = permit.safety || permit.equipment || permit.jsaChecklist || 'Helm K3, Rompi Reflektor, Sepatu Safety'

  const handleOpenPreview = () => {
    onExportPdf?.()
  }

  return (
    <div
      style={{
        borderRadius: 18,
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        padding: '18px',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }}
    >
      {/* Top Row: Permit No & Status Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 8,
              background: '#EADDFF',
              color: '#21005D',
              fontWeight: 800,
              fontSize: 12
            }}
          >
            {permit.permitNo || permit.pfNo}
          </span>
          {permit.importedByAdmin && (
            <span
              style={{
                padding: '3px 8px',
                borderRadius: 6,
                background: '#EFF6FF',
                color: '#1D4ED8',
                fontWeight: 700,
                fontSize: 10.5
              }}
            >
              Admin Import
            </span>
          )}
        </div>

        <span
          style={{
            padding: '4px 10px',
            borderRadius: 999,
            background: statusInfo.bg,
            border: `1px solid ${statusInfo.border}`,
            color: statusInfo.color,
            fontSize: 11,
            fontWeight: 800
          }}
        >
          {statusInfo.label}
        </span>
      </div>

      {/* Site Location Name */}
      <div style={{ fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
        {siteName}
      </div>

      {/* Details list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#334155' }}>
          <HardHat size={16} color="#2563EB" style={{ flexShrink: 0 }} />
          <span>
            <strong>Work Type:</strong> {workType}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
          <Users size={16} color="#2563EB" style={{ flexShrink: 0 }} />
          <span>
            Applicant: <strong>{applicant}</strong> ({company})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#475569' }}>
          <Calendar size={16} color="#2563EB" style={{ flexShrink: 0 }} />
          <span>Period: {period}</span>
        </div>
      </div>

      {/* Device GPS Tag Bar (Clickable to Google Maps) */}
      <div
        onClick={() => onOpenMaps(lat, lng)}
        style={{
          borderRadius: 10,
          background: '#F3EDF7',
          padding: '8px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          transition: 'background 0.15s ease'
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = '#E8DEF8')}
        onMouseLeave={(e) => (e.currentTarget.style.background = '#F3EDF7')}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Navigation size={14} color="#6750A4" />
          <span style={{ fontSize: 11, color: '#49454F', fontWeight: 600 }}>
            Device GPS: {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}
          </span>
        </div>
        <div style={{ fontSize: 10.5, fontWeight: 800, color: '#6750A4', display: 'flex', alignItems: 'center', gap: 3 }}>
          <span>Open Maps</span>
          <ExternalLink size={11} />
        </div>
      </div>

      {/* K3 / PPE / Equipment */}
      <div style={{ fontSize: 11, color: '#64748B' }}>
        <strong>Safety / PPE / Equipment:</strong> {jsa}
      </div>

      {/* Footer Divider & Action Buttons */}
      <div
        style={{
          borderTop: '1px solid #F1F5F9',
          paddingTop: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8
        }}
      >
        {/* Left actions: PDF & WA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {canDownload ? (
            <button
              type="button"
              onClick={handleOpenPreview}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#334155',
                fontSize: 11.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                cursor: 'pointer'
              }}
            >
              <FileText size={13} color="#0284C7" />
              <span>Permit PDF</span>
            </button>
          ) : (
            <span
              title="Download access is restricted to the permit creator"
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: '1px solid #E2E8F0',
                background: '#F1F5F9',
                color: '#94A3B8',
                fontSize: 11,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                cursor: 'not-allowed'
              }}
            >
              <Lock size={12} color="#94A3B8" />
              <span>Permit PDF (Restricted)</span>
            </span>
          )}

          {canShareWA ? (
            <button
              type="button"
              onClick={handleOpenPreview}
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                border: 'none',
                background: '#16A34A',
                color: '#FFFFFF',
                fontSize: 11.5,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                cursor: 'pointer'
              }}
            >
              <Send size={12} />
              <span>Send WA (+62)</span>
            </button>
          ) : (
            <span
              title="Only the permit creator can send the PDF via WhatsApp"
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                background: '#F1F5F9',
                color: '#94A3B8',
                fontSize: 11,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <Lock size={12} />
              <span>WA Locked</span>
            </span>
          )}
        </div>

        {/* Right actions: Delete (Super Admin only: Kresno & Sanderlina) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {canDeletePermitBtn && (
            <button
              type="button"
              onClick={onDelete}
              title="Delete Permit"
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: '1px solid #BAE6FD',
                background: '#EFF6FF',
                color: '#0284C7',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer'
              }}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
