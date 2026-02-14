import { useState, useEffect } from 'react'
import { Modal } from './Modal'
import { Icon } from './Icons'
import { formatAmountInput } from '../utils/format'
import './EditTransactionModal.css'

const KEYPAD = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', '⌫'],
]

export function EditTransactionModal({ transaction, budgetRule, onClose, onSave, loading }) {
  const [note, setNote] = useState('')
  const [amount, setAmount] = useState('0')
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState('wants')

  useEffect(() => {
    if (transaction) {
      setNote(transaction.name || '')
      setAmount(Math.abs(transaction.amount).toString())
      setType(transaction.type === 'received' ? 'income' : 'expense')
      setCategory(transaction.category || 'wants')
    }
  }, [transaction?.id])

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

  const handleSave = () => {
    const amt = parseFloat(amount) || 0
    if (amt <= 0) return
    const signed = type === 'expense' ? -amt : amt
    onSave({
      name: note || (type === 'expense' ? 'Expense' : 'Income'),
      type: type === 'expense' ? 'paid' : 'received',
      amount: signed,
      icon: type === 'expense' ? 'wallet' : 'dollar',
      category: type === 'expense' ? category : undefined,
    })
  }

  const numAmount = parseFloat(amount) || 0
  const isValid = numAmount > 0

  if (!transaction) return null

  return (
    <Modal open={!!transaction} onClose={onClose} title="Edit Transaction">
      <input
        type="text"
        className="edit-modal-note"
        placeholder="Note"
        value={note}
        onChange={e => setNote(e.target.value)}
      />

      <div className="type-toggle edit-modal-type">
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
        <div className="edit-modal-category">
          <span className="category-label">Category</span>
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

      <div className="edit-modal-amount">
        <span className="edit-modal-amount-val">
          ₹{amount === '.' || amount.endsWith('.') ? amount : formatAmountInput(amount)}
        </span>
      </div>

      <div className="edit-modal-keypad">
        {KEYPAD.flat().map((key, i) => (
          <button
            key={i}
            className={`edit-modal-key ${key === '⌫' ? 'key-back' : ''}`}
            onClick={() => handleKey(key)}
          >
            {key === '⌫' ? <Icon name="delete" size={20} /> : key}
          </button>
        ))}
      </div>

      <div className="modal-actions">
        <button className="modal-btn-cancel" onClick={onClose}>Cancel</button>
        <button
          className="modal-btn-primary"
          onClick={handleSave}
          disabled={!isValid || loading}
        >
          {loading ? 'Saving...' : 'Update'}
        </button>
      </div>
    </Modal>
  )
}
