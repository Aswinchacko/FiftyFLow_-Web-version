export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function getDisplayName(name) {
  if (!name || name === 'User') return 'there'
  const parts = name.trim().split(/\s+/)
  if (parts.length > 1) return parts[0]
  return name
}
