import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { Icon } from '../components/Icons'
import { formatINR, formatINRShort } from '../utils/format'
import { getGreeting, getDisplayName } from '../utils/greeting'
import './Dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  const { transactions, balance, dailyChange, budgetLimits, monthSpending, budgetRule } = useData()
  const navigate = useNavigate()
  const latest = transactions.slice(0, 5)
  const greeting = getGreeting()
  const displayName = getDisplayName(user?.name)

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div className="dash-greeting-wrap">
          <span className="dash-greeting-text">{greeting},</span>
          <span className="dash-greeting-name">{displayName}</span>
        </div>
        <div className="header-actions">
          <button className="icon-btn icon-btn-focus" onClick={() => navigate('/settings')} aria-label="Settings"><Icon name="settings" size={20} /></button>
        </div>
      </header>

      <section className="balance-card">
        <span className="balance-currency">INR</span>
        <span className="balance-amount">{formatINR(balance)}</span>
        <span className={`balance-change ${dailyChange >= 0 ? 'positive' : 'negative'}`}>
          {formatINRShort(dailyChange)} today
        </span>
        <div className="budget-metrics">
          {[
            { key: 'needs', label: 'Needs', pct: budgetRule.needs, limit: budgetLimits.needs, spent: monthSpending.needs },
            { key: 'wants', label: 'Wants', pct: budgetRule.wants, limit: budgetLimits.wants, spent: monthSpending.wants },
            { key: 'savings', label: 'Savings', pct: budgetRule.savings, limit: budgetLimits.savings, spent: monthSpending.savings },
          ].map(({ key, label, pct, limit, spent }) => {
            const left = Math.max(0, limit - spent)
            const over = spent > limit
            return (
              <button
                key={key}
                className="budget-metric"
                onClick={() => navigate(`/add?type=expense&category=${key}`)}
              >
                <span className="bm-label">{label} {pct}%</span>
                <span className={`bm-value ${over ? 'over' : ''}`}>
                  {limit > 0 ? `₹${Math.round(left).toLocaleString('en-IN')}` : '—'} left
                </span>
                {limit > 0 && (
                  <div className="bm-bar">
                    <div
                      className="bm-fill"
                      style={{
                        width: `${Math.min(100, limit > 0 ? (spent / limit) * 100 : 0)}%`,
                        background: over ? 'var(--danger)' : 'rgba(255,255,255,.4)',
                      }}
                    />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section className="latest-section">
        <div className="section-header">
          <h2>Latest Transactions</h2>
          <button className="link-btn" onClick={() => navigate('/transactions')}>See All</button>
        </div>
        <div className="transaction-list">
          {latest.length === 0 ? (
            <div className="empty-list">
              <p>No transactions yet</p>
              <button className="empty-link" onClick={() => navigate('/add')}>Add transaction</button>
            </div>
          ) : latest.map(t => (
            <div key={t.id} className="tx-item" onClick={() => navigate('/transactions')}>
              <span className="tx-avatar tx-avatar-icon"><Icon name={t.icon || 'user'} size={20} /></span>
              <span className="tx-name">{t.name}</span>
              <span className={`tx-amount ${t.amount >= 0 ? 'positive' : 'negative'}`}>
                {formatINRShort(t.amount)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <button className="dash-fab" onClick={() => navigate('/add')} aria-label="Add transaction">
        <Icon name="plus" size={28} strokeWidth={2.5} />
      </button>
    </div>
  )
}
