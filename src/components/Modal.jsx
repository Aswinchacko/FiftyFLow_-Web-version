import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import './Modal.css'

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const handleEsc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleEsc)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const content = (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby={title ? 'modal-title' : undefined}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {title && <h2 id="modal-title" className="modal-title">{title}</h2>}
        {children}
      </div>
    </div>
  )

  return createPortal(content, document.body)
}
