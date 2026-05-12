import { useState, useEffect } from 'react'

const CATEGORIES = ['Oil Change', 'Service', 'Tyres', 'Brakes', 'NCT / MOT', 'Repairs', 'Fluids', 'Other']
const today = () => new Date().toISOString().split('T')[0]

export default function LogModal({ log, onSave, onClose }) {
  const [form, setForm] = useState({
    date: today(), category: 'Oil Change', title: '',
    mileage: '', cost: '', garage: '', next_due: '', notes: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (log) {
      setForm({
        date: log.date || today(),
        category: log.category || 'Oil Change',
        title: log.title || '',
        mileage: log.mileage || '',
        cost: log.cost || '',
        garage: log.garage || '',
        next_due: log.next_due || '',
        notes: log.notes || ''
      })
    }
  }, [log])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    setLoading(true)
    await onSave({
      date: form.date,
      category: form.category,
      title: form.title.trim(),
      mileage: form.mileage ? parseInt(form.mileage) : null,
      cost: form.cost ? parseFloat(form.cost) : null,
      garage: form.garage.trim() || null,
      next_due: form.next_due.trim() || null,
      notes: form.notes.trim() || null
    })
    setLoading(false)
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{log ? 'EDIT LOG ENTRY' : 'ADD SERVICE LOG'}</div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Date *</label>
              <input type="date" value={form.date} onChange={e => set('date', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Category *</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Description *</label>
            <input type="text" placeholder="e.g. Full synthetic oil change + filter" value={form.title} onChange={e => set('title', e.target.value)} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Mileage at Service (km)</label>
              <input type="number" placeholder="52000" value={form.mileage} onChange={e => set('mileage', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Cost (€)</label>
              <input type="number" step="0.01" placeholder="0.00" value={form.cost} onChange={e => set('cost', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Garage / Mechanic</label>
              <input type="text" placeholder="Joe's Auto" value={form.garage} onChange={e => set('garage', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Next Service Due</label>
              <input type="text" placeholder="62000 km or 01/2026" value={form.next_due} onChange={e => set('next_due', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea placeholder="Parts used, warnings, anything else…" value={form.notes} onChange={e => set('notes', e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
