import { useState, useRef, useEffect } from 'react'
import styles from './VehiclePicker.module.css'

export default function VehiclePicker({ vehicles, activeVehicle, onSelect, onAdd }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  if (!vehicles.length) {
    return (
      <button className={styles.addFirst} onClick={onAdd}>
        + Add your first vehicle
      </button>
    )
  }

  return (
    <div className={styles.wrap} ref={ref}>
      <button className={styles.trigger} onClick={() => setOpen(o => !o)}>
        <span className={styles.triggerCar}>🚗</span>
        <span className={styles.triggerName}>
          {activeVehicle ? `${activeVehicle.make} ${activeVehicle.model}` : 'Select vehicle'}
        </span>
        {activeVehicle?.reg && (
          <span className={styles.triggerReg}>{activeVehicle.reg}</span>
        )}
        <span className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}>▾</span>
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.dropLabel}>MY VEHICLES</div>
          {vehicles.map(v => (
            <button
              key={v.id}
              className={`${styles.option} ${activeVehicle?.id === v.id ? styles.optionActive : ''}`}
              onClick={() => { onSelect(v.id); setOpen(false) }}
            >
              <span className={styles.optionIcon}>🚗</span>
              <span className={styles.optionBody}>
                <span className={styles.optionName}>{v.make} {v.model}</span>
                <span className={styles.optionDetail}>{v.year || '—'} · {v.reg || 'No reg'} · {v.fuel}</span>
              </span>
              {activeVehicle?.id === v.id && <span className={styles.optionTick}>✓</span>}
            </button>
          ))}
          <div className={styles.dropDivider} />
          <button className={styles.addBtn} onClick={() => { onAdd(); setOpen(false) }}>
            + Add another vehicle
          </button>
        </div>
      )}
    </div>
  )
}
