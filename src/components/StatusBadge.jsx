import { STATUS_LABEL } from '../lib/format.js'

const STYLE = {
  submitted: 'bg-slate-100 text-slate-700 ring-slate-200',
  approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  rejected: 'bg-red-50 text-red-700 ring-red-200',
}

export function StatusBadge({ status }) {
  const cls = STYLE[status] ?? STYLE.submitted
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${cls}`}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  )
}
