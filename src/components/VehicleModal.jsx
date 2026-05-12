import { useState, useEffect } from 'react'

const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric', 'LPG']

export default function VehicleModal({ vehicle, onSave, onClose }) {
  const [form, setForm] = useState({
    make: '', model: '', year: '', reg: '',
    fuel: 'Petrol', mileage: '', colour: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (vehicle) {
      setForm({
        make: vehicle.make || '',
        model: vehicle.model || '',
        year: vehicle.year || '',
        reg: vehicle.reg || '',
        fuel: vehicle.fuel || 'Petrol',
        mileage: vehicle.mileage || '',
        colour: vehicle.colour || ''
      })
    }
  }, [vehicle])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.make.trim() || !form.model.trim()) return
    setLoading(true)
    await onSave({
      make: form.make.trim(),
      model: form.model.trim(),
      year: form.year ? parseInt(form.year) : null,
      reg: form.reg.trim(),
      fuel: form.fuel,
      mileage: form.mileage ? parseInt(form.mileage) : 0,
      colour: form.colour.trim()
    })
    setLoading(false)
  }

  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">{vehicle ? 'EDIT VEHICLE' : 'ADD VEHICLE'}</div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Make *</label>
              <input type="text" placeholder="e.g. Toyota" value={form.make} onChange={e => set('make', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Model *</label>
              <input type="text" placeholder="e.g. Corolla" value={form.model} onChange={e => set('model', e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Year</label>
              <input type="number" placeholder="2020" min="1900" max="2030" value={form.year} onChange={e => set('year', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Reg / Plate</label>
              <input type="text" placeholder="201-D-12345" value={form.reg} onChange={e => set('reg', e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Fuel Type</label>
              <select value={form.fuel} onChange={e => set('fuel', e.target.value)}>
                {FUEL_TYPES.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Current Mileage (km)</label>
              <input type="number" placeholder="50000" value={form.mileage} onChange={e => set('mileage', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Colour (optional)</label>
            <input type="text" placeholder="e.g. Midnight Black" value={form.colour} onChange={e => set('colour', e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving…' : 'Save Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
