/** Formatting helpers. Pure functions, no deps. */

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  })
}

export function formatCurrency(usd) {
  if (usd == null) return '—'
  if (usd >= 1000) return `$${(usd / 1000).toFixed(0)}k`
  return `$${usd}`
}

export function formatDaysDelta(days) {
  if (days == null) return ''
  const sign = days > 0 ? '+' : ''
  return `${sign}${days}d`
}

export function timeAgo(isoOrDate) {
  if (!isoOrDate) return ''
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate
  const mins = Math.round((Date.now() - d.getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  return `${Math.round(mins / 60)}h ago`
}
