const INR_OPTS = { minimumFractionDigits: 0, maximumFractionDigits: 2 }

export function formatINR(amount, opts = {}) {
  const n = Math.abs(amount)
  const formatted = n.toLocaleString('en-IN', { ...INR_OPTS, ...opts })
  return amount < 0 ? `-₹${formatted}` : `₹${formatted}`
}

export function formatINRShort(amount) {
  const n = Math.abs(amount)
  const formatted = n.toLocaleString('en-IN', INR_OPTS)
  return amount < 0 ? `-₹${formatted}` : `+₹${formatted}`
}

export function formatAmountInput(val) {
  const n = parseFloat(val) || 0
  return n.toLocaleString('en-IN', INR_OPTS)
}

export function formatDate(label, dateStr) {
  const today = new Date().toDateString()
  const yesterday = new Date(Date.now() - 864e5).toDateString()
  const d = new Date(dateStr).toDateString()
  if (d === today) return 'Today'
  if (d === yesterday) return 'Yesterday'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
}
