import { useMemo } from 'react'
import styles from './Dashboard.module.css'

const CAT_COLORS = {
  'Oil Change': '#f59e0b',
  'Tyres': '#3b82f6',
  'Brakes': '#ef4444',
  'Service': '#e8ff47',
  'NCT / MOT': '#a78bfa',
  'Repairs': '#ff6b35',
  'Fluids': '#06b6d4',
  'Other': '#888'
}

function fmtDate(s) {
  if (!s) return '—'
  const d = new Date(s + 'T12:00:00')
  return d.toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' })
}

function parseNextDue(str, lastDate, lastMileage, currentMileage) {
  if (!str) return null
  const s = str.trim()

  const kmMatch = s.match(/(\d[\d,]+)\s*km/i) || s.match(/at\s*(\d[\d,]+)/i)
  if (kmMatch) {
    const targetKm = parseInt(kmMatch[1].replace(/,/g, ''))
    const kmLeft = targetKm - (currentMileage || 0)
    return { type: 'mileage', targetKm, kmLeft, overdue: kmLeft <= 0 }
  }

  // Fix: use [/\-] without unnecessary escapes -> [/-]
  const mmYYYY = s.match(/^(\d{1,2})[/-](\d{4})$/)
  if (mmYYYY) {
    const due = new Date(parseInt(mmYYYY[2]), parseInt(mmYYYY[1]) - 1, 1)
    const daysLeft = Math.round((due - new Date()) / 86400000)
    return { type: 'date', due, daysLeft, overdue: daysLeft < 0 }
  }

  const monthName = s.match(/^([a-z]+)\s+(\d{4})$/i)
  if (monthName) {
    const due = new Date(Date.parse(`1 ${monthName[1]} ${monthName[2]}`))
    if (!isNaN(due)) {
      const daysLeft = Math.round((due - new Date()) / 86400000)
      return { type: 'date', due, daysLeft, overdue: daysLeft < 0 }
    }
  }

  const isoMatch = s.match(/^\d{4}-\d{2}-\d{2}$/)
  if (isoMatch) {
    const due = new Date(s + 'T00:00:00')
    const daysLeft = Math.round((due - new Date()) / 86400000)
    return { type: 'date', due, daysLeft, overdue: daysLeft < 0 }
  }

  return null
}

export default function Dashboard({ vehicle, logs }) {
  const byCategory = useMemo(() => {
    const map = {}
    logs.forEach(l => {
      if (!l.cost) return
      const c = l.category || 'Other'
      map[c] = (map[c] || 0) + parseFloat(l.cost)
    })
    return Object.entries(map)
      .map(([cat, total]) => ({ cat, total }))
      .sort((a, b) => b.total - a.total)
  }, [logs])

  const totalSpent = byCategory.reduce((s, x) => s + x.total, 0)
  const maxCat = byCategory[0]?.total || 1

  const byYear = useMemo(() => {
    const map = {}
    logs.forEach(l => {
      if (!l.cost || !l.date) return
      const yr = l.date.slice(0, 4)
      map[yr] = (map[yr] || 0) + parseFloat(l.cost)
    })
    return Object.entries(map)
      .map(([year, total]) => ({ year, total }))
      .sort((a, b) => a.year.localeCompare(b.year))
  }, [logs])
  const maxYear = Math.max(...byYear.map(y => y.total), 1)

  const reminders = useMemo(() => {
    const latestPerCat = {}
    logs.forEach(l => {
      if (!l.next_due) return
      const existing = latestPerCat[l.category]
      if (!existing || l.date > existing.date) latestPerCat[l.category] = l
    })

    return Object.values(latestPerCat).map(l => {
      const parsed = parseNextDue(l.next_due, l.date, l.mileage, vehicle?.mileage)
      return { log: l, parsed, raw: l.next_due }
    }).sort((a, b) => {
      if (a.parsed?.overdue && !b.parsed?.overdue) return -1
      if (!a.parsed?.overdue && b.parsed?.overdue) return 1
      if (a.parsed?.type === 'date' && b.parsed?.type === 'date') return a.parsed.daysLeft - b.parsed.daysLeft
      return 0
    })
  }, [logs, vehicle])

  if (logs.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>📊</div>
        <h3>No data yet</h3>
        <p>Add some service log entries to see your spending dashboard and reminders.</p>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>

      {reminders.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>UPCOMING SERVICES</h2>
            <span className={styles.sectionSub}>Based on your logged next-due entries</span>
          </div>
          <div className={styles.reminders}>
            {reminders.map(({ log, parsed, raw }) => {
              const color = CAT_COLORS[log.category] || '#888'
              let dueText = raw
              let isOverdue = false, isWarn = false

              if (parsed) {
                isOverdue = parsed.overdue
                if (parsed.type === 'date') {
                  if (parsed.overdue) {
                    dueText = `Overdue by ${Math.abs(parsed.daysLeft)} day${Math.abs(parsed.daysLeft) !== 1 ? 's' : ''}`
                  } else {
                    dueText = parsed.daysLeft === 0 ? 'Due today' :
                      parsed.daysLeft === 1 ? 'Due tomorrow' :
                      `Due in ${parsed.daysLeft} days`
                    isWarn = parsed.daysLeft <= 30
                  }
                } else if (parsed.type === 'mileage') {
                  if (parsed.overdue) {
                    dueText = `${Math.abs(parsed.kmLeft).toLocaleString()} km overdue`
                  } else {
                    dueText = `${parsed.kmLeft.toLocaleString()} km remaining`
                    isWarn = parsed.kmLeft <= 2000
                  }
                }
              }

              return (
                <div
                  key={log.id}
                  className={`${styles.reminder} ${isOverdue ? styles.reminderOverdue : isWarn ? styles.reminderWarn : ''}`}
                  style={{ '--cat': color }}
                >
                  <div className={styles.reminderDot} />
                  <div className={styles.reminderBody}>
                    <div className={styles.reminderCat}>{log.category}</div>
                    <div className={styles.reminderTitle}>{log.title}</div>
                    <div className={styles.reminderMeta}>
                      Last done: {fmtDate(log.date)}
                      {log.mileage && ` @ ${Number(log.mileage).toLocaleString()} km`}
                    </div>
                  </div>
                  <div className={styles.reminderRight}>
                    <div className={`${styles.reminderDue} ${isOverdue ? styles.dueOverdue : isWarn ? styles.dueWarn : styles.dueOk}`}>
                      {dueText}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {byCategory.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>SPENDING BY CATEGORY</h2>
            <span className={styles.sectionSub}>€{totalSpent.toFixed(2)} total</span>
          </div>
          <div className={styles.barChart}>
            {byCategory.map(({ cat, total }) => (
              <div key={cat} className={styles.barRow}>
                <div className={styles.barLabel}>
                  <span className={styles.barDot} style={{ background: CAT_COLORS[cat] || '#888' }} />
                  <span className={styles.barCat}>{cat}</span>
                </div>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${(total / maxCat) * 100}%`, background: CAT_COLORS[cat] || '#888' }}
                  />
                </div>
                <div className={styles.barValue}>€{total.toFixed(0)}</div>
                <div className={styles.barPct}>{Math.round((total / totalSpent) * 100)}%</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {byYear.length > 0 && (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>SPENDING BY YEAR</h2>
            <span className={styles.sectionSub}>Annual maintenance cost</span>
          </div>
          <div className={styles.yearChart}>
            {byYear.map(({ year, total }) => (
              <div key={year} className={styles.yearCol}>
                <div className={styles.yearAmount}>€{total.toFixed(0)}</div>
                <div className={styles.yearBarWrap}>
                  <div className={styles.yearBar} style={{ height: `${(total / maxYear) * 100}%` }} />
                </div>
                <div className={styles.yearLabel}>{year}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>SERVICE BREAKDOWN</h2>
          <span className={styles.sectionSub}>{logs.length} total entries</span>
        </div>
        <div className={styles.pills}>
          {Object.entries(
            logs.reduce((acc, l) => {
              acc[l.category] = (acc[l.category] || 0) + 1
              return acc
            }, {})
          ).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
            <div key={cat} className={styles.pill} style={{ '--cat': CAT_COLORS[cat] || '#888' }}>
              <span className={styles.pillDot} />
              <span className={styles.pillCat}>{cat}</span>
              <span className={styles.pillCount}>{count}</span>
            </div>
          ))}
        </div>
      </section>

    </div>
  )
}
