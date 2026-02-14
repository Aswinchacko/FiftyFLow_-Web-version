import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { Icon } from '../components/Icons'
import { formatINR, formatAmountInput } from '../utils/format'
import { showBudgetNotification } from '../utils/notifications'
import './AddExpense.css'

const KEYPAD = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '⌫'],
]

export default function AddExpense() {
  const { addTransaction, balance, budgetRule } = useData()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const showToast = useToast()
  const [amount, setAmount] = useState('0')
  const [note, setNote] = useState('')
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState('wants')

  useEffect(() => {
    const t = searchParams.get('type')
    const cat = searchParams.get('category')
    if (t === 'income') setType('income')
    else if (t === 'transfer') { setType('expense'); setNote('Transfer'); setCategory('wants'); }
    else setType('expense')
    if (cat && ['needs', 'wants', 'savings'].includes(cat)) setCategory(cat)
  }, [searchParams])

  const handleKey = (key) => {
    if (key === '⌫') {
      setAmount(prev => {
        const next = prev.slice(0, -1)
        return next === '' || next === '.' ? '0' : next
      })
      return
    }
    if (key === '.') {
      if (amount.includes('.')) return
      setAmount(prev => prev === '0' ? '0.' : prev + '.')
      return
    }
    setAmount(prev => {
      const dropLeadingZero = prev === '0' && !prev.includes('.')
      const combined = (dropLeadingZero ? '' : prev) + key
      const num = parseFloat(combined)
      if (isNaN(num) || num > 99999999) return prev
      return combined
    })
  }

  const [sending, setSending] = useState(false)
  const handleSend = async () => {
    const amt = parseFloat(amount) || 0
    if (amt <= 0) return
    const signed = type === 'expense' ? -amt : amt
    const opts = type === 'expense' ? {
      onOverBudget: (cat, spent, limit) => {
        const labels = { needs: 'Needs', wants: 'Wants', savings: 'Savings' }
        showToast(`⚠️ ${labels[cat]} budget exceeded!`)
        showBudgetNotification(cat, spent, limit)
      },
    } : {}
    setSending(true)
    try {
      await addTransaction({
        name: note || (type === 'expense' ? 'Expense' : 'Income'),
        type: type === 'expense' ? 'paid' : 'received',
        amount: signed,
        icon: type === 'expense' ? 'wallet' : 'dollar',
        category: type === 'expense' ? category : undefined,
      }, opts)
      showToast(type === 'income' ? 'Income added!' : 'Transaction added!')
      navigate('/')
    } catch (err) {
      showToast(err.message || 'Failed to save transaction')
    } finally {
      setSending(false)
    }
  }

  const numAmount = parseFloat(amount) || 0
  const isValid = numAmount > 0

  return (
    <div className="add-expense-page">
      <header className="add-header">
        <button className="back-btn" onClick={() => navigate('/')} aria-label="Back"><Icon name="chevronLeft" size={24} /></button>
        <h1>Add Transaction</h1>
        <button className="icon-btn" onClick={() => navigate('/settings')} aria-label="Settings"><Icon name="settings" size={20} /></button>
      </header>

      <div className="type-toggle">
        <button
          className={type === 'expense' ? 'active' : ''}
          onClick={() => setType('expense')}
        >
          Expense
        </button>
        <button
          className={type === 'income' ? 'active' : ''}
          onClick={() => setType('income')}
        >
          Income
        </button>
      </div>

      {type === 'expense' && (
        <div className="category-section">
          <span className="category-label">50/30/20 Category</span>
          <div className="category-toggle">
            <button
              className={`category-btn ${category === 'needs' ? 'active' : ''}`}
              onClick={() => setCategory('needs')}
            >
              Needs {budgetRule.needs}%
            </button>
            <button
              className={`category-btn ${category === 'wants' ? 'active' : ''}`}
              onClick={() => setCategory('wants')}
            >
              Wants {budgetRule.wants}%
            </button>
            <button
              className={`category-btn ${category === 'savings' ? 'active' : ''}`}
              onClick={() => setCategory('savings')}
            >
              Savings {budgetRule.savings}%
            </button>
          </div>
        </div>
      )}

      <div className="amount-display">
        <span className="amount-value">
          ₹{amount === '.' || amount.endsWith('.') ? amount : formatAmountInput(amount)}
        </span>
        <span className="balance-label">Balance {formatINR(balance)}</span>
      </div>

      <input
        type="text"
        className="note-input"
        placeholder="Note"
        value={note}
        onChange={e => setNote(e.target.value)}
      />

      <div className="keypad">
        {KEYPAD.flat().map((key, i) => (
          <button
            key={i}
            className={`key ${key === '⌫' ? 'key-back' : ''}`}
            onClick={() => handleKey(key)}
          >
            {key === '⌫' ? <Icon name="delete" size={22} /> : key}
          </button>
        ))}
      </div>

      <button
        className="send-btn"
        onClick={handleSend}
        disabled={!isValid || sending}
      >
        Send
      </button>
    </div>
  )
}
