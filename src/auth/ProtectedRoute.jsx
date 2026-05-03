import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import { Spinner } from '../components/Spinner.jsx'

export default function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner />
  if (!session) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return children
}
