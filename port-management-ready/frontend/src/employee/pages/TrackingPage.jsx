import { useState, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBoatsAtSea, removeBoatFromTracking } from '../../features/fleet/fleetSlice'
import { receiveLivePosition } from '../../features/fleet/positionSlice'
import { connectTrackingSocket, disconnectTrackingSocket } from '../../features/fleet/trackingSocket'
import TrackingMap from '../../components/tracking/TrackingMap'

export default function TrackingPage() {
  const dispatch = useDispatch()
  const { boatsAtSea = [], loading } = useSelector((state) => state.fleet || {})
  const { byBoatId = {}, liveByBoatId = {} } = useSelector((state) => state.positions || {})
  const [socketConnected, setSocketConnected] = useState(false)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    dispatch(fetchBoatsAtSea())
    // Rafraîchit la liste (distance/ETA recalculés) toutes les 60 secondes
    const interval = setInterval(() => dispatch(fetchBoatsAtSea()), 60000)
    return () => clearInterval(interval)
  }, [dispatch])

  useEffect(() => {
    const socket = connectTrackingSocket((data) => {
      if (data.type === 'position_update') {
        dispatch(receiveLivePosition(data))
      }
      if (data.type === 'boat_arrived') {
        dispatch(removeBoatFromTracking(data.boat_id))
        // Optionnel : notification visuelle
        window.toast?.info(`${data.boat_name} est arrivé au port.`)
      }
    }, setSocketConnected)
    return () => disconnectTrackingSocket(socket)
  }, [dispatch])

  // Filtrage des navires pour la recherche et les filtres
  const filteredBoats = useMemo(() => {
    if (!boatsAtSea) return []
    return boatsAtSea.filter((boat) => {
      const name = boat.boat_name || boat.name || boat.vessel_name || ''
      const matchesSearch = name.toLowerCase().includes(search.toLowerCase())
      return matchesSearch
    })
  }, [boatsAtSea, search])

  // KPIs
  const totalInSea = boatsAtSea?.length || 0
  const livePositionsCount = Object.keys(liveByBoatId).length
  const activeSocketsCount = socketConnected ? 1 : 0

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    )
  }

  return (
    /* 1. CONTENEUR PRINCIPAL & ARRIÈRE-PLAN */
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 2. EN-TÊTE DE LA PAGE (PAGE HEADER) */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-compass text-primary"></i>
            Suivi des navires en mer
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Visualisation en temps réel de la flotte en déplacement et des positions GPS
          </p>
        </div>
      </div>

      {/* 3. TABLEAU DE BORD / CARTES KPI (KPI DASHBOARD) */}
<div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
  <div className="row g-3 align-items-center">
    
    {/* Navires en mer */}
    <div className="col-md-3 col-sm-6 border-end">
      <div className="d-flex align-items-center gap-3">
        <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-primary-subtle text-primary" style={{ width: 48, height: 48 }}>
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 17l1.5 4h15L21 17M4 13l2.5-8L12 8l5.5-3L20 13M12 8v9" />
          </svg>
        </div>
        <div>
          <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Navires en mer</span>
          <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalInSea}</h3>
        </div>
      </div>
    </div>

    {/* Signaux Live */}
    <div className="col-md-3 col-sm-6 border-end">
      <div className="d-flex align-items-center gap-3">
        <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success-subtle text-success" style={{ width: 48, height: 48 }}>
          <i className="bi bi-broadcast fs-5"></i>
        </div>
        <div>
          <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Signaux Live</span>
          <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{livePositionsCount}</h3>
        </div>
      </div>
    </div>

    {/* Mises à jour GPS */}
    <div className="col-md-3 col-sm-6 border-end">
      <div className="d-flex align-items-center gap-3">
        <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-info-subtle text-info" style={{ width: 48, height: 48 }}>
          <i className="bi bi-geo-alt fs-5"></i>
        </div>
        <div>
          <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Mises à jour GPS</span>
          <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>60s</h3>
        </div>
      </div>
    </div>

    {/* Canal WebSocket */}
    <div className="col-md-3 col-sm-6">
      <div className="d-flex align-items-center gap-3">
        <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-warning-subtle text-warning" style={{ width: 48, height: 48 }}>
          <i className="bi bi-wifi fs-5"></i>
        </div>
        <div>
          <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Canal WebSocket</span>
          <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
            {activeSocketsCount > 0 ? 'Actif' : 'Inactif'}
          </h3>
        </div>
      </div>
    </div>

  </div>
</div>

      {/* 4. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterStatus === 'all' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterStatus('all')}
          >
            Tous les navires
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterStatus === 'in_transit' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterStatus('in_transit')}
          >
            En transit
          </button>

          {(search || filterStatus !== 'all') && (
            <button
              className="btn btn-sm btn-link text-decoration-none text-muted"
              onClick={() => {
                setSearch('')
                setFilterStatus('all')
              }}
              style={{ fontSize: '0.875rem' }}
            >
              <i className="bi bi-x-circle me-1"></i> Réinitialiser
            </button>
          )}
        </div>

        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            style={{ fontSize: '0.875rem' }}
            placeholder="Rechercher un navire..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* CARTE CARTE DE NAVIGATION */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
            <i className="bi bi-map text-primary"></i>
            Carte de suivi en direct
          </h6>
        </div>
        <div className="card-body p-3">
          <TrackingMap boatsAtSea={filteredBoats} liveRoutes={byBoatId} livePositions={liveByBoatId} />
        </div>
      </div>

      {/* 5. DESIGN ET TYPOGRAPHIE DU TABLEAU DES POSITIONS */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
            <i className="bi bi-list-ul text-primary"></i>
            Détails des positions GPS
          </h6>
        </div>
        <div className="card-body p-3">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead>
                <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                  <th className="py-2 px-2">NAVIRE</th>
                  <th className="py-2 px-2">DESTINATION / PORT</th>
                  <th className="py-2 px-2">VITESSE & CAP</th>
                  <th className="py-2 px-2">STATUT GPS</th>
                  <th className="py-2 px-2 text-end">ETA / DERNIÈRE POSITION</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                {filteredBoats.length > 0 ? (
                  filteredBoats.map((boat, idx) => {
                    const pos = liveByBoatId?.[boat.boat_id || boat.id] || boat.current_position || {}
                    return (
                      <tr key={boat.id || idx}>
                        <td className="fw-bold text-dark px-2 py-3">
                          <div className="d-flex align-items-center gap-2">
                            <i className="bi bi-ship text-primary fs-5"></i>
                            <div>
                              <div>{boat.boat_name || boat.name || boat.vessel_name || `Navire #${boat.boat_id || boat.id}`}</div>
                              <div style={{ color: '#6b7280', fontSize: '12px' }}>IMO: {boat.imo || 'N/A'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="text-secondary px-2 py-3">
                          <div>{boat.destination_port?.name || boat.destination || boat.port_arrival || 'En route'}</div>
                          <div style={{ color: '#6b7280', fontSize: '12px' }}>Origine: {boat.departure_port?.name || boat.origin || 'N/A'}</div>
                        </td>
                        <td className="text-secondary px-2 py-3">
                          <div>{pos.speed != null ? `${pos.speed} nds` : '—'}</div>
                          <div style={{ color: '#6b7280', fontSize: '12px' }}>Cap: {pos.heading != null ? `${pos.heading}°` : '—'}</div>
                        </td>
                        <td className="px-2 py-3">
                          <span
                            className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill bg-success-subtle text-success"
                            style={{ fontSize: '12px', padding: '2px 10px', minWidth: '38px' }}
                          >
                            En Direct
                          </span>
                        </td>
                        <td className="text-secondary px-2 py-3 text-end">
                          <div className="fw-medium text-dark">{boat.eta ? new Date(boat.eta).toLocaleString('fr-FR') : 'En cours de calcul'}</div>
                          <div style={{ color: '#6b7280', fontSize: '12px' }}>Synchro: en temps réel</div>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-4 text-muted" style={{ fontSize: '13px' }}>
                      Aucun navire en mer trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}