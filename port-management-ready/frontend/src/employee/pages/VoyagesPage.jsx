import { useState, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchVoyages, createVoyage, updateVoyage, clearOperationsError } from '../../features/operations/operationsSlice'
import { fetchBoats } from '../../features/fleet/fleetSlice'
import { fetchAgencies } from '../../features/companies/companiesSlice'
import { fetchPorts } from '../../features/companies/portsSlice'
import VoyageModal from './VoyageModal'
import './Voyages.css'

const STATUS_CONFIG = {
  in_progress: { label: 'En cours', bgClass: 'bg-success-subtle text-success' },
  planned: { label: 'À venir', bgClass: 'bg-warning-subtle text-warning-emphasis' },
  completed: { label: 'Terminé', bgClass: 'bg-primary-subtle text-primary' },
  cancelled: { label: 'Annulé', bgClass: 'bg-danger-subtle text-danger' },
}

export default function VoyagesPage() {
  const dispatch = useDispatch()

  const { voyages = [], loading, error } = useSelector((state) => state.operations)
  const { boats = [] } = useSelector((state) => state.fleet)
  const { agencies = [] } = useSelector((state) => state.companies || { agencies: [] })
  const { ports = [] } = useSelector((state) => state.ports)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedVoyage, setSelectedVoyage] = useState(null)

  // Filtres
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBoat, setSelectedBoat] = useState('')
  const [selectedAgency, setSelectedAgency] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  useEffect(() => {
    dispatch(clearOperationsError())
    dispatch(fetchVoyages())
    dispatch(fetchBoats())
    dispatch(fetchAgencies())
    dispatch(fetchPorts())
  }, [dispatch])

  // KPIs Dynamiques
  const stats = useMemo(() => {
    return {
      total: voyages.length,
      inProgress: voyages.filter((v) => v.status === 'in_progress').length,
      upcoming: voyages.filter((v) => v.status === 'planned').length,
      completed: voyages.filter((v) => v.status === 'completed').length,
    }
  }, [voyages])

  // Filtrage des données
  const filteredVoyages = useMemo(() => {
    return voyages.filter((v) => {
      const boatName = v.boat_name || boats.find((b) => b.id === v.boat)?.name || ''

      const matchesSearch =
        v.voyage_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        boatName.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesBoat = !selectedBoat || String(v.boat) === String(selectedBoat)
      const matchesAgency = !selectedAgency || String(v.agency) === String(selectedAgency)
      const matchesStatus = !selectedStatus || v.status === selectedStatus

      return matchesSearch && matchesBoat && matchesAgency && matchesStatus
    })
  }, [voyages, boats, searchTerm, selectedBoat, selectedAgency, selectedStatus])

  const handleCreateNew = () => {
    setSelectedVoyage(null)
    setIsModalOpen(true)
  }

  const handleEdit = (voyage) => {
    setSelectedVoyage(voyage)
    setIsModalOpen(true)
  }

  const handleSubmitForm = async (formData) => {
    const cleanedData = {
      ...formData,
      boat: formData.boat || null,
      agency: formData.agency || null,
      departure_port: formData.departure_port || null,
      destination_port: formData.destination_port || null,
    }

    try {
      if (selectedVoyage) {
        await dispatch(updateVoyage({ id: selectedVoyage.id, ...cleanedData })).unwrap()
      } else {
        await dispatch(createVoyage(cleanedData)).unwrap()
      }
      setIsModalOpen(false)
    } catch (err) {
      console.error('Erreur de validation :', err)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const date = new Date(dateStr)
    return isNaN(date.getTime())
      ? dateStr
      : date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      {/* 2. EN-TÊTE DE LA PAGE (PAGE HEADER) */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-compass text-primary"></i>
            Gestion des Voyages & Escales
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Suivi des traversées, planification des mouvements de navires et gestion des escales.
          </p>
        </div>
        <button className="btn btn-primary btn-sm rounded-3 px-3 py-2 fw-medium d-flex align-items-center gap-2" onClick={handleCreateNew}>
          <i className="bi bi-plus-lg"></i>
          <span>Nouveau Voyage</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 mb-4 rounded-3 shadow-sm">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>{error}</span>
          <button className="btn btn-sm btn-outline-danger ms-auto" onClick={() => dispatch(clearOperationsError())}>
            Fermer
          </button>
        </div>
      )}

      {/* 3. TABLEAU DE BORD / CARTES KPI (KPI DASHBOARD) */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-primary-subtle text-primary" style={{ width: 48, height: 48 }}>
                <i className="bi bi-tsunami fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total Voyages</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.total}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success-subtle text-success" style={{ width: 48, height: 48 }}>
                <i className="bi bi-anchor fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>En cours</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.inProgress}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-warning-subtle text-warning-emphasis" style={{ width: 48, height: 48 }}>
                <i className="bi bi-clock fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>À venir</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.upcoming}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-info-subtle text-info" style={{ width: 48, height: 48 }}>
                <i className="bi bi-check-circle fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Terminés</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{stats.completed}</h3>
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
            className={`btn btn-sm rounded-3 px-3 fw-medium ${selectedStatus === 'in_progress' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('in_progress')}
          >
            En cours
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${selectedStatus === 'planned' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('planned')}
          >
            À venir
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${selectedStatus === 'completed' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setSelectedStatus('completed')}
          >
            Terminés
          </button>

          <select
            className="form-select form-select-sm bg-white rounded-3 border shadow-sm text-secondary"
            style={{ fontSize: '0.875rem', height: 38, width: 'auto', minWidth: 150 }}
            value={selectedBoat}
            onChange={(e) => setSelectedBoat(e.target.value)}
          >
            <option value="">Tous les navires</option>
            {boats.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            className="form-select form-select-sm bg-white rounded-3 border shadow-sm text-secondary"
            style={{ fontSize: '0.875rem', height: 38, width: 'auto', minWidth: 150 }}
            value={selectedAgency}
            onChange={(e) => setSelectedAgency(e.target.value)}
          >
            <option value="">Toutes les agences</option>
            {agencies.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          {(selectedBoat || selectedAgency || selectedStatus || searchTerm) && (
            <button
              className="btn btn-sm btn-link text-decoration-none text-muted"
              onClick={() => {
                setSearchTerm('')
                setSelectedBoat('')
                setSelectedAgency('')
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
            placeholder="Rechercher un voyage, navire..."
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
        <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
          <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
            <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
              <i className="bi bi-list-ul text-primary"></i>
              Liste des Voyages
            </h6>
          </div>
          <div className="card-body p-3">
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                    <th className="py-2 px-2">N° VOYAGE</th>
                    <th className="py-2 px-2">NAVIRE</th>
                    <th className="py-2 px-2">AGENCE</th>
                    <th className="py-2 px-2">DÉPART</th>
                    <th className="py-2 px-2">DESTINATION</th>
                    <th className="py-2 px-2">DATE DE DÉPART</th>
                    <th className="py-2 px-2">STATUT</th>
                    <th className="py-2 px-2 text-end">ACTIONS</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: '13px' }}>
                  {filteredVoyages.length > 0 ? (
                    filteredVoyages.map((v) => {
                      const statusInfo = STATUS_CONFIG[v.status] || { label: v.status, bgClass: 'bg-secondary-subtle text-secondary' }
                      const boatName = v.boat_name || boats.find((b) => b.id === v.boat)?.name || '—'
                      const agencyName = agencies.find((a) => a.id === v.agency)?.name || '—'

                      return (
                        <tr key={v.id}>
                          <td className="fw-bold text-dark px-2 py-3">
                            <div className="d-flex align-items-center gap-2">
                              <i className="bi bi-water text-primary"></i>
                              <span>{v.voyage_number}</span>
                            </div>
                          </td>
                          <td className="text-secondary px-2 py-3">
                            <div className="fw-semibold text-dark">{boatName}</div>
                          </td>
                          <td className="text-secondary px-2 py-3">{agencyName}</td>
                          <td className="text-secondary px-2 py-3">{v.departure_port_name || '—'}</td>
                          <td className="text-secondary px-2 py-3">{v.destination_port_name || '—'}</td>
                          <td className="text-secondary px-2 py-3">
                            <i className="bi bi-calendar3 me-2 text-muted"></i>
                            {formatDate(v.departure_date)}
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
                              <button className="btn btn-sm btn-icon btn-light text-secondary border-0" title="Voir">
                                <i className="bi bi-eye"></i>
                              </button>
                              <button className="btn btn-sm btn-icon btn-light text-secondary border-0" onClick={() => handleEdit(v)} title="Modifier">
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button className="btn btn-sm btn-icon btn-light text-secondary border-0" title="Plus">
                                <i className="bi bi-three-dots-vertical"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-muted">
                        Aucun voyage trouvé.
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
          Affichage de {filteredVoyages.length > 0 ? 1 : 0} à {filteredVoyages.length} sur {filteredVoyages.length} résultats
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

      {/* MODAL */}
      <VoyageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitForm}
        initialData={selectedVoyage}
        boats={boats}
        agencies={agencies}
        ports={ports}
      />
    </div>
  )
}