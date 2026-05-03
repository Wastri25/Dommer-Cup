import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './auth/ProtectedRoute.jsx'
import AdminRoute from './auth/AdminRoute.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import DashboardPage from './pages/referee/DashboardPage.jsx'
import NewMatchPage from './pages/referee/NewMatchPage.jsx'
import ProfilePage from './pages/referee/ProfilePage.jsx'
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx'
import AdminMatchesPage from './pages/admin/AdminMatchesPage.jsx'
import AdminRefereesPage from './pages/admin/AdminRefereesPage.jsx'
import AdminExportPage from './pages/admin/AdminExportPage.jsx'
import { useAuth } from './auth/AuthContext.jsx'

function Root() {
  const { session, loading } = useAuth()
  if (loading) return null
  return <Navigate to={session ? '/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Root />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="matches/new"
          element={
            <ProtectedRoute>
              <NewMatchPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/matches"
          element={
            <AdminRoute>
              <AdminMatchesPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/referees"
          element={
            <AdminRoute>
              <AdminRefereesPage />
            </AdminRoute>
          }
        />
        <Route
          path="admin/export"
          element={
            <AdminRoute>
              <AdminExportPage />
            </AdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
