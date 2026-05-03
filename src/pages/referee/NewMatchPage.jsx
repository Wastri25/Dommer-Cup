import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { FormField } from '../../components/FormField.jsx'

const today = () => new Date().toISOString().slice(0, 10)

export default function NewMatchPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    match_date: today(),
    match_time: '',
    pitch: '',
    fee_nok: '',
  })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    const fee = Number(form.fee_nok)
    if (!Number.isFinite(fee) || fee < 0) {
      setError('Honorar må være et positivt tall.')
      return
    }
    setBusy(true)
    const { error } = await supabase.from('matches').insert({
      referee_id: user.id,
      match_date: form.match_date,
      match_time: form.match_time,
      pitch: form.pitch.trim(),
      fee_nok: fee,
      status: 'submitted',
    })
    setBusy(false)
    if (error) {
      setError(error.message)
      return
    }
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="card">
        <h1 className="mb-1 text-2xl font-semibold">Registrer kamp</h1>
        <p className="mb-6 text-sm text-slate-600">
          Innsendte kamper kan ikke endres av deg. Ta kontakt med admin ved feil.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Dato">
              <input
                type="date"
                required
                className="input"
                value={form.match_date}
                onChange={update('match_date')}
              />
            </FormField>
            <FormField label="Klokkeslett">
              <input
                type="time"
                required
                className="input"
                value={form.match_time}
                onChange={update('match_time')}
              />
            </FormField>
          </div>
          <FormField label="Bane">
            <input
              type="text"
              required
              placeholder="F.eks. Bane 3"
              className="input"
              value={form.pitch}
              onChange={update('pitch')}
            />
          </FormField>
          <FormField label="Honorar (NOK)">
            <input
              type="number"
              required
              min="0"
              step="0.01"
              className="input"
              value={form.fee_nok}
              onChange={update('fee_nok')}
            />
          </FormField>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <button type="submit" disabled={busy} className="btn-primary flex-1">
              {busy ? 'Sender inn...' : 'Send inn kamp'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Avbryt
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
