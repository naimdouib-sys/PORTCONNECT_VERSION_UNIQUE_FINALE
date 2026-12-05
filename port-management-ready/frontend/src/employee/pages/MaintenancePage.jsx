import { useState, useEffect } from 'react'
import {
  getMaintenances,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
} from '../../features/services/maintenanceService'
import api from '../../api/axiosInstance'

export default function MaintenancePage() {
  const [maintenances, setMaintenances] = useState([])
  const [boats, setBoats] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)

  // Filtres et recherche
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState({
    boat: '',
    description: '',
    start_date: '',
    end_date: '',
    cost: '',
    status: 'planned',
  })

  const fetchData = async () => {
    try {
      setLoading(true)
      const [maintData, boatsResponse] = await Promise.all([
        getMaintenances(),
        api.get('/api/fleet/boats/').then((r) => r.data),
      ])

      const extractedMaints = Array.isArray(maintData)
        ? maintData
        : maintData?.results || []
      setMaintenances(extractedMaints)

      const extractedBoats = Array.isArray(boatsResponse)
        ? boatsResponse
        : boatsResponse?.results || boatsResponse?.data || []
      setBoats(extractedBoats)
    } catch (err) {
      console.error('Erreur chargement maintenances:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleOpenModal = (m = null) => {
    if (m) {
      setEditingId(m.id)

      const boatId = typeof m.boat === 'object' && m.boat !== null ? m.boat.id : m.boat

      setFormData({
        boat: boatId || '',
        description: m.description || '',
        start_date: m.start_date || '',
        end_date: m.end_date || '',
        cost: m.cost || '',
        status: m.status || 'planned',
      })
    } else {
      setEditingId(null)
      setFormData({
        boat: boats[0]?.id || '',
        description: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        cost: '',
        status: 'planned',
      })
    }
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const payload = {
        ...formData,
        boat: Number(formData.boat),
        cost: formData.cost ? parseFloat(formData.cost) : null,
        end_date: formData.end_date || null,
      }

      if (editingId) {
        await updateMaintenance(editingId, payload)
      } else {
        await createMaintenance(payload)
      }
      setShowModal(false)
      fetchData()
    } catch (err) {
      console.error('Erreur enregistrement:', err)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Voulez-vous supprimer cette maintenance ?')) {
      await deleteMaintenance(id)
      fetchData()
    }
  }

  const getStatusBadge = (status) => {
    const baseClass =
      'd-inline-flex align-items-center justify-content-center fw-semibold rounded-pill'
    const baseStyle = { fontSize: '12px', padding: '2px 10px', minWidth: '38px' }

    switch (status) {
      case 'planned':
        return (
          <span
            className={`${baseClass} bg-warning-subtle text-warning-emphasis border border-warning-subtle`}
            style={baseStyle}
          >
            Planifiée
          </span>
        )
      case 'in_progress':
        return (
          <span
            className={`${baseClass} bg-primary-subtle text-primary border border-primary-subtle`}
            style={baseStyle}
          >
            En cours
          </span>
        )
      case 'done':
        return (
          <span
            className={`${baseClass} bg-success-subtle text-success border border-success-subtle`}
            style={baseStyle}
          >
            Terminée
          </span>
        )
      default:
        return (
          <span
            className={`${baseClass} bg-secondary-subtle text-secondary border border-secondary-subtle`}
            style={baseStyle}
          >
            {status}
          </span>
        )
    }
  }

  // Calculs dynamiques pour le tableau de bord KPI
  const totalCount = maintenances.length
  const inProgressCount = maintenances.filter((m) => m.status === 'in_progress').length
  const plannedCount = maintenances.filter((m) => m.status === 'planned').length
  const totalCost = maintenances.reduce(
    (acc, m) => acc + (parseFloat(m.cost) || 0),
    0
  )

  // Filtrage des données
  const filteredMaintenances = maintenances.filter((m) => {
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter
    const boatName =
      m.boat_name ||
      (typeof m.boat === 'object' ? m.boat?.name : String(m.boat || ''))
    const description = m.description || ''
    const matchesSearch =
      boatName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  })

  return (
    /* 1. CONTENEUR PRINCIPAL & ARRIÈRE-PLAN */
    <div
      className="container-fluid py-4 px-4"
      style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}
    >
      {/* 2. EN-TÊTE DE LA PAGE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2
            className="fw-bold mb-1 text-dark d-flex align-items-center gap-2"
            style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}
          >
            <i className="bi bi-tools text-primary"></i>
            Gestion des Maintenances
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Suivi des interventions et réparations de la flotte
          </p>
        </div>
        <button
          className="btn btn-primary d-flex align-items-center gap-2 rounded-3 px-3 py-2 fw-medium shadow-sm"
          style={{ backgroundColor: '#2563eb', borderColor: '#2563eb' }}
          onClick={() => handleOpenModal()}
        >
          <i className="bi bi-plus-lg"></i>
          Nouvelle Maintenance
        </button>
      </div>

      {/* 3. TABLEAU DE BORD / CARTES KPI */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-primary-subtle text-primary"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-wrench fs-5"></i>
              </div>
              <div>
                <span
                  className="text-muted fw-medium d-block"
                  style={{ fontSize: '0.8125rem' }}
                >
                  Total Interventions
                </span>
                <h3
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-info-subtle text-info"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-hourglass-split fs-5"></i>
              </div>
              <div>
                <span
                  className="text-muted fw-medium d-block"
                  style={{ fontSize: '0.8125rem' }}
                >
                  En cours
                </span>
                <h3
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {inProgressCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-warning-subtle text-warning-emphasis"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-calendar-event fs-5"></i>
              </div>
              <div>
                <span
                  className="text-muted fw-medium d-block"
                  style={{ fontSize: '0.8125rem' }}
                >
                  Planifiées
                </span>
                <h3
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {plannedCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success-subtle text-success"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-currency-euro fs-5"></i>
              </div>
              <div>
                <span
                  className="text-muted fw-medium d-block"
                  style={{ fontSize: '0.8125rem' }}
                >
                  Coût Total
                </span>
                <h3
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalCost.toLocaleString('fr-FR', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })}{' '}
                  €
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
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'all'
                ? 'btn-primary'
                : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('all')}
          >
            Toutes
          </button>
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'planned'
                ? 'btn-primary'
                : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('planned')}
          >
            Planifiées
          </button>
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'in_progress'
                ? 'btn-primary'
                : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('in_progress')}
          >
            En cours
          </button>
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'done'
                ? 'btn-primary'
                : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('done')}
          >
            Terminées
          </button>
        </div>

        <div
          className="input-group input-group-sm bg-white rounded-3 border shadow-sm"
          style={{ width: 280, height: 38 }}
        >
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Rechercher un bateau, une tâche..."
            style={{ fontSize: '0.875rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 5. DESIGN ET TYPOGRAPHIE DES TABLEAUX */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
          <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
            <h6
              className="fw-bold text-dark mb-0 d-flex align-items-center gap-2"
              style={{ fontSize: '1rem' }}
            >
              <i className="bi bi-list-task text-primary"></i>
              Liste des Interventions
            </h6>
          </div>
          <div className="card-body p-3">
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr
                    className="border-bottom"
                    style={{
                      fontSize: '12px',
                      fontWeight: '700',
                      color: '#111827',
                    }}
                  >
                    <th className="py-2 px-2">BATEAU</th>
                    <th className="py-2 px-2">DESCRIPTION</th>
                    <th className="py-2 px-2">DATE DÉBUT</th>
                    <th className="py-2 px-2">DATE FIN</th>
                    <th className="py-2 px-2">COÛT (€)</th>
                    <th className="py-2 px-2">STATUT</th>
                    <th className="py-2 px-2 text-end">ACTIONS</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: '13px' }}>
                  {filteredMaintenances.map((m) => (
                    <tr key={m.id}>
                      <td className="fw-bold text-dark px-2 py-3">
                        <div>
                          {m.boat_name ||
                            (typeof m.boat === 'object'
                              ? m.boat?.name
                              : m.boat)}
                        </div>
                        <div style={{ color: '#6b7280', fontSize: '12px' }}>
                          Réf #{m.id}
                        </div>
                      </td>
                      <td className="text-secondary px-2 py-3">
                        {m.description}
                      </td>
                      <td className="text-secondary px-2 py-3">
                        {m.start_date}
                      </td>
                      <td className="text-secondary px-2 py-3">
                        {m.end_date || '-'}
                      </td>
                      <td className="text-secondary px-2 py-3 fw-medium">
                        {m.cost
                          ? `${parseFloat(m.cost).toLocaleString('fr-FR', {
                              minimumFractionDigits: 2,
                            })} €`
                          : '-'}
                      </td>
                      <td className="px-2 py-3">{getStatusBadge(m.status)}</td>
                      <td className="px-2 py-3 text-end">
                        <button
                          className="btn btn-sm btn-light border text-secondary me-1 rounded-2"
                          onClick={() => handleOpenModal(m)}
                          title="Modifier"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-light border text-danger rounded-2"
                          onClick={() => handleDelete(m.id)}
                          title="Supprimer"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredMaintenances.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">
                        Aucune maintenance trouvée.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL SMART PORT MANAGEMENT OVERHAUL */}
      {showModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div
              className="modal-content border-0 shadow-lg bg-white"
              style={{ borderRadius: '16px', overflow: 'hidden' }}
            >
              {/* Header avec badge icône bleu */}
              <div className="modal-header border-bottom px-4 py-3 bg-white d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                    style={{
                      width: 44,
                      height: 44,
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                    }}
                  >
                    <i className="bi bi-tools fs-5"></i>
                  </div>
                  <div>
                    <h5
                      className="modal-title fw-bold text-dark mb-0"
                      style={{ fontSize: '1.125rem' }}
                    >
                      {editingId
                        ? 'Modifier la maintenance'
                        : 'Nouvelle maintenance'}
                    </h5>
                    <p
                      className="text-muted mb-0 small"
                      style={{ fontSize: '0.8125rem' }}
                    >
                      Planification et suivi des interventions techniques
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  onClick={() => setShowModal(false)}
                  aria-label="Fermer"
                ></button>
              </div>

              {/* Formulaire */}
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4 bg-white">
                  {/* Champ Sélection Bateau */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small text-dark mb-1">
                      Bateau <span className="text-danger">*</span>
                    </label>
                    <div className="input-group border rounded-3 overflow-hidden shadow-sm">
                      <span
                        className="input-group-text border-0 px-3"
                        style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}
                      >
                        <i className="bi bi-ship"></i>
                      </span>
                      <select
                        className="form-select border-0 shadow-none py-2"
                        style={{ fontSize: '0.875rem' }}
                        value={formData.boat}
                        onChange={(e) =>
                          setFormData({ ...formData, boat: e.target.value })
                        }
                        required
                      >
                        <option value="">Sélectionnez un bateau</option>
                        {(Array.isArray(boats) ? boats : []).map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name ||
                              b.nom ||
                              b.ship_name ||
                              b.vessel_name ||
                              `Navire #${b.id}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Champ Description */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold small text-dark mb-1">
                      Description <span className="text-danger">*</span>
                    </label>
                    <div className="input-group border rounded-3 overflow-hidden shadow-sm">
                      <span
                        className="input-group-text border-0 px-3 align-items-start pt-2"
                        style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}
                      >
                        <i className="bi bi-card-text"></i>
                      </span>
                      <textarea
                        rows={3}
                        className="form-control border-0 shadow-none py-2"
                        style={{ fontSize: '0.875rem' }}
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value,
                          })
                        }
                        required
                        placeholder="Détails des travaux ou interventions prévus..."
                      />
                    </div>
                  </div>

                  {/* Rangee Dates */}
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark mb-1">
                        Date Début <span className="text-danger">*</span>
                      </label>
                      <div className="input-group border rounded-3 overflow-hidden shadow-sm">
                        <span
                          className="input-group-text border-0 px-3"
                          style={{
                            backgroundColor: '#eff6ff',
                            color: '#2563eb',
                          }}
                        >
                          <i className="bi bi-calendar-event"></i>
                        </span>
                        <input
                          type="date"
                          className="form-control border-0 shadow-none py-2"
                          style={{ fontSize: '0.875rem' }}
                          value={formData.start_date}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              start_date: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark mb-1">
                        Date Fin <span className="text-muted fw-normal">(Optionnel)</span>
                      </label>
                      <div className="input-group border rounded-3 overflow-hidden shadow-sm">
                        <span
                          className="input-group-text border-0 px-3"
                          style={{
                            backgroundColor: '#eff6ff',
                            color: '#2563eb',
                          }}
                        >
                          <i className="bi bi-calendar-check"></i>
                        </span>
                        <input
                          type="date"
                          className="form-control border-0 shadow-none py-2"
                          style={{ fontSize: '0.875rem' }}
                          value={formData.end_date}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              end_date: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  {/* Rangee Coût & Statut */}
                  <div className="row g-3 mb-2">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark mb-1">
                        Coût (€)
                      </label>
                      <div className="input-group border rounded-3 overflow-hidden shadow-sm">
                        <span
                          className="input-group-text border-0 px-3"
                          style={{
                            backgroundColor: '#eff6ff',
                            color: '#2563eb',
                          }}
                        >
                          <i className="bi bi-currency-euro"></i>
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          className="form-control border-0 shadow-none py-2"
                          style={{ fontSize: '0.875rem' }}
                          value={formData.cost}
                          onChange={(e) =>
                            setFormData({ ...formData, cost: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark mb-1">
                        Statut
                      </label>
                      <div className="input-group border rounded-3 overflow-hidden shadow-sm">
                        <span
                          className="input-group-text border-0 px-3"
                          style={{
                            backgroundColor: '#eff6ff',
                            color: '#2563eb',
                          }}
                        >
                          <i className="bi bi-sliders"></i>
                        </span>
                        <select
                          className="form-select border-0 shadow-none py-2"
                          style={{ fontSize: '0.875rem' }}
                          value={formData.status}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              status: e.target.value,
                            })
                          }
                        >
                          <option value="planned">Planifiée</option>
                          <option value="in_progress">En cours</option>
                          <option value="done">Terminée</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer avec séparateur et boutons de validation */}
                <div className="modal-footer border-top px-4 py-3 bg-light d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-white border rounded-3 px-4 fw-medium text-secondary bg-white"
                    style={{ fontSize: '0.875rem' }}
                    onClick={() => setShowModal(false)}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-4 fw-medium shadow-sm d-flex align-items-center gap-2"
                    style={{
                      fontSize: '0.875rem',
                      backgroundColor: '#2563eb',
                      borderColor: '#2563eb',
                    }}
                  >
                    <i className="bi bi-check-lg"></i>
                    Enregistrer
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