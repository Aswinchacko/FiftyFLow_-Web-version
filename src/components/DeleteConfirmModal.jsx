import { Modal } from './Modal'

export function DeleteConfirmModal({ transaction, onClose, onConfirm, loading }) {
  if (!transaction) return null

  return (
    <Modal open={!!transaction} onClose={onClose} title="Delete Transaction">
      <p className="delete-modal-text">
        Delete &quot;{transaction.name}&quot;? This cannot be undone.
      </p>
      <div className="modal-actions">
        <button className="modal-btn-cancel" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button
          className="modal-btn-danger"
          onClick={() => onConfirm(transaction)}
          disabled={loading}
        >
          {loading ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </Modal>
  )
}
