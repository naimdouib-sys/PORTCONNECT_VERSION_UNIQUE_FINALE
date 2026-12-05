export default function OperationalAlerts({ alerts = [] }) {
  return (
    <div className="card shadow-sm border-0 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="card-title fw-bold m-0">Alertes Opérationnelles</h6>
          <span className="badge bg-danger-subtle text-danger">{alerts.length} actives</span>
        </div>

        {alerts.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <i className="bi bi-check-circle-fill text-success fs-2 d-block mb-2"></i>
            <small>Aucune alerte opérationnelle en cours.</small>
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {alerts.map((alert, idx) => {
              const isDanger = alert.level === 'danger' || alert.status === 'delayed'
              return (
                <div 
                  key={alert.id || idx} 
                  className={`p-3 rounded border d-flex gap-3 align-items-start ${
                    isDanger ? 'bg-danger-subtle border-danger-subtle text-danger-emphasis' : 'bg-warning-subtle border-warning-subtle text-warning-emphasis'
                  }`}
                >
                  <i className={`bi ${isDanger ? 'bi-exclamation-octagon-fill text-danger' : 'bi-exclamation-triangle-fill text-warning'} fs-5`}></i>
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="font-size-0.88rem">{alert.title || alert.vessel_name}</strong>
                      <small className="text-muted">{alert.timestamp || alert.time || 'Récemment'}</small>
                    </div>
                    <p className="mb-0 text-body-secondary font-size-0.82rem">{alert.message || alert.description || 'Action requise sur cette opération.'}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}