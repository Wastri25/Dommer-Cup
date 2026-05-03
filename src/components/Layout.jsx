import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

function NavItem({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `rounded-md px-3 py-2 text-sm font-medium ${
          isActive
            ? 'bg-brand-50 text-brand-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export default function Layout() {
  const { session, profile, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <span className="inline-block h-7 w-7 rounded bg-brand-500 text-center leading-7 text-white">
              D
            </span>
            Dommer-Cup
          </Link>

          {session && (
            <nav className="flex items-center gap-1">
              <NavItem to="/dashboard">Mine kamper</NavItem>
              <NavItem to="/matches/new">Ny kamp</NavItem>
              <NavItem to="/profile">Profil</NavItem>
              {isAdmin && (
                <>
                  <span className="mx-2 h-5 w-px bg-slate-200" />
                  <NavItem to="/admin" end>
                    Admin
                  </NavItem>
                  <NavItem to="/admin/matches">Kamper</NavItem>
                  <NavItem to="/admin/referees">Dommere</NavItem>
                  <NavItem to="/admin/export">Eksport</NavItem>
                </>
              )}
            </nav>
          )}

          <div className="flex items-center gap-3">
            {session && (
              <>
                <span className="hidden text-sm text-slate-600 sm:inline">
                  {profile?.full_name ?? session.user?.email}
                </span>
                <button onClick={handleSignOut} className="btn-secondary">
                  Logg ut
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Dommer-Cup &copy; {new Date().getFullYear()}
      </footer>
    </div>
  )
}
