const nokFormatter = new Intl.NumberFormat('nb-NO', {
  style: 'currency',
  currency: 'NOK',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('nb-NO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

export function formatNok(amount) {
  const n = Number(amount)
  if (!Number.isFinite(n)) return '-'
  return nokFormatter.format(n)
}

export function formatDate(value) {
  if (!value) return '-'
  const d = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(d.getTime())) return '-'
  return dateFormatter.format(d)
}

export function formatTime(value) {
  if (!value) return '-'
  // value can be 'HH:MM' or 'HH:MM:SS'
  return String(value).slice(0, 5)
}

export const STATUS_LABEL = {
  submitted: 'Innsendt',
  approved: 'Godkjent',
  rejected: 'Avvist',
}
