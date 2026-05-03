import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { FormField } from '../../components/FormField.jsx'
import { Spinner } from '../../components/Spinner.jsx'

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth()
  const [form, setForm] = useState(null)
  const [error, setError] = useState(null)
  const [info, setInfo] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name ?? '',
        phone: profile.phone ?? '',
        address: profile.address ?? '',
        bank_account: profile.bank_account ?? '',
      })
    }
  }, [profile])

  if (!form) return <Spinner />

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setBusy(true)
    const { error } = await supabase
      .from('referees')
      .update({
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        bank_account: form.bank_account.trim(),
      })
      .eq('id', user.id)
    setBusy(false)
    if (error) {
      setError(error.message)
      return
    }
    await refreshProfile()
    setInfo('Profilen er oppdatert.')
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="card">
        <h1 className="mb-1 text-2xl font-semibold">Min profil</h1>
        <p className="mb-6 text-sm text-slate-600">
          Disse opplysningene brukes ved utbetaling av honorar. E-post kan ikke endres her.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="E-post">
            <input type="email" disabled className="input bg-slate-100" value={profile.email} />
          </FormField>
          <FormField label="Fullt navn">
            <input
              type="text"
              required
              className="input"
              value={form.full_name}
              onChange={update('full_name')}
            />
          </FormField>
          <FormField label="Telefonnummer">
            <input
              type="tel"
              required
              className="input"
              value={form.phone}
              onChange={update('phone')}
            />
          </FormField>
          <FormField label="Adresse">
            <input
              type="text"
              required
              className="input"
              value={form.address}
              onChange={update('address')}
            />
          </FormField>
          <FormField label="Bankkontonummer">
            <input
              type="text"
              required
              className="input"
              value={form.bank_account}
              onChange={update('bank_account')}
            />
          </FormField>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700 ring-1 ring-emerald-200">
              {info}
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Lagrer...' : 'Lagre endringer'}
          </button>
        </form>
      </div>
    </div>
  )
}
