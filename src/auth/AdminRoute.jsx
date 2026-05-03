import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext.jsx'
import { Spinner } from '../components/Spinner.jsx'

export default function AdminRoute({ children }) {
  const { session, isAdmin, loading } = useAuth()

  if (loading) return <Spinner />
  if (!session) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return children
}
