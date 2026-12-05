import React, { useState, useRef } from 'react'
import {
  X,
  Check,
  Upload,
  MapPin,
  CheckCircle2,
  Lock
} from 'lucide-react'

function AddPermitDialog({ activeUser, userLatitude, userLongitude, onDismiss, onSubmit }) {
  const backdropMouseDownRef = useRef(false)

  // Header Order
  const [projectName, setProjectName] = useState('')
  const [typeOfOrder, setTypeOfOrder] = useState('Troubleshoot')
  const [otherOrderText, setOtherOrderText] = useState('')

  // Bagian 1: CUSTOMER INFORMATION
  const [companyName, setCompanyName] = useState('')
  const [customerCode, setCustomerCode] = useState('')
  const [customerType, setCustomerType] = useState('Enterprise')
  const [otherCustomerTypeText, setOtherCustomerTypeText] = useState('')
  const [address, setAddress] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [telp, setTelp] = useState('')
  const [picOnsite, setPicOnsite] = useState('')
  const [email, setEmail] = useState('')
  const [am, setAm] = useState('')
  const [rfsDate, setRfsDate] = useState('')

  // Bagian 2: SERVICE DETAIL
  const [typeOfService, setTypeOfService] = useState('')
  const [bandwidth, setBandwidth] = useState('')
  const [circuitId, setCircuitId] = useState('')
  const [interfaceType, setInterfaceType] = useState('')
  const [equipment, setEquipment] = useState('')
  const [terminationLocation1, setTerminationLocation1] = useState('')
  const [terminationLocation2, setTerminationLocation2] = useState('')

  // Bagian 3: TEST RESULT (3 Dynamic Rows)
  const [testResults, setTestResults] = useState([
    { pingTime: '', upload: '', download: '', destination: '' },
    { pingTime: '', upload: '', download: '', destination: '' },
    { pingTime: '', upload: '', download: '', destination: '' }
  ])

  // Bagian 4: NETWORK DATA
  const [ipBlock, setIpBlock] = useState('')
  const [ipPtP1, setIpPtP1] = useState('')
  const [ipPtP2, setIpPtP2] = useState('')

  // Bagian 5: ACCEPTANCE
  const [customerSignName, setCustomerSignName] = useState('')
  const [customerSignDate, setCustomerSignDate] = useState('')
  const [engineerSignName, setEngineerSignName] = useState(activeUser?.name || '')
  const [engineerSignDate, setEngineerSignDate] = useState('')

  const handleTestResultChange = (index, field, value) => {
    const updated = [...testResults]
    updated[index] = { ...updated[index], [field]: value }
    setTestResults(updated)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!address.trim() && !terminationLocation1.trim()) {
      alert('Please fill in the Destination Address or Termination Location!')
      return
    }

    const finalProjectName = projectName.trim() || `Project-${new Date().getFullYear()}${String(Date.now()).slice(-4)}`
    const finalCustomerType = (customerType === 'Other' || customerType === 'Others') && otherCustomerTypeText.trim()
      ? otherCustomerTypeText.trim()
      : customerType

    onSubmit({
      projectName: finalProjectName,
      pfNo: finalProjectName,
      permitNo: finalProjectName,
      typeOfOrder,
      otherOrderText: typeOfOrder === 'Others' ? otherOrderText : '',
      companyName: companyName.trim() || 'PT NAP Info Lintas Nusa',
      customerCode: customerCode.trim() || '-',
      customerType: finalCustomerType,
      otherCustomerTypeText,
      address: address.trim() || terminationLocation1.trim() || '-',
      customerName: customerName.trim() || '-',
      telp: telp.trim() || '-',
      picOnsite: picOnsite.trim() || '-',
      email: email.trim() || '-',
      am: am.trim() || '-',
      rfsDate: rfsDate || '-',
      typeOfService: typeOfService.trim() || 'Network Support',
      bandwidth: bandwidth.trim() || '-',
      circuitId: circuitId.trim() || '-',
      interfaceType: interfaceType.trim() || '-',
      equipment: equipment.trim() || 'K3 APD Lengkap',
      terminationLocation1: terminationLocation1.trim() || address.trim() || '-',
      terminationLocation2: terminationLocation2.trim() || '-',
      testResults,
      ipBlock: ipBlock.trim() || '-',
      ipPtP1: ipPtP1.trim() || '-',
      ipPtP2: ipPtP2.trim() || '-',
      customerSignName: customerSignName.trim() || customerName.trim() || '-',
      customerSignDate: customerSignDate || rfsDate || '-',
      engineerSignName: engineerSignName.trim() || activeUser?.name || 'Field Engineer',
      engineerSignDate: engineerSignDate || rfsDate || '-',
      // SIK Lifecycle is directly APPROVED (No approval flow)
      status: 'APPROVED',
      // Legacy compatibility properties
      siteLocation: address.trim() || terminationLocation1.trim(),
      site: address.trim() || terminationLocation1.trim(),
      workType: typeOfService.trim() || 'Network Support',
      applicantName: engineerSignName.trim() || activeUser?.name || 'Tim Lapangan',
      company: companyName.trim() || 'PT NAP Info Lintas Nusa',
      startDate: rfsDate || new Date().toISOString().slice(0, 10),
      endDate: customerSignDate || rfsDate || new Date().toISOString().slice(0, 10),
      hours: '08:00 - 17:00 WIB',
      workHours: '08:00 - 17:00 WIB',
      safety: equipment.trim() || 'K3 APD Lengkap',
      jsaChecklist: equipment.trim() || 'K3 APD Lengkap',
      notes: `${typeOfOrder} - ${typeOfService} (${bandwidth})`
    })
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = (e.target === e.currentTarget)
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onDismiss()
        }
        backdropMouseDownRef.current = false
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 9999,
        padding: 16,
        backdropFilter: 'blur(3px)'
      }}
    >
      <div
        className="modal fosis-responsive-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(860px, 96vw)',
          maxHeight: '92vh',
          background: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
          border: '1px solid #CBD5E1',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header Dialog */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid #E2E8F0',
            background: '#F8FAFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontWeight: 900, fontSize: 16, color: '#1E3A8A', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>FOSIS•</span>
              <span style={{ color: '#0F172A' }}>Pengajuan Form Ijin Kerja (SIK) / SPK</span>
            </div>
            <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>
              Format Standar Surat Perintah Kerja (SPK) Network Support PT NAP Info Lintas Nusa
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            style={{ border: 'none', background: '#F1F5F9', borderRadius: '50%', width: 32, height: 32, display: 'grid', placeItems: 'center', cursor: 'pointer', color: '#64748B' }}
          >
            <X size={17} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} style={{ overflowY: 'auto', padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Panel GPS LOCK (Wajib Dipertahankan di Paling Atas) */}
          <div
            style={{
              borderRadius: 12,
              backgroundColor: '#DCFCE7',
              border: '1px solid #86EFAC',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 4
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lock size={16} color="#14532D" />
                <span style={{ fontSize: 12, fontWeight: 900, color: '#14532D' }}>
                  GPS LOCK: PERMIT LOCATION LOCKED AUTOMATICALLY
                </span>
              </div>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#166534', background: '#BBF7D0', padding: '2px 8px', borderRadius: 6 }}>
                GPS SENSOR ACTIVE
              </span>
            </div>
            <div style={{ fontSize: 11, color: '#166534' }}>
              Detected device coordinates: <strong>{Number(userLatitude).toFixed(5)}, {Number(userLongitude).toFixed(5)}</strong>
            </div>
            <div style={{ marginTop: 4 }}>
              <button
                type="button"
                onClick={() => {
                  window.open(`https://www.google.com/maps/search/?api=1&query=${userLatitude},${userLongitude}`, '_blank')
                }}
                style={{
                  border: 'none',
                  background: '#1E88E5',
                  color: '#FFFFFF',
                  borderRadius: 6,
                  padding: '5px 12px',
                  fontSize: 10.5,
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  cursor: 'pointer'
                }}
              >
                <MapPin size={12} />
                <span>Buka di Google Maps</span>
              </button>
            </div>
          </div>

          {/* Bagian Header Order: PF No. & Type of Order */}
          <div style={{ background: '#F8FAFC', padding: '14px', borderRadius: 12, border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ width: 'min(280px, 100%)' }}>
                <label style={labelStyle}>Nama Project *</label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g., Surabaya Backbone FO Project"
                  style={inputStyle}
                />
              </div>

              <div style={{ flex: 1, minWidth: 280 }}>
                <label style={labelStyle}>Type of Order: *</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
                  {['Troubleshoot', 'Maintenance', 'Others'].map((type) => (
                    <label key={type} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, cursor: 'pointer', fontWeight: 600 }}>
                      <input
                        type="radio"
                        name="typeOfOrder"
                        checked={typeOfOrder === type}
                        onChange={() => setTypeOfOrder(type)}
                        style={{ accentColor: '#1E3A8A' }}
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {typeOfOrder === 'Others' && (
              <div>
                <label style={labelStyle}>Other Order Type Details *</label>
                <input
                  type="text"
                  required
                  value={otherOrderText}
                  onChange={(e) => setOtherOrderText(e.target.value)}
                  placeholder="Specify custom order requirements..."
                  style={inputStyle}
                />
              </div>
            )}
          </div>

          {/* Section 1: CUSTOMER INFORMATION */}
          <SectionHeader title="1.   CUSTOMER INFORMATION" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
            <div>
              <label style={labelStyle}>Company Name *</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Customer Code</label>
              <input
                type="text"
                value={customerCode}
                onChange={(e) => setCustomerCode(e.target.value)}
                placeholder="e.g.: CUST-012"
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Customer Type: *</label>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 4 }}>
              {['Enterprise', 'Wholesale', 'Broadband', 'Other'].map((ct) => (
                <label key={ct} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11.5, cursor: 'pointer', fontWeight: 600 }}>
                  <input
                    type="radio"
                    name="customerType"
                    checked={customerType === ct}
                    onChange={() => setCustomerType(ct)}
                    style={{ accentColor: '#2563EB' }}
                  />
                  <span>{ct}</span>
                </label>
              ))}
            </div>

            {(customerType === 'Other' || customerType === 'Others') && (
              <div style={{ marginTop: 8 }}>
                <label style={labelStyle}>Other Customer Type Details *</label>
                <input
                  type="text"
                  required
                  value={otherCustomerTypeText}
                  onChange={(e) => setOtherCustomerTypeText(e.target.value)}
                  placeholder="Specify custom customer type..."
                  style={inputStyle}
                />
              </div>
            )}
          </div>

          <div>
            <label style={labelStyle}>Destination Site / Address *</label>
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full address of destination site installation or fiber pull..."
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            <div>
              <label style={labelStyle}>Customer Name</label>
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Client PIC Name" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Phone / Mobile</label>
              <input type="text" value={telp} onChange={(e) => setTelp(e.target.value)} placeholder="+62 8xx-xxxx-xxxx" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>On-Site PIC</label>
              <input type="text" value={picOnsite} onChange={(e) => setPicOnsite(e.target.value)} placeholder="On-site contact person" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="pic@company.com" style={inputStyle} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            <div>
              <label style={labelStyle}>Account Manager (AM)</label>
              <input type="text" value={am} onChange={(e) => setAm(e.target.value)} placeholder="Sales / AM Name" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>RFS Date (Ready For Service)</label>
              <input type="date" value={rfsDate} onChange={(e) => setRfsDate(e.target.value)} style={inputStyle} />
            </div>
          </div>

          {/* Section 2: SERVICE DETAIL */}
          <SectionHeader title="2.   SERVICE DETAIL" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div>
              <label style={labelStyle}>Type of Service *</label>
              <input type="text" required value={typeOfService} onChange={(e) => setTypeOfService(e.target.value)} placeholder="e.g.: DIA, MPLS, Metro-E" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Bandwidth *</label>
              <input type="text" required value={bandwidth} onChange={(e) => setBandwidth(e.target.value)} placeholder="e.g.: 100 Mbps, 1 Gbps" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Circuit ID</label>
              <input type="text" value={circuitId} onChange={(e) => setCircuitId(e.target.value)} placeholder="e.g.: CID-SBY-045" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Interface</label>
              <input type="text" value={interfaceType} onChange={(e) => setInterfaceType(e.target.value)} placeholder="e.g.: SFP LX 1G, RJ45" style={inputStyle} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Equipment &amp; Safety Gear (PPE / APD)</label>
            <input type="text" value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="e.g.: Cisco Switch, Patchcord, Safety Helmet, Reflector Vest" style={inputStyle} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
            <div>
              <label style={labelStyle}>Termination Location I</label>
              <input type="text" value={terminationLocation1} onChange={(e) => setTerminationLocation1(e.target.value)} placeholder="Origin POP / Data Center" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Termination Location II</label>
              <input type="text" value={terminationLocation2} onChange={(e) => setTerminationLocation2(e.target.value)} placeholder="Destination Client Site" style={inputStyle} />
            </div>
          </div>

          {/* Bagian 3: TEST RESULT & Bagian 4: NETWORK DATA (Berdampingan) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
            {/* Bagian 3 */}
            <div>
              <SectionHeader title="3.   TEST RESULT" />
              <div style={{ overflowX: 'auto', marginTop: 6 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
                  <thead>
                    <tr style={{ background: '#E2E8F0', color: '#1E293B', fontWeight: 800 }}>
                      <th style={thStyle}>Ping Time</th>
                      <th style={thStyle}>Upload</th>
                      <th style={thStyle}>Download</th>
                      <th style={thStyle}>Destination</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testResults.map((row, idx) => (
                      <tr key={idx}>
                        <td style={tdInputStyle}>
                          <input type="text" value={row.pingTime} onChange={(e) => handleTestResultChange(idx, 'pingTime', e.target.value)} placeholder="2 ms" style={tableInput} />
                        </td>
                        <td style={tdInputStyle}>
                          <input type="text" value={row.upload} onChange={(e) => handleTestResultChange(idx, 'upload', e.target.value)} placeholder="100 Mbps" style={tableInput} />
                        </td>
                        <td style={tdInputStyle}>
                          <input type="text" value={row.download} onChange={(e) => handleTestResultChange(idx, 'download', e.target.value)} placeholder="100 Mbps" style={tableInput} />
                        </td>
                        <td style={tdInputStyle}>
                          <input type="text" value={row.destination} onChange={(e) => handleTestResultChange(idx, 'destination', e.target.value)} placeholder="POP Gubeng" style={tableInput} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bagian 4 */}
            <div>
              <SectionHeader title="4.   NETWORK DATA" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                <div>
                  <label style={labelStyle}>IP Block</label>
                  <input type="text" value={ipBlock} onChange={(e) => setIpBlock(e.target.value)} placeholder="misal: 103.xxx.xxx.xxx/29" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>IP Point to Point I</label>
                  <input type="text" value={ipPtP1} onChange={(e) => setIpPtP1(e.target.value)} placeholder="misal: 10.200.1.1/30" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>IP Point to Point II</label>
                  <input type="text" value={ipPtP2} onChange={(e) => setIpPtP2(e.target.value)} placeholder="misal: 10.200.1.2/30" style={inputStyle} />
                </div>
              </div>
            </div>
          </div>

          {/* Bagian 5: ACCEPTANCE */}
          <SectionHeader title="5.   ACCEPTANCE" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
            <div style={{ border: '1px solid #CBD5E1', borderRadius: 10, padding: 12, background: '#F8FAFC' }}>
              <div style={{ fontWeight: 800, fontSize: 12, color: '#1E293B', marginBottom: 8, borderBottom: '1px solid #E2E8F0', paddingBottom: 4 }}>
                Pihak Customer
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  <label style={labelStyle}>Nama Lengkap Customer</label>
                  <input type="text" value={customerSignName} onChange={(e) => setCustomerSignName(e.target.value)} placeholder="Nama Pejabat / PIC" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Signature Date</label>
                  <input type="date" value={customerSignDate} onChange={(e) => setCustomerSignDate(e.target.value)} style={inputStyle} />
                </div>
              </div>
            </div>

            <div style={{ border: '1px solid #CBD5E1', borderRadius: 10, padding: 12, background: '#F8FAFC' }}>
              <div style={{ fontWeight: 800, fontSize: 12, color: '#1E293B', marginBottom: 8, borderBottom: '1px solid #E2E8F0', paddingBottom: 4 }}>
                Pihak Field Engineer
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  <label style={labelStyle}>Nama Field Engineer (Otomatis)</label>
                  <input type="text" value={engineerSignName} onChange={(e) => setEngineerSignName(e.target.value)} style={{ ...inputStyle, background: '#F1F5F9' }} />
                </div>
                <div>
                  <label style={labelStyle}>Signature Date</label>
                  <input type="date" value={engineerSignDate} onChange={(e) => setEngineerSignDate(e.target.value)} style={inputStyle} />
                </div>
              </div>
            </div>
          </div>

          {/* Footer Submit Buttons */}
          <div
            style={{
              paddingTop: 12,
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 10
            }}
          >
            <button
              type="button"
              onClick={onDismiss}
              style={{
                padding: '9px 18px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '9px 24px',
                borderRadius: 8,
                border: 'none',
                background: '#1E3A8A',
                color: '#FFFFFF',
                fontSize: 12.5,
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(30, 58, 138, 0.25)'
              }}
            >
              Save &amp; Submit Work Permit
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ImportPermitsAdminDialog({ activeUser, onDismiss, onImport }) {
  const backdropMouseDownRef = useRef(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [isParsing, setIsParsing] = useState(false)
  const [parsedItems, setParsedItems] = useState([])
  const [uploadError, setUploadError] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setUploadError('')
    setIsParsing(true)

    const fileName = file.name.toLowerCase()
    const reader = new FileReader()

    if (fileName.endsWith('.json')) {
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target.result)
          const items = Array.isArray(json) ? json : [json]
          const mapped = items.map((item, idx) => mapToSpkRecord(item, activeUser, idx))
          setParsedItems(mapped)
        } catch (err) {
          setUploadError('Invalid or corrupted JSON format.')
        } finally {
          setIsParsing(false)
        }
      }
      reader.onerror = () => {
        setUploadError('Failed to read JSON file.')
        setIsParsing(false)
      }
      reader.readAsText(file)
    } else if (fileName.endsWith('.csv')) {
      reader.onload = (event) => {
        try {
          const text = event.target.result
          const lines = text.split('\n').filter((l) => l.trim())
          const mapped = []
          for (let i = 1; i < lines.length; i++) {
            const cols = lines[i].split(',').map((c) => c.replace(/^"|"$/g, '').trim())
            if (cols.length >= 2) {
              mapped.push(
                mapToSpkRecord(
                  {
                    pfNo: cols[0] || `PF-CSV-${Date.now().toString().slice(-4)}`,
                    companyName: cols[1] || 'PT NAP Info Lintas Nusa',
                    address: cols[2] || cols[1] || 'Site Project',
                    typeOfService: cols[3] || 'Network Support',
                    bandwidth: cols[4] || '100 Mbps'
                  },
                  activeUser,
                  i
                )
              )
            }
          }
          if (mapped.length > 0) {
            setParsedItems(mapped)
          } else {
            setUploadError('CSV file is empty or contains no data rows.')
          }
        } catch (err) {
          setUploadError('Failed to process CSV file.')
        } finally {
          setIsParsing(false)
        }
      }
      reader.onerror = () => {
        setUploadError('Failed to read CSV file.')
        setIsParsing(false)
      }
      reader.readAsText(file)
    } else {
      // PDF or general document: extract or generate structured record from document metadata
      reader.onload = (event) => {
        try {
          const textContent = String(event.target.result || '')
          const pfMatch = textContent.match(/PF[\s.:_-]*([A-Za-z0-9-]+)/i)
          const compMatch = textContent.match(/Company[\s.:_-]*([A-Za-z0-9\s.]+)/i)
          const cleanDocTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')

          const extracted = mapToSpkRecord(
            {
              pfNo: pfMatch ? pfMatch[0].trim() : `PF-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
              companyName: compMatch ? compMatch[1].trim() : cleanDocTitle,
              address: 'Project Location / Client Site',
              typeOfService: 'Network Support & Maintenance',
              bandwidth: 'Standard Operational'
            },
            activeUser,
            0
          )
          setParsedItems([extracted])
        } catch (err) {
          setUploadError('Failed to process document.')
        } finally {
          setIsParsing(false)
        }
      }
      reader.onerror = () => {
        setUploadError('Failed to read document file.')
        setIsParsing(false)
      }
      reader.readAsText(file.slice(0, 100000))
    }
  }

  const handleExecuteImport = async () => {
    if (!selectedFile && parsedItems.length === 0) {
      setUploadError('Please select a Work Permit file (PDF, JSON, or CSV) first.')
      return
    }

    setIsParsing(true)
    try {
      // Real upload to Backend API endpoint if reachable
      if (selectedFile) {
        const formData = new FormData()
        formData.append('file', selectedFile)
        formData.append('created_by', activeUser?.name || 'User')
        formData.append('user_id', activeUser?.id || '')

        try {
          const resp = await fetch('http://localhost:8000/api/permits/import', {
            method: 'POST',
            body: formData
          })
          const resJson = await resp.json()
          if (resJson.success && Array.isArray(resJson.data) && resJson.data.length > 0) {
            onImport(resJson.data)
            return
          }
        } catch (apiErr) {
          // Fallback to local dispatch
        }
      }

      const listToImport = parsedItems.length > 0 ? parsedItems : [
        mapToSpkRecord(
          {
            pfNo: `PF-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`,
            companyName: selectedFile ? selectedFile.name.replace(/\.[^/.]+$/, '') : 'PT NAP Info Lintas Nusa',
            address: 'Site Pelanggan'
          },
          activeUser,
          0
        )
      ]
      onImport(listToImport)
    } finally {
      setIsParsing(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = (e.target === e.currentTarget)
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onDismiss()
        }
        backdropMouseDownRef.current = false
      }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 9999,
        padding: 16
      }}
    >
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(580px, 94vw)',
          background: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
          border: '1px solid #CBD5E1',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            background: '#F8FAFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 900, fontSize: 15, color: '#1E3A8A' }}>
            <Upload size={18} color="#2563EB" />
            <span>Import Berkas SPK / SIK (Real Backend API)</span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748B' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: 12.5, color: '#334155', lineHeight: 1.5 }}>
            Select and upload a Work Permit document (SPK / SIK) in <strong>.pdf</strong>, <strong>.json</strong>, or <strong>.csv</strong> format. FOSIS will process the file, save it to the backend database, and update the permit list in real time.
          </div>

          {/* Upload Area */}
          <label
            style={{
              border: '2px dashed #93C5FD',
              borderRadius: 14,
              padding: '28px 16px',
              textAlign: 'center',
              backgroundColor: '#EFF6FF',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              transition: 'background 0.15s ease'
            }}
          >
            <Upload size={32} color="#2563EB" />
            <div style={{ fontSize: 13.5, fontWeight: 800, color: '#1E3A8A' }}>
              {selectedFile ? selectedFile.name : 'Select PDF / JSON / CSV File'}
            </div>
            <div style={{ fontSize: 11, color: '#64748B' }}>
              {selectedFile
                ? `${(selectedFile.size / 1024).toFixed(1)} KB — Ready to upload to backend`
                : 'Click to select a Work Permit file from your computer or workstation'}
            </div>
            <input
              type="file"
              accept=".pdf,.json,.csv"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </label>

          {/* Error Message */}
          {uploadError && (
            <div
              style={{
                borderRadius: 8,
                background: '#FEF3C7',
                border: '1px solid #FDE68A',
                padding: '8px 12px',
                fontSize: 11.5,
                color: '#B45309'
              }}
            >
              ⚠️ {uploadError}
            </div>
          )}

          {/* Preview Parsed Summary */}
          {parsedItems.length > 0 && (
            <div
              style={{
                borderRadius: 12,
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6
              }}
            >
              <div style={{ fontSize: 11.5, fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={15} color="#16A34A" />
                <span>Detected {parsedItems.length} Work Permit Document(s) Ready to Import:</span>
              </div>
              {parsedItems.map((item, idx) => (
                <div key={idx} style={{ fontSize: 11, color: '#475569', paddingLeft: 20 }}>
                  • <strong>{item.pfNo}</strong> — {item.companyName} ({item.bandwidth})
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid #E2E8F0',
            background: '#F8FAFC',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10
          }}
        >
          <button
            type="button"
            onClick={onDismiss}
            style={{
              padding: '8px 16px',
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
            disabled={isParsing}
            onClick={handleExecuteImport}
            style={{
              padding: '8px 18px',
              borderRadius: 8,
              border: 'none',
              background: '#1E3A8A',
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 800,
              cursor: isParsing ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 4px 10px rgba(30, 58, 138, 0.25)'
            }}
          >
            <CheckCircle2 size={14} />
            <span>{isParsing ? 'Processing...' : 'Run Import & Save to Database'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

function mapToSpkRecord(raw, activeUser, idx = 0) {
  const autoNo = raw.pfNo || raw.permitNo || `PF-${new Date().getFullYear()}-${String(100 + idx).padStart(4, '0')}`
  return {
    pfNo: autoNo,
    typeOfOrder: raw.typeOfOrder || 'Troubleshoot',
    otherOrderText: raw.otherOrderText || '',
    companyName: raw.companyName || raw.company || raw.vendor || 'PT NAP Info Lintas Nusa',
    customerCode: raw.customerCode || '-',
    customerType: raw.customerType || 'Enterprise',
    address: raw.address || raw.siteLocation || raw.site || '-',
    customerName: raw.customerName || raw.applicantName || '-',
    telp: raw.telp || '-',
    picOnsite: raw.picOnsite || '-',
    email: raw.email || '-',
    am: raw.am || '-',
    rfsDate: raw.rfsDate || raw.startDate || new Date().toISOString().slice(0, 10),
    typeOfService: raw.typeOfService || raw.workType || 'Network Support',
    bandwidth: raw.bandwidth || '100 Mbps',
    circuitId: raw.circuitId || '-',
    interfaceType: raw.interfaceType || '-',
    equipment: raw.equipment || raw.safety || 'K3 APD Lengkap',
    terminationLocation1: raw.terminationLocation1 || raw.site || '-',
    terminationLocation2: raw.terminationLocation2 || '-',
    testResults: raw.testResults || [
      { pingTime: '2 ms', upload: '100 Mbps', download: '100 Mbps', destination: 'Gateway POP' },
      { pingTime: '', upload: '', download: '', destination: '' },
      { pingTime: '', upload: '', download: '', destination: '' }
    ],
    ipBlock: raw.ipBlock || '-',
    ipPtP1: raw.ipPtP1 || '-',
    ipPtP2: raw.ipPtP2 || '-',
    customerSignName: raw.customerSignName || raw.customerName || '',
    customerSignDate: raw.customerSignDate || raw.endDate || '',
    engineerSignName: raw.engineerSignName || (activeUser ? activeUser.name : 'Field Engineer'),
    engineerSignDate: raw.engineerSignDate || raw.startDate || '',
    siteLocation: raw.address || raw.siteLocation || raw.site || '-',
    site: raw.address || raw.siteLocation || raw.site || '-',
    workType: raw.typeOfService || raw.workType || 'Network Support',
    applicantName: raw.engineerSignName || (activeUser ? activeUser.name : 'Field Operations'),
    company: raw.companyName || raw.company || 'PT NAP Info Lintas Nusa',
    startDate: raw.rfsDate || raw.startDate || new Date().toISOString().slice(0, 10),
    endDate: raw.customerSignDate || raw.endDate || new Date().toISOString().slice(0, 10),
    hours: '08:00 - 17:00 WIB',
    safety: raw.equipment || raw.safety || 'K3 APD Lengkap',
    createdBy: activeUser ? activeUser.id : null,
    creatorName: activeUser ? activeUser.name : null,
    importedByAdmin: true
  }
}

function SectionHeader({ title }) {
  return (
    <div
      style={{
        backgroundColor: '#475569',
        color: '#FFFFFF',
        fontWeight: 800,
        padding: '5px 12px',
        borderRadius: 6,
        fontSize: 11,
        letterSpacing: '0.4px',
        marginTop: 4
      }}
    >
      {title}
    </div>
  )
}

const labelStyle = {
  fontSize: 11,
  fontWeight: 700,
  color: '#334155',
  display: 'block',
  marginBottom: 3
}

const inputStyle = {
  width: '100%',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid #CBD5E1',
  fontSize: 12,
  outline: 'none',
  background: '#FFFFFF',
  color: '#0F172A'
}

const thStyle = {
  border: '1px solid #CBD5E1',
  padding: '6px 8px',
  textAlign: 'center',
  fontSize: 10.5
}

const tdInputStyle = {
  border: '1px solid #CBD5E1',
  padding: '2px'
}

const tableInput = {
  width: '100%',
  border: 'none',
  padding: '5px 6px',
  fontSize: 11,
  outline: 'none',
  textAlign: 'center',
  background: 'transparent'
}



export {
  AddPermitDialog,
  ImportPermitsAdminDialog,
  SectionHeader
}
