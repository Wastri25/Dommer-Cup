import { useMemo, useState } from 'react'
import * as XLSX from 'xlsx'
import { supabase } from '../../lib/supabase.js'
import { formatDate, formatNok, formatTime } from '../../lib/format.js'

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

function firstOfMonth() {
  const d = new Date()
  d.setDate(1)
  return d.toISOString().slice(0, 10)
}

export default function AdminExportPage() {
  const [from, setFrom] = useState(firstOfMonth())
  const [to, setTo] = useState(todayIso())
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function loadData() {
    setBusy(true)
    setError(null)
    const { data, error } = await supabase
      .from('matches')
      .select(
        '*, referees:referee_id (id, full_name, email, phone, address, bank_account)',
      )
      .eq('status', 'approved')
      .gte('match_date', from)
      .lte('match_date', to)
      .order('match_date')
      .order('match_time')
    setBusy(false)
    if (error) {
      setError(error.message)
      return null
    }
    return data ?? []
  }

  async function refreshPreview() {
    const data = await loadData()
    if (data) setPreview(data)
  }

  const summary = useMemo(() => {
    if (!preview) return []
    const map = new Map()
    for (const m of preview) {
      const r = m.referees
      if (!r) continue
      const key = r.id
      const cur =
        map.get(key) ??
        {
          full_name: r.full_name,
          email: r.email,
          phone: r.phone,
          address: r.address,
          bank_account: r.bank_account,
          count: 0,
          total: 0,
        }
      cur.count += 1
      cur.total += Number(m.fee_nok)
      map.set(key, cur)
    }
    return [...map.values()].sort((a, b) => a.full_name.localeCompare(b.full_name, 'nb'))
  }, [preview])

  function buildSheets(data) {
    const summaryRows = []
    const grouped = new Map()
    for (const m of data) {
      const r = m.referees
      if (!r) continue
      const key = r.id
      const cur =
        grouped.get(key) ??
        {
          full_name: r.full_name,
          email: r.email,
          phone: r.phone,
          address: r.address,
          bank_account: r.bank_account,
          count: 0,
          total: 0,
        }
      cur.count += 1
      cur.total += Number(m.fee_nok)
      grouped.set(key, cur)
    }
    for (const r of [...grouped.values()].sort((a, b) =>
      a.full_name.localeCompare(b.full_name, 'nb'),
    )) {
      summaryRows.push({
        'Fullt navn': r.full_name,
        'E-post': r.email,
        Telefon: r.phone,
        Adresse: r.address,
        Bankkontonummer: r.bank_account,
        'Antall kamper': r.count,
        'Totalt honorar (NOK)': Number(r.total.toFixed(2)),
      })
    }

    const detailRows = data.map((m) => ({
      'Fullt navn': m.referees?.full_name ?? '',
      Bankkontonummer: m.referees?.bank_account ?? '',
      Dato: formatDate(m.match_date),
      Klokkeslett: formatTime(m.match_time),
      Bane: m.pitch,
      'Honorar (NOK)': Number(Number(m.fee_nok).toFixed(2)),
      'Godkjent dato': m.approved_at ? formatDate(m.approved_at) : '',
    }))

    return { summaryRows, detailRows }
  }

  async function downloadXlsx() {
    const data = await loadData()
    if (!data) return
    if (data.length === 0) {
      setError('Ingen godkjente kamper i valgt periode.')
      return
    }
    const { summaryRows, detailRows } = buildSheets(data)
    const wb = XLSX.utils.book_new()
    const wsSum = XLSX.utils.json_to_sheet(summaryRows)
    const wsDet = XLSX.utils.json_to_sheet(detailRows)
    XLSX.utils.book_append_sheet(wb, wsSum, 'Utbetaling sammendrag')
    XLSX.utils.book_append_sheet(wb, wsDet, 'Kampdetaljer')
    XLSX.writeFile(wb, `dommer-utbetaling-${todayIso()}.xlsx`)
  }

  async function downloadCsv() {
    const data = await loadData()
    if (!data) return
    if (data.length === 0) {
      setError('Ingen godkjente kamper i valgt periode.')
      return
    }
    const { summaryRows } = buildSheets(data)
    const ws = XLSX.utils.json_to_sheet(summaryRows)
    const csv = XLSX.utils.sheet_to_csv(ws, { FS: ';' })
    // BOM for Norwegian Excel UTF-8 rendering
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dommer-utbetaling-${todayIso()}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Utbetalingsrapport</h1>
        <p className="text-sm text-slate-600">
          Eksporter alle <strong>godkjente</strong> kamper i valgt periode.
        </p>
      </div>

      <div className="card flex flex-wrap items-end gap-4">
        <div>
          <label className="label">Fra dato</label>
          <input
            type="date"
            className="input"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Til dato</label>
          <input
            type="date"
            className="input"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <button onClick={refreshPreview} disabled={busy} className="btn-secondary">
          {busy ? 'Henter...' : 'Vis forhåndsvisning'}
        </button>
        <button onClick={downloadXlsx} disabled={busy} className="btn-primary">
          Last ned Excel
        </button>
        <button onClick={downloadCsv} disabled={busy} className="btn-secondary">
          Last ned CSV
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
          {error}
        </div>
      )}

      {preview && (
        <div className="card overflow-x-auto p-0">
          <div className="border-b border-slate-200 px-4 py-3 text-sm text-slate-600">
            Forhåndsvisning: {summary.length} dommer(e),{' '}
            {summary.reduce((acc, r) => acc + r.count, 0)} godkjente kamper, totalt{' '}
            <strong>{formatNok(summary.reduce((acc, r) => acc + r.total, 0))}</strong>.
          </div>
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Navn</th>
                <th className="px-4 py-3">Bankkonto</th>
                <th className="px-4 py-3 text-right">Kamper</th>
                <th className="px-4 py-3 text-right">Sum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {summary.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    Ingen godkjente kamper i valgt periode.
                  </td>
                </tr>
              )}
              {summary.map((r) => (
                <tr key={r.bank_account + r.full_name}>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.full_name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.bank_account}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.count}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatNok(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
