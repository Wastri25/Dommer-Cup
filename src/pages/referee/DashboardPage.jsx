import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { Spinner } from '../../components/Spinner.jsx'
import { StatusBadge } from '../../components/StatusBadge.jsx'
import { formatDate, formatNok, formatTime } from '../../lib/format.js'

export default function DashboardPage() {
  const { user, profile } = useAuth()
  const [matches, setMatches] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase
        .from('matches')
        .select('*')
        .eq('referee_id', user.id)
        .order('match_date', { ascending: false })
        .order('match_time', { ascending: false })
      if (cancelled) return
      if (error) {
        setError(error.message)
        setMatches([])
      } else {
        setMatches(data ?? [])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user])

  const totals = useMemo(() => {
    const list = matches ?? []
    const sum = (s) =>
      list.filter((m) => m.status === s).reduce((acc, m) => acc + Number(m.fee_nok), 0)
    return {
      submitted: { count: list.filter((m) => m.status === 'submitted').length, sum: sum('submitted') },
      approved: { count: list.filter((m) => m.status === 'approved').length, sum: sum('approved') },
      rejected: { count: list.filter((m) => m.status === 'rejected').length, sum: sum('rejected') },
    }
  }, [matches])

  if (!matches) return <Spinner />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Mine kamper</h1>
          <p className="text-sm text-slate-600">
            Hei {profile?.full_name ?? 'dommer'} — her er en oversikt over kampene dine.
          </p>
        </div>
        <Link to="/matches/new" className="btn-primary">
          Registrer ny kamp
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard title="Innsendt" count={totals.submitted.count} sum={totals.submitted.sum} />
        <SummaryCard title="Godkjent" count={totals.approved.count} sum={totals.approved.sum} accent="emerald" />
        <SummaryCard title="Avvist" count={totals.rejected.count} sum={totals.rejected.sum} accent="red" />
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Dato</th>
              <th className="px-4 py-3">Kl.</th>
              <th className="px-4 py-3">Bane</th>
              <th className="px-4 py-3 text-right">Honorar</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Notat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {matches.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Ingen kamper registrert ennå. Klikk "Registrer ny kamp" for å starte.
                </td>
              </tr>
            )}
            {matches.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3">{formatDate(m.match_date)}</td>
                <td className="px-4 py-3">{formatTime(m.match_time)}</td>
                <td className="px-4 py-3">{m.pitch}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatNok(m.fee_nok)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={m.status} />
                </td>
                <td className="px-4 py-3 text-slate-600">{m.admin_note ?? ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function SummaryCard({ title, count, sum, accent }) {
  const accentMap = {
    emerald: 'text-emerald-700',
    red: 'text-red-700',
  }
  return (
    <div className="card">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</div>
      <div className={`mt-2 text-2xl font-semibold ${accentMap[accent] ?? 'text-slate-900'}`}>
        {count}
      </div>
      <div className="text-sm text-slate-600">{formatNok(sum)}</div>
    </div>
  )
}
