import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { Spinner } from '../../components/Spinner.jsx'
import { StatusBadge } from '../../components/StatusBadge.jsx'
import { formatDate, formatNok, formatTime } from '../../lib/format.js'

export default function AdminMatchesPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('submitted')
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('matches')
      .select('*, referees:referee_id (full_name, email, bank_account, phone)')
      .order('match_date', { ascending: false })
      .order('match_time', { ascending: false })
    if (error) {
      setError(error.message)
      setRows([])
    } else {
      setRows(data ?? [])
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    if (!rows) return []
    if (statusFilter === 'all') return rows
    return rows.filter((r) => r.status === statusFilter)
  }, [rows, statusFilter])

  async function setStatus(match, nextStatus) {
    setBusyId(match.id)
    setError(null)
    let note = match.admin_note ?? null
    if (nextStatus === 'rejected') {
      const input = window.prompt('Hvorfor avvises kampen? (vises for dommer)', note ?? '')
      if (input === null) {
        setBusyId(null)
        return
      }
      note = input.trim() || null
    }
    const patch =
      nextStatus === 'approved'
        ? {
            status: 'approved',
            approved_at: new Date().toISOString(),
            approved_by: user.id,
            admin_note: null,
          }
        : nextStatus === 'rejected'
          ? {
              status: 'rejected',
              admin_note: note,
              approved_at: null,
              approved_by: null,
            }
          : { status: 'submitted', approved_at: null, approved_by: null, admin_note: null }

    const { error } = await supabase.from('matches').update(patch).eq('id', match.id)
    setBusyId(null)
    if (error) {
      setError(error.message)
      return
    }
    await load()
  }

  async function handleDelete(match) {
    if (!window.confirm('Slette kampen permanent?')) return
    setBusyId(match.id)
    const { error } = await supabase.from('matches').delete().eq('id', match.id)
    setBusyId(null)
    if (error) {
      setError(error.message)
      return
    }
    await load()
  }

  if (!rows) return <Spinner />

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Behandle kamper</h1>
        <div className="flex items-center gap-2 text-sm">
          <label className="text-slate-600">Filter:</label>
          <select
            className="input w-auto"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="submitted">Innsendt</option>
            <option value="approved">Godkjent</option>
            <option value="rejected">Avvist</option>
            <option value="all">Alle</option>
          </select>
        </div>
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
              <th className="px-4 py-3">Dommer</th>
              <th className="px-4 py-3">Dato</th>
              <th className="px-4 py-3">Kl.</th>
              <th className="px-4 py-3">Bane</th>
              <th className="px-4 py-3 text-right">Honorar</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Handlinger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  Ingen kamper med valgt filter.
                </td>
              </tr>
            )}
            {filtered.map((m) => {
              const ref = m.referees
              const busy = busyId === m.id
              return (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{ref?.full_name ?? '-'}</div>
                    <div className="text-xs text-slate-500">{ref?.email}</div>
                  </td>
                  <td className="px-4 py-3">{formatDate(m.match_date)}</td>
                  <td className="px-4 py-3">{formatTime(m.match_time)}</td>
                  <td className="px-4 py-3">{m.pitch}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNok(m.fee_nok)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.status} />
                    {m.status === 'rejected' && m.admin_note && (
                      <div className="mt-1 text-xs text-red-700">{m.admin_note}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {m.status !== 'approved' && (
                        <button
                          disabled={busy}
                          onClick={() => setStatus(m, 'approved')}
                          className="btn-primary !px-3 !py-1 text-xs"
                        >
                          Godkjenn
                        </button>
                      )}
                      {m.status !== 'rejected' && (
                        <button
                          disabled={busy}
                          onClick={() => setStatus(m, 'rejected')}
                          className="btn-secondary !px-3 !py-1 text-xs"
                        >
                          Avvis
                        </button>
                      )}
                      {m.status !== 'submitted' && (
                        <button
                          disabled={busy}
                          onClick={() => setStatus(m, 'submitted')}
                          className="btn-secondary !px-3 !py-1 text-xs"
                        >
                          Tilbakestill
                        </button>
                      )}
                      <button
                        disabled={busy}
                        onClick={() => handleDelete(m)}
                        className="btn-danger !px-3 !py-1 text-xs"
                      >
                        Slett
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
