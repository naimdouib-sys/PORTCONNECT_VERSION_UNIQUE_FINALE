import { useEffect, useState, useMemo } from 'react'
import axiosInstance from '../../api/axiosInstance'

export default function AuditLogPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  // Filtres
  const [searchTerm, setSearchTerm] = useState('')
  const [filterEntity, setFilterEntity] = useState('')
  const [filterUser, setFilterUser] = useState('')
  const [filterAction, setFilterAction] = useState('')
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Modal détails
  const [selectedLog, setSelectedLog] = useState(null)

  useEffect(() => {
    const loadLogs = async () => {
      setLoading(true)
      try {
        const res = await axiosInstance.get('/api/monitoring/audit-logs/')
        const data = res.data.results ?? res.data ?? []
        setLogs(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error("Erreur lors du chargement du journal d'audit :", err)
      } finally {
        setLoading(false)
      }
    }
    loadLogs()
  }, [])

  // Extraire la liste unique des Entités, Utilisateurs et Actions
  const entities = useMemo(() => Array.from(new Set(logs.map((l) => l.entity))).filter(Boolean), [logs])
  const users = useMemo(() => Array.from(new Set(logs.map((l) => l.user_username || l.user?.username))).filter(Boolean), [logs])
  const actions = useMemo(() => Array.from(new Set(logs.map((l) => l.action))).filter(Boolean), [logs])

  // Filtrage des données
  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      const username = l.user_username || l.user?.username || ''
      const entity = l.entity || ''
      const action = l.action || ''
      
      const matchSearch = searchTerm === '' || 
        username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
        action.toLowerCase().includes(searchTerm.toLowerCase())

      const matchEntity = !filterEntity || entity === filterEntity
      const matchUser = !filterUser || username === filterUser
      const matchAction = !filterAction || action === filterAction

      return matchSearch && matchEntity && matchUser && matchAction
    })
  }, [logs, searchTerm, filterEntity, filterUser, filterAction])

  // Statistiques KPIs
  const totalEntries = logs.length
  const activeUsersCount = users.length
  const sensitiveActionsCount = logs.filter((l) => ['DELETE', 'PATCH', 'PUT'].includes((l.action || '').toUpperCase())).length
  const lastActivityTime = logs.length > 0 && logs[0].created_at 
    ? new Date(logs[0].created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
    : '—'
  const lastActivityDate = logs.length > 0 && logs[0].created_at
    ? new Date(logs[0].created_at).toLocaleDateString('fr-FR')
    : ''

  // Pagination calculée
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage)

  const handleResetFilters = () => {
    setSearchTerm('')
    setFilterEntity('')
    setFilterUser('')
    setFilterAction('')
    setCurrentPage(1)
  }

  // Obtenir les initiales (ex: admin3 -> A3)
  const getInitials = (name) => {
    if (!name) return 'SYS'
    const parts = name.trim().split(' ')
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    return name.slice(0, 2).toUpperCase()
  }

  // Rendu des badges d'actions conformes au système de design
  const renderActionBadge = (action = '') => {
    const act = action.toUpperCase()
    let bgClass = 'bg-light text-secondary'
    let icon = 'bi-info-circle'

    if (act.includes('POST') || act.includes('CREATE')) {
      bgClass = 'bg-primary-subtle text-primary'
      icon = 'bi-plus-lg'
    } else if (act.includes('PATCH')) {
      bgClass = 'bg-info-subtle text-info'
      icon = 'bi-pencil'
    } else if (act.includes('UPDATE') || act.includes('PUT')) {
      bgClass = 'bg-success-subtle text-success'
      icon = 'bi-pencil-square'
    } else if (act.includes('DELETE')) {
      bgClass = 'bg-danger-subtle text-danger'
      icon = 'bi-trash'
    }

    return (
      <span 
        className={`d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill ${bgClass} gap-1`}
        style={{ fontSize: '12px', padding: '2px 10px', minWidth: '38px' }}
      >
        <i className={`bi ${icon}`}></i>
        <span>{act}</span>
      </span>
    )
  }

  // Style partagé pour garantir les mêmes dimensions à tous les sélecteurs
  const selectStyle = {
    fontSize: '0.875rem',
    height: 38,
    width: 195,
    minWidth: 195,
    paddingRight: '2.25rem'
  }

  return (
    /* 1. CONTENEUR PRINCIPAL & ARRIÈRE-PLAN */
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 2. EN-TÊTE DE LA PAGE (PAGE HEADER) */}
      <div className="mb-4">
        <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
          <i className="bi bi-shield-check text-primary"></i>
          Journal d'audit
        </h2>
        <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
          Consultez toutes les activités et actions effectuées dans le système.
        </p>
      </div>

      {/* 3. TABLEAU DE BORD / CARTES KPI (KPI DASHBOARD) */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          
          {/* Entrées Totales */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                style={{ width: 48, height: 48 }} 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-primary-subtle text-primary"
              >
                <i className="bi bi-file-earmark-text fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Entrées totales
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {totalEntries}
                </h3>
              </div>
            </div>
          </div>

          {/* Utilisateurs Actifs */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                style={{ width: 48, height: 48 }} 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success-subtle text-success"
              >
                <i className="bi bi-people fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Utilisateurs actifs
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {activeUsersCount}
                </h3>
              </div>
            </div>
          </div>

          {/* Actions Sensibles */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                style={{ width: 48, height: 48 }} 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-warning-subtle text-warning"
              >
                <i className="bi bi-shield-exclamation fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Actions sensibles
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {sensitiveActionsCount}
                </h3>
              </div>
            </div>
          </div>

          {/* Dernière Activité (Dernier bloc sans border-end) */}
          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div 
                style={{ width: 48, height: 48 }} 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-info-subtle text-info"
              >
                <i className="bi bi-clock-history fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Dernière activité
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {lastActivityTime}
                </h3>
                {lastActivityDate && (
                  <span style={{ color: '#6b7280', fontSize: '12px' }}>{lastActivityDate}</span>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 4. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        {/* Filtres contextuels avec dimensions uniformes */}
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select
            className="form-select form-select-sm rounded-3 bg-white border shadow-sm"
            value={filterEntity}
            onChange={(e) => { setFilterEntity(e.target.value); setCurrentPage(1); }}
            style={selectStyle}
          >
            <option value="">Toutes les entités</option>
            {entities.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>

          <select
            className="form-select form-select-sm rounded-3 bg-white border shadow-sm"
            value={filterUser}
            onChange={(e) => { setFilterUser(e.target.value); setCurrentPage(1); }}
            style={selectStyle}
          >
            <option value="">Tous les utilisateurs</option>
            {users.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>

          <select
            className="form-select form-select-sm rounded-3 bg-white border shadow-sm"
            value={filterAction}
            onChange={(e) => { setFilterAction(e.target.value); setCurrentPage(1); }}
            style={selectStyle}
          >
            <option value="">Toutes les actions</option>
            {actions.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          {(filterEntity || filterUser || filterAction || searchTerm) && (
            <button
              type="button"
              className="btn btn-sm rounded-3 px-3 fw-medium btn-white bg-white border text-secondary d-flex align-items-center gap-2"
              onClick={handleResetFilters}
              style={{ fontSize: '0.875rem', height: 38 }}
            >
              <i className="bi bi-arrow-counterclockwise"></i>
              Réinitialiser
            </button>
          )}
        </div>

        {/* Barre de recherche */}
        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            style={{ fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* 5. DESIGN ET TYPOGRAPHIE DES TABLEAUX */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        {/* En-tête de la carte */}
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
            <i className="bi bi-journal-text text-primary"></i>
            Historique des événements
          </h6>
        </div>

        {/* Corps de la carte et Tableau */}
        <div className="card-body p-3">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead>
                <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                  <th className="py-2 px-2">DATE & HEURE</th>
                  <th className="py-2 px-2">UTILISATEUR</th>
                  <th className="py-2 px-2">ACTION</th>
                  <th className="py-2 px-2">ENTITÉ</th>
                  <th className="py-2 px-2 text-center">DÉTAILS</th>
                  <th className="py-2 px-2">ADRESSE IP</th>
                  <th className="py-2 px-2 text-end">ACTIONS</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-secondary">
                      Chargement du journal d'audit...
                    </td>
                  </tr>
                ) : paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-secondary">
                      Aucun enregistrement trouvé.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => {
                    const username = log.user_username || log.user?.username || 'Système'
                    const initials = getInitials(username)
                    const dateStr = log.created_at ? new Date(log.created_at).toLocaleString('fr-FR') : '—'

                    return (
                      <tr key={log.id}>
                        {/* Colonne Principale (Nom / Date) */}
                        <td className="fw-bold text-dark px-2 py-3">
                          <div>{dateStr}</div>
                          <div style={{ color: '#6b7280', fontSize: '12px' }}>ID #{log.id}</div>
                        </td>

                        {/* Colonne Secondaire : Utilisateur */}
                        <td className="text-secondary px-2 py-3">
                          <div className="d-flex align-items-center gap-2">
                            <div 
                              className="rounded-circle d-flex align-items-center justify-content-center fw-bold bg-primary-subtle text-primary"
                              style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}
                            >
                              {initials}
                            </div>
                            <div>
                              <div className="fw-medium text-dark">{username}</div>
                            </div>
                          </div>
                        </td>

                        {/* Colonne Action avec Badges / Pill */}
                        <td className="text-secondary px-2 py-3">
                          {renderActionBadge(log.action)}
                        </td>

                        {/* Colonne Entité */}
                        <td className="text-secondary px-2 py-3">
                          <div className="fw-medium text-dark">{log.entity || '—'}</div>
                        </td>

                        {/* Bouton Voir les détails */}
                        <td className="text-secondary px-2 py-3 text-center">
                          <button
                            className="btn btn-sm btn-light border-0 fw-medium px-3 rounded-2"
                            onClick={() => setSelectedLog(log)}
                            style={{ backgroundColor: '#f0f9ff', color: '#0284c7', fontSize: '0.8rem' }}
                          >
                            Voir les détails
                          </button>
                        </td>

                        {/* Colonne IP */}
                        <td className="text-secondary px-2 py-3">
                          <span className="tabular-nums">{log.ip_address || '127.0.0.1'}</span>
                        </td>

                        {/* Actions */}
                        <td className="text-secondary px-2 py-3 text-end">
                          <button 
                            className="btn btn-link text-secondary p-0 shadow-none" 
                            onClick={() => setSelectedLog(log)}
                            title="Consulter"
                          >
                            <i className="bi bi-three-dots-vertical"></i>
                          </button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pied du tableau : Informations & Pagination */}
          <div className="pt-3 border-top d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 mt-2" style={{ fontSize: '0.875rem' }}>
            <div className="text-secondary">
              Affichage de <span className="fw-semibold text-dark">{filteredLogs.length > 0 ? startIndex + 1 : 0}</span> à <span className="fw-semibold text-dark">{Math.min(startIndex + itemsPerPage, filteredLogs.length)}</span> sur <span className="fw-semibold text-dark">{filteredLogs.length}</span> entrées
            </div>

            <div className="d-flex align-items-center gap-3">
              {/* Sélecteur du nombre d'éléments par page */}
              <select
                className="form-select form-select-sm rounded-2 bg-white border"
                value={itemsPerPage}
                onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                style={{ width: '70px', height: 32 }}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>

              {/* Navigation Pagination */}
              <div className="d-flex align-items-center gap-1">
                <button
                  className="btn btn-sm btn-white bg-white border px-2 py-1 rounded-2 text-secondary"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  <i className="bi bi-chevron-left"></i>
                </button>

                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`btn btn-sm rounded-3 px-3 fw-medium ${currentPage === page ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
                    onClick={() => setCurrentPage(page)}
                    style={{ fontSize: '0.875rem' }}
                  >
                    {page}
                  </button>
                ))}

                {totalPages > 5 && <span className="px-1 text-muted">...</span>}

                {totalPages > 5 && (
                  <button
                    className={`btn btn-sm rounded-3 px-3 fw-medium ${currentPage === totalPages ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
                    onClick={() => setCurrentPage(totalPages)}
                    style={{ fontSize: '0.875rem' }}
                  >
                    {totalPages}
                  </button>
                )}

                <button
                  className="btn btn-sm btn-white bg-white border px-2 py-1 rounded-2 text-secondary"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  <i className="bi bi-chevron-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODALE DÉTAILS D'ACTIVITÉ */}
      {selectedLog && (
        <div className="modal d-block show" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom pt-3 px-4 pb-3">
                <h5 className="modal-title fw-bold text-dark fs-6 d-flex align-items-center gap-2">
                  <i className="bi bi-info-circle text-primary"></i>
                  Détails de l'action
                </h5>
                <button type="button" className="btn-close shadow-none" onClick={() => setSelectedLog(null)}></button>
              </div>
              <div className="modal-body p-4" style={{ fontSize: '0.875rem' }}>
                <div className="mb-3">
                  <label className="text-muted small d-block mb-1">Utilisateur</label>
                  <div className="fw-semibold text-dark">{selectedLog.user_username || selectedLog.user?.username || 'Système'}</div>
                </div>
                <div className="mb-3">
                  <label className="text-muted small d-block mb-1">Action & Entité</label>
                  <div className="text-dark">
                    {renderActionBadge(selectedLog.action)} sur <code className="text-primary">{selectedLog.entity}</code>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="text-muted small d-block mb-1">Date & Heure</label>
                  <div className="text-dark fw-medium">{new Date(selectedLog.created_at).toLocaleString('fr-FR')}</div>
                </div>
                <div className="mb-3">
                  <label className="text-muted small d-block mb-1">Adresse IP</label>
                  <div className="text-dark tabular-nums">{selectedLog.ip_address || '127.0.0.1'}</div>
                </div>
                {selectedLog.details && (
                  <div className="mb-0">
                    <label className="text-muted small d-block mb-1">Payload / Détails</label>
                    <pre className="bg-light p-3 rounded-3 small text-break border mb-0" style={{ maxHeight: '180px', overflowY: 'auto' }}>
                      {JSON.stringify(selectedLog.details, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
              <div className="modal-footer border-top px-4 py-3">
                <button 
                  type="button" 
                  className="btn btn-sm btn-white bg-white border text-secondary rounded-3 px-3 fw-medium" 
                  onClick={() => setSelectedLog(null)}
                  style={{ fontSize: '0.875rem', height: 38 }}
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}