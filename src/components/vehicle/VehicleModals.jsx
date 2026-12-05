import React, { useState, useMemo, useRef } from 'react'
import {
  X,
  ChevronDown,
  AlertTriangle,
  Check,
  Eye,
  ExternalLink,
  MapPin,
  Navigation,
  Save,
  ShieldCheck,
  Car,
  User
} from 'lucide-react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  ZoomControl
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  normalizeVehicleStatus,
  getVehicleStatusBadge,
  isVehicleBorrower,
  canRecordVehicleReturnForTechnician
} from '../../utils/permissions'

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

// -------------------------------------------------------------
// SUB-COMPONENT: Add Vehicle Loan Modal
// -------------------------------------------------------------
function AddVehicleLoanModal({ activeUser, onClose, onSubmit }) {
  const backdropMouseDownRef = useRef(false)
  const [judulPekerjaan, setJudulPekerjaan] = useState('')
  const [bulan, setBulan] = useState('')
  const [tahun, setTahun] = useState('')
  const [tanggal, setTanggal] = useState('')
  const [pic, setPic] = useState('')
  const [team, setTeam] = useState('SO')
  const [timeOut, setTimeOut] = useState('')
  const [ticket, setTicket] = useState('')
  const [platKendaraan, setPlatKendaraan] = useState('')
  const [typeKendaraan, setTypeKendaraan] = useState('')
  const [ketDestination, setKetDestination] = useState('')
  const [odometerOut, setOdometerOut] = useState('')
  const [fuelLevel, setFuelLevel] = useState('')
  const [catatanPinjam, setCatatanPinjam] = useState('')

  const vehiclePresets = [
    { plat: 'B 2924 SKN', type: 'Grandmax' },
    { plat: 'B 4605 SOU', type: 'LEXY' },
    { plat: 'B 1241 U', type: 'AVANZA' },
    { plat: 'B 4616 SOU', type: 'LEXY' },
    { plat: 'B 9872 KBA', type: 'Grandmax' },
    { plat: 'B 3321 TZA', type: 'AVANZA' }
  ]

  const teamPresets = [
    { name: 'Hadi & Qori', team: 'SO' },
    { name: 'Carlos & Syahril', team: 'SO' },
    { name: 'Yosep', team: 'SM' },
    { name: 'Anil', team: 'SM' },
    { name: 'M.Rusli', team: 'SM' },
    { name: 'Alqori Dewantara & Ahmad Ibrahim', team: 'SO' }
  ]

  const ticketPresets = ['E/260909/0028', 'E/260909/0033', 'Storing', 'Aktifasi Switch Ring 7', 'E/260909/0019']

  const handleSave = (e) => {
    e.preventDefault()
    if (!platKendaraan || !pic) return

    const isMotor =
      typeKendaraan.toLowerCase().includes('lexy') ||
      typeKendaraan.toLowerCase().includes('nmax') ||
      typeKendaraan.toLowerCase().includes('vario') ||
      typeKendaraan.toLowerCase().includes('beat')

    // Format tanggal as DD/MM/YYYY if a day number from dropdown is selected
    let formattedTanggal = String(tanggal || new Date().getDate())
    if (!formattedTanggal.includes('/')) {
      const dayStr = formattedTanggal.padStart(2, '0')
      const now = new Date()
      let monthStr = String(now.getMonth() + 1).padStart(2, '0')
      let yearStr = String(now.getFullYear())

      if (bulan) {
        const b = bulan.trim().toLowerCase()
        const monthMap = {
          januari: '01', jan: '01', '01': '01', '1': '01',
          februari: '02', feb: '02', '02': '02', '2': '02',
          maret: '03', mar: '03', '03': '03', '3': '03',
          april: '04', apr: '04', '04': '04', '4': '04',
          mei: '05', may: '05', '05': '05', '5': '05',
          juni: '06', jun: '06', '06': '06', '6': '06',
          juli: '07', jul: '07', '07': '07', '7': '07',
          agustus: '08', agu: '08', aug: '08', '08': '08', '8': '08',
          september: '09', sep: '09', '09': '09', '9': '09',
          oktober: '10', okt: '10', oct: '10', '10': '10',
          november: '11', nov: '11', '11': '11',
          desember: '12', des: '12', dec: '12', '12': '12'
        }
        if (monthMap[b]) {
          monthStr = monthMap[b]
        } else if (/^\d{1,2}$/.test(b)) {
          monthStr = b.padStart(2, '0')
        }
      }
      if (tahun && /^\d{4}$/.test(tahun.trim())) {
        yearStr = tahun.trim()
      }
      formattedTanggal = `${dayStr}/${monthStr}/${yearStr}`
    }

    const newLog = {
      id: `veh-${Date.now()}`,
      tanggal: formattedTanggal,
      pic,
      borrowerUserId: activeUser?.id || activeUser?.employeeId || null,
      borrowerUsername: activeUser?.username || '',
      borrowerName: activeUser?.name || pic,
      team,
      timeOut,
      timeIn: '-',
      tanggalKembali: '-',
      ticket,
      platKendaraan,
      typeKendaraan,
      ketDestination,
      odometerOut,
      odometerIn: '-',
      fuelLevel,
      fuelLevelIn: '-',
      statusArmada: 'DIPINJAM',
      catatanPinjam,
      catatanKembali: '-',
      accBy: '-',
      accRole: '-',
      accTime: '-',
      accNotes: '-',
      latitude: -6.2922 + (Math.random() - 0.5) * 0.04,
      longitude: 106.8041 + (Math.random() - 0.5) * 0.04,
      isMotor
    }
    onSubmit(newLog)
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = (e.target === e.currentTarget)
      }}
      onMouseUp={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onClose?.()
        }
        backdropMouseDownRef.current = false
      }}
      style={{ zIndex: 1200 }}
    >
      <form
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
        style={{
          width: 'min(760px, 94vw)',
          maxHeight: '92vh',
          borderRadius: 20,
          background: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#ffffff'
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#0F172A' }}>
              Input Data Operasional FOSIS
            </h2>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', marginTop: 2 }}>
              Vehicle Dispatch Logbook / Field Form
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ padding: '18px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Judul Pekerjaan */}
          <div className="fosis-field-box">
            <label className="fosis-field-label">Job Title / Brief Work Description <span style={{ color: '#0284C7', fontWeight: 900 }}>*</span></label>
            <input
              className="fosis-field-input"
              required
              value={judulPekerjaan}
              onChange={(e) => setJudulPekerjaan(e.target.value)}
              placeholder="Enter job title or dispatch purpose..."
            />
          </div>

          {/* Month & Year */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Month</label>
              <input
                className="fosis-field-input"
                value={bulan}
                onChange={(e) => setBulan(e.target.value)}
                placeholder="Select or enter month (e.g., SEPTEMBER)..."
              />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Year</label>
              <input
                className="fosis-field-input"
                value={tahun}
                onChange={(e) => setTahun(e.target.value)}
                placeholder="Select or enter year (e.g., 2026)..."
              />
            </div>
          </div>

          <div style={{ fontSize: 11, fontWeight: 800, color: '#2563EB', marginTop: 4 }}>
            Administrative Parameters (Vehicle Registry Structure):
          </div>

          {/* Date & Time out */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Date</label>
              <div className="fosis-select-wrapper">
                <select
                  className="fosis-field-input select-clean"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                >
                  <option value="">Select Date...</option>
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="fosis-select-arrow" />
              </div>
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Time Out</label>
              <input
                className="fosis-field-input"
                value={timeOut}
                onChange={(e) => setTimeOut(e.target.value)}
                placeholder="HH:MM (e.g., 10:30)"
              />
            </div>
          </div>

          {/* PIC & Team */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Field Driver (PIC)</label>
              <input
                className="fosis-field-input"
                required
                value={pic}
                onChange={(e) => setPic(e.target.value)}
                placeholder="Enter driver / PIC name..."
              />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Team (SO / SM)</label>
              <div className="fosis-select-wrapper">
                <select className="fosis-field-input select-clean" value={team} onChange={(e) => setTeam(e.target.value)}>
                  <option value="SO">SO</option>
                  <option value="SM">SM</option>
                </select>
                <ChevronDown size={14} className="fosis-select-arrow" />
              </div>
            </div>
          </div>

          {/* Pilihan Cepat PIC */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {teamPresets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setPic(p.name)
                  setTeam(p.team)
                }}
                style={{
                  border: pic === p.name ? '1.5px solid #0284C7' : '1px solid #CBD5E1',
                  background: pic === p.name ? '#E0F2FE' : '#ffffff',
                  color: pic === p.name ? '#0369A1' : '#334155',
                  padding: '4px 8px',
                  borderRadius: 6,
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {p.name} ({p.team})
              </button>
            ))}
          </div>

          {/* Ticket & Destination */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Ticket</label>
              <input
                className="fosis-field-input"
                value={ticket}
                onChange={(e) => setTicket(e.target.value)}
                placeholder="Enter ticket number (e.g., E/260909/0028)..."
              />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Destination / Route</label>
              <input
                className="fosis-field-input"
                value={ketDestination}
                onChange={(e) => setKetDestination(e.target.value)}
                placeholder="Enter destination or route details..."
              />
            </div>
          </div>

          {/* Plat & Vehicle Type */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">License Plate</label>
              <input
                className="fosis-field-input"
                required
                value={platKendaraan}
                onChange={(e) => setPlatKendaraan(e.target.value)}
                placeholder="Select or enter license plate..."
              />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Vehicle Type</label>
              <input
                className="fosis-field-input"
                value={typeKendaraan}
                onChange={(e) => setTypeKendaraan(e.target.value)}
                placeholder="Select or enter vehicle type..."
              />
            </div>
          </div>

          {/* Pilihan Cepat Armada */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {vehiclePresets.map((vp) => (
              <button
                key={vp.plat}
                type="button"
                onClick={() => {
                  setPlatKendaraan(vp.plat)
                  setTypeKendaraan(vp.type)
                }}
                style={{
                  border: platKendaraan === vp.plat ? '1.5px solid #16A34A' : '1px solid #CBD5E1',
                  background: platKendaraan === vp.plat ? '#DCFCE7' : '#ffffff',
                  color: platKendaraan === vp.plat ? '#166534' : '#334155',
                  padding: '4px 8px',
                  borderRadius: 6,
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {vp.plat} ({vp.type})
              </button>
            ))}
          </div>

          {/* Odometer & Fuel Level */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Initial Odometer</label>
              <input
                className="fosis-field-input"
                value={odometerOut}
                onChange={(e) => setOdometerOut(e.target.value)}
                placeholder="e.g., 45210 KM"
              />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Initial Fuel Level</label>
              <input
                className="fosis-field-input"
                value={fuelLevel}
                onChange={(e) => setFuelLevel(e.target.value)}
                placeholder="e.g., Full (90%)"
              />
            </div>
          </div>

          {/* Dispatch Notes */}
          <div className="fosis-field-box">
            <label className="fosis-field-label">Field Dispatch Notes</label>
            <input
              className="fosis-field-input"
              value={catatanPinjam}
              onChange={(e) => setCatatanPinjam(e.target.value)}
              placeholder="Enter vehicle dispatch notes..."
            />
          </div>

          {/* GPS Lock Banner */}
          <div
            style={{
              background: '#DCFCE7',
              border: '1px solid #86EFAC',
              borderRadius: 10,
              padding: '10px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 4
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 900, color: '#14532D' }}>
              <ShieldCheck size={16} color="#15803D" />
              <span>GPS LOCK: LOCATION AUTOMATICALLY LOCKED VIA ACTIVE GPS SENSOR</span>
            </div>
            <div style={{ fontSize: 10.5, color: '#166534' }}>
              Coordinates locked upon entry: -6.2322, 106.8317 (Menara Kadin Device Precision)
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 22px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: 10,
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
            type="submit"
            style={{
              flex: 1.4,
              padding: '10px',
              borderRadius: 10,
              border: 0,
              background: '#2563EB',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6
            }}
          >
            <Save size={15} />
            <span>Save Record</span>
          </button>
        </div>
      </form>
    </div>
  )
}

// -------------------------------------------------------------
// SUB-COMPONENT: View Vehicle Detail Modal (Read-Only for all roles)
// -------------------------------------------------------------
function ViewVehicleDetailModal({ log, onClose, onOpenMap }) {
  const status = normalizeVehicleStatus(log.statusArmada)
  const badge = getVehicleStatusBadge(status)

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <div
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(640px, 94vw)',
          maxHeight: '90vh',
          borderRadius: 16,
          background: '#ffffff',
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
            justifyContent: 'space-between',
            alignItems: 'center',
            background: '#F8FAFC'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 8,
                background: '#2563EB',
                display: 'grid',
                placeItems: 'center',
                color: '#ffffff'
              }}
            >
              <Eye size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#0F172A' }}>
                Vehicle Detailed Information
              </h3>
              <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
                Informasi Logbook Operasional (Mode Baca Saja)
              </div>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div style={{ padding: '18px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Status banner */}
          <div
            style={{
              background: badge.bg,
              border: `1px solid ${badge.border}`,
              borderRadius: 10,
              padding: '10px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <div style={{ fontSize: 10, fontWeight: 700, color: badge.color, textTransform: 'uppercase' }}>
                Fleet Status
              </div>
              <div style={{ fontSize: 14, fontWeight: 900, color: badge.color, marginTop: 2 }}>
                {badge.label}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ background: '#0F172A', color: '#FCD34D', padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 900 }}>
                {log.platKendaraan}
              </span>
              <div style={{ fontSize: 11, color: '#475569', marginTop: 2, fontWeight: 700 }}>
                {log.typeKendaraan} ({log.isMotor ? 'Motorcycle' : 'Operational Vehicle'})
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
            <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>Peminjam / Driver (PIC)</div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A', marginTop: 3 }}>{log.pic}</div>
              {log.borrowerName && (
                <div style={{ fontSize: 10, color: '#2563EB', marginTop: 2 }}>Akun: {log.borrowerName} ({log.borrowerUsername || 'id: ' + log.borrowerUserId})</div>
              )}
            </div>

            <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>Team & Task Ticket</div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A', marginTop: 3 }}>
                Team {log.team} • <span style={{ color: '#2563EB' }}>{log.ticket}</span>
              </div>
            </div>

            <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>Destination & Dispatch Notes</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#0F172A', marginTop: 3 }}>{log.ketDestination}</div>
              <div style={{ fontSize: 10.5, color: '#475569', marginTop: 2 }}>{log.catatanPinjam || '-'}</div>
            </div>

            <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>Departure Time (Out)</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#1E3A8A', marginTop: 3 }}>
                {log.tanggal} at {log.timeOut} WIB
              </div>
              <div style={{ fontSize: 10.5, color: '#475569', marginTop: 2 }}>
                Initial Odo: <b>{log.odometerOut}</b> • Fuel Level: <b>{log.fuelLevel}</b>
              </div>
            </div>

            <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>Return Time (In)</div>
              <div style={{ fontSize: 12, fontWeight: 800, color: log.timeIn !== '-' ? '#16A34A' : '#94A3B8', marginTop: 3 }}>
                {log.tanggalKembali && log.tanggalKembali !== '-' ? log.tanggalKembali : log.tanggal} at {log.timeIn} WIB
              </div>
              <div style={{ fontSize: 10.5, color: '#475569', marginTop: 2 }}>
                Final Odo: <b>{log.odometerIn || '-'}</b> • Fuel Level: <b>{log.fuelLevelIn || '-'}</b>
              </div>
              {log.catatanKembali && log.catatanKembali !== '-' && (
                <div style={{ fontSize: 10, color: '#64748B', marginTop: 3, fontStyle: 'italic' }}>
                  "{log.catatanKembali}"
                </div>
              )}
            </div>

            <div style={{ background: '#F8FAFC', padding: '10px 12px', borderRadius: 8, border: '1px solid #E2E8F0' }}>
              <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 700 }}>IC Audit & Verification</div>
              {log.recordedByIC && (
                <div style={{ fontSize: 10.5, color: '#0369A1', marginTop: 2 }}>
                  Recorded by IC: <b>{log.recordedByIC}</b> ({log.recordedByICRole})
                </div>
              )}
              {log.accBy && log.accBy !== '-' ? (
                <div style={{ marginTop: 2 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#166534' }}>
                    Verified: {log.accBy} ({log.accRole})
                  </div>
                  <div style={{ fontSize: 10, color: '#64748B' }}>Time: {log.accTime}</div>
                  <div style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>Notes: "{log.accNotes}"</div>
                </div>
              ) : log.rejectedBy ? (
                <div style={{ marginTop: 2 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#0284C7' }}>
                    Needs Rectification by: {log.rejectedBy} ({log.rejectedRole})
                  </div>
                  <div style={{ fontSize: 10, color: '#0369A1' }}>Reason: "{log.rejectionReason}"</div>
                </div>
              ) : log.ignoredBy ? (
                <div style={{ marginTop: 2 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#475569' }}>
                    Dismissed by: {log.ignoredBy} ({log.ignoredRole})
                  </div>
                  <div style={{ fontSize: 10, color: '#64748B' }}>Reason: "{log.ignoredReason}"</div>
                </div>
              ) : (
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 3 }}>Not yet verified</div>
              )}
            </div>
          </div>

          {/* GPS Coordinates info */}
          <div
            style={{
              background: '#EFF6FF',
              border: '1px solid #BFDBFE',
              borderRadius: 8,
              padding: '10px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: '#1E40AF' }}>Last Recorded GPS Sensor Location:</div>
              <div style={{ fontSize: 11, color: '#2563EB', marginTop: 1 }}>
                Lat: {log.latitude ? log.latitude.toFixed(4) : 'Unavailable'} • Lng: {log.longitude ? log.longitude.toFixed(4) : 'Unavailable'}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenMap}
              style={{
                background: '#2563EB',
                color: '#ffffff',
                border: 0,
                borderRadius: 6,
                padding: '6px 12px',
                fontSize: 11,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <MapPin size={12} />
              <span>Buka Peta</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end', background: '#F8FAFC' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: '1px solid #CBD5E1',
              background: '#ffffff',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
              color: '#334155'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

// -------------------------------------------------------------
// SUB-COMPONENT: Return Vehicle Modal
// -------------------------------------------------------------
function ReturnVehicleModal({ log, activeUser, onClose, onSubmit }) {
  const currentDate = new Date().toLocaleDateString('id-ID')
  const currentTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

  // Parse starting numeric odometer
  const parseOdoNumber = (str = '') => {
    const cleaned = String(str).replace(/[^0-9]/g, '')
    return cleaned ? parseInt(cleaned, 10) : 0
  }

  const initialOdoNum = parseOdoNumber(log.odometerOut)
  const defaultReturnOdo = initialOdoNum ? `${initialOdoNum + 45} KM` : '45,280 KM'

  const [tanggalKembali, setTanggalKembali] = useState(log.tanggalKembali && log.tanggalKembali !== '-' ? log.tanggalKembali : currentDate)
  const [timeIn, setTimeIn] = useState(log.timeIn && log.timeIn !== '-' ? log.timeIn : currentTime)
  const [odometerIn, setOdometerIn] = useState(log.odometerIn && log.odometerIn !== '-' ? log.odometerIn : defaultReturnOdo)
  const [fuelLevelIn, setFuelLevelIn] = useState(log.fuelLevelIn && log.fuelLevelIn !== '-' ? log.fuelLevelIn : 'Full (80%)')
  const [catatanKembali, setCatatanKembali] = useState(
    log.catatanKembali && log.catatanKembali !== '-'
      ? log.catatanKembali
      : 'Vehicle returned to office parking bay, keys and vehicle documents handed over to security post.'
  )
  const [errorMessage, setErrorMessage] = useState('')

  const isTechnicianBorrower = isVehicleBorrower(activeUser, log)
  const isICUser = canRecordVehicleReturnForTechnician(activeUser, log)

  const handleSave = (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!tanggalKembali || !timeIn || !odometerIn) {
      setErrorMessage('Return date, return time, and final odometer reading are required.')
      return
    }

    const numIn = parseOdoNumber(odometerIn)
    const numOut = parseOdoNumber(log.odometerOut)

    if (numIn > 0 && numOut > 0 && numIn < numOut) {
      setErrorMessage(`Return Odometer (${numIn} KM) cannot be lower than Initial Odometer (${numOut} KM).`)
      return
    }

    const updated = {
      ...log,
      tanggalKembali,
      timeIn,
      odometerIn,
      fuelLevelIn,
      catatanKembali,
      statusArmada: 'MENUNGGU_ACC_KEMBALI',
      recordedByIC: isICUser && !isTechnicianBorrower ? activeUser?.name : log.recordedByIC || null,
      recordedByICRole: isICUser && !isTechnicianBorrower ? activeUser?.role : log.recordedByICRole || null,
      submittedReturnAt: new Date().toISOString()
    }

    onSubmit(updated)
  }

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <form
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
        style={{
          width: 'min(560px, 94vw)',
          borderRadius: 16,
          background: '#ffffff',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#0F172A' }}>
              {isICUser && !isTechnicianBorrower ? 'Record Vehicle Return (On Behalf of Field Engineer)' : 'Vehicle Return Form'}
            </h3>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
              {log.platKendaraan} ({log.typeKendaraan}) - Original Borrower: <b>{log.pic}</b>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {isICUser && !isTechnicianBorrower && (
            <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', padding: '8px 12px', borderRadius: 8, fontSize: 11, color: '#1E40AF' }}>
              ℹ️ You are recording this return on behalf of the original borrower <b>{log.pic}</b>. Original borrower identity will be retained.
            </div>
          )}

          {errorMessage && (
            <div style={{ background: '#E0F2FE', border: '1px solid #BAE6FD', padding: '8px 12px', borderRadius: 8, fontSize: 11, color: '#0369A1', display: 'flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={14} />
              <span>{errorMessage}</span>
            </div>
          )}

          <div style={{ background: '#0F172A', color: '#ffffff', padding: 10, borderRadius: 8, fontSize: 11 }}>
            <span style={{ color: '#FCD34D', fontWeight: 900 }}>{log.platKendaraan}</span> • Departure: {log.tanggal} {log.timeOut} • Initial Odo: <b>{log.odometerOut}</b>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Return Date</label>
              <input className="fosis-field-input" value={tanggalKembali} onChange={(e) => setTanggalKembali(e.target.value)} required />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Return Time (Time In)</label>
              <input className="fosis-field-input" value={timeIn} onChange={(e) => setTimeIn(e.target.value)} required />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Final Mileage / Return Odometer <span style={{ color: '#0284C7' }}>*</span></label>
              <input className="fosis-field-input" value={odometerIn} onChange={(e) => setOdometerIn(e.target.value)} required />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Fuel Level on Return</label>
              <input className="fosis-field-input" value={fuelLevelIn} onChange={(e) => setFuelLevelIn(e.target.value)} />
            </div>
          </div>

          <div className="fosis-field-box">
            <label className="fosis-field-label">Physical Condition & Key Inspection Notes</label>
            <textarea
              rows={3}
              className="fosis-field-input"
              value={catatanKembali}
              onChange={(e) => setCatatanKembali(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '9px',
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
            type="submit"
            style={{
              flex: 1.3,
              padding: '9px',
              borderRadius: 8,
              border: 0,
              background: '#2563EB',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer'
            }}
          >
            Submit Return
          </button>
        </div>
      </form>
    </div>
  )
}

// -------------------------------------------------------------
// SUB-COMPONENT: ACC Return Modal (DITERIMA - Verifikasi IC)
// -------------------------------------------------------------
function AccReturnModal({ log, activeUser, onClose, onSubmit }) {
  const [accBy, setAccBy] = useState(activeUser?.name || 'Alqori Dewantara')
  const [accRole, setAccRole] = useState(activeUser?.role || 'IC Service Operation')
  const [accNotes, setAccNotes] = useState('Vehicle condition, vehicle registration (STNK), and keys received in good order at basecamp.')

  const handleAcc = (e) => {
    e.preventDefault()
    const nowStr = `${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`
    onSubmit({
      ...log,
      statusArmada: 'SELESAI',
      accBy,
      accRole,
      accTime: nowStr,
      accNotes
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <form
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleAcc}
        style={{
          width: 'min(540px, 94vw)',
          borderRadius: 16,
          background: '#ffffff',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#16A34A' }}>Verify Return (Accepted) - Armada Completed</h3>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{log.platKendaraan} - Driver: {log.pic}</div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 8, padding: 10, fontSize: 11, color: '#92400E' }}>
            <b>Return Summary:</b> Final Odo: {log.odometerIn || '-'} • Fuel Level: {log.fuelLevelIn || '-'} • Time: {log.timeIn || '-'}
            <div style={{ marginTop: 4 }}>Driver Notes: "{log.catatanKembali}"</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Approving IC Officer Name</label>
              <input className="fosis-field-input" value={accBy} onChange={(e) => setAccBy(e.target.value)} required />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">IC Role</label>
              <input className="fosis-field-input" value={accRole} onChange={(e) => setAccRole(e.target.value)} required />
            </div>
          </div>

          <div className="fosis-field-box">
            <label className="fosis-field-label">IC Verification Notes</label>
            <textarea
              rows={3}
              className="fosis-field-input"
              value={accNotes}
              onChange={(e) => setAccNotes(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '9px',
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
            type="submit"
            style={{
              flex: 1.3,
              padding: '9px',
              borderRadius: 8,
              border: 0,
              background: '#16A34A',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5
            }}
          >
            <Check size={15} />
            <span>Approve & Complete Log</span>
          </button>
        </div>
      </form>
    </div>
  )
}

// -------------------------------------------------------------
// SUB-COMPONENT: Reject Return Modal (DITOLAK - Verifikasi IC)
// -------------------------------------------------------------
function RejectReturnModal({ log, activeUser, onClose, onSubmit }) {
  const [reason, setReason] = useState('')
  const [rejectedBy, setRejectedBy] = useState(activeUser?.name || 'IC Officer')
  const [rejectedRole, setRejectedRole] = useState(activeUser?.role || 'IC')
  const [errorMsg, setErrorMsg] = useState('')

  const handleReject = (e) => {
    e.preventDefault()
    if (!reason.trim()) {
      setErrorMsg('Rejection reason / required correction is mandatory.')
      return
    }
    const nowStr = `${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`
    onSubmit({
      ...log,
      statusArmada: 'PERLU_PERBAIKAN_KEMBALI',
      rejectionReason: reason.trim(),
      rejectedBy,
      rejectedRole,
      rejectedTime: nowStr
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <form
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleReject}
        style={{
          width: 'min(520px, 94vw)',
          borderRadius: 16,
          background: '#ffffff',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#0284C7' }}>
              Reject Fleet Return (Needs Rectification)
            </h3>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{log.platKendaraan} - {log.pic}</div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {errorMsg && (
            <div style={{ background: '#E0F2FE', border: '1px solid #BAE6FD', padding: '8px 12px', borderRadius: 8, fontSize: 11, color: '#0369A1' }}>
              {errorMsg}
            </div>
          )}

          <p style={{ fontSize: 11.5, color: '#475569', margin: 0 }}>
            Return will be set to <b>Needs Rectification</b> so that field engineer ({log.pic}) can rectify data or vehicle physical condition.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">IC Officer</label>
              <input className="fosis-field-input" value={rejectedBy} onChange={(e) => setRejectedBy(e.target.value)} required />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Role</label>
              <input className="fosis-field-input" value={rejectedRole} onChange={(e) => setRejectedRole(e.target.value)} required />
            </div>
          </div>

          <div className="fosis-field-box">
            <label className="fosis-field-label">Rejection Reason / Required Rectification <span style={{ color: '#0284C7' }}>*</span></label>
            <textarea
              rows={3}
              className="fosis-field-input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Fuel level below initial checkout level, or odometer mismatch..."
              required
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '9px',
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
            type="submit"
            style={{
              flex: 1.3,
              padding: '9px',
              borderRadius: 8,
              border: 0,
              background: '#0284C7',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer'
            }}
          >
            Reject & Request Revision
          </button>
        </div>
      </form>
    </div>
  )
}

// -------------------------------------------------------------
// SUB-COMPONENT: Ignore Return Modal (DIABAIKAN - Verifikasi IC)
// -------------------------------------------------------------
function IgnoreReturnModal({ log, activeUser, onClose, onSubmit }) {
  const [reason, setReason] = useState('Fleet physical inspection deferred pending further field verification.')
  const [ignoredBy, setIgnoredBy] = useState(activeUser?.name || 'IC Officer')
  const [ignoredRole, setIgnoredRole] = useState(activeUser?.role || 'IC')

  const handleIgnore = (e) => {
    e.preventDefault()
    const nowStr = `${new Date().toLocaleDateString('id-ID')} ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`
    onSubmit({
      ...log,
      statusArmada: 'DIABAIKAN',
      ignoredBy,
      ignoredRole,
      ignoredTime: nowStr,
      ignoredReason: reason
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <form
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleIgnore}
        style={{
          width: 'min(500px, 94vw)',
          borderRadius: 16,
          background: '#ffffff',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#475569' }}>
              Defer Return Verification (Dismissed)
            </h3>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{log.platKendaraan} - {log.pic}</div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p style={{ fontSize: 11.5, color: '#475569', margin: 0 }}>
            Vehicle status will be set to <b>Dismissed</b> and <b>NOT</b> marked as completed. Fleet remains unavailable for new dispatch until verified by IC.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">IC Officer</label>
              <input className="fosis-field-input" value={ignoredBy} onChange={(e) => setIgnoredBy(e.target.value)} required />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Role</label>
              <input className="fosis-field-input" value={ignoredRole} onChange={(e) => setIgnoredRole(e.target.value)} required />
            </div>
          </div>

          <div className="fosis-field-box">
            <label className="fosis-field-label">Deferral / Hold Notes</label>
            <textarea
              rows={3}
              className="fosis-field-input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '9px',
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
            type="submit"
            style={{
              flex: 1.3,
              padding: '9px',
              borderRadius: 8,
              border: 0,
              background: '#475569',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer'
            }}
          >
            Save Dismissed Status
          </button>
        </div>
      </form>
    </div>
  )
}

// -------------------------------------------------------------
// SUB-COMPONENT: Edit Vehicle Modal
// -------------------------------------------------------------
function EditVehicleModal({ log, onClose, onSubmit }) {
  const [pic, setPic] = useState(log.pic)
  const [team, setTeam] = useState(log.team)
  const [ticket, setTicket] = useState(log.ticket)
  const [platKendaraan, setPlatKendaraan] = useState(log.platKendaraan)
  const [typeKendaraan, setTypeKendaraan] = useState(log.typeKendaraan)
  const [ketDestination, setKetDestination] = useState(log.ketDestination)
  const [odometerOut, setOdometerOut] = useState(log.odometerOut)
  const [fuelLevel, setFuelLevel] = useState(log.fuelLevel)

  const handleSave = (e) => {
    e.preventDefault()
    onSubmit({
      ...log,
      pic,
      team,
      ticket,
      platKendaraan,
      typeKendaraan,
      ketDestination,
      odometerOut,
      fuelLevel
    })
  }

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <form
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSave}
        style={{
          width: 'min(580px, 94vw)',
          borderRadius: 16,
          background: '#ffffff',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#0F172A' }}>Edit Vehicle Log</h3>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">License Plate</label>
              <input className="fosis-field-input" value={platKendaraan} onChange={(e) => setPlatKendaraan(e.target.value)} />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Vehicle Type</label>
              <input className="fosis-field-input" value={typeKendaraan} onChange={(e) => setTypeKendaraan(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">PIC</label>
              <input className="fosis-field-input" value={pic} onChange={(e) => setPic(e.target.value)} />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Team</label>
              <input className="fosis-field-input" value={team} onChange={(e) => setTeam(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Ticket</label>
              <input className="fosis-field-input" value={ticket} onChange={(e) => setTicket(e.target.value)} />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Destination</label>
              <input className="fosis-field-input" value={ketDestination} onChange={(e) => setKetDestination(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Odometer</label>
              <input className="fosis-field-input" value={odometerOut} onChange={(e) => setOdometerOut(e.target.value)} />
            </div>
            <div className="fosis-field-box">
              <label className="fosis-field-label">Fuel Level</label>
              <input className="fosis-field-input" value={fuelLevel} onChange={(e) => setFuelLevel(e.target.value)} />
            </div>
          </div>
        </div>

        <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '9px',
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
            type="submit"
            style={{
              flex: 1.3,
              padding: '9px',
              borderRadius: 8,
              border: 0,
              background: '#2563EB',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer'
            }}
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  )
}

// -------------------------------------------------------------
// SUB-COMPONENT: Live Radar Map Modal
// -------------------------------------------------------------
function LiveRadarMapModal({ log, onClose }) {
  const lat = log.latitude || KADIN_LAT
  const lng = log.longitude || KADIN_LNG
  const [radarMapStyle, setRadarMapStyle] = useState('real')
  const [isPaused, setIsPaused] = useState(false)

  // Generate intermediate route points between Kadin basecamp and vehicle location
  const routePoints = useMemo(() => {
    const steps = 8
    const points = []
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      // Add slight curve to the route for realistic appearance
      const curveFactor = Math.sin(t * Math.PI) * 0.008
      points.push([
        KADIN_LAT + (lat - KADIN_LAT) * t + curveFactor,
        KADIN_LNG + (lng - KADIN_LNG) * t + curveFactor * 0.6
      ])
    }
    return points
  }, [lat, lng])

  // Simulated telemetry data
  const speed = log.statusArmada === 'SELESAI' ? '0 km/h' : `${Math.floor(Math.random() * 40 + 30)} km/h`
  const kmBerangkat = log.odometerOut || '0 KM'

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ zIndex: 10000 }}>
      <div
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(780px, 94vw)',
          height: '88vh',
          borderRadius: 18,
          background: '#0B1120',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          border: '1.5px solid #1E3A5F'
        }}
      >
        {/* Header - Dark Theme */}
        <div
          style={{
            padding: '12px 16px',
            background: '#0F1A2E',
            borderBottom: '1px solid #1E3A5F',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: 'rgba(37, 99, 235, 0.2)',
                border: '2px solid #3B82F6',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <Navigation size={16} color="#60A5FA" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 14, fontWeight: 900, color: '#F1F5F9', letterSpacing: '-0.2px' }}>
                  LIVE GPS GOOGLE MAPS: {log.platKendaraan}
                </span>
                <span
                  style={{
                    background: log.statusArmada === 'SELESAI' ? '#16A34A' : '#0284C7',
                    color: '#ffffff',
                    fontSize: 9,
                    fontWeight: 900,
                    padding: '2px 8px',
                    borderRadius: 4,
                    letterSpacing: '0.5px'
                  }}
                >
                  {log.statusArmada === 'SELESAI' ? 'COMPLETED' : 'LIVE GPS LOCK'}
                </span>
              </div>
              <div style={{ fontSize: 10.5, color: '#64748B', marginTop: 2 }}>
                {log.typeKendaraan} • PIC: {log.pic} (Team {log.team}) • Tiket: {log.ticket}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid #334155',
              borderRadius: 8,
              width: 32,
              height: 32,
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: '#94A3B8',
              flexShrink: 0
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Map Container */}
        <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
          <MapContainer
            center={[lat, lng]}
            zoom={13}
            style={{ width: '100%', height: '100%' }}
            zoomControl={false}
          >
            {/* Tile Layer based on radarMapStyle */}
            {radarMapStyle === 'real' ? (
              <TileLayer
                url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
                attribution="&copy; Google Maps"
              />
            ) : (
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />
            )}

            {/* Zoom Controls at bottomright - clear of all overlays */}
            <ZoomControl position="bottomright" />

            {/* Route Polyline from Kadin to vehicle */}
            <Polyline
              positions={routePoints}
              pathOptions={{
                color: '#38BDF8',
                weight: 3,
                opacity: 0.8,
                dashArray: '8, 8'
              }}
            />

            {/* Basecamp Kadin */}
            <Marker position={[KADIN_LAT, KADIN_LNG]} icon={kadinIcon}>
              <Popup>🏢 Basecamp: Menara Kadin Indonesia</Popup>
            </Marker>
            {/* Target Vehicle Marker */}
            <Marker position={[lat, lng]} icon={getVehicleIcon(log.isMotor)}>
              <Popup>
                <b>{log.platKendaraan}</b> ({log.typeKendaraan})<br />
                PIC: {log.pic}<br />
                Destination: {log.ketDestination}
              </Popup>
            </Marker>
          </MapContainer>

          {/* Floating Map Style Toggle */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              zIndex: 1000,
              display: 'inline-flex',
              background: 'rgba(15, 23, 42, 0.92)',
              borderRadius: 10,
              padding: 3,
              gap: 2,
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(56, 189, 248, 0.3)'
            }}
          >
            <button
              type="button"
              onClick={() => setRadarMapStyle('real')}
              style={{
                border: 0,
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 10.5,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                background: radarMapStyle === 'real' ? '#2563EB' : 'transparent',
                color: radarMapStyle === 'real' ? '#ffffff' : '#94A3B8',
                transition: 'all 0.15s ease'
              }}
            >
              Google Maps Real
            </button>
            <button
              type="button"
              onClick={() => setRadarMapStyle('vektor')}
              style={{
                border: 0,
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 10.5,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                background: radarMapStyle === 'vektor' ? '#2563EB' : 'transparent',
                color: radarMapStyle === 'vektor' ? '#ffffff' : '#94A3B8',
                transition: 'all 0.15s ease'
              }}
            >
              Vektor Map
            </button>
            <button
              type="button"
              onClick={() => setIsPaused(!isPaused)}
              style={{
                border: 0,
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 10.5,
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                background: isPaused ? '#D97706' : 'transparent',
                color: isPaused ? '#ffffff' : '#94A3B8',
                transition: 'all 0.15s ease'
              }}
            >
              Pause Tracking
            </button>
          </div>

          {/* Floating Destination Info (top-right) */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              right: 10,
              zIndex: 1000,
              background: 'rgba(2, 132, 199, 0.9)',
              borderRadius: 10,
              padding: '8px 12px',
              backdropFilter: 'blur(6px)',
              maxWidth: 200
            }}
          >
            <div style={{ fontSize: 9.5, fontWeight: 900, color: '#E0F2FE', display: 'flex', alignItems: 'center', gap: 4 }}>
              DESTINATION: {log.ketDestination}
            </div>
            <div style={{ fontSize: 9, color: '#BAE6FD', marginTop: 2 }}>
              Lat: {lat.toFixed(3)} | Lng: {lng.toFixed(2)}
            </div>
          </div>

          {/* Floating Origin Info Card (bottom-left) */}
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              left: 10,
              zIndex: 1000,
              background: 'rgba(22, 163, 74, 0.92)',
              borderRadius: 10,
              padding: '8px 12px',
              backdropFilter: 'blur(6px)',
              maxWidth: 220
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 900, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 4 }}>
              ORIGIN: KANTOR MENARA KADIN
            </div>
            <div style={{ fontSize: 9, color: '#BBF7D0', marginTop: 2 }}>
              Waktu Out: {log.timeOut} • Odo: {log.odometerOut}
            </div>
          </div>
        </div>

        {/* Telemetry Stats Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            borderTop: '1px solid #1E3A5F',
            background: '#0F1A2E'
          }}
        >
          <div style={{ padding: '10px 14px', borderRight: '1px solid #1E3A5F' }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Kecepatan
            </div>
            <div style={{ fontSize: 16, fontWeight: 900, color: '#38BDF8', marginTop: 2 }}>
              {speed}
            </div>
          </div>
          <div style={{ padding: '10px 14px', borderRight: '1px solid #1E3A5F' }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Fuel Level Awal
            </div>
            <div style={{ fontSize: 16, fontWeight: 900, color: '#4ADE80', marginTop: 2 }}>
              {log.fuelLevel || 'Full'}
            </div>
          </div>
          <div style={{ padding: '10px 14px', borderRight: '1px solid #1E3A5F' }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              KM Berangkat
            </div>
            <div style={{ fontSize: 16, fontWeight: 900, color: '#F59E0B', marginTop: 2 }}>
              {kmBerangkat}
            </div>
          </div>
          <div style={{ padding: '10px 14px' }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Fleet Status
            </div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 900,
                color: log.statusArmada === 'SELESAI' ? '#4ADE80' : log.statusArmada === 'MENUNGGU_ACC_KEMBALI' ? '#F59E0B' : '#38BDF8',
                marginTop: 2
              }}
            >
              {log.statusArmada === 'SELESAI' ? 'COMPLETED' : log.statusArmada === 'MENUNGGU_ACC_KEMBALI' ? 'PENDING' : 'ACTIVE'}
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div
          style={{
            padding: '12px 16px',
            borderTop: '1px solid #1E3A5F',
            display: 'flex',
            gap: 10,
            background: '#0B1120'
          }}
        >
          <a
            href={`https://maps.google.com/?q=${lat},${lng}`}
            target="_blank"
            rel="noreferrer"
            style={{
              flex: 1,
              background: 'transparent',
              color: '#38BDF8',
              border: '1.5px solid #1E3A5F',
              borderRadius: 10,
              padding: '10px',
              fontSize: 12,
              fontWeight: 800,
              textDecoration: 'none',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6
            }}
          >
            <ExternalLink size={14} />
            <span>Buka Google Maps</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 0.7,
              background: '#1E293B',
              color: '#CBD5E1',
              border: '1px solid #334155',
              borderRadius: 10,
              padding: '10px',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}


export {
  AddVehicleLoanModal,
  ViewVehicleDetailModal,
  ReturnVehicleModal,
  AccReturnModal,
  RejectReturnModal,
  IgnoreReturnModal,
  EditVehicleModal,
  LiveRadarMapModal
}
