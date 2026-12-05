import { useState } from 'react'
import axiosInstance from '../../api/axiosInstance'

export default function AddRatingModal({ clientId, cargoId, show, onClose }) {
  const [score, setScore] = useState(5)
  const [comment, setComment] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    await axiosInstance.post('/clients/ratings/', { client: clientId, cargo: cargoId, score, comment })
    onClose()
  }

  if (!show) return null

  return (
    <div className="modal d-block" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Évaluer la satisfaction client</h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Note (1 à 5)</label>
                <div className="d-flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`btn ${score >= n ? 'btn-warning' : 'btn-outline-secondary'}`}
                      onClick={() => setScore(n)}
                    >
                      <i className="bi bi-star-fill"></i>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-3">
                <label className="form-label">Commentaire (optionnel)</label>
                <textarea className="form-control" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-primary">Enregistrer</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}