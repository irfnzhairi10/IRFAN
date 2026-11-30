import { useEffect } from 'react'
import { INFO } from './Footer'

export default function InfoModal({ id, onClose }) {
  useEffect(() => {
    if (!id) return
    document.body.classList.add('lock')
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => { document.body.classList.remove('lock'); window.removeEventListener('keydown', k) }
  }, [id, onClose])
  if (!id) return null
  const info = INFO[id]
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal__box" role="dialog" aria-modal="true" aria-label={info.title} onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={onClose} aria-label="Tutup">×</button>
        <h2>{info.title}</h2>
        {info.body().map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </div>
  )
}
