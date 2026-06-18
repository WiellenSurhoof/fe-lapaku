import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect merchant to profile, others to dashboard
    if (user.role === 'merchant') {
      return <Navigate to="/profile" replace />
    }
    return <Navigate to="/" replace />
  }

  return children
}
