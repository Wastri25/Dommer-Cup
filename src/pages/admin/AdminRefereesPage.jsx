import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import { Spinner } from '../../components/Spinner.jsx'
import { formatNok } from '../../lib/format.js'

export default function AdminRefereesPage() {
  const [referees, setReferees] = useState(null)
  const [matches, setMatches] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const [r, m] = await Promise.all([
        supabase.from('referees').select('*').order('full_name'),
        supabase.from('matches').select('referee_id, status, fee_nok'),
      ])
      if (cancelled) return
      if (r.error || m.error) {
        setError(r.error?.message ?? m.error?.message ?? 'Feil ved lasting')
        return
      }
      setReferees(r.data ?? [])
      setMatches(m.data ?? [])
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const totalsByReferee = useMemo(() => {
    const map = new Map()
    for (const m of matches ?? []) {
      const cur = map.get(m.referee_id) ?? { approved: 0, submitted: 0, approvedSum: 0 }
      if (m.status === 'approved') {
        cur.approved += 1
        cur.approvedSum += Number(m.fee_nok)
      } else if (m.status === 'submitted') {
        cur.submitted += 1
      }
      map.set(m.referee_id, cur)
    }
    return map
  }, [matches])

  if (!referees || !matches) return <Spinner />

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Dommere</h1>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      <div className="card overflow-x-auto p-0">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Navn</th>
              <th className="px-4 py-3">E-post</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3">Adresse</th>
              <th className="px-4 py-3">Bankkonto</th>
              <th className="px-4 py-3 text-right">Innsendt</th>
              <th className="px-4 py-3 text-right">Godkjent</th>
              <th className="px-4 py-3 text-right">Sum godkjent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {referees.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  Ingen dommere registrert ennå.
                </td>
              </tr>
            )}
            {referees.map((r) => {
              const t = totalsByReferee.get(r.id) ?? { approved: 0, submitted: 0, approvedSum: 0 }
              return (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.full_name}</td>
                  <td className="px-4 py-3">{r.email}</td>
                  <td className="px-4 py-3">{r.phone}</td>
                  <td className="px-4 py-3">{r.address}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.bank_account}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.submitted}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{t.approved}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNok(t.approvedSum)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
