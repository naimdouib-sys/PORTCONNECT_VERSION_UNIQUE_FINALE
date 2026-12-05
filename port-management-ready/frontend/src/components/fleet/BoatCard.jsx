// src/components/fleet/BoatCard.jsx — RECONSTRUCTION
export default function BoatCard({ boat, onEdit, onDelete }) {
  return (
    <div className="card shadow-sm mb-3 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <h5 className="card-title">
            <i className="bi bi-ship me-2"></i>
            {boat.name}
          </h5>
          <div>
            <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => onEdit(boat)}>
              <i className="bi bi-pencil"></i>
            </button>
            <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(boat)}>
              <i className="bi bi-trash"></i>
            </button>
          </div>
        </div>
        <p className="card-text mb-1"><strong>IMO :</strong> {boat.imo}</p>
        <p className="card-text mb-1"><strong>Type :</strong> {boat.type}</p>
        <p className="card-text mb-1">
          <strong>Statut :</strong> <span className="badge bg-info">{boat.status}</span>
        </p>
      </div>
    </div>
  )
}