import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useVehicles } from '../hooks/useVehicles'
import { useLogs } from '../hooks/useLogs'
import VehicleModal from '../components/VehicleModal'
import LogModal from '../components/LogModal'
import ProfileTab from '../components/ProfileTab'
import Dashboard from '../components/Dashboard'
import VehiclePicker from '../components/VehiclePicker'
import { useToast } from '../components/Toast'
import styles from './App.module.css'

const CAT_COLORS = {
  'Oil Change': '#f59e0b',
  'Tyres': '#3b82f6',
  'Brakes': '#ef4444',
  'Service': '#e8ff47',
  'NCT / MOT': '#a78bfa',
  'Repairs': '#ff6b35',
  'Fluids': '#06b6d4',
  'Other': '#666'
}

function fmtDate(s) {
  if (!s) return '—'
  const d = new Date(s + 'T12:00:00')
  return d.toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function AppPage() {
  const { profile, signOut } = useAuth()
  const { vehicles, loading: vehiclesLoading, addVehicle, updateVehicle, deleteVehicle } = useVehicles()
  const toast = useToast()

  const [activeVehicleId, setActiveVehicleId] = useState(null)
  const [activeTab, setActiveTab] = useState('logs')
  const [filter, setFilter] = useState('All')
  const [showVehicleModal, setShowVehicleModal] = useState(false)
  const [editVehicle, setEditVehicle] = useState(null)
  const [showLogModal, setShowLogModal] = useState(false)
  const [editLog, setEditLog] = useState(null)

  // Auto-select first vehicle; recover if active vehicle deleted
  useEffect(() => {
    if (vehiclesLoading) return
    if (vehicles.length === 0) { setActiveVehicleId(null); return }
    if (!activeVehicleId || !vehicles.find(v => v.id === activeVehicleId)) {
      setActiveVehicleId(vehicles[0].id)
    }
  }, [vehicles, vehiclesLoading]) // eslint-disable-line

  const activeVehicle = vehicles.find(v => v.id === activeVehicleId) || null
  const { logs, addLog, updateLog, deleteLog } = useLogs(activeVehicle?.id)

  const allCats = ['All', ...Object.keys(CAT_COLORS).filter(c => logs.some(l => l.category === c))]
  const filteredLogs = filter === 'All' ? logs : logs.filter(l => l.category === filter)
  const totalCost = logs.reduce((s, l) => s + (parseFloat(l.cost) || 0), 0)
  const initials = profile?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'

  // Count overdue/due-soon reminders for badge
  const reminderCount = logs.filter(l => {
    if (!l.next_due) return false
    const s = l.next_due.trim()
    const kmMatch = s.match(/(\d[\d,]+)\s*km/i)
    if (kmMatch) {
      const target = parseInt(kmMatch[1].replace(/,/g, ''))
      return (target - (activeVehicle?.mileage || 0)) <= 2000
    }
    const mmYYYY = s.match(/^(\d{1,2})[\/\-](\d{4})$/)
    if (mmYYYY) {
      const due = new Date(parseInt(mmYYYY[2]), parseInt(mmYYYY[1]) - 1, 1)
      return (due - new Date()) / 86400000 <= 30
    }
    return false
  }).length

  function selectVehicle(id) {
    setActiveVehicleId(id)
    setActiveTab('logs')
    setFilter('All')
  }

  async function handleSaveVehicle(data) {
    if (editVehicle) {
      const { error } = await updateVehicle(editVehicle.id, data)
      if (error) toast(error.message, 'error')
      else toast('Vehicle updated ✓', 'success')
    } else {
      const { data: v, error } = await addVehicle(data)
      if (error) toast(error.message, 'error')
      else { setActiveVehicleId(v.id); toast('Vehicle added ✓', 'success') }
    }
    setShowVehicleModal(false)
    setEditVehicle(null)
  }

  async function handleDeleteVehicle(id) {
    if (!window.confirm('Delete this vehicle and ALL its service logs?')) return
    const { error } = await deleteVehicle(id)
    if (error) toast(error.message, 'error')
    else toast('Vehicle deleted')
  }

  async function handleSaveLog(data) {
    if (editLog) {
      const { error } = await updateLog(editLog.id, data)
      if (error) toast(error.message, 'error')
      else toast('Entry updated ✓', 'success')
    } else {
      const { error } = await addLog(data)
      if (error) toast(error.message, 'error')
      else {
        toast('Entry logged ✓', 'success')
        if (data.mileage && activeVehicle && data.mileage > (activeVehicle.mileage || 0)) {
          await updateVehicle(activeVehicle.id, { mileage: data.mileage })
        }
      }
    }
    setShowLogModal(false)
    setEditLog(null)
  }

  async function handleDeleteLog(id) {
    if (!window.confirm('Delete this log entry?')) return
    const { error } = await deleteLog(id)
    if (error) toast(error.message, 'error')
    else toast('Entry deleted')
  }

  return (
    <div className={styles.page}>

      {/* ── HEADER ──────────────────────────────── */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>GARAGE LOG</div>
          {/* Vehicle picker dropdown — lives in the header */}
          {!vehiclesLoading && (
            <VehiclePicker
              vehicles={vehicles}
              activeVehicle={activeVehicle}
              onSelect={selectVehicle}
              onAdd={() => { setEditVehicle(null); setShowVehicleModal(true) }}
            />
          )}
        </div>
        <div className={styles.headerRight}>
          <div className={styles.userPill} onClick={() => setActiveTab('profile')}>
            <div className={styles.avatar}>{initials}</div>
            <span className={styles.userName}>{profile?.name?.split(' ')[0] || 'Account'}</span>
          </div>
          <button className={styles.signOut} onClick={signOut}>Sign Out</button>
        </div>
      </header>

      {/* ── MAIN ────────────────────────────────── */}
      <main className={styles.main}>

        {/* Tab nav — only show when a vehicle is selected */}
        <nav className={styles.mainNav}>
          {activeVehicle && (
            <>
              <button
                className={`${styles.mainTab} ${activeTab === 'logs' ? styles.mainTabActive : ''}`}
                onClick={() => setActiveTab('logs')}
              >
                Service History
              </button>
              <button
                className={`${styles.mainTab} ${activeTab === 'dashboard' ? styles.mainTabActive : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
                {reminderCount > 0 && <span className={styles.navBadge}>{reminderCount}</span>}
              </button>
            </>
          )}
          <button
            className={`${styles.mainTab} ${activeTab === 'profile' ? styles.mainTabActive : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            My Account
          </button>
        </nav>

        {/* ── NO VEHICLE ─────────────────────────── */}
        {!vehiclesLoading && !activeVehicle && activeTab !== 'profile' && (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🚗</div>
            <h2>No Vehicle Yet</h2>
            <p>Add your first vehicle to start logging your service history</p>
            <button className="btn btn-primary" onClick={() => { setEditVehicle(null); setShowVehicleModal(true) }}>
              + Add Vehicle
            </button>
          </div>
        )}

        {/* ── LOGS TAB ───────────────────────────── */}
        {activeTab === 'logs' && activeVehicle && (
          <>
            {/* Vehicle header bar */}
            <div className={styles.vehHeader}>
              <div className={styles.vehInfo}>
                <h1 className={styles.vehTitle}>{activeVehicle.make} {activeVehicle.model}</h1>
                <div className={styles.vehMeta}>
                  {activeVehicle.year && <span>📅 {activeVehicle.year}</span>}
                  {activeVehicle.reg && <span>🔢 {activeVehicle.reg}</span>}
                  <span>⛽ {activeVehicle.fuel}</span>
                  {activeVehicle.colour && <span>🎨 {activeVehicle.colour}</span>}
                  {activeVehicle.mileage != null && <span>📍 {Number(activeVehicle.mileage).toLocaleString()} km</span>}
                </div>
              </div>
              <div className={styles.vehActions}>
                <button className="btn btn-primary" onClick={() => { setEditLog(null); setShowLogModal(true) }}>+ Add Entry</button>
                <button className="btn btn-secondary btn-sm" onClick={() => { setEditVehicle(activeVehicle); setShowVehicleModal(true) }}>✏️ Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteVehicle(activeVehicle.id)}>🗑</button>
              </div>
            </div>

            {/* Stats row */}
            <div className={styles.statsRow}>
              <div className="stat-card">
                <div className="stat-label">Log Entries</div>
                <div className="stat-value">{logs.length}</div>
                <div className="stat-sub">records</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Total Spent</div>
                <div className="stat-value">€{totalCost.toFixed(0)}</div>
                <div className="stat-sub">on maintenance</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Mileage</div>
                <div className="stat-value">{activeVehicle.mileage != null ? Number(activeVehicle.mileage).toLocaleString() : '—'}</div>
                <div className="stat-sub">km</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Last Service</div>
                <div className="stat-value" style={{ fontSize: '15px', paddingTop: '5px' }}>
                  {logs[0] ? fmtDate(logs[0].date) : '—'}
                </div>
                <div className="stat-sub">{logs[0]?.category || 'No entries yet'}</div>
              </div>
            </div>

            {/* Filter tabs */}
            {logs.length > 0 && (
              <div className={styles.filterTabs}>
                {allCats.map(c => (
                  <button
                    key={c}
                    className={`${styles.filterTab} ${filter === c ? styles.filterActive : ''}`}
                    onClick={() => setFilter(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            {/* Log list */}
            <div className={styles.logList}>
              {filteredLogs.length === 0 ? (
                <div className={styles.emptyLog}>
                  {logs.length === 0
                    ? <><strong>No service history yet.</strong><br />Tap <strong>+ Add Entry</strong> to log your first service.</>
                    : <>No entries in this category.</>
                  }
                </div>
              ) : filteredLogs.map(l => {
                const d = l.date ? new Date(l.date + 'T12:00:00') : null
                return (
                  <div key={l.id} className={styles.logEntry} style={{ '--cat-color': CAT_COLORS[l.category] || '#666' }}>
                    <div className={styles.logDate}>
                      <div className={styles.logDay}>{d ? d.getDate() : '—'}</div>
                      <div className={styles.logMon}>{d ? d.toLocaleString('en-IE', { month: 'short' }).toUpperCase() : ''}</div>
                      <div className={styles.logYr}>{d ? d.getFullYear() : ''}</div>
                    </div>
                    <div className={styles.logBody}>
                      <div className={styles.logCat}>{l.category}</div>
                      <div className={styles.logTitle}>{l.title}</div>
                      {l.notes && <div className={styles.logNotes}>{l.notes}</div>}
                      <div className={styles.logTags}>
                        {l.garage && <span className={styles.tag}>🔧 {l.garage}</span>}
                        {l.next_due && <span className={styles.tag}>⏭ {l.next_due}</span>}
                      </div>
                    </div>
                    <div className={styles.logMeta}>
                      {l.mileage != null && <div className={styles.logKm}>{Number(l.mileage).toLocaleString()} km</div>}
                      {l.cost && <div className={styles.logCost}>€{parseFloat(l.cost).toFixed(2)}</div>}
                      <div className={styles.logActions}>
                        <button className="btn-icon-only" title="Edit" onClick={() => { setEditLog(l); setShowLogModal(true) }}>✏️</button>
                        <button className="btn-icon-only del" title="Delete" onClick={() => handleDeleteLog(l.id)}>🗑</button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* ── DASHBOARD TAB ──────────────────────── */}
        {activeTab === 'dashboard' && activeVehicle && (
          <Dashboard vehicle={activeVehicle} logs={logs} />
        )}

        {/* ── PROFILE TAB ────────────────────────── */}
        {activeTab === 'profile' && <ProfileTab />}

      </main>

      {/* ── MODALS ──────────────────────────────── */}
      {showVehicleModal && (
        <VehicleModal
          vehicle={editVehicle}
          onSave={handleSaveVehicle}
          onClose={() => { setShowVehicleModal(false); setEditVehicle(null) }}
        />
      )}
      {showLogModal && (
        <LogModal
          log={editLog}
          onSave={handleSaveLog}
          onClose={() => { setShowLogModal(false); setEditLog(null) }}
        />
      )}
    </div>
  )
}
