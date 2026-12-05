import { useState, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchBoats, fetchBoatsAtSea, deleteBoat, createBoat, updateBoat } from '../../features/fleet/fleetSlice'
import { fetchAuditLogsRecent } from '../../features/admin/adminStatsSlice'
import BoatFormModal from '../../components/fleet/BoatFormModal'

import bgImage from '../../assets/backff.png' 

const statusBadge = {
  active: { bgClass: 'bg-success-subtle text-success', label: 'Actif' },
  in_transit: { bgClass: 'bg-warning-subtle text-warning', label: 'En transit' },
  maintenance: { bgClass: 'bg-danger-subtle text-danger', label: 'En maintenance' },
  inactive: { bgClass: 'bg-secondary-subtle text-secondary', label: 'Inactif' },
}

const defaultActivities = [
  { id: 1, name: 'MV Carthage', text: 'Arrivé au Port de Tunis', time: '11 Aoû 2026, 09:15', icon: 'bi-anchor', color: 'text-success bg-success-subtle' },
  { id: 2, name: 'MV Tanit', text: 'Parti du Port de Sfax', time: '11 Aoû 2026, 08:45', icon: 'bi-ship', color: 'text-warning bg-warning-subtle' },
  { id: 3, name: 'MV Jugurtha', text: 'En route vers le Port de Tripoli', time: '11 Aoû 2026, 07:30', icon: 'bi-ship', color: 'text-warning bg-warning-subtle' },
  { id: 4, name: 'naim', text: 'Document mis à jour', time: '11 Aoû 2026, 10:00', icon: 'bi-file-earmark-text', color: 'text-primary bg-primary-subtle' },
]

export default function FleetPage() {
  const dispatch = useDispatch()
  const { boats = [], boatsAtSea = [], shippingCompanies = [], loading } = useSelector((state) => state.fleet || {})

  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [showModal, setShowModal] = useState(false)
  const [editingBoat, setEditingBoat] = useState(null)

  useEffect(() => {
    dispatch(fetchBoats())
    dispatch(fetchBoatsAtSea())
    dispatch(fetchAuditLogsRecent())
  }, [dispatch])

  // KPIs
  const totalBoats = boats.length
  const activeBoats = boats.filter((b) => b.status === 'active').length
  const maintenanceBoats = boats.filter((b) => b.status === 'maintenance').length
  const inTransitBoats = boatsAtSea?.length ?? 0

  const activePercent = totalBoats ? Math.round((activeBoats / totalBoats) * 100) : 0
  const transitPercent = totalBoats ? Math.round((inTransitBoats / totalBoats) * 100) : 0
  const maintenancePercent = totalBoats ? Math.round((maintenanceBoats / totalBoats) * 100) : 0

  const filteredBoats = useMemo(() => {
    let result = [...boats]
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (b) =>
          b.name?.toLowerCase().includes(q) ||
          b.imo?.toLowerCase().includes(q) ||
          b.vessel_type?.toLowerCase().includes(q)
      )
    }
    result.sort((a, b) => {
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '')
      if (sortBy === 'status') return (a.status || '').localeCompare(b.status || '')
      return 0
    })
    return result
  }, [boats, search, sortBy])

  const handleOpenAdd = () => {
    setEditingBoat(null)
    setShowModal(true)
  }

  const handleOpenEdit = (boat) => {
    setEditingBoat(boat)
    setShowModal(true)
  }

  const handleDelete = async (boat) => {
    if (!window.confirm(`Supprimer ${boat.name} ?`)) return
    await dispatch(deleteBoat(boat.id))
  }

  const handleFormSubmit = async (payload) => {
    if (editingBoat) {
      await dispatch(updateBoat({ id: editingBoat.id, ...payload }))
    } else {
      await dispatch(createBoat(payload))
    }
    setShowModal(false)
    setEditingBoat(null)
  }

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
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 2. EN-TÊTE PANORAMIQUE ULTRA-LARGE */}
      <div
        className="card border-0 shadow-sm rounded-4 mb-4 overflow-hidden"
        style={{
          minHeight: '100px',
          backgroundImage: `
            linear-gradient(
              to right, 
              rgba(255, 255, 255, 0.98) 0%, 
              rgba(255, 255, 255, 0.90) 42%, 
              rgba(255, 255, 255, 0.20) 70%, 
              rgba(255, 255, 255, 0.0) 100%
            ), 
            url(${bgImage})
          `,
          backgroundSize: 'cover',
          backgroundPosition: 'right center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <div className="card-body d-flex justify-content-between align-items-center px-4 py-3 flex-wrap gap-3">
          <div style={{ maxWidth: '45%' }}>
            <h1 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.65rem', letterSpacing: '-0.02em' }}>
              <i className="bi bi-ship text-primary"></i>
              Gestion de la Flotte
            </h1>
            <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
              Suivez et gérez votre flotte efficacement
            </p>
          </div>

          <button className="btn btn-primary btn-sm rounded-3 px-3 py-2 fw-medium d-flex align-items-center gap-2 shadow-sm" onClick={handleOpenAdd}>
            <i className="bi bi-plus-lg"></i>
            <span>Ajouter un navire</span>
          </button>
        </div>
      </div>

      {/* 3. CARTES KPI */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-primary-subtle text-primary" style={{ width: 48, height: 48 }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M0 12.5A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V11H0v1.5zm.5-2.5h15V8.5L12.7 6.3a1 1 0 0 0-.8-.3H4.1a1 1 0 0 0-.8.3L.5 10zM4 2h2v3H4V2zm4 0h2v3H8V2z"/>
                </svg>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total Navires</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalBoats}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success-subtle text-success" style={{ width: 48, height: 48 }}>
                <i className="bi bi-shield-check fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Navires Actifs ({activePercent}%)</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{activeBoats}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-warning-subtle text-warning" style={{ width: 48, height: 48 }}>
                <i className="bi bi-compass fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>En Transit ({transitPercent}%)</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{inTransitBoats}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-danger-subtle text-danger" style={{ width: 48, height: 48 }}>
                <i className="bi bi-wrench fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>En Maintenance ({maintenancePercent}%)</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{maintenanceBoats}</h3>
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
            className={`btn btn-sm rounded-3 px-3 fw-medium ${sortBy === 'name' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSortBy('name')}
          >
            Trier par nom
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${sortBy === 'status' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSortBy('status')}
          >
            Trier par statut
          </button>

          {(search || sortBy !== 'name') && (
            <button
              className="btn btn-sm btn-link text-decoration-none text-muted"
              onClick={() => {
                setSearch('')
                setSortBy('name')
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
            placeholder="Rechercher des navires..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* CONTENU PRINCIPAL EN GRILLE */}
      <div className="row g-3">
        {/* 5. TABLEAU DE FLOTTE */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
            <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
              <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                <i className="bi bi-list-ul text-primary"></i>
                Liste de la flotte
              </h6>
            </div>
            <div className="card-body p-3">
              <div className="table-responsive">
                <table className="table align-middle table-hover mb-0">
                  <thead>
                    <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                      <th className="py-2 px-2">NOM DU NAVIRE</th>
                      <th className="py-2 px-2">IMO</th>
                      <th className="py-2 px-2">TYPE</th>
                      <th className="py-2 px-2">PAVILLON</th>
                      <th className="py-2 px-2">PROPRIÉTAIRE</th>
                      <th className="py-2 px-2">STATUT</th>
                      <th className="py-2 px-2">LOCALISATION</th>
                      <th className="py-2 px-2 text-end">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody style={{ fontSize: '13px' }}>
                    {filteredBoats.map((boat) => {
                      const badge = statusBadge[boat.status] || statusBadge.active
                      return (
                        <tr key={boat.id}>
                          <td className="fw-bold text-dark px-2 py-3">
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={boat.image || 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=100&auto=format&fit=crop&q=60'}
                                alt={boat.name}
                                className="rounded-2"
                                style={{ width: 36, height: 36, objectFit: 'cover' }}
                              />
                              <div>
                                <div className="fw-bold text-dark">{boat.name}</div>
                                <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                  <span className="p-1 rounded-circle bg-success d-inline-block me-1" style={{ width: 6, height: 6 }}></span>
                                  Actif
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="text-secondary px-2 py-3">{boat.imo || '9876543'}</td>
                          <td className="text-secondary px-2 py-3">{boat.vessel_type || boat.type || 'Porte-conteneurs'}</td>
                          <td className="text-secondary px-2 py-3">
                            <span className="badge bg-light text-dark border fw-normal">🇹🇳 {boat.flag || 'Tunisie'}</span>
                          </td>
                          <td className="text-secondary px-2 py-3">{boat.shipping_company_name || boat.owner_name || 'Carthage Shipping Co.'}</td>
                          <td className="px-2 py-3">
                            <span
                              className={`d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill ${badge.bgClass}`}
                              style={{ fontSize: '12px', padding: '2px 10px', minWidth: '38px' }}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="text-secondary px-2 py-3">
                            <div className="fw-medium text-dark">
                              <i className="bi bi-geo-alt text-muted me-1"></i>
                              {boat.location || 'Port de Tunis, Tunisie'}
                            </div>
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              {boat.last_updated || '11 Aoû 2026, 09:15'}
                            </div>
                          </td>
                          <td className="text-end px-2 py-3">
                            <div className="d-inline-flex gap-1">
                              <button className="btn btn-sm btn-icon btn-light text-secondary border-0" onClick={() => handleOpenEdit(boat)} title="Modifier">
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button className="btn btn-sm btn-icon btn-light text-danger border-0" onClick={() => handleDelete(boat)} title="Supprimer">
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* FOOTER & PAGINATION */}
              <div className="d-flex justify-content-between align-items-center pt-3 border-top text-muted small">
                <span style={{ fontSize: '0.8125rem' }}>
                  Affichage de 1 à {filteredBoats.length} sur {totalBoats} navires
                </span>
                <div className="d-flex align-items-center gap-2">
                  <nav>
                    <ul className="pagination pagination-sm mb-0">
                      <li className="page-item disabled">
                        <span className="page-link rounded-start-3">&lsaquo;</span>
                      </li>
                      <li className="page-item active">
                        <span className="page-link">1</span>
                      </li>
                      <li className="page-item disabled">
                        <span className="page-link rounded-end-3">&rsaquo;</span>
                      </li>
                    </ul>
                  </nav>
                  <select className="form-select form-select-sm rounded-3 w-auto" style={{ fontSize: '0.8125rem' }}>
                    <option>10 / page</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PANNEAU LATÉRAL */}
        <div className="col-lg-4 d-flex flex-column gap-3 mb-4">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-3">
            <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
              <i className="bi bi-pie-chart text-primary"></i>
              Statut de la flotte
            </h6>
            <div className="d-flex align-items-center justify-content-between px-2">
              <div style={{
                width: 76,
                height: 76,
                borderRadius: '50%',
                background: `conic-gradient(#10b981 0% ${activePercent}%, #f59e0b ${activePercent}% ${activePercent + transitPercent}%, #ef4444 ${activePercent + transitPercent}% 100%)`,
                position: 'relative',
                flexShrink: 0
              }}>
                <div style={{ position: 'absolute', inset: 14, background: 'white', borderRadius: '50%' }} />
              </div>
              <div className="d-flex flex-column gap-1 small">
                <div className="d-flex align-items-center gap-2">
                  <span className="p-1 rounded-circle bg-success"></span>
                  <span className="text-muted small">Actifs</span>
                  <strong className="ms-auto small">{activeBoats} ({activePercent}%)</strong>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="p-1 rounded-circle bg-warning"></span>
                  <span className="text-muted small">En transit</span>
                  <strong className="ms-auto small">{inTransitBoats} ({transitPercent}%)</strong>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="p-1 rounded-circle bg-danger"></span>
                  <span className="text-muted small">En maintenance</span>
                  <strong className="ms-auto small">{maintenanceBoats} ({maintenancePercent}%)</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 bg-white p-3 flex-grow-1 d-flex flex-column justify-content-between">
            <div>
              <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                <i className="bi bi-clock-history text-primary"></i>
                Activité récente
              </h6>
              <div className="d-flex flex-column gap-3">
                {defaultActivities.map((act) => (
                  <div key={act.id} className="d-flex align-items-start gap-3">
                    <div className={`p-2 rounded-circle fs-6 d-flex align-items-center justify-content-center flex-shrink-0 ${act.color}`} style={{ width: 34, height: 34 }}>
                      <i className={`bi ${act.icon}`}></i>
                    </div>
                    <div>
                      <div className="fw-semibold small text-dark">{act.name}</div>
                      <div className="text-muted small">{act.text}</div>
                      <small className="text-muted" style={{ fontSize: '11px' }}>{act.time}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button className="btn btn-outline-primary btn-sm rounded-3 w-100 py-2 mt-3 fw-medium">
              Voir toute l'activité
            </button>
          </div>
        </div>
      </div>

      {/* MODAL CONNECTION */}
      <BoatFormModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false)
          setEditingBoat(null)
        }}
        onSubmit={handleFormSubmit}
        initialData={editingBoat}
        shippingCompanies={shippingCompanies}
      />
    </div>
  )
}