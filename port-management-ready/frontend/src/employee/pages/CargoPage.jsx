import { useState, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCargos, deleteCargo, clearCargoError } from '../../features/cargo/cargoSlice'
import CargoFormModal from './CargoFormModal'

const statusStyle = {
  pending: { bg: '#f3f4f6', color: '#374151', label: 'En attente' },
  in_transit: { bg: '#fef3c7', color: '#d97706', label: 'En transit' },
  at_port: { bg: '#ccfbf1', color: '#0f766e', label: 'Au port' },
  at_customs: { bg: '#ffedd5', color: '#c2410c', label: 'En douane' },
  delivered: { bg: '#dbeafe', color: '#1d4ed8', label: 'Livrée' },
  cancelled: { bg: '#fee2e2', color: '#b91c1c', label: 'Annulée' },
}

const priorityBadge = {
  Urgent: { bg: '#fee2e2', color: '#991b1b' },
  High: { bg: '#fef3c7', color: '#92400e' },
  Medium: { bg: '#e0f2fe', color: '#075985' },
  Low: { bg: '#f3f4f6', color: '#374151' }
}

export default function CargoPage() {
  const dispatch = useDispatch()
  const { cargos = [], loading, error } = useSelector((state) => state.cargo)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingCargo, setEditingCargo] = useState(null)

  useEffect(() => {
    dispatch(clearCargoError())
    dispatch(fetchCargos())
  }, [dispatch])

  // Calculs KPI issus des données
  const totalCargos = cargos.length
  const inTransitCount = useMemo(() => cargos.filter((c) => c.status === 'in_transit').length, [cargos])
  const deliveredCount = useMemo(() => cargos.filter((c) => c.status === 'delivered').length, [cargos])
  const urgentCount = useMemo(() => cargos.filter((c) => c.priority === 'Urgent').length, [cargos])

  const filteredCargos = useMemo(() => {
    return cargos.filter((c) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        c.reference?.toLowerCase().includes(q) ||
        c.client_name?.toLowerCase().includes(q) ||
        c.boat?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q)

      const matchesStatus = statusFilter === 'all' || c.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [cargos, search, statusFilter])

  const handleOpenCreate = () => {
    setEditingCargo(null)
    setShowModal(true)
  }

  const handleOpenEdit = (cargo) => {
    setEditingCargo(cargo)
    setShowModal(true)
  }

  const handleDelete = (cargo) => {
    if (!window.confirm(`Supprimer la cargaison ${cargo.reference} ?`)) return
    dispatch(deleteCargo(cargo.id))
  }

  return (
    <div
      className="container-fluid py-4 px-4"
      style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}
    >
      {/* 2. EN-TÊTE DE LA PAGE (PAGE HEADER) */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <h2
            className="fw-bold mb-1 text-dark d-flex align-items-center gap-2"
            style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}
          >
            <i className="bi bi-box-seam-fill text-primary"></i>
            Gestion des Cargaisons
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Consultez et gérez l'ensemble des marchandises et expéditions.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link
            to="/employee/products"
            className="btn btn-white bg-white border text-secondary px-3 rounded-3 fw-medium d-flex align-items-center gap-2"
            style={{ fontSize: '0.875rem' }}
          >
            <i className="bi bi-tags"></i> Produits
          </Link>
          <button
            className="btn btn-primary px-3 rounded-3 fw-medium d-flex align-items-center gap-2"
            style={{ fontSize: '0.875rem' }}
            onClick={handleOpenCreate}
          >
            <i className="bi bi-plus-lg"></i> Nouvelle Cargaison
          </button>
        </div>
      </div>

      {/* Alerte d'erreur Redux */}
      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3 shadow-sm mb-4">
          <i className="bi bi-exclamation-octagon-fill fs-5"></i>
          <span>{error}</span>
          <button
            className="btn btn-sm btn-outline-danger ms-auto"
            onClick={() => dispatch(clearCargoError())}
          >
            Fermer
          </button>
        </div>
      )}

      {/* 3. TABLEAU DE BORD / CARTES KPI (KPI DASHBOARD) */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#e0f2fe', color: '#0284c7' }}
              >
                <i className="bi bi-box-seam fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total Cargaisons
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalCargos}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#fef3c7', color: '#d97706' }}
              >
                <i className="bi bi-truck fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  En Transit
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {inTransitCount}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#d1fae5', color: '#10b981' }}
              >
                <i className="bi bi-check-circle fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Livrées
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {deliveredCount}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#fee2e2', color: '#ef4444' }}
              >
                <i className="bi bi-exclamation-triangle fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Urgentes
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {urgentCount}
                </h4>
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
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'all' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('all')}
          >
            Toutes
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'in_transit' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('in_transit')}
          >
            En transit
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'at_port' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('at_port')}
          >
            Au port
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'delivered' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('delivered')}
          >
            Livrées
          </button>
        </div>

        <div className="d-flex align-items-center gap-2">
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
              style={{ fontSize: '0.875rem' }}
              placeholder="Rechercher par réf, client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 5. DESIGN ET TYPOGRAPHIE DES TABLEAUX */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6
            className="fw-bold text-dark mb-0 d-flex align-items-center gap-2"
            style={{ fontSize: '1rem' }}
          >
            <i className="bi bi-list-task text-primary"></i>
            Liste des Cargaisons
          </h6>
        </div>

        <div className="card-body p-3">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead>
                <tr
                  className="border-bottom"
                  style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}
                >
                  <th className="py-2 px-2">RÉFÉRENCE</th>
                  <th className="py-2 px-2">CLIENT / NAVIRE</th>
                  <th className="py-2 px-2">CATÉGORIE</th>
                  <th className="py-2 px-2">POIDS & VOLUME</th>
                  <th className="py-2 px-2">CONDITIONS</th>
                  <th className="py-2 px-2">CONTENUS</th>
                  <th className="py-2 px-2">PRIORITÉ</th>
                  <th className="py-2 px-2">STATUT</th>
                  <th className="py-2 px-2 text-end">ACTIONS</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="text-center py-5">
                      <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                      <span className="text-muted">Chargement des cargaisons...</span>
                    </td>
                  </tr>
                ) : filteredCargos.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center text-muted py-5 px-2">
                      <i className="bi bi-inbox fs-2 d-block text-secondary mb-2"></i>
                      Aucune cargaison disponible.
                    </td>
                  </tr>
                ) : (
                  filteredCargos.map((cargo) => {
                    const st = statusStyle[cargo.status] || statusStyle.pending
                    const pr = priorityBadge[cargo.priority] || priorityBadge.Low

                    return (
                      <tr key={cargo.id}>
                        {/* Colonne Principale */}
                        <td className="fw-bold text-dark px-2 py-3">
                          <span className="text-primary">{cargo.reference}</span>
                        </td>

                        {/* Client / Navire */}
                        <td className="text-secondary px-2 py-3">
                          <div className="fw-semibold text-dark">{cargo.client_name || '—'}</div>
                          <div style={{ color: '#6b7280', fontSize: '12px' }}>
                            <i className="bi bi-tsunami me-1"></i>
                            {cargo.boat || 'Non spécifié'}
                          </div>
                        </td>

                        {/* Catégorie */}
                        <td className="text-secondary px-2 py-3">
                          <span
                            className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                            style={{
                              fontSize: '12px',
                              padding: '2px 10px',
                              minWidth: '38px',
                              backgroundColor: '#f1f5f9',
                              color: '#475569'
                            }}
                          >
                            {cargo.category || 'Général'}
                          </span>
                        </td>

                        {/* Poids & Volume */}
                        <td className="text-secondary px-2 py-3">
                          <div className="fw-medium text-dark">
                            {cargo.total_weight} {cargo.weight_unit || 'kg'}
                          </div>
                          <div style={{ color: '#6b7280', fontSize: '12px' }}>
                            {cargo.volume ? `${cargo.volume} m³` : '—'}
                          </div>
                        </td>

                        {/* Conditions */}
                        <td className="text-secondary px-2 py-3">
                          <div className="d-flex align-items-center gap-1 flex-wrap">
                            {cargo.is_dangerous && (
                              <span
                                className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                                style={{
                                  fontSize: '12px',
                                  padding: '2px 10px',
                                  backgroundColor: '#fee2e2',
                                  color: '#991b1b'
                                }}
                                title="Matière dangereuse"
                              >
                                <i className="bi bi-exclamation-triangle-fill me-1"></i>Dangereux
                              </span>
                            )}
                            {cargo.temperature && (
                              <span
                                className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                                style={{
                                  fontSize: '12px',
                                  padding: '2px 10px',
                                  backgroundColor: '#e0f2fe',
                                  color: '#0369a1'
                                }}
                                title="Température requise"
                              >
                                <i className="bi bi-thermometer-half me-1"></i>{cargo.temperature}
                              </span>
                            )}
                            {!cargo.is_dangerous && !cargo.temperature && (
                              <span style={{ color: '#6b7280', fontSize: '12px' }}>—</span>
                            )}
                          </div>
                        </td>

                        {/* Contenus */}
                        <td className="text-secondary px-2 py-3">
                          <div className="d-flex flex-column gap-1">
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              <i className="bi bi-box me-1"></i>
                              {cargo.cargo_products?.length || 0} produit(s)
                            </div>
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              <i className="bi bi-border-all me-1"></i>
                              {cargo.containers?.length || 0} conteneur(s)
                            </div>
                          </div>
                        </td>

                        {/* Priorité */}
                        <td className="text-secondary px-2 py-3">
                          <span
                            className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                            style={{
                              fontSize: '12px',
                              padding: '2px 10px',
                              minWidth: '38px',
                              backgroundColor: pr.bg,
                              color: pr.color
                            }}
                          >
                            {cargo.priority || 'Normal'}
                          </span>
                        </td>

                        {/* Statut */}
                        <td className="text-secondary px-2 py-3">
                          <span
                            className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                            style={{
                              fontSize: '12px',
                              padding: '2px 10px',
                              minWidth: '38px',
                              backgroundColor: st.bg,
                              color: st.color
                            }}
                          >
                            {st.label}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-2 py-3 text-end">
                          <div className="d-inline-flex gap-1 align-items-center">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary rounded-3 px-2 py-1"
                              title="Modifier"
                              onClick={() => handleOpenEdit(cargo)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                              title="Supprimer"
                              onClick={() => handleDelete(cargo)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pied du tableau */}
          <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Affichage de <strong>{filteredCargos.length}</strong> sur <strong>{cargos.length}</strong> cargaison(s)
            </small>
          </div>
        </div>
      </div>

      {/* Modal Formulaire */}
      <CargoFormModal
        show={showModal}
        cargoToEdit={editingCargo}
        onClose={() => {
          setShowModal(false)
          setEditingCargo(null)
        }}
      />
    </div>
  )
}