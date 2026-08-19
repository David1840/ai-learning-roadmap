import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Guards routes that require a session. If there's no identity, redirect to
// login and remember where the user was trying to go.
export default function ProtectedRoute({ children }) {
  const { identity } = useAuth()
  const location = useLocation()

  if (!identity) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return children
}
