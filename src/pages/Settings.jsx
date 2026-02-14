import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useData } from '../context/DataContext'
import { Icon } from '../components/Icons'
import { formatINR } from '../utils/format'
import { requestNotificationPermission } from '../utils/notifications'
import './Settings.css'

export default function Settings() {
  const { user, logout } = useAuth()
  const { monthlyBudget, setMonthlyBudget, monthSpending, budgetLimits, budgetRule, setBudgetRule } = useData()
  const navigate = useNavigate()
  const [editingBudget, setEditingBudget] = useState(false)
  const [draftBudget, setDraftBudget] = useState(monthlyBudget || '')
  const [editingPct, setEditingPct] = useState(false)
  const [draftPct, setDraftPct] = useState({ ...budgetRule })

  useEffect(() => {
    if (monthlyBudget > 0) requestNotificationPermission()
  }, [monthlyBudget])

  const handleSaveBudget = () => {
    const val = Math.max(0, Number(draftBudget) || 0)
    setMonthlyBudget(val)
    setDraftBudget(val)
    setEditingBudget(false)
  }

  const handleSavePct = () => {
    const { needs, wants, savings } = draftPct
    const sum = (Number(needs) || 0) + (Number(wants) || 0) + (Number(savings) || 0)
    if (Math.abs(sum - 100) < 1) {
      const n = Math.round(Number(needs) || 0), w = Math.round(Number(wants) || 0), s = Math.round(Number(savings) || 0)
      setBudgetRule({ needs: n, wants: w, savings: s })
      setEditingPct(false)
    }
  }

  const pctSum = (Number(draftPct.needs) || 0) + (Number(draftPct.wants) || 0) + (Number(draftPct.savings) || 0)
  const pctValid = Math.abs(pctSum - 100) < 1

  return (
    <div className="settings-page">
      <header className="settings-header">
        <button className="back-btn" onClick={() => navigate(-1)} aria-label="Back">
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1>Settings</h1>
        <div className="header-spacer" />
      </header>

      <section className="profile-section">
        <div className="profile-card">
          <span className="profile-avatar"><Icon name="user" size={32} /></span>
          <div className="profile-info">
            <h2>{user?.name || 'User'}</h2>
            <p>{user?.email || ''}</p>
          </div>
        </div>
      </section>

      <section className="budget-setting">
        <div className="budget-setting-header">
          <label className="budget-setting-label">Monthly salary / budget</label>
          {!editingBudget ? (
            <div className="budget-setting-actions">
              <span className="budget-display">{monthlyBudget > 0 ? `₹${Number(monthlyBudget).toLocaleString('en-IN')}` : 'Not set'}</span>
              <button type="button" className="btn-edit" onClick={() => { setDraftBudget(monthlyBudget || ''); setEditingBudget(true) }}>Edit</button>
            </div>
          ) : (
            <button type="button" className="btn-save" onClick={handleSaveBudget}>Save</button>
          )}
        </div>
        {editingBudget && (
          <div className="budget-edit-row">
            <input
              type="number"
              className="budget-setting-input"
              placeholder="e.g. 50,000"
              value={draftBudget}
              onChange={e => setDraftBudget(e.target.value)}
              min={0}
              autoFocus
            />
            <button type="button" className="btn-cancel" onClick={() => { setEditingBudget(false); setDraftBudget(monthlyBudget || '') }}>Cancel</button>
          </div>
        )}
        <p className="budget-setting-desc">Your income to split across Needs, Wants & Savings.</p>

        <div className="budget-pct-header">
          <label className="budget-setting-label">Split</label>
          {!editingPct ? (
            <button type="button" className="btn-edit" onClick={() => { setDraftPct({ ...budgetRule }); setEditingPct(true) }}>Edit</button>
          ) : (
            <button type="button" className="btn-save" onClick={handleSavePct} disabled={!pctValid}>Save</button>
          )}
        </div>
        {!editingPct ? (
          <p className="budget-pct-display">{budgetRule.needs}% Needs · {budgetRule.wants}% Wants · {budgetRule.savings}% Savings</p>
        ) : (
          <div className="budget-pct-edit">
            <div className="budget-pct-row">
              <label>Needs</label>
              <input type="number" min={0} max={100} value={draftPct.needs} onChange={e => setDraftPct(p => ({ ...p, needs: e.target.value }))} />
              <span>%</span>
            </div>
            <div className="budget-pct-row">
              <label>Wants</label>
              <input type="number" min={0} max={100} value={draftPct.wants} onChange={e => setDraftPct(p => ({ ...p, wants: e.target.value }))} />
              <span>%</span>
            </div>
            <div className="budget-pct-row">
              <label>Savings</label>
              <input type="number" min={0} max={100} value={draftPct.savings} onChange={e => setDraftPct(p => ({ ...p, savings: e.target.value }))} />
              <span>%</span>
            </div>
            {!pctValid && <p className="budget-pct-error">Must total 100% (current: {pctSum}%)</p>}
          </div>
        )}
      </section>

      {monthlyBudget > 0 && (
        <section className="budget-overview">
          <h2 className="budget-overview-title">This month</h2>
          <div className="budget-panel">
            {[
              { key: 'needs', label: 'Needs', pct: `${budgetRule.needs}%`, desc: 'Rent, food, utilities, insurance', limit: budgetLimits.needs, spent: monthSpending.needs, invert: false },
              { key: 'wants', label: 'Wants', pct: `${budgetRule.wants}%`, desc: 'Dining out, fun, subscriptions', limit: budgetLimits.wants, spent: monthSpending.wants, invert: false },
              { key: 'savings', label: 'Savings', pct: `${budgetRule.savings}%`, desc: 'Emergency fund, investments', limit: budgetLimits.savings, spent: monthSpending.savings, invert: true },
            ].map(({ key, label, pct, desc, limit, spent, invert }) => {
              const left = Math.max(0, limit - spent)
              const over = spent - limit
              const overLimit = over > 0
              const displayVal = invert
                ? (overLimit ? `+${formatINR(over)}` : formatINR(left))
                : (overLimit ? `−${formatINR(over)}` : formatINR(left))
              return (
                <div key={key} className={`budget-card-modern ${overLimit ? 'over' : (spent > 0 || !invert) ? 'ok' : 'under'}`}>
                  <div className="budget-card-header">
                    <span className="budget-card-label">{label} — {pct}</span>
                    <span className={`budget-card-value ${overLimit ? 'danger' : (invert && spent < limit) ? 'muted' : 'success'}`}>{displayVal}</span>
                  </div>
                  <p className="budget-card-desc">{desc}</p>
                  <div className="budget-card-progress">
                    <div
                      className="budget-card-fill"
                      style={{
                        width: `${Math.min(100, limit > 0 ? (spent / limit) * 100 : 0)}%`,
                        background: overLimit ? 'var(--danger)' : 'var(--accent)',
                      }}
                    />
                  </div>
                  <span className="budget-card-meta">
                    {invert
                      ? (overLimit ? `${formatINR(limit)} allotted for savings — ${formatINR(spent)} used (over by ${formatINR(over)})` : `${formatINR(limit)} allotted — ${formatINR(spent)} used`)
                      : (overLimit ? `${formatINR(limit)} allotted for ${label.toLowerCase()} — ${formatINR(spent)} spent (over by ${formatINR(over)})` : `${formatINR(limit)} allotted — ${formatINR(spent)} spent`)}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section className="settings-list">
        <button className="settings-item" onClick={() => navigate('/')}>
          <Icon name="home" size={20} />
          <span>Home</span>
          <Icon name="chevronLeft" size={20} className="chevron-right" />
        </button>
        <button className="settings-item" onClick={() => navigate('/transactions')}>
          <Icon name="file" size={20} />
          <span>Transactions</span>
          <Icon name="chevronLeft" size={20} className="chevron-right" />
        </button>
      </section>

      <button className="logout-btn" onClick={() => { logout(); navigate('/login'); }}>
        <Icon name="logout" size={20} />
        Sign out
      </button>
    </div>
  )
}
