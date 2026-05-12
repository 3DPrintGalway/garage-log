import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', background: 'var(--bg)',
        fontFamily: "'Bebas Neue', cursive", fontSize: 32,
        letterSpacing: 4, color: 'var(--accent)'
      }}>
        GARAGE LOG
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" replace />
  return children
}
