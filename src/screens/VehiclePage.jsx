import React, { useMemo, useState } from 'react'
import {
  Car,
  Plus,
  Minus,
  Search,
  MapPin,
  ExternalLink,
  Table,
  LayoutGrid,
  Map as MapIcon,
  CheckCircle,
  BarChart3,
  ChevronDown,
  Navigation,
  Edit,
  Trash2,
  PlayCircle,
  X,
  Save,
  Check,
  Building2,
  ShieldCheck,
  Eye,
  AlertTriangle,
  LocateFixed
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  normalizeRole,
  ROLES,
  canBorrowVehicle,
  canEditVehicle,
  canDeleteVehicle,
  canRecordVehicleReturnForTechnician,
  canVerifyVehicleReturn,
  isVehicleBorrower,
  isAuthorizedSuperAdmin,
  normalizeVehicleStatus,
  getVehicleStatusBadge
} from '../utils/permissions'

// Default Menara Kadin Basecamp coordinates
const KADIN_LAT = -6.2322
const KADIN_LNG = 106.8317

// Create Custom Pins for Leaflet Map
const kadinIcon = L.divIcon({
  className: '',
  html: `<div style="background: #1E3A8A; border: 2px solid #FCD34D; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; font-size: 11px; font-weight: 900; color: #FFFFFF; box-shadow: 0 4px 12px rgba(0,0,0,0.35);">HQ</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -18]
})

const getVehicleIcon = (isMotor) => {
  const bg = isMotor ? '#6B21A8' : '#1D4ED8'
  const label = isMotor ? 'MTR' : 'CAR'
  return L.divIcon({
    className: '',
    html: `<div style="background: ${bg}; border: 2px solid #ffffff; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-size: 10px; font-weight: 900; color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.35);">${label}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17]
  })
}

// Controller to fly to targeted vehicle on map
function MapCenterController({ center, zoom }) {
  const map = useMap()
  React.useEffect(() => {
    map.invalidateSize()
    if (center && typeof center[0] === 'number' && !isNaN(center[0]) && typeof center[1] === 'number' && !isNaN(center[1])) {
      map.flyTo(center, zoom, { animate: true, duration: 1 })
    }
  }, [center, zoom, map])
  return null
}

// Controller to ensure Leaflet recalculates bounds & tiles (eliminates gray areas)
function MapResizeController() {
  const map = useMap()
  React.useEffect(() => {
    map.invalidateSize()
    const timer1 = setTimeout(() => map.invalidateSize(), 80)
    const timer2 = setTimeout(() => map.invalidateSize(), 300)
    const timer3 = setTimeout(() => map.invalidateSize(), 800)
    const onResize = () => map.invalidateSize()
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      window.removeEventListener('resize', onResize)
    }
  }, [map])
  return null
}

// Controller with Custom Recenter & Zoom Controls inside map container at z-index: 400
function MapCustomControls({ onRecenter }) {
  const map = useMap()
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 12,
        zIndex: 400,
        display: 'flex',
        flexDirection: 'column',
        gap: 6
      }}
    >
      {/* Recenter to Menara Kadin Button */}
      <button
        type="button"
        onClick={() => {
          map.flyTo([KADIN_LAT, KADIN_LNG], 13, { animate: true, duration: 1 })
          onRecenter?.()
        }}
        title="Reset Posisi ke Menara Kadin Indonesia"
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: '#FFFFFF',
          border: '1px solid #CBD5E1',
          boxShadow: '0 3px 10px rgba(15, 23, 42, 0.16)',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
          color: '#1E3A8A',
          transition: 'all 0.15s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#EFF6FF'
          e.currentTarget.style.borderColor = '#93C5FD'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#FFFFFF'
          e.currentTarget.style.borderColor = '#CBD5E1'
        }}
      >
        <LocateFixed size={18} />
      </button>

      {/* Zoom In & Zoom Out Buttons */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid #CBD5E1',
          boxShadow: '0 3px 10px rgba(15, 23, 42, 0.16)'
        }}
      >
        <button
          type="button"
          onClick={() => map.zoomIn()}
          title="Zoom In"
          style={{
            width: 36,
            height: 36,
            background: '#FFFFFF',
            border: 'none',
            borderBottom: '1px solid #E2E8F0',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            color: '#334155',
            transition: 'background 0.15s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF' }}
        >
          <Plus size={16} />
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          title="Zoom Out"
          style={{
            width: 36,
            height: 36,
            background: '#FFFFFF',
            border: 'none',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            color: '#334155',
            transition: 'background 0.15s ease'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#F8FAFC' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = '#FFFFFF' }}
        >
          <Minus size={16} />
        </button>
      </div>
    </div>
  )
}

import {
  AddVehicleLoanModal,
  ViewVehicleDetailModal,
  ReturnVehicleModal,
  AccReturnModal,
  RejectReturnModal,
  IgnoreReturnModal,
  EditVehicleModal,
  LiveRadarMapModal
} from '../components/vehicle/VehicleModals'

export default function VehiclePage({ logs = [], setLogs, activeUser }) {
  // View Modes: SPREADSHEET_TABLE, CARD_LIST, MAP_SPLIT_VIEW
  const [viewMode, setViewMode] = useState('SPREADSHEET_TABLE')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [showStats, setShowStats] = useState(false)
  const [selectedVehicle, setSelectedVehicle] = useState(null)

  // Dialog States
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [viewTarget, setViewTarget] = useState(null)
  const [returnTarget, setReturnTarget] = useState(null)
  const [accTarget, setAccTarget] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [ignoreTarget, setIgnoreTarget] = useState(null)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [liveMapTarget, setLiveMapTarget] = useState(null)
  const [mapStyle, setMapStyle] = useState('real') // 'real' = Google Maps, 'vektor' = OSM

  // Permission flags for activeUser
  const isSuperAdminUser = isAuthorizedSuperAdmin(activeUser)
  const canBorrow = canBorrowVehicle(activeUser)
  const canEdit = canEditVehicle(activeUser)
  const canDelete = canDeleteVehicle(activeUser)

  // Safe coordinates for Menara Kadin Basecamp or selected vehicle (avoids [0,0] ocean)
  const mapCenter = useMemo(() => {
    if (selectedVehicle && Number(selectedVehicle.latitude) && Number(selectedVehicle.longitude)) {
      return [Number(selectedVehicle.latitude), Number(selectedVehicle.longitude)]
    }
    return [KADIN_LAT, KADIN_LNG]
  }, [selectedVehicle])

  // Helper date parser to robust Date object
  const parseLogDate = (dateStr = '') => {
    if (!dateStr) return null
    const clean = String(dateStr).replace(/-/g, '/').trim()
    const parts = clean.split('/')
    if (parts.length >= 3) {
      if (parts[0].length === 4) {
        // YYYY/MM/DD
        const y = parseInt(parts[0], 10)
        const m = parseInt(parts[1], 10) - 1
        const d = parseInt(parts[2], 10)
        return new Date(y, m, d)
      } else {
        // DD/MM/YYYY
        const d = parseInt(parts[0], 10)
        const m = parseInt(parts[1], 10) - 1
        const y = parseInt(parts[2], 10)
        return new Date(y, m, d)
      }
    }
    const parsed = new Date(dateStr)
    return isNaN(parsed.getTime()) ? null : parsed
  }

  // Filtered Logs with guarantee of unique ID keys
  const filteredLogs = useMemo(() => {
    const now = new Date()

    // Hitung awal & akhir minggu berjalan secara dinamis (Senin - Minggu)
    const startOfWeek = new Date(now)
    const dayOfWeek = (now.getDay() + 6) % 7 // Senin = 0, Minggu = 6
    startOfWeek.setDate(now.getDate() - dayOfWeek)
    startOfWeek.setHours(0, 0, 0, 0)

    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    endOfWeek.setHours(23, 59, 59, 999)

    const list = logs.filter((log) => {
      const q = searchQuery.toLowerCase()
      const matchSearch =
        !searchQuery ||
        (log.platKendaraan || '').toLowerCase().includes(q) ||
        (log.ticket || '').toLowerCase().includes(q) ||
        (log.pic || '').toLowerCase().includes(q) ||
        (log.team || '').toLowerCase().includes(q) ||
        (log.ketDestination || '').toLowerCase().includes(q) ||
        (log.typeKendaraan || '').toLowerCase().includes(q) ||
        (log.tanggal || '').toLowerCase().includes(q)

      const logDate = parseLogDate(log.tanggal)
      const isThisWeek = Boolean(logDate && logDate >= startOfWeek && logDate <= endOfWeek)
      const isThisMonth = Boolean(
        logDate &&
        logDate.getFullYear() === now.getFullYear() &&
        logDate.getMonth() === now.getMonth()
      )

      const normalizedStatus = normalizeVehicleStatus(log.statusArmada)

      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'DIPINJAM' && normalizedStatus === 'DIPINJAM') ||
        (statusFilter === 'MENUNGGU_ACC' && normalizedStatus === 'MENUNGGU_ACC_KEMBALI') ||
        (statusFilter === 'SELESAI' && normalizedStatus === 'SELESAI') ||
        (statusFilter === 'PERLU_PERBAIKAN' && normalizedStatus === 'PERLU_PERBAIKAN_KEMBALI') ||
        (statusFilter === 'DIABAIKAN' && normalizedStatus === 'DIABAIKAN')

      const matchCat =
        categoryFilter === 'ALL' ||
        (categoryFilter === 'MOBIL' && !log.isMotor) ||
        (categoryFilter === 'MOTOR' && log.isMotor) ||
        (categoryFilter === 'SO' && (log.team || '').toUpperCase() === 'SO') ||
        (categoryFilter === 'SM' && (log.team || '').toUpperCase() === 'SM') ||
        (categoryFilter === 'THIS_WEEK' && isThisWeek) ||
        (categoryFilter === 'THIS_MONTH' && isThisMonth)

      return matchSearch && matchStatus && matchCat
    })

    const unique = []
    const seen = new Set()
    for (const item of list) {
      const k = String(item.id || item.platKendaraan || Math.random())
      if (!seen.has(k)) {
        seen.add(k)
        unique.push(item)
      }
    }
    return unique
  }, [logs, searchQuery, statusFilter, categoryFilter])

  // Statistics
  const stats = useMemo(() => {
    const mobil = logs.filter((l) => !l.isMotor)
    const motor = logs.filter((l) => l.isMotor)
    const dipinjam = logs.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'DIPINJAM').length
    const acc = logs.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'MENUNGGU_ACC_KEMBALI').length
    const selesai = logs.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'SELESAI').length
    const perluPerbaikan = logs.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'PERLU_PERBAIKAN_KEMBALI').length
    const diabaikan = logs.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'DIABAIKAN').length
    const so = logs.filter((l) => (l.team || '').toUpperCase() === 'SO').length
    const sm = logs.filter((l) => (l.team || '').toUpperCase() === 'SM').length
    return {
      total: logs.length,
      mobil: mobil.length,
      mobilDispatched: mobil.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'DIPINJAM').length,
      mobilAcc: mobil.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'MENUNGGU_ACC_KEMBALI').length,
      mobilCompleted: mobil.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'SELESAI').length,
      motor: motor.length,
      motorDispatched: motor.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'DIPINJAM').length,
      motorAcc: motor.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'MENUNGGU_ACC_KEMBALI').length,
      motorCompleted: motor.filter((l) => normalizeVehicleStatus(l.statusArmada) === 'SELESAI').length,
      dipinjam,
      acc,
      selesai,
      perluPerbaikan,
      diabaikan,
      so,
      sm
    }
  }, [logs])

  // Actions
  const handleAddLog = (newLog) => {
    if (!canBorrowVehicle(activeUser)) {
      alert('Access Denied: Your role is not authorized to borrow vehicles.')
      return
    }
    setLogs?.((prev) => [newLog, ...prev])
    setShowAddDialog(false)
  }

  const handleReturnSubmit = (updated) => {
    setLogs?.((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
    setReturnTarget(null)
  }

  const handleAccSubmit = (updated) => {
    if (!canVerifyVehicleReturn(activeUser, updated)) {
      alert('Access Denied: Only IC Team Leader or Administration Hub is authorized to verify returns.')
      return
    }
    setLogs?.((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
    setAccTarget(null)
  }

  const handleRejectSubmit = (updated) => {
    if (!canVerifyVehicleReturn(activeUser, updated)) {
      alert('Access Denied: Only IC Team Leader or Administration Hub is authorized to reject returns.')
      return
    }
    setLogs?.((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
    setRejectTarget(null)
  }

  const handleIgnoreSubmit = (updated) => {
    if (!canVerifyVehicleReturn(activeUser, updated)) {
      alert('Access Denied: Only IC Team Leader or Administration Hub is authorized to dismiss returns.')
      return
    }
    setLogs?.((prev) => prev.map((l) => (l.id === updated.id ? updated : l)))
    setIgnoreTarget(null)
  }

  const handleEditSubmit = (updated) => {
    if (!canEditVehicle(activeUser)) {
      alert('Access Denied: Only Administration Hub is authorized to edit vehicle logs.')
      return
    }
    setLogs?.((prev) => prev.map((l) => (l.id === updated.id ? { ...updated, _actionType: 'EDIT' } : l)))
    setEditTarget(null)
  }

  const handleDelete = (id) => {
    if (!canDeleteVehicle(activeUser)) {
      alert('Access Denied: Only Administration Hub is authorized to delete vehicle logs.')
      return
    }
    setLogs?.((prev) => prev.filter((l) => l.id !== id))
    setDeleteTarget(null)
  }

  return (
    <div className="page vehicle-page-container" style={{ gap: 10 }}>
      {/* 1. TOP BRAND BANNER */}
      <div
        style={{
          background: '#EFF6FF',
          border: '1.5px solid #BFDBFE',
          borderRadius: 14,
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: '#2563EB',
                display: 'grid',
                placeItems: 'center',
                color: '#ffffff',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.35)'
              }}
            >
              <Car size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h1 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#1E3A8A', letterSpacing: '-0.2px' }}>
                  Fleet Operational Logbook
                </h1>
                <span
                  style={{
                    background: '#DBEAFE',
                    color: '#1E40AF',
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 5
                  }}
                >
                  {logs.length}
                </span>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Building2 size={13} />
                <span>Menara Kadin Indonesia (Fleet Operations Basecamp)</span>
              </div>
            </div>
          </div>

          {/* Quick Buttons */}
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setShowStats(!showStats)}
              style={{
                background: showStats ? '#2563EB' : '#DBEAFE',
                color: showStats ? '#ffffff' : '#1E40AF',
                border: 0,
                borderRadius: 8,
                padding: '7px 12px',
                fontSize: 11,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                cursor: 'pointer'
              }}
            >
              <BarChart3 size={13} />
              <span>{showStats ? 'Hide Statistics' : 'Statistics'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Stats Row */}
        {showStats && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 10,
              paddingTop: 8,
              borderTop: '1px solid #DBEAFE'
            }}
          >
            {/* Box Mobil */}
            <div
              onClick={() => setCategoryFilter('MOBIL')}
              style={{
                background: '#F0F9FF',
                border: '1px solid #BAE6FD',
                borderRadius: 10,
                padding: '10px 12px',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#0369A1' }}>ARMADA MOBIL (CAR)</span>
                <span style={{ fontSize: 10, fontWeight: 900, background: '#E0F2FE', color: '#0284C7', padding: '2px 6px', borderRadius: 4 }}>
                  {stats.mobil} Unit
                </span>
              </div>
              <div style={{ fontSize: 17, fontWeight: 900, color: '#0C4A6E', marginTop: 4 }}>
                {stats.mobil} Pemakaian
              </div>
              <div style={{ fontSize: 9.5, color: '#0284C7', marginTop: 2 }}>Grandmax, Avanza, Luxio • SO & SM</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 9.5, fontWeight: 700 }}>
                <span style={{ color: '#0284C7' }}>Pinjam: {stats.mobilDispatched}</span>
                <span style={{ color: '#D97706' }}>ACC: {stats.mobilAcc}</span>
                <span style={{ color: '#16A34A' }}>Completed: {stats.mobilCompleted}</span>
              </div>
            </div>

            {/* Box Motor */}
            <div
              onClick={() => setCategoryFilter('MOTOR')}
              style={{
                background: '#FAF5FF',
                border: '1px solid #E9D5FF',
                borderRadius: 10,
                padding: '10px 12px',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#6B21A8' }}>SEPEDA MOTOR (MTR)</span>
                <span style={{ fontSize: 10, fontWeight: 900, background: '#F3E8FF', color: '#7E22CE', padding: '2px 6px', borderRadius: 4 }}>
                  {stats.motor} Unit
                </span>
              </div>
              <div style={{ fontSize: 17, fontWeight: 900, color: '#581C87', marginTop: 4 }}>
                {stats.motor} Pemakaian
              </div>
              <div style={{ fontSize: 9.5, color: '#7E22CE', marginTop: 2 }}>LEXY, NMAX, Vario • SO & SM</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 9.5, fontWeight: 700 }}>
                <span style={{ color: '#7E22CE' }}>Pinjam: {stats.motorDispatched}</span>
                <span style={{ color: '#D97706' }}>ACC: {stats.motorAcc}</span>
                <span style={{ color: '#16A34A' }}>Completed: {stats.motorCompleted}</span>
              </div>
            </div>

            {/* Box Status Operasional */}
            <div style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 10, padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#1E293B', marginBottom: 6 }}>
                STATUS OPERASIONAL & ACC
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Dispatched:</span>
                  <b>{stats.dipinjam} Unit</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Pending IC Approval:</span>
                  <b style={{ color: '#D97706' }}>{stats.acc} Form</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748B' }}>Completed (Di-ACC):</span>
                  <b style={{ color: '#16A34A' }}>{stats.selesai} Unit</b>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. VIEW MODE SEGMENTED SWITCHER (Tabel Matriks | Berkas Kartu | Peta GPS) */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div
          style={{
            display: 'inline-flex',
            background: '#ffffff',
            border: '1.5px solid #CBD5E1',
            borderRadius: 12,
            padding: 3,
            gap: 4
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('SPREADSHEET_TABLE')}
            style={{
              border: 0,
              borderRadius: 9,
              padding: '7px 14px',
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: viewMode === 'SPREADSHEET_TABLE' ? '#2563EB' : 'transparent',
              color: viewMode === 'SPREADSHEET_TABLE' ? '#ffffff' : '#475569',
              transition: 'all 0.15s ease'
            }}
          >
            <Table size={14} />
            <span>Tabel Matriks (Excel)</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('CARD_LIST')}
            style={{
              border: 0,
              borderRadius: 9,
              padding: '7px 14px',
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: viewMode === 'CARD_LIST' ? '#2563EB' : 'transparent',
              color: viewMode === 'CARD_LIST' ? '#ffffff' : '#475569',
              transition: 'all 0.15s ease'
            }}
          >
            <LayoutGrid size={14} />
            <span>Format Kartu Admin</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('MAP_SPLIT_VIEW')}
            style={{
              border: 0,
              borderRadius: 9,
              padding: '7px 14px',
              fontSize: 11.5,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: viewMode === 'MAP_SPLIT_VIEW' ? '#2563EB' : 'transparent',
              color: viewMode === 'MAP_SPLIT_VIEW' ? '#ffffff' : '#475569',
              transition: 'all 0.15s ease'
            }}
          >
            <MapIcon size={14} />
            <span>Google Maps Real & Radar</span>
          </button>
        </div>

        {/* Action Tambah Peminjaman - Hidden for Dept Head (Strict Read-Only) */}
        {canBorrow && (
          <button
            type="button"
            onClick={() => setShowAddDialog(true)}
            style={{
              background: '#16A34A',
              color: '#ffffff',
              border: 0,
              borderRadius: 10,
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: 800,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(22, 163, 74, 0.3)'
            }}
          >
            <Plus size={15} />
            <span>New Vehicle Dispatch</span>
          </button>
        )}
      </div>

      {/* 3. SEARCH & FILTER CHIP BAR */}
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #CBD5E1',
          borderRadius: 12,
          padding: '10px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}
      >
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className="search-wrap" style={{ flex: 1 }}>
            <Search size={16} />
            <input
              className="input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search plate, PIC, ticket, vehicle type, destination..."
              style={{ fontSize: 12.5 }}
            />
          </div>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="icon-btn"
              style={{ flexShrink: 0 }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter Chips Horizontal Row */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2, alignItems: 'center' }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, color: '#64748B', whiteSpace: 'nowrap' }}>Status:</span>
          {[
            { id: 'ALL', label: 'All Statuses' },
            { id: 'DIPINJAM', label: 'Dispatched' },
            { id: 'MENUNGGU_ACC', label: 'Pending IC Approval' },
            { id: 'SELESAI', label: 'Completed' },
            { id: 'PERLU_PERBAIKAN', label: 'Needs Rectification' },
            { id: 'DIABAIKAN', label: 'Dismissed' }
          ].map((st) => {
            const active = statusFilter === st.id
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                style={{
                  border: active ? '1.5px solid #2563EB' : '1px solid #CBD5E1',
                  background: active ? '#2563EB' : '#ffffff',
                  color: active ? '#ffffff' : '#334155',
                  borderRadius: 20,
                  padding: '5px 11px',
                  fontSize: 10.5,
                  fontWeight: active ? 800 : 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {st.label}
              </button>
            )
          })}

          <div style={{ width: 1, height: 16, background: '#CBD5E1', margin: '0 4px', flexShrink: 0 }} />

          <span style={{ fontSize: 10.5, fontWeight: 800, color: '#64748B', whiteSpace: 'nowrap' }}>Fleet:</span>
          {[
            { id: 'ALL', label: 'All' },
            { id: 'MOBIL', label: '🚗 Car' },
            { id: 'MOTOR', label: '🛵 Motorcycle' },
            { id: 'SO', label: 'Team SO' },
            { id: 'SM', label: 'Team SM' },
            { id: 'THIS_WEEK', label: '📅 This Week' }
          ].map((cat) => {
            const active = categoryFilter === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                style={{
                  border: active ? '1.5px solid #0284C7' : '1px solid #CBD5E1',
                  background: active ? '#0284C7' : '#ffffff',
                  color: active ? '#ffffff' : '#334155',
                  borderRadius: 20,
                  padding: '5px 11px',
                  fontSize: 10.5,
                  fontWeight: active ? 800 : 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. MAIN CONTENT CONTAINER */}
      <div style={{ flex: 1, minHeight: 460 }}>
        {/* VIEW 1: SPREADSHEET TABLE */}
        {viewMode === 'SPREADSHEET_TABLE' && (
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #CBD5E1',
              borderRadius: 14,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Table Top Header Bar */}
            <div
              style={{
                background: '#0F172A',
                color: '#ffffff',
                padding: '9px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800 }}>
                <Table size={15} color="#38BDF8" />
                <span>MATRIX TABLE ({filteredLogs.length} Records)</span>
              </div>
              <span style={{ fontSize: 11, color: '#94A3B8' }}>Scroll right to view all columns ➔</span>
            </div>

            {/* Table Scrollable Container */}
            <div className="table-wrap" style={{ border: 0, borderRadius: 0 }}>
              <table style={{ minWidth: 1280 }}>
                <thead>
                  <tr style={{ background: '#E2E8F0', borderBottom: '1.5px solid #CBD5E1' }}>
                    <th style={{ width: 45, textAlign: 'center' }}>No</th>
                    <th style={{ width: 100, textAlign: 'center' }}>Date</th>
                    <th style={{ width: 130 }}>PIC</th>
                    <th style={{ width: 65, textAlign: 'center' }}>Team</th>
                    <th style={{ width: 80, textAlign: 'center' }}>Time Out</th>
                    <th style={{ width: 130, textAlign: 'center' }}>Ticket</th>
                    <th style={{ width: 110, textAlign: 'center' }}>Plat</th>
                    <th style={{ width: 110, textAlign: 'center' }}>Type</th>
                    <th style={{ width: 150 }}>Ket. Destination</th>
                    <th style={{ width: 80, textAlign: 'center' }}>Time In</th>
                    <th style={{ width: 120 }}>Odometer & Fuel Level</th>
                    <th style={{ width: 170, textAlign: 'center' }}>Status & ACC IC</th>
                    <th style={{ width: 140, textAlign: 'center' }}>Aksi & GPS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={13} style={{ textAlign: 'center', padding: '36px 0', color: '#64748B' }}>
                        No vehicle logs match the search/filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log, idx) => (
                      <tr key={log.id} style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC' }}>
                        <td style={{ textAlign: 'center', color: '#64748B', fontWeight: 600 }}>{idx + 1}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: '#1E293B' }}>{log.tanggal}</td>
                        <td>
                          <b>{log.pic}</b>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span
                            style={{
                              background: (log.team || '').toUpperCase() === 'SO' ? '#DCFCE7' : '#FEF3C7',
                              color: (log.team || '').toUpperCase() === 'SO' ? '#166534' : '#92400E',
                              padding: '2px 7px',
                              borderRadius: 4,
                              fontSize: 10,
                              fontWeight: 900
                            }}
                          >
                            {log.team}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ background: '#EFF6FF', color: '#1D4ED8', padding: '2px 6px', borderRadius: 4, fontSize: 10.5, fontWeight: 700 }}>
                            {log.timeOut}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span
                            style={{
                              background: (log.ticket || '').startsWith('E/') ? '#EFF6FF' : '#E0F2FE',
                              color: (log.ticket || '').startsWith('E/') ? '#1D4ED8' : '#075985',
                              padding: '2px 7px',
                              borderRadius: 4,
                              fontSize: 10,
                              fontWeight: 800
                            }}
                          >
                            {log.ticket}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ background: '#0F172A', color: '#FCD34D', padding: '2px 7px', borderRadius: 4, fontSize: 10.5, fontWeight: 900 }}>
                            {log.platKendaraan}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ fontSize: 11, fontWeight: 700, color: log.isMotor ? '#7E22CE' : '#1D4ED8' }}>
                            {log.isMotor ? '🛵 ' : '🚗 '}
                            {log.typeKendaraan}
                          </span>
                        </td>
                        <td>{log.ketDestination}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span style={{ color: log.timeIn !== '-' ? '#15803D' : '#94A3B8', fontWeight: 700 }}>
                            {log.timeIn}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#334155' }}>Odo: {log.odometerOut}</div>
                          <div style={{ fontSize: 9.5, color: '#64748B' }}>Fuel Level: {log.fuelLevel}</div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          {(() => {
                            const status = normalizeVehicleStatus(log.statusArmada)
                            const badge = getVehicleStatusBadge(status)
                            const isOriginalBorrower = isVehicleBorrower(activeUser, log)
                            const canICAct = canRecordVehicleReturnForTechnician(activeUser, log) || canVerifyVehicleReturn(activeUser, log)
                            const isDeptHead = normalizeRole(activeUser?.role) === ROLES.DEPT_HEAD

                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                                <span
                                  style={{
                                    background: badge.bg,
                                    color: badge.color,
                                    border: `1px solid ${badge.border}`,
                                    padding: '3px 8px',
                                    borderRadius: 6,
                                    fontSize: 9.5,
                                    fontWeight: 800,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4
                                  }}
                                >
                                  {status === 'SELESAI' && <CheckCircle size={11} color="#16A34A" />}
                                  {badge.label}
                                </span>

                                {/* 1. STATUS: DIPINJAM */}
                                {status === 'DIPINJAM' && !isDeptHead && (
                                  <>
                                    {isOriginalBorrower && (
                                      <button
                                        type="button"
                                        onClick={() => setReturnTarget(log)}
                                        style={{
                                          background: '#2563EB',
                                          color: '#ffffff',
                                          border: 0,
                                          borderRadius: 6,
                                          padding: '4px 8px',
                                          fontSize: 9.5,
                                          fontWeight: 800,
                                          cursor: 'pointer'
                                        }}
                                      >
                                        Return Vehicle
                                      </button>
                                    )}
                                    {!isOriginalBorrower && canICAct && (
                                      <button
                                        type="button"
                                        onClick={() => setReturnTarget(log)}
                                        style={{
                                          background: '#0284C7',
                                          color: '#ffffff',
                                          border: 0,
                                          borderRadius: 6,
                                          padding: '4px 8px',
                                          fontSize: 9.5,
                                          fontWeight: 800,
                                          cursor: 'pointer'
                                        }}
                                        title="Log vehicle return on behalf of borrower engineer"
                                      >
                                        Catat Pengembalian
                                      </button>
                                    )}
                                  </>
                                )}

                                {/* 2. STATUS: MENUNGGU_ACC_KEMBALI */}
                                {status === 'MENUNGGU_ACC_KEMBALI' && canVerifyVehicleReturn(activeUser, log) && (
                                  <div style={{ display: 'inline-flex', gap: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
                                    <button
                                      type="button"
                                      onClick={() => setAccTarget(log)}
                                      style={{
                                        background: '#16A34A',
                                        color: '#ffffff',
                                        border: 0,
                                        borderRadius: 5,
                                        padding: '3px 6px',
                                        fontSize: 9,
                                        fontWeight: 800,
                                        cursor: 'pointer'
                                      }}
                                      title="Approve Vehicle Return"
                                    >
                                      Diterima
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setRejectTarget(log)}
                                      style={{
                                        background: '#0284C7',
                                        color: '#ffffff',
                                        border: 0,
                                        borderRadius: 5,
                                        padding: '3px 6px',
                                        fontSize: 9,
                                        fontWeight: 800,
                                        cursor: 'pointer'
                                      }}
                                      title="Tolak Pengembalian (Minta Perbaikan)"
                                    >
                                      Needs Rectification
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setIgnoreTarget(log)}
                                      style={{
                                        background: '#475569',
                                        color: '#ffffff',
                                        border: 0,
                                        borderRadius: 5,
                                        padding: '3px 6px',
                                        fontSize: 9,
                                        fontWeight: 800,
                                        cursor: 'pointer'
                                      }}
                                      title="Abaikan Sementara"
                                    >
                                      Dismissed
                                    </button>
                                  </div>
                                )}

                                {/* 3. STATUS: PERLU_PERBAIKAN_KEMBALI */}
                                {status === 'PERLU_PERBAIKAN_KEMBALI' && isOriginalBorrower && (
                                  <button
                                    type="button"
                                    onClick={() => setReturnTarget(log)}
                                    style={{
                                      background: '#EA580C',
                                      color: '#ffffff',
                                      border: 0,
                                      borderRadius: 6,
                                      padding: '4px 8px',
                                      fontSize: 9.5,
                                      fontWeight: 800,
                                      cursor: 'pointer'
                                    }}
                                  >
                                    Perbaiki Pengembalian
                                  </button>
                                )}

                                {/* 4. STATUS: DIABAIKAN - IC can follow-up verification */}
                                {status === 'DIABAIKAN' && canVerifyVehicleReturn(activeUser, log) && (
                                  <button
                                    type="button"
                                    onClick={() => setAccTarget(log)}
                                    style={{
                                      background: '#D97706',
                                      color: '#ffffff',
                                      border: 0,
                                      borderRadius: 5,
                                      padding: '3px 7px',
                                      fontSize: 9,
                                      fontWeight: 800,
                                      cursor: 'pointer'
                                    }}
                                    title="Proses Verifikasi Tertunda"
                                  >
                                    Verifikasi Lanjutan
                                  </button>
                                )}
                              </div>
                            )
                          })()}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            {/* View Action - Available to All Roles */}
                            <button
                              type="button"
                              onClick={() => setViewTarget(log)}
                              className="icon-btn"
                              style={{ width: 28, height: 28, color: '#0F172A', background: '#F1F5F9', border: '1px solid #CBD5E1' }}
                              title="View Vehicle Details (Read-Only)"
                            >
                              <Eye size={14} />
                            </button>
                            {/* Maps Action - Available to All Roles */}
                            <button
                              type="button"
                              onClick={() => setLiveMapTarget(log)}
                              style={{
                                background: '#E0F2FE',
                                color: '#0369A1',
                                border: '1px solid #BAE6FD',
                                borderRadius: 6,
                                padding: '4px 8px',
                                fontSize: 10,
                                fontWeight: 800,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 3
                              }}
                            >
                              <MapPin size={11} />
                              <span>Maps</span>
                            </button>
                            {/* Edit Action - EXCLUSIVELY for Administration Hub sanderlina.imelda */}
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => setEditTarget(log)}
                                className="icon-btn"
                                style={{ width: 28, height: 28, color: '#2563EB' }}
                                title="Edit Vehicle Log (Administration Hub)"
                              >
                                <Edit size={14} />
                              </button>
                            )}
                            {/* Delete Action - EXCLUSIVELY for Administration Hub sanderlina.imelda */}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(log)}
                                className="icon-btn"
                                style={{ width: 28, height: 28, color: '#0284C7' }}
                                title="Delete Vehicle Log (Administration Hub)"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* VIEW 2: CARD LIST */}
        {viewMode === 'CARD_LIST' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div
              style={{
                background: '#0F172A',
                color: '#ffffff',
                padding: '9px 14px',
                borderRadius: 10,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 800 }}>
                <LayoutGrid size={15} color="#38BDF8" />
                <span>BERKAS LOGBOOK ({filteredLogs.length} Record)</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 12 }}>
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    background: '#ffffff',
                    border: '1.5px solid #E2E8F0',
                    borderRadius: 14,
                    padding: 14,
                    boxShadow: '0 2px 8px rgba(15,23,42,0.04)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ background: '#0F172A', color: '#FCD34D', padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 900 }}>
                        {log.platKendaraan}
                      </span>
                      <span
                        style={{
                          background: log.isMotor ? '#F3E8FF' : '#EFF6FF',
                          color: log.isMotor ? '#7E22CE' : '#1D4ED8',
                          padding: '3px 8px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 800
                        }}
                      >
                        {log.isMotor ? '🛵 ' : '🚗 '}
                        {log.typeKendaraan}
                      </span>
                      <span
                        style={{
                          background: (log.team || '').toUpperCase() === 'SO' ? '#DCFCE7' : '#FEF3C7',
                          color: (log.team || '').toUpperCase() === 'SO' ? '#166534' : '#92400E',
                          padding: '3px 8px',
                          borderRadius: 6,
                          fontSize: 10,
                          fontWeight: 800
                        }}
                      >
                        Team {log.team}
                      </span>
                    </div>

                    {(() => {
                      const status = normalizeVehicleStatus(log.statusArmada)
                      const badge = getVehicleStatusBadge(status)
                      return (
                        <span
                          style={{
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                            padding: '3px 8px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 800,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4
                          }}
                        >
                          {status === 'SELESAI' && <CheckCircle size={11} color="#16A34A" />}
                          {badge.label}
                        </span>
                      )
                    })()}
                  </div>

                  {/* Body Info */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 11, color: '#64748B' }}>
                        Tiket: <b style={{ color: '#0F172A' }}>{log.ticket}</b> • Tgl: {log.tanggal}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A', marginTop: 2 }}>
                        Destination: {log.ketDestination}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#475569', fontWeight: 600 }}>
                        Driver PIC: {log.pic}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 11 }}>
                      <div style={{ color: '#2563EB', fontWeight: 700 }}>Out: {log.timeOut}</div>
                      <div style={{ color: log.timeIn !== '-' ? '#16A34A' : '#94A3B8', fontWeight: 700 }}>
                        In: {log.timeIn}
                      </div>
                    </div>
                  </div>

                  {/* Telemetry pill */}
                  <div
                    style={{
                      background: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      borderRadius: 8,
                      padding: '6px 10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 10.5
                    }}
                  >
                    <span>Odo: <b>{log.odometerOut}</b></span>
                    <span>Fuel Level: <b>{log.fuelLevel}</b></span>
                    <span style={{ color: '#0284C7' }}>GPS: {log.latitude?.toFixed(4)}, {log.longitude?.toFixed(4)}</span>
                  </div>

                  {/* Card Action Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setViewTarget(log)}
                        className="icon-btn"
                        style={{ width: 30, height: 30, color: '#0F172A', background: '#F1F5F9', border: '1px solid #CBD5E1' }}
                        title="View Vehicle Details (Read-Only)"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setLiveMapTarget(log)}
                        style={{
                          background: '#E0F2FE',
                          color: '#0369A1',
                          border: '1px solid #BAE6FD',
                          borderRadius: 8,
                          padding: '6px 10px',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 5
                        }}
                      >
                        <MapPin size={13} />
                        <span>Maps</span>
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {(() => {
                        const status = normalizeVehicleStatus(log.statusArmada)
                        const isOriginalBorrower = isVehicleBorrower(activeUser, log)
                        const canICAct = canRecordVehicleReturnForTechnician(activeUser, log) || canVerifyVehicleReturn(activeUser, log)
                        const isDeptHead = normalizeRole(activeUser?.role) === ROLES.DEPT_HEAD

                        if (isDeptHead) return null

                        if (status === 'DIPINJAM') {
                          if (isOriginalBorrower) {
                            return (
                              <button
                                type="button"
                                onClick={() => setReturnTarget(log)}
                                style={{
                                  background: '#2563EB',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 8,
                                  padding: '6px 10px',
                                  fontSize: 11,
                                  fontWeight: 800,
                                  cursor: 'pointer'
                                }}
                              >
                                Return
                              </button>
                            )
                          }
                          if (!isOriginalBorrower && canICAct) {
                            return (
                              <button
                                type="button"
                                onClick={() => setReturnTarget(log)}
                                style={{
                                  background: '#0284C7',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 8,
                                  padding: '6px 10px',
                                  fontSize: 11,
                                  fontWeight: 800,
                                  cursor: 'pointer'
                                }}
                                title="Log vehicle return on behalf of field engineer"
                              >
                                Log Return
                              </button>
                            )
                          }
                        }

                        if (status === 'MENUNGGU_ACC_KEMBALI' && canVerifyVehicleReturn(activeUser, log)) {
                          return (
                            <div style={{ display: 'inline-flex', gap: 4 }}>
                              <button
                                type="button"
                                onClick={() => setAccTarget(log)}
                                style={{
                                  background: '#16A34A',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 6,
                                  padding: '5px 8px',
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  cursor: 'pointer'
                                }}
                                title="ACC Pengembalian"
                              >
                                Diterima
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectTarget(log)}
                                style={{
                                  background: '#0284C7',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 6,
                                  padding: '5px 8px',
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  cursor: 'pointer'
                                }}
                                title="Tolak Pengembalian"
                              >
                                Needs Rectification
                              </button>
                              <button
                                type="button"
                                onClick={() => setIgnoreTarget(log)}
                                style={{
                                  background: '#475569',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 6,
                                  padding: '5px 8px',
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  cursor: 'pointer'
                                }}
                                title="Abaikan Pengembalian"
                              >
                                Dismissed
                              </button>
                            </div>
                          )
                        }

                        if (status === 'PERLU_PERBAIKAN_KEMBALI' && isOriginalBorrower) {
                          return (
                            <button
                              type="button"
                              onClick={() => setReturnTarget(log)}
                              style={{
                                background: '#EA580C',
                                color: '#ffffff',
                                border: 0,
                                borderRadius: 8,
                                padding: '6px 10px',
                                fontSize: 11,
                                fontWeight: 800,
                                cursor: 'pointer'
                              }}
                            >
                              Perbaiki
                            </button>
                          )
                        }

                        if (status === 'DIABAIKAN' && canVerifyVehicleReturn(activeUser, log)) {
                          return (
                            <button
                              type="button"
                              onClick={() => setAccTarget(log)}
                              style={{
                                background: '#D97706',
                                color: '#ffffff',
                                border: 0,
                                borderRadius: 8,
                                padding: '6px 10px',
                                fontSize: 11,
                                fontWeight: 800,
                                cursor: 'pointer'
                              }}
                            >
                              Verifikasi Lanjutan
                            </button>
                          )
                        }

                        return null
                      })()}

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => setEditTarget(log)}
                          className="icon-btn"
                          style={{ width: 30, height: 30, color: '#2563EB' }}
                          title="Edit Vehicle Log (Administration Hub)"
                        >
                          <Edit size={15} />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(log)}
                          className="icon-btn"
                          style={{ width: 30, height: 30, color: '#0284C7' }}
                          title="Delete Vehicle Log (Administration Hub)"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* VIEW 3: MAP SPLIT VIEW (Google Maps Real & Radar) */}
        {viewMode === 'MAP_SPLIT_VIEW' && (
          <div
            className="vehicle-map-split-view"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.4fr) minmax(320px, 1fr)',
              gap: 12,
              height: 520,
              minHeight: 480,
              maxHeight: 560,
              background: '#ffffff',
              border: '1px solid #CBD5E1',
              borderRadius: 14,
              padding: 10,
              overflow: 'hidden'
            }}
          >
            {/* Left: Interactive Real Leaflet / Google Maps */}
            <div
              className="vehicle-map-left-col"
              style={{
                position: 'relative',
                zIndex: 1,
                isolation: 'isolate',
                overflow: 'hidden',
                borderRadius: 10,
                height: '100%',
                maxHeight: 520
              }}
            >
              <MapContainer
                center={mapCenter}
                zoom={selectedVehicle ? 15 : 13}
                style={{ width: '100%', height: '100%' }}
                zoomControl={false}
              >
                {/* Tile Layer based on mapStyle with subdomains & key for clean refresh */}
                <TileLayer
                  key={mapStyle}
                  url={
                    mapStyle === 'real'
                      ? 'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
                      : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
                  }
                  subdomains={mapStyle === 'real' ? ['mt0', 'mt1', 'mt2', 'mt3'] : ['a', 'b', 'c']}
                  maxZoom={20}
                  attribution={mapStyle === 'real' ? '&copy; Google Maps' : '&copy; OpenStreetMap contributors'}
                />

                <MapResizeController />

                <MapCenterController
                  center={mapCenter}
                  zoom={selectedVehicle ? 15 : 13}
                />

                {/* Custom Floating Recenter & Zoom Controls inside map at z-index: 400 */}
                <MapCustomControls onRecenter={() => setSelectedVehicle(null)} />

                {/* Basecamp Marker Menara Kadin */}
                <Marker position={[KADIN_LAT, KADIN_LNG]} icon={kadinIcon}>
                  <Popup>
                    <div style={{ minWidth: 190 }}>
                      <div style={{ fontWeight: 900, color: '#1E3A8A', fontSize: 13 }}>
                        🏢 KANTOR MENARA KADIN
                      </div>
                      <div style={{ fontSize: 11, color: '#475569', marginTop: 3 }}>
                        Titik Awal Basecamp Peminjaman &amp; Pengembalian Armada
                      </div>
                      <a
                        href={`https://maps.google.com/?q=${KADIN_LAT},${KADIN_LNG}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'block',
                          textAlign: 'center',
                          marginTop: 8,
                          background: '#2563EB',
                          color: '#ffffff',
                          padding: '5px',
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 700,
                          textDecoration: 'none'
                        }}
                      >
                        🧭 Buka Google Maps
                      </a>
                    </div>
                  </Popup>
                </Marker>

                {/* Markers for all vehicles */}
                {filteredLogs.map((veh) => {
                  const vehLat = Number(veh.latitude) || KADIN_LAT
                  const vehLng = Number(veh.longitude) || KADIN_LNG
                  return (
                    <Marker
                      key={veh.id}
                      position={[vehLat, vehLng]}
                      icon={getVehicleIcon(veh.isMotor)}
                      eventHandlers={{
                        click: () => setSelectedVehicle(veh)
                      }}
                    >
                      <Popup>
                        <div style={{ minWidth: 190 }}>
                          <div style={{ fontWeight: 900, color: '#0F172A', fontSize: 13 }}>
                            {veh.platKendaraan} ({veh.typeKendaraan})
                          </div>
                          <div style={{ fontSize: 11, color: '#334155', marginTop: 4 }}>
                            <b>PIC:</b> {veh.pic} (Team {veh.team})<br />
                            <b>Destination:</b> {veh.ketDestination}<br />
                            <b>Status:</b> {veh.statusArmada}<br />
                            <b>Odo / Fuel Level:</b> {veh.odometerOut} • {veh.fuelLevel}
                          </div>
                          <button
                            type="button"
                            onClick={() => setLiveMapTarget(veh)}
                            style={{
                              width: '100%',
                              marginTop: 8,
                              background: '#0284C7',
                              color: '#ffffff',
                              border: 0,
                              padding: '6px',
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            🧭 Buka Radar Live
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  )
                })}
              </MapContainer>

              {/* Floating Map Style Toggle (Google Maps Real / Vektor) - z-index: 400 */}
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  zIndex: 400,
                  display: 'inline-flex',
                  background: 'rgba(15, 23, 42, 0.88)',
                  borderRadius: 10,
                  padding: 3,
                  gap: 3,
                  backdropFilter: 'blur(6px)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                }}
              >
                <button
                  type="button"
                  onClick={() => setMapStyle('real')}
                  style={{
                    border: 0,
                    borderRadius: 8,
                    padding: '6px 12px',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    background: mapStyle === 'real' ? '#2563EB' : 'transparent',
                    color: mapStyle === 'real' ? '#ffffff' : '#94A3B8',
                    transition: 'all 0.15s ease'
                  }}
                >
                  🌍 Google Maps Real
                </button>
                <button
                  type="button"
                  onClick={() => setMapStyle('vektor')}
                  style={{
                    border: 0,
                    borderRadius: 8,
                    padding: '6px 12px',
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    background: mapStyle === 'vektor' ? '#2563EB' : 'transparent',
                    color: mapStyle === 'vektor' ? '#ffffff' : '#94A3B8',
                    transition: 'all 0.15s ease'
                  }}
                >
                  🗺️ Vektor
                </button>
              </div>

              {/* Floating Live GPS Indicator - z-index: 400 */}
              <div
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  zIndex: 400,
                  background: 'rgba(15, 23, 42, 0.92)',
                  borderRadius: 10,
                  padding: '8px 12px',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  backdropFilter: 'blur(4px)',
                  border: '1px solid #38BDF8',
                  maxWidth: '55%',
                  boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: 'rgba(22, 163, 74, 0.3)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0
                  }}
                >
                  <Navigation size={12} color="#4ADE80" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 11, fontWeight: 800 }}>GPS Live</span>
                    <span style={{ background: '#16A34A', fontSize: 8.5, fontWeight: 900, padding: '1px 5px', borderRadius: 4 }}>
                      LIVE
                    </span>
                  </div>
                  <div style={{ fontSize: 9.5, color: '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedVehicle && Number(selectedVehicle.latitude)
                      ? `${selectedVehicle.platKendaraan} • ${Number(selectedVehicle.latitude).toFixed(4)}, ${Number(selectedVehicle.longitude).toFixed(4)}`
                      : 'Menara Kadin • -6.2322, 106.8317'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Sidebar Vehicle List (Aligned with Map height: max-height: 520px; overflow-y: auto) */}
            <div
              className="vehicle-map-right-col"
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                maxHeight: 520,
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: '#1E293B',
                  marginBottom: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexShrink: 0
                }}
              >
                <span>Fleet Registry ({filteredLogs.length})</span>
                {selectedVehicle && (
                  <button
                    type="button"
                    onClick={() => setSelectedVehicle(null)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#2563EB',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: '2px 6px'
                    }}
                  >
                    Reset Pilihan
                  </button>
                )}
              </div>
              <div
                style={{
                  flex: 1,
                  maxHeight: 470,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  paddingRight: 4
                }}
              >
                {filteredLogs.map((log) => {
                  const isSelected = selectedVehicle?.id === log.id
                  return (
                    <div
                      key={log.id}
                      onClick={() => setSelectedVehicle(log)}
                      style={{
                        background: isSelected ? '#EFF6FF' : '#ffffff',
                        border: isSelected ? '1.5px solid #2563EB' : '1px solid #E2E8F0',
                        borderRadius: 10,
                        padding: 10,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ background: '#1E293B', color: '#FCD34D', padding: '2px 6px', borderRadius: 4, fontSize: 10.5, fontWeight: 900 }}>
                          {log.platKendaraan}
                        </span>
                        {(() => {
                          const status = normalizeVehicleStatus(log.statusArmada)
                          const badge = getVehicleStatusBadge(status)
                          return (
                            <span
                              style={{
                                background: badge.bg,
                                color: badge.color,
                                border: `1px solid ${badge.border}`,
                                padding: '2px 6px',
                                borderRadius: 4,
                                fontSize: 9.5,
                                fontWeight: 800
                              }}
                            >
                              {badge.label}
                            </span>
                          )
                        })()}
                      </div>

                      <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
                        {log.typeKendaraan} - PIC: {log.pic}
                      </div>
                      <div style={{ fontSize: 10, color: '#2563EB', fontWeight: 600 }}>
                        Tiket: {log.ticket} • Out: {log.timeOut}
                      </div>
                      <div style={{ fontSize: 10, color: '#64748B', marginTop: 2 }}>
                        Destination: {log.ketDestination}
                      </div>

                      <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setViewTarget(log)
                          }}
                          style={{
                            background: '#F1F5F9',
                            color: '#0F172A',
                            border: '1px solid #CBD5E1',
                            borderRadius: 6,
                            padding: '5px',
                            fontSize: 10,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                          title="Lihat Detail (Read-Only)"
                        >
                          <Eye size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setLiveMapTarget(log)
                          }}
                          style={{
                            flex: 1,
                            background: '#0284C7',
                            color: '#ffffff',
                            border: 0,
                            borderRadius: 6,
                            padding: '5px',
                            fontSize: 10,
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          Radar GPS
                        </button>
                        {(() => {
                          const status = normalizeVehicleStatus(log.statusArmada)
                          const isOriginalBorrower = isVehicleBorrower(activeUser, log)
                          const canICAct = canRecordVehicleReturnForTechnician(activeUser, log) || canVerifyVehicleReturn(activeUser, log)
                          const isDeptHead = normalizeRole(activeUser?.role) === ROLES.DEPT_HEAD

                          if (isDeptHead) return null

                          if (status === 'DIPINJAM') {
                            if (isOriginalBorrower) {
                              return (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setReturnTarget(log)
                                  }}
                                  style={{
                                    flex: 1,
                                    background: '#2563EB',
                                    color: '#ffffff',
                                    border: 0,
                                    borderRadius: 6,
                                    padding: '5px',
                                    fontSize: 10,
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                  }}
                                >
                                  Return
                                </button>
                              )
                            }
                            if (!isOriginalBorrower && canICAct) {
                              return (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setReturnTarget(log)
                                  }}
                                  style={{
                                    flex: 1,
                                    background: '#0284C7',
                                    color: '#ffffff',
                                    border: 0,
                                    borderRadius: 6,
                                    padding: '5px',
                                    fontSize: 10,
                                    fontWeight: 700,
                                    cursor: 'pointer'
                                  }}
                                  title="Log vehicle return on behalf of field engineer"
                                >
                                  Log Return
                                </button>
                              )
                            }
                          }

                          if (status === 'MENUNGGU_ACC_KEMBALI' && canVerifyVehicleReturn(activeUser, log)) {
                            return (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setAccTarget(log)
                                }}
                                style={{
                                  flex: 1,
                                  background: '#16A34A',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 6,
                                  padding: '5px',
                                  fontSize: 10,
                                  fontWeight: 700,
                                  cursor: 'pointer'
                                }}
                              >
                                ACC IC
                              </button>
                            )
                          }

                          if (status === 'PERLU_PERBAIKAN_KEMBALI' && isOriginalBorrower) {
                            return (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setReturnTarget(log)
                                }}
                                style={{
                                  flex: 1,
                                  background: '#EA580C',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 6,
                                  padding: '5px',
                                  fontSize: 10,
                                  fontWeight: 700,
                                  cursor: 'pointer'
                                }}
                              >
                                Perbaiki
                              </button>
                            )
                          }

                          if (status === 'DIABAIKAN' && canVerifyVehicleReturn(activeUser, log)) {
                            return (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setAccTarget(log)
                                }}
                                style={{
                                  flex: 1,
                                  background: '#D97706',
                                  color: '#ffffff',
                                  border: 0,
                                  borderRadius: 6,
                                  padding: '5px',
                                  fontSize: 10,
                                  fontWeight: 700,
                                  cursor: 'pointer'
                                }}
                              >
                                Verifikasi
                              </button>
                            )
                          }

                          return null
                        })()}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* MODAL 0: DETAIL KENDARAAN (View Read-Only Dialog)            */}
      {/* ============================================================ */}
      {viewTarget && (
        <ViewVehicleDetailModal
          log={viewTarget}
          onClose={() => setViewTarget(null)}
          onOpenMap={() => {
            const t = viewTarget
            setViewTarget(null)
            setLiveMapTarget(t)
          }}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 1: TAMBAH PEMINJAMAN KENDARAAN (Add Vehicle Loan Dialog)  */}
      {/* ============================================================ */}
      {showAddDialog && (
        <AddVehicleLoanModal
          activeUser={activeUser}
          onClose={() => setShowAddDialog(false)}
          onSubmit={handleAddLog}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 2: FORM PENGEMBALIAN KENDARAAN (Return Dialog)            */}
      {/* ============================================================ */}
      {returnTarget && (
        <ReturnVehicleModal
          log={returnTarget}
          activeUser={activeUser}
          onClose={() => setReturnTarget(null)}
          onSubmit={handleReturnSubmit}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 3: PERSETUJUAN & DITERIMA OLEH IC (Acc Return Dialog)    */}
      {/* ============================================================ */}
      {accTarget && (
        <AccReturnModal
          log={accTarget}
          activeUser={activeUser}
          onClose={() => setAccTarget(null)}
          onSubmit={handleAccSubmit}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 3B: PENOLAKAN PENGEMBALIAN OLEH IC (Reject Return Dialog) */}
      {/* ============================================================ */}
      {rejectTarget && (
        <RejectReturnModal
          log={rejectTarget}
          activeUser={activeUser}
          onClose={() => setRejectTarget(null)}
          onSubmit={handleRejectSubmit}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 3C: ABAIKAN PENGEMBALIAN OLEH IC (Ignore Return Dialog)  */}
      {/* ============================================================ */}
      {ignoreTarget && (
        <IgnoreReturnModal
          log={ignoreTarget}
          activeUser={activeUser}
          onClose={() => setIgnoreTarget(null)}
          onSubmit={handleIgnoreSubmit}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 4: EDIT LOG KENDARAAN (Administration Hub Only)         */}
      {/* ============================================================ */}
      {editTarget && (
        <EditVehicleModal
          log={editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={handleEditSubmit}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 5: KONFIRMASI HAPUS (Administration Hub Only)           */}
      {/* ============================================================ */}
      {deleteTarget && (
        <div className="modal-backdrop" onClick={() => setDeleteTarget(null)} style={{ zIndex: 10000 }}>
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 440, padding: 20, borderRadius: 16 }}
          >
            <h3 style={{ margin: 0, fontSize: 16, color: '#0284C7' }}>Delete Vehicle Log</h3>
            <p style={{ fontSize: 12, color: '#475569', margin: '10px 0 16px' }}>
              Are you sure you want to delete fleet dispatch record <b>{deleteTarget.platKendaraan}</b> ({deleteTarget.ticket} - {deleteTarget.pic})?
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: '1px solid #CBD5E1',
                  background: '#ffffff',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteTarget.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: 0,
                  background: '#0284C7',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: 'pointer'
                }}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 6: LIVE TRACKING & RADAR POPUP                           */}
      {/* ============================================================ */}
      {liveMapTarget && (
        <LiveRadarMapModal
          log={liveMapTarget}
          onClose={() => setLiveMapTarget(null)}
        />
      )}
    </div>
  )
}
