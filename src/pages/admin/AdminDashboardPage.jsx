import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import { Spinner } from '../../components/Spinner.jsx'
import { formatNok } from '../../lib/format.js'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const [matchesRes, refereesRes] = await Promise.all([
        supabase.from('matches').select('status, fee_nok'),
        supabase.from('referees').select('id', { count: 'exact', head: true }),
      ])
      if (cancelled) return
      if (matchesRes.error || refereesRes.error) {
        setError(matchesRes.error?.message ?? refereesRes.error?.message ?? 'Ukjent feil')
        return
      }
      const ms = matchesRes.data ?? []
      const sumBy = (s) =>
        ms.filter((m) => m.status === s).reduce((acc, m) => acc + Number(m.fee_nok), 0)
      setStats({
        referees: refereesRes.count ?? 0,
        submitted: ms.filter((m) => m.status === 'submitted').length,
        approved: ms.filter((m) => m.status === 'approved').length,
        rejected: ms.filter((m) => m.status === 'rejected').length,
        approvedSum: sumBy('approved'),
        submittedSum: sumBy('submitted'),
      })
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (!stats && !error) return <Spinner />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin-oversikt</h1>
        <p className="text-sm text-slate-600">Status for turneringen.</p>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {stats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Tile label="Dommere" value={stats.referees} />
          <Tile label="Innsendt (venter)" value={stats.submitted} sub={formatNok(stats.submittedSum)} />
          <Tile label="Godkjent" value={stats.approved} sub={formatNok(stats.approvedSum)} accent="emerald" />
          <Tile label="Avvist" value={stats.rejected} accent="red" />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ActionCard to="/admin/matches" title="Behandle kamper" desc="Godkjenn eller avvis innsendte kamper." />
        <ActionCard to="/admin/referees" title="Dommere" desc="Se kontaktinformasjon og kamper per dommer." />
        <ActionCard to="/admin/export" title="Eksport" desc="Last ned utbetalingsrapport (Excel/CSV)." />
      </div>
    </div>
  )
}

function Tile({ label, value, sub, accent }) {
  const accentMap = { emerald: 'text-emerald-700', red: 'text-red-700' }
  return (
    <div className="card">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`mt-2 text-3xl font-semibold ${accentMap[accent] ?? 'text-slate-900'}`}>
        {value}
      </div>
      {sub && <div className="text-sm text-slate-600">{sub}</div>}
    </div>
  )
}

function ActionCard({ to, title, desc }) {
  return (
    <Link to={to} className="card block hover:border-brand-300 hover:shadow-md transition">
      <div className="text-base font-semibold text-slate-900">{title}</div>
      <div className="mt-1 text-sm text-slate-600">{desc}</div>
    </Link>
  )
}
