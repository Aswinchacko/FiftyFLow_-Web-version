import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { Icon } from '../components/Icons'
import { formatINR, formatINRShort } from '../utils/format'
import { getGreeting, getDisplayName } from '../utils/greeting'
import './Dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  const { transactions, balance, dailyChange } = useData()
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
          <button className="icon-btn" onClick={() => navigate('/settings')} aria-label="Settings"><Icon name="settings" size={20} /></button>
        </div>
      </header>

      <section className="balance-card">
        <span className="balance-currency">INR</span>
        <span className="balance-amount">{formatINR(balance)}</span>
        <span className={`balance-change ${dailyChange >= 0 ? 'positive' : 'negative'}`}>
          {formatINRShort(dailyChange)} today
        </span>
        <div className="quick-actions">
          <button className="quick-action" onClick={() => navigate('/add?type=expense')}>
            <span className="qa-icon"><Icon name="pay" size={22} /></span>
            <span>Pay</span>
          </button>
          <button className="quick-action" onClick={() => navigate('/add?type=transfer')}>
            <span className="qa-icon"><Icon name="transfer" size={22} /></span>
            <span>Transfer</span>
          </button>
          <button className="quick-action" onClick={() => navigate('/add?type=income')}>
            <span className="qa-icon"><Icon name="receive" size={22} /></span>
            <span>Receive</span>
          </button>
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

    </div>
  )
}
