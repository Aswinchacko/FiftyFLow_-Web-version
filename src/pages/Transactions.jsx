import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useToast } from '../context/ToastContext'
import { Icon } from '../components/Icons'
import { EditTransactionModal } from '../components/EditTransactionModal'
import { DeleteConfirmModal } from '../components/DeleteConfirmModal'
import { formatINRShort } from '../utils/format'
import './Transactions.css'

function groupByDate(transactions) {
  const groups = {}
  const today = new Date().toDateString()
  const yesterday = new Date(Date.now() - 864e5).toDateString()
  transactions.forEach(t => {
    const d = new Date(t.date).toDateString()
    const label = d === today ? 'Today' : d === yesterday ? 'Yesterday' : new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
    if (!groups[label]) groups[label] = []
    groups[label].push(t)
  })
  return groups
}

export default function Transactions() {
  const { transactions, updateTransaction, deleteTransaction, budgetRule } = useData()
  const navigate = useNavigate()
  const showToast = useToast()
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [editingTx, setEditingTx] = useState(null)
  const [deletingTx, setDeletingTx] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleUpdate = async (payload) => {
    setSaving(true)
    try {
      await updateTransaction(editingTx.id, payload)
      showToast('Transaction updated!')
      setEditingTx(null)
    } catch (err) {
      showToast(err.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (t) => {
    setDeleting(true)
    try {
      await deleteTransaction(t.id)
      showToast('Transaction deleted')
      setDeletingTx(null)
    } catch (err) {
      showToast(err.message || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }
  const filtered = search
    ? transactions.filter(t => t.name.toLowerCase().includes(search.toLowerCase()))
    : transactions
  const groups = groupByDate(filtered)

  return (
    <div className="transactions-page">
      <header className="tx-header">
        <button className="back-btn" onClick={() => navigate('/')} aria-label="Back"><Icon name="chevronLeft" size={24} /></button>
        <h1>Transactions</h1>
        <button className="icon-btn" aria-label="Search" onClick={() => setShowSearch(!showSearch)}><Icon name="search" size={20} /></button>
      </header>
      {showSearch && (
        <div className="search-bar">
          <Icon name="search" size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
            className="search-input"
          />
        </div>
      )}
      <div className="card-selector">
        <span className="card-chip"><Icon name="creditCard" size={18} /> •••• 2672</span>
        <span className="card-arrow">All</span>
      </div>
      <div className="tx-list">
        {Object.keys(groups).length === 0 ? (
          <div className="empty-state">
            <Icon name="file" size={48} />
            <p>{search ? 'No transactions match your search' : 'No transactions yet'}</p>
            {!search && (
              <button className="empty-btn" onClick={() => navigate('/add')}>Add your first transaction</button>
            )}
          </div>
        ) : (
          Object.entries(groups).map(([date, items]) => (
            <section key={date}>
              <h3 className="tx-date-label">{date}</h3>
              {items.map(t => (
                <div key={t.id} className="tx-row">
                  <span className="tx-avatar tx-avatar-icon"><Icon name={t.icon || 'user'} size={20} /></span>
                  <div className="tx-info">
                    <span className="tx-name">{t.name}</span>
                    <span className="tx-type">
                      {t.type === 'received' ? 'Received' : (t.category ? `${t.category.charAt(0).toUpperCase() + t.category.slice(1)} · Paid` : 'Paid')}
                    </span>
                  </div>
                  <span className={`tx-amount ${t.amount >= 0 ? 'positive' : 'negative'}`}>
                    {formatINRShort(t.amount)}
                  </span>
                  <div className="tx-actions">
                    <button
                      className="tx-action-btn"
                      onClick={() => setEditingTx(t)}
                      aria-label="Edit"
                    >
                      <Icon name="pencil" size={18} />
                    </button>
                    <button
                      className="tx-action-btn tx-action-delete"
                      onClick={() => setDeletingTx(t)}
                      aria-label="Delete"
                    >
                      <Icon name="delete" size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </section>
          ))
        )}
      </div>

      <EditTransactionModal
        transaction={editingTx}
        budgetRule={budgetRule}
        onClose={() => setEditingTx(null)}
        onSave={handleUpdate}
        loading={saving}
      />
      <DeleteConfirmModal
        transaction={deletingTx}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  )
}
