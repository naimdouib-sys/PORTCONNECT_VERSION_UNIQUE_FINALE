import { useEffect, useState, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import axiosInstance from '../../api/axiosInstance'
import {
  fetchArrivals, planArrival, updateArrival, deleteArrival
} from '../../features/operations/operationsSlice'
import './Arrivals.css'

const emptyForm = {
  voyage: '', port: '', dock: '', position: '',
  arrival_date: '', eta: '', status: 'planned',
}

const STATUS_CONFIG = {
  planned: { label: 'Planifiée', bgClass: 'bg-warning-subtle text-warning-emphasis' },
  confirmed: { label: 'Confirmée', bgClass: 'bg-info-subtle text-info' },
  arrived: { label: 'Arrivé', bgClass: 'bg-success-subtle text-success' },
  delayed: { label: 'Retardée', bgClass: 'bg-danger-subtle text-danger' },
}

export default function ArrivalsPage() {
  const dispatch = useDispatch()
  const { arrivals = [], loading } = useSelector((state) => state.operations)
  
  const [voyages, setVoyages] = useState([])
  const [ports, setPorts] = useState([])
  const [docks, setDocks] = useState([])
  const [positions, setPositions] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showModal, setShowModal] = useState(false)

  // Filtres
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPort, setSelectedPort] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  useEffect(() => {
    dispatch(fetchArrivals())
    Promise.all([
      axiosInstance.get('/api/operations/voyages/'),
      axiosInstance.get('/api/companies/ports/'),
      axiosInstance.get('/api/operations/docks/'),
    ]).then(([v, p, d]) => {
      setVoyages(v.data.results ?? v.data)
      setPorts(p.data.results ?? p.data)
      setDocks(d.data.results ?? d.data)
    })
  }, [dispatch])

  // Charger les positions quand le port change dans le formulaire
  useEffect(() => {
    if (!form.port) {
      setPositions([])
      return
    }
    axiosInstance.get('/api/companies/port-positions/', {
      params: { port: form.port },
    }).then(({ data }) => setPositions(data.results ?? data))
  }, [form.port])

  // Statistiques du Tableau de bord (Haut de page)
  const stats = useMemo(() => {
    return {
      total: arrivals.length,
      arrived: arrivals.filter((a) => a.status === 'arrived').length,
      plannedOrConfirmed: arrivals.filter((a) => a.status === 'planned' || a.status === 'confirmed').length,
      delayed: arrivals.filter((a) => a.status === 'delayed').length,
    }
  }, [arrivals])

  // Filtrage de la liste
  const filteredArrivals = useMemo(() => {
    return arrivals.filter((a) => {
      const matchesSearch =
        a.voyage_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.port_name?.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesPort = !selectedPort || String(a.port) === String(selectedPort)
      const matchesStatus = !selectedStatus || a.status === selectedStatus

      return matchesSearch && matchesPort && matchesStatus
    })
  }, [arrivals, searchTerm, selectedPort, selectedStatus])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
    setPositions([])
    setShowModal(true)
  }

  const handleEdit = (arrival) => {
    setEditingId(arrival.id)
    setForm({
      voyage: arrival.voyage || '',
      port: arrival.port || '',
      dock: arrival.dock || '',
      position: arrival.position || '',
      arrival_date: arrival.arrival_date || '',
      eta: arrival.eta ? arrival.eta.slice(0, 16) : '',
      status: arrival.status || 'planned',
    })
    setShowModal(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const cleanedForm = {
      ...form,
      dock: form.dock || null,
      position: form.position || null,
    }
    if (editingId) {
      await dispatch(updateArrival({ id: editingId, ...cleanedForm }))
    } else {
      await dispatch(planArrival(cleanedForm))
    }
    setShowModal(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleDelete = (id) => {
    if (!window.confirm('Supprimer cette arrivée ?')) return
    dispatch(deleteArrival(id))
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const d = new Date(dateStr)
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  return (
    /* 1. CONTENEUR PRINCIPAL & ARRIÈRE-PLAN */
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 2. EN-TÊTE DE LA PAGE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-box-arrow-in-down text-primary"></i>
            Gestion des Arrivées
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Planification et suivi des arrivées de navires et gestion des emplacements de quai.
          </p>
        </div>
        <button className="btn btn-primary btn-sm rounded-3 px-3 py-2 fw-medium d-flex align-items-center gap-2" onClick={openCreate}>
          <i className="bi bi-plus-lg"></i>
          <span>Planifier une arrivée</span>
        </button>
      </div>

      {/* 3. TABLEAU DE BORD / CARTES KPI */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-primary-subtle text-primary" style={{ width: 48, height: 48 }}>
                <i className="bi bi-box-arrow-in-down fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total Arrivées</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.total}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success-subtle text-success" style={{ width: 48, height: 48 }}>
                <i className="bi bi-check-circle fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Navires Arrivés</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.arrived}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-warning-subtle text-warning-emphasis" style={{ width: 48, height: 48 }}>
                <i className="bi bi-calendar-check fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Planifiées / Confirmées</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.plannedOrConfirmed}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-danger-subtle text-danger" style={{ width: 48, height: 48 }}>
                <i className="bi bi-exclamation-triangle fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>En Retard</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.delayed}</h3>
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
            className={`btn btn-sm rounded-3 px-3 fw-medium ${!selectedStatus ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('')}
          >
            Tous
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${selectedStatus === 'planned' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('planned')}
          >
            Planifiées
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${selectedStatus === 'confirmed' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('confirmed')}
          >
            Confirmées
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${selectedStatus === 'arrived' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('arrived')}
          >
            Arrivés
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${selectedStatus === 'delayed' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('delayed')}
          >
            En retard
          </button>

          <select
            className="form-select form-select-sm bg-white rounded-3 border shadow-sm text-secondary"
            style={{ fontSize: '0.875rem', height: 38, width: 'auto', minWidth: 150 }}
            value={selectedPort}
            onChange={(e) => setSelectedPort(e.target.value)}
          >
            <option value="">Tous les ports</option>
            {ports.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {(selectedPort || selectedStatus || searchTerm) && (
            <button
              className="btn btn-sm btn-link text-decoration-none text-muted"
              onClick={() => {
                setSearchTerm('')
                setSelectedPort('')
                setSelectedStatus('')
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
            placeholder="Rechercher par voyage ou port..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 5. TABLEAU */}
      {loading && arrivals.length === 0 ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
          <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
            <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
              <i className="bi bi-list-ul text-primary"></i>
              Liste des Arrivées
            </h6>
          </div>
          <div className="card-body p-3">
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                    <th className="py-2 px-2">N° VOYAGE</th>
                    <th className="py-2 px-2">PORT</th>
                    <th className="py-2 px-2">EMPLACEMENT / POSITION</th>
                    <th className="py-2 px-2">DATE D'ARRIVÉE</th>
                    <th className="py-2 px-2">ETA</th>
                    <th className="py-2 px-2">STATUT</th>
                    <th className="py-2 px-2 text-end">ACTIONS</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: '13px' }}>
                  {filteredArrivals.length > 0 ? (
                    filteredArrivals.map((a) => {
                      const statusInfo = STATUS_CONFIG[a.status] || { label: a.status, bgClass: 'bg-secondary-subtle text-secondary' }
                      return (
                        <tr key={a.id}>
                          <td className="fw-bold text-dark px-2 py-3">
                            <div className="d-flex align-items-center gap-2">
                              <i className="bi bi-box-arrow-in-down text-primary"></i>
                              <span>{a.voyage_number || '—'}</span>
                            </div>
                          </td>
                          <td className="text-secondary px-2 py-3">
                            <div className="fw-semibold text-dark">{a.port_name || '—'}</div>
                          </td>
                          <td className="text-secondary px-2 py-3">
                            {a.position_name ? (
                              <span className="badge bg-light text-primary border fw-medium px-2 py-1">
                                <i className="bi bi-geo-alt me-1"></i>{a.position_name}
                              </span>
                            ) : (
                              <span className="text-muted">—</span>
                            )}
                          </td>
                          <td className="text-secondary px-2 py-3">{formatDate(a.arrival_date)}</td>
                          <td className="text-secondary px-2 py-3">
                            <i className="bi bi-clock me-1 text-muted"></i>
                            {a.eta ? new Date(a.eta).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                          </td>
                          <td className="px-2 py-3">
                            <span
                              className={`d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill ${statusInfo.bgClass}`}
                              style={{ fontSize: '12px', padding: '2px 10px', minWidth: '38px' }}
                            >
                              {statusInfo.label}
                            </span>
                          </td>
                          <td className="text-end px-2 py-3">
                            <div className="d-inline-flex gap-1">
                              <button className="btn btn-sm btn-icon btn-light text-secondary border-0" onClick={() => handleEdit(a)} title="Modifier">
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button className="btn btn-sm btn-icon btn-light text-danger border-0" onClick={() => handleDelete(a.id)} title="Supprimer">
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">
                        Aucune arrivée enregistrée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER & PAGINATION */}
      <div className="d-flex justify-content-between align-items-center px-1 text-muted small">
        <span style={{ fontSize: '0.8125rem' }}>
          Affichage de {filteredArrivals.length > 0 ? 1 : 0} à {filteredArrivals.length} sur {filteredArrivals.length} résultats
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
            <option>25 / page</option>
            <option>50 / page</option>
          </select>
        </div>
      </div>

      {/* MODAL PLANIFIER / MODIFIER (UPDATED DESIGN) */}
      {showModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 p-2">
              
              {/* Header */}
              <div className="modal-header border-bottom-0 pt-3 px-4 pb-0 d-flex align-items-start justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <div className="d-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-3" style={{ width: 44, height: 44 }}>
                    <i className="bi bi-calendar-event fs-5"></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold text-dark mb-1">
                      {editingId ? "Modifier l'arrivée" : "Planifier une arrivée"}
                    </h5>
                    <p className="text-muted small mb-0" style={{ fontSize: '0.875rem' }}>
                      Remplissez les informations pour planifier l'arrivée d'un navire au port.
                    </p>
                  </div>
                </div>
                <button 
                  type="button" 
                  className="btn-close bg-light p-2 rounded-circle shadow-none" 
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4">
                  
                  {/* Row 1: Voyage & Port */}
                  <div className="row mb-3 g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold text-secondary small">
                        Voyage <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-primary-subtle text-primary border-end-0 rounded-start-3">
                          <i className="bi bi-tsunami"></i>
                        </span>
                        <select 
                          className="form-select border-start-0 rounded-end-3" 
                          value={form.voyage} 
                          onChange={(e) => setForm({ ...form, voyage: e.target.value })} 
                          required
                        >
                          <option value="">Sélectionner un voyage...</option>
                          {voyages.map((v) => (
                            <option key={v.id} value={v.id}>{v.voyage_number} - {v.boat_name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold text-secondary small">
                        Port <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-primary-subtle text-primary border-end-0 rounded-start-3">
                          <i className="bi bi-building"></i>
                        </span>
                        <select 
                          className="form-select border-start-0 rounded-end-3" 
                          value={form.port} 
                          onChange={(e) => setForm({ ...form, port: e.target.value, position: '' })} 
                          required
                        >
                          <option value="">Sélectionner un port...</option>
                          {ports.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}, {p.country}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Quai, Position, Date */}
                  <div className="row mb-3 g-3">
                    <div className="col-md-4">
                      <label className="form-label fw-semibold text-secondary small">
                        Quai <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-primary-subtle text-primary border-end-0 rounded-start-3">
                          <i className="bi bi-anchor"></i>
                        </span>
                        <select 
                          className="form-select border-start-0 rounded-end-3" 
                          value={form.dock} 
                          onChange={(e) => setForm({ ...form, dock: e.target.value })}
                        >
                          <option value="">Aucun quai</option>
                          {docks.map((d) => (
                            <option key={d.id} value={d.id}>Quai {d.number} ({d.port_name})</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold text-secondary small">
                        Position d'accostage <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-primary-subtle text-primary border-end-0 rounded-start-3">
                          <i className="bi bi-geo-alt"></i>
                        </span>
                        <select 
                          className="form-select border-start-0 rounded-end-3" 
                          value={form.position} 
                          onChange={(e) => setForm({ ...form, position: e.target.value })}
                        >
                          <option value="">Aucune position</option>
                          {positions.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold text-secondary small">
                        Date d'arrivée estimée <span className="text-danger">*</span>
                      </label>
                      <input 
                        type="date" 
                        className="form-control rounded-3" 
                        value={form.arrival_date} 
                        onChange={(e) => setForm({ ...form, arrival_date: e.target.value })} 
                        required 
                      />
                    </div>
                  </div>

                  {/* Row 3: ETA & Statut */}
                  <div className="row mb-3 g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold text-secondary small">
                        ETA (Heure estimée) <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-primary-subtle text-primary border-end-0 rounded-start-3">
                          <i className="bi bi-clock"></i>
                        </span>
                        <input 
                          type="datetime-local" 
                          className="form-control border-start-0 rounded-end-3" 
                          value={form.eta} 
                          onChange={(e) => setForm({ ...form, eta: e.target.value })} 
                          required 
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold text-secondary small">
                        Statut <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-primary-subtle text-primary border-end-0 rounded-start-3">
                          <i className="bi bi-flag-fill"></i>
                        </span>
                        <select 
                          className="form-select border-start-0 rounded-end-3" 
                          value={form.status} 
                          onChange={(e) => setForm({ ...form, status: e.target.value })}
                        >
                          <option value="planned">Planifiée</option>
                          <option value="confirmed">Confirmée</option>
                          <option value="arrived">Arrivé</option>
                          <option value="delayed">Retardée</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Blue Alert Banner */}
                  <div className="alert alert-primary bg-primary-subtle border-0 text-primary-emphasis rounded-3 py-2 px-3 small d-flex align-items-center gap-2 mt-4 mb-0">
                    <i className="bi bi-info-circle fs-5"></i>
                    <span>Assurez-vous que toutes les informations sont correctes avant de planifier l'arrivée.</span>
                  </div>

                  {/* Dynamic Position Info Display */}
                  {form.position && (() => {
                    const sel = positions.find((p) => p.id === Number(form.position))
                    if (!sel) return null
                    return (
                      <div className="alert alert-info border-0 bg-info-subtle text-info-emphasis rounded-3 py-2 px-3 small mt-2 mb-0">
                        <i className="bi bi-geo-alt me-1"></i>
                        <strong>{sel.name}</strong> — Coordonnées : {sel.latitude}, {sel.longitude}
                        {sel.characteristics && <div className="text-muted mt-1">{sel.characteristics}</div>}
                      </div>
                    )
                  })()}

                </div>

                {/* Footer */}
                <div className="modal-footer border-top pt-3 px-4 pb-2 gap-2">
                  <button 
                    type="button" 
                    className="btn btn-white border rounded-3 px-4 fw-medium text-secondary" 
                    onClick={() => setShowModal(false)}
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary rounded-3 px-4 fw-medium d-flex align-items-center gap-2"
                  >
                    <i className="bi bi-calendar-plus"></i>
                    <span>{editingId ? 'Enregistrer' : 'Planifier'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}