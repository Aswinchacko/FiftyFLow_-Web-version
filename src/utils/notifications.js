export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }
  return false
}

export function showBudgetNotification(category, spent, limit) {
  const labels = { needs: 'Needs', wants: 'Wants', savings: 'Savings' }
  const label = labels[category] || category
  const over = spent - limit
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('Kharcha: Budget Alert', {
      body: `${label} budget exceeded by ₹${over.toLocaleString('en-IN', { maximumFractionDigits: 0 })}. Stay on track!`,
      icon: '/vite.svg',
    })
  }
}
