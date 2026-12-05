export default function UpcomingVessels({ upcomingBoats = [] }) {
  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="card-title fw-bold m-0">Navires Attendus</h6>
          <span className="badge bg-light text-dark border">{upcomingBoats.length} prévus</span>
        </div>

        {upcomingBoats.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <i className="bi bi-calendar-x fs-2 d-block mb-2"></i>
            <small>Aucun navire attendu pour les prochaines heures.</small>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr className="text-uppercase font-size-0.75rem text-muted">
                  <th>Navire</th>
                  <th>ETA</th>
                  <th>Provenance</th>
                  <th>Cargaison</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {upcomingBoats.map((boat, index) => (
                  <tr key={boat.id || index}>
                    <td className="fw-semibold text-primary">
                      <i className="bi bi-ship-front me-2"></i>
                      {boat.name || boat.boat_name || 'Navire'}
                    </td>
                    <td>{boat.eta || boat.expected_arrival || '—'}</td>
                    <td>{boat.origin || '—'}</td>
                    <td><span className="badge bg-secondary-subtle text-secondary">{boat.cargo_type || 'Général'}</span></td>
                    <td>
                      <span className="badge bg-warning-subtle text-warning-emphasis">
                        ● {boat.status || 'Attendu'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}