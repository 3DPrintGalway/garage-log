import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from './Toast'
import styles from './ProfileTab.module.css'

export default function ProfileTab() {
  const { user, profile, updateProfile, updatePassword, signOut } = useAuth()
  const toast = useToast()
  const [editMode, setEditMode] = useState(null) // null | 'info' | 'password'
  const [loading, setLoading] = useState(false)

  // Profile form
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')
  const [bio, setBio] = useState('')

  // Password form
  const [newPw, setNewPw] = useState('')
  const [newPw2, setNewPw2] = useState('')

  const initials = profile?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })
    : '—'

  function startEditInfo() {
    setName(profile?.name || '')
    setPhone(profile?.phone || '')
    setLocation(profile?.location || '')
    setBio(profile?.bio || '')
    setEditMode('info')
  }

  async function saveInfo(e) {
    e.preventDefault()
    if (!name.trim()) return toast('Name is required', 'error')
    setLoading(true)
    const { error } = await updateProfile({ name: name.trim(), phone, location, bio })
    setLoading(false)
    if (error) toast(error.message, 'error')
    else { toast('Profile updated ✓', 'success'); setEditMode(null) }
  }

  async function savePassword(e) {
    e.preventDefault()
    if (newPw.length < 6) return toast('Password must be at least 6 characters', 'error')
    if (newPw !== newPw2) return toast('Passwords do not match', 'error')
    setLoading(true)
    const { error } = await updatePassword(newPw)
    setLoading(false)
    if (error) toast(error.message, 'error')
    else { toast('Password changed ✓', 'success'); setEditMode(null); setNewPw(''); setNewPw2('') }
  }

  return (
    <div className={styles.wrap}>
      {/* Profile card */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>MY PROFILE</div>
        <div className={styles.avatarRow}>
          <div className={styles.avatarBig}>{initials}</div>
          <div>
            <div className={styles.profileName}>{profile?.name || '—'}</div>
            <div className={styles.profileEmail}>{user?.email}</div>
            <div className={styles.profileSince}>Member since {memberSince}</div>
          </div>
        </div>

        {editMode !== 'info' ? (
          <>
            <div className={styles.infoGrid}>
              {profile?.phone && <><span className={styles.infoLabel}>Phone</span><span>{profile.phone}</span></>}
              {profile?.location && <><span className={styles.infoLabel}>Location</span><span>{profile.location}</span></>}
              {profile?.bio && <><span className={styles.infoLabel}>Bio</span><span className={styles.bio}>"{profile.bio}"</span></>}
            </div>
            <button className="btn btn-secondary btn-sm" style={{ marginTop: 16 }} onClick={startEditInfo}>✏️ Edit Profile</button>
          </>
        ) : (
          <form onSubmit={saveInfo}>
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input type="text" placeholder="+353 87 …" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input type="text" placeholder="Dublin, Ireland" value={location} onChange={e => setLocation(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea placeholder="Car enthusiast…" value={bio} onChange={e => setBio(e.target.value)} style={{ minHeight: 60 }} />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditMode(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>{loading ? 'Saving…' : 'Save Changes'}</button>
            </div>
          </form>
        )}
      </div>

      {/* Password card */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>SECURITY</div>
        {editMode !== 'password' ? (
          <>
            <p className={styles.secDesc}>Change your password regularly to keep your account secure.</p>
            <button className="btn btn-secondary btn-sm" onClick={() => setEditMode('password')}>🔒 Change Password</button>
          </>
        ) : (
          <form onSubmit={savePassword}>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" placeholder="At least 6 characters" value={newPw} onChange={e => setNewPw(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" placeholder="Repeat new password" value={newPw2} onChange={e => setNewPw2(e.target.value)} required />
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditMode(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>{loading ? 'Saving…' : 'Update Password'}</button>
            </div>
          </form>
        )}
      </div>

      {/* Account info */}
      <div className={styles.card}>
        <div className={styles.cardTitle}>ACCOUNT</div>
        <p className={styles.secDesc}>Email: <strong>{user?.email}</strong></p>
        <p className={styles.secDesc} style={{ marginTop: 4 }}>To change your email address, please contact support.</p>
      </div>

      {/* Danger zone */}
      <div className={`${styles.card} ${styles.danger}`}>
        <div className={`${styles.cardTitle}`} style={{ color: 'var(--danger)' }}>DANGER ZONE</div>
        <p className={styles.secDesc}>Permanently delete your account and all vehicle data. This cannot be undone.</p>
        <button className="btn btn-danger btn-sm" style={{ marginTop: 12 }} onClick={() => {
          if (window.confirm('This will permanently delete your account and all data. Are you absolutely sure?')) {
            toast('Please contact support to delete your account.', 'error')
          }
        }}>Delete My Account</button>
      </div>
    </div>
  )
}
