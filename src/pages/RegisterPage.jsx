import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { FormField } from '../components/FormField.jsx'

const empty = {
  full_name: '',
  email: '',
  phone: '',
  address: '',
  bank_account: '',
  password: '',
  password2: '',
}

export default function RegisterPage() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  if (!loading && session) return <Navigate to="/dashboard" replace />

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    if (form.password !== form.password2) {
      setError('Passordene er ikke like.')
      return
    }
    if (form.password.length < 8) {
      setError('Passordet må være minst 8 tegn.')
      return
    }

    setBusy(true)
    const { data, error } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: {
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          bank_account: form.bank_account.trim(),
        },
      },
    })
    setBusy(false)

    if (error) {
      setError(error.message)
      return
    }

    if (data.session) {
      navigate('/dashboard', { replace: true })
    } else {
      setDone(true)
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md">
        <div className="card text-center">
          <h1 className="mb-3 text-xl font-semibold">Sjekk e-posten din</h1>
          <p className="text-slate-600">
            Vi har sendt en bekreftelseslenke til <strong>{form.email}</strong>. Klikk på lenken for
            å fullføre registreringen.
          </p>
          <Link to="/login" className="btn-secondary mt-6 inline-flex">
            Tilbake til innlogging
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="card">
        <h1 className="mb-1 text-2xl font-semibold">Registrer deg som dommer</h1>
        <p className="mb-6 text-sm text-slate-600">
          Alle felter er obligatoriske. Bankkontonummer brukes til utbetaling av dommerhonorar.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Fullt navn">
            <input
              type="text"
              required
              autoComplete="name"
              className="input"
              value={form.full_name}
              onChange={update('full_name')}
            />
          </FormField>
          <FormField label="E-post">
            <input
              type="email"
              required
              autoComplete="email"
              className="input"
              value={form.email}
              onChange={update('email')}
            />
          </FormField>
          <FormField label="Telefonnummer">
            <input
              type="tel"
              required
              autoComplete="tel"
              className="input"
              value={form.phone}
              onChange={update('phone')}
            />
          </FormField>
          <FormField label="Adresse">
            <input
              type="text"
              required
              autoComplete="street-address"
              className="input"
              value={form.address}
              onChange={update('address')}
            />
          </FormField>
          <FormField label="Bankkontonummer" hint="11 siffer, f.eks. 1234.56.78901">
            <input
              type="text"
              inputMode="numeric"
              required
              className="input"
              value={form.bank_account}
              onChange={update('bank_account')}
            />
          </FormField>
          <FormField label="Passord" hint="Minst 8 tegn">
            <input
              type="password"
              required
              autoComplete="new-password"
              className="input"
              value={form.password}
              onChange={update('password')}
            />
          </FormField>
          <FormField label="Bekreft passord">
            <input
              type="password"
              required
              autoComplete="new-password"
              className="input"
              value={form.password2}
              onChange={update('password2')}
            />
          </FormField>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Oppretter konto...' : 'Opprett konto'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Har du allerede konto?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Logg inn
          </Link>
        </p>
      </div>
    </div>
  )
}
