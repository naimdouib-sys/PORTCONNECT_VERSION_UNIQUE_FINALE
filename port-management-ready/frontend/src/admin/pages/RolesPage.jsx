import { useEffect, useState, useMemo } from 'react'
import axiosInstance from '../../api/axiosInstance'

// Thèmes de couleurs alternés pour les rôles
const ROLE_THEMES = [
  {
    borderColor: '#7c3aed',
    iconBg: '#f3e8ff',
    iconColor: '#7c3aed',
    badgeBg: '#f3e8ff',
    badgeColor: '#6d28d9',
  },
  {
    borderColor: '#2563eb',
    iconBg: '#eff6ff',
    iconColor: '#2563eb',
    badgeBg: '#e0f2fe',
    badgeColor: '#0369a1',
  },
  {
    borderColor: '#059669',
    iconBg: '#ecfdf5',
    iconColor: '#059669',
    badgeBg: '#d1fae5',
    badgeColor: '#065f46',
  },
  {
    borderColor: '#ea580c',
    iconBg: '#fff7ed',
    iconColor: '#ea580c',
    badgeBg: '#ffedd5',
    badgeColor: '#9a3412',
  },
  {
    borderColor: '#0d9488',
    iconBg: '#f0fdfa',
    iconColor: '#0d9488',
    badgeBg: '#ccfbf1',
    badgeColor: '#115e59',
  },
  {
    borderColor: '#db2777',
    iconBg: '#fdf2f8',
    iconColor: '#db2777',
    badgeBg: '#fce7f3',
    badgeColor: '#9d174d',
  },
]

export default function RolesPage() {
  const [roles, setRoles] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)

  // Formulaire (Création / Édition)
  const [name, setName] = useState('')
  const [selectedPerms, setSelectedPerms] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [showModal, setShowModal] = useState(false)

  // Filtres et Recherche
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('')

  // Rôles dépliés pour voir toutes les permissions
  const [expandedRoles, setExpandedRoles] = useState({})

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const loadRoles = async () => {
    try {
      const { data } = await axiosInstance.get('/api/accounts/roles/')
      setRoles(data.results ?? data ?? [])
    } catch (err) {
      console.error('Erreur de chargement des rôles :', err)
    }
  }

  const loadPermissions = async () => {
    try {
      const { data } = await axiosInstance.get('/api/accounts/permissions/')
      setPermissions(data.results ?? data ?? [])
    } catch (err) {
      console.error('Erreur de chargement des permissions :', err)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      await Promise.all([loadRoles(), loadPermissions()])
      setLoading(false)
    }
    fetchData()
  }, [])

  const openCreate = () => {
    setEditingId(null)
    setName('')
    setSelectedPerms([])
    setShowModal(true)
  }

  const handleEdit = (role) => {
    setEditingId(role.id)
    setName(role.name || '')
    setSelectedPerms(role.permissions?.map((p) => p.id) || [])
    setShowModal(true)
  }

  const togglePerm = (permId) => {
    setSelectedPerms((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    )
  }

  const toggleSelectAll = () => {
    if (selectedPerms.length === permissions.length) {
      setSelectedPerms([])
    } else {
      setSelectedPerms(permissions.map((p) => p.id))
    }
  }

  const toggleExpandRole = (roleId) => {
    setExpandedRoles((prev) => ({ ...prev, [roleId]: !prev[roleId] }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = { name, permission_ids: selectedPerms }
    try {
      if (editingId) {
        await axiosInstance.patch(`/api/accounts/roles/${editingId}/`, payload)
      } else {
        await axiosInstance.post('/api/accounts/roles/', payload)
      }
      setShowModal(false)
      setName('')
      setSelectedPerms([])
      setEditingId(null)
      await loadRoles()
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de l'enregistrement")
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce rôle ?')) return
    try {
      await axiosInstance.delete(`/api/accounts/roles/${id}/`)
      await loadRoles()
    } catch {
      alert('Impossible de supprimer ce rôle.')
    }
  }

  // Filtrage des rôles
  const filteredRoles = useMemo(() => {
    return roles.filter((role) => {
      const matchSearch =
        searchTerm === '' ||
        role.name?.toLowerCase().includes(searchTerm.toLowerCase())
      const matchSelect = !filterRole || role.id.toString() === filterRole
      return matchSearch && matchSelect
    })
  }, [roles, searchTerm, filterRole])

  // Statistique KPIs
  const totalRolesCount = roles.length
  const totalPermissionsCount = permissions.length
  const totalAssignedUsers = roles.reduce(
    (acc, r) => acc + (r.users_count ?? r.users?.length ?? 0),
    0
  )
  const configuredRolesCount = roles.filter(
    (r) => (r.permissions?.length ?? 0) > 0
  ).length

  // Pagination
  const totalPages = Math.ceil(filteredRoles.length / itemsPerPage) || 1
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedRoles = filteredRoles.slice(startIndex, startIndex + itemsPerPage)

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>
      
      {/* Styles personnalisés pour focus bleu et finitions UI */}
      <style>{`
        .sp-input-group .input-group-text {
          background-color: #eff6ff !important;
          color: #2563eb !important;
          border-color: #cbd5e1 !important;
        }
        .sp-input-group .form-control, .sp-select {
          border-color: #cbd5e1 !important;
        }
        .sp-input-group .form-control:focus, .sp-select:focus {
          border-color: #2563eb !important;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15) !important;
        }
        .sp-perm-card {
          transition: all 0.15s ease-in-out;
          border: 1px solid #e2e8f0;
        }
        .sp-perm-card:hover {
          border-color: #93c5fd;
          background-color: #f8fafc;
        }
        .sp-perm-card.active {
          border-color: #2563eb !important;
          background-color: #eff6ff !important;
        }
        .sp-custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .sp-custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 4px;
        }
      `}</style>

      {/* EN-TÊTE DE LA PAGE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.65rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-shield-lock-fill text-primary"></i>
            <span>Gestion des rôles & permissions</span>
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Gérez les rôles et leurs autorisations d'accès dans le système Portuaire Intelligent.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-primary rounded-3 px-3.5 py-2 fw-medium d-flex align-items-center gap-2 shadow-sm"
            style={{ fontSize: '0.875rem', backgroundColor: '#2563eb', borderColor: '#2563eb' }}
            onClick={openCreate}
          >
            <i className="bi bi-plus-lg fs-6"></i>
            <span>Nouveau rôle</span>
          </button>
        </div>
      </div>

      {/* CARTES KPI / DASHBOARD */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48, backgroundColor: '#eff6ff', color: '#2563eb' }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 fs-5"
              >
                <i className="bi bi-shield-check"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total Rôles
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {totalRolesCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48, backgroundColor: '#ecfdf5', color: '#059669' }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 fs-5"
              >
                <i className="bi bi-key"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total Permissions
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {totalPermissionsCount}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#6d28d9' }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 fs-5"
              >
                <i className="bi bi-people"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Utilisateurs Assignés
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {totalAssignedUsers}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48, backgroundColor: '#e0f2fe', color: '#0369a1' }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 fs-5"
              >
                <i className="bi bi-sliders"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Rôles Configurés
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {configuredRolesCount}
                </h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              filterRole === '' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem', height: 38 }}
            onClick={() => {
              setFilterRole('')
              setCurrentPage(1)
            }}
          >
            Tous
          </button>

          <select
            className="form-select form-select-sm border bg-white rounded-3 text-secondary shadow-sm sp-select"
            style={{ fontSize: '0.875rem', height: 38, width: 'auto', minWidth: 160 }}
            value={filterRole}
            onChange={(e) => {
              setFilterRole(e.target.value)
              setCurrentPage(1)
            }}
          >
            <option value="">Tous les rôles</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm sp-input-group" style={{ width: 280, height: 38 }}>
          <span className="input-group-text border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Rechercher un rôle..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            style={{ fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* LISTE DES CARTES */}
      <div className="mb-4">
        {loading ? (
          <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center text-muted">
            <div className="spinner-border text-primary mx-auto mb-2" role="status"></div>
            Chargement des rôles et permissions...
          </div>
        ) : paginatedRoles.length === 0 ? (
          <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center text-muted">
            Aucun rôle trouvé.
          </div>
        ) : (
          paginatedRoles.map((role, idx) => {
            const theme = ROLE_THEMES[idx % ROLE_THEMES.length]
            const rolePerms = role.permissions || []
            const permCount = rolePerms.length
            const isExpanded = !!expandedRoles[role.id]
            const visiblePerms = isExpanded ? rolePerms : rolePerms.slice(0, 8)
            const hiddenCount = permCount - 8
            const usersCount = role.users_count ?? role.users?.length ?? 1

            return (
              <div
                key={role.id}
                className="card border-0 shadow-sm rounded-4 mb-3 bg-white position-relative overflow-hidden"
                style={{
                  borderLeft: `5px solid ${theme.borderColor}`,
                }}
              >
                <div className="card-body p-3 p-md-4">
                  <div className="row align-items-start align-items-md-center g-3">
                    
                    {/* INFO RÔLE (À GAUCHE) */}
                    <div className="col-lg-3 col-md-4">
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: '46px',
                            height: '46px',
                            backgroundColor: theme.iconBg,
                            color: theme.iconColor,
                            fontSize: '1.2rem',
                          }}
                        >
                          <i className="bi bi-gear-fill"></i>
                        </div>
                        <div>
                          <h5 className="fw-bold text-dark mb-1" style={{ fontSize: '1rem' }}>
                            {role.name}
                          </h5>
                          <div className="text-muted d-flex align-items-center gap-1" style={{ fontSize: '0.825rem' }}>
                            <i className="bi bi-person"></i>
                            <span>
                              {usersCount} {usersCount > 1 ? 'utilisateurs' : 'utilisateur'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* PERMISSIONS (AU CENTRE) */}
                    <div className="col-lg-7 col-md-6">
                      <div className="mb-2.5 fw-bold" style={{ fontSize: '0.85rem', color: theme.badgeColor }}>
                        Permissions ({permCount})
                      </div>

                      {permCount === 0 ? (
                        <span className="text-muted small italic">Aucune permission attribuée</span>
                      ) : (
                        <div className="d-flex flex-wrap align-items-center" style={{ gap: '8px 10px' }}>
                          {visiblePerms.map((perm) => (
                            <span
                              key={perm.id}
                              className="d-inline-flex align-items-center fw-medium rounded-pill"
                              style={{
                                fontSize: '0.78rem',
                                padding: '6px 14px',
                                gap: '6px',
                                backgroundColor: theme.badgeBg,
                                color: theme.badgeColor,
                              }}
                            >
                              <i className="bi bi-person-gear opacity-75" style={{ fontSize: '0.85rem' }}></i>
                              <span>{perm.name}</span>
                            </span>
                          ))}

                          {!isExpanded && hiddenCount > 0 && (
                            <button
                              className="btn btn-sm border-0 fw-bold rounded-pill"
                              onClick={() => toggleExpandRole(role.id)}
                              style={{
                                fontSize: '0.78rem',
                                padding: '6px 14px',
                                backgroundColor: theme.badgeBg,
                                color: theme.badgeColor,
                              }}
                            >
                              + {hiddenCount} autres
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* ACTIONS (À DROITE) */}
                    <div className="col-lg-2 col-md-2 text-end">
                      <div className="d-flex align-items-center justify-content-end gap-1">
                        <button
                          className="btn btn-sm rounded-3 p-2 border-0 text-primary bg-primary bg-opacity-10"
                          onClick={() => handleEdit(role)}
                          title="Éditer le rôle"
                        >
                          <i className="bi bi-pencil" style={{ fontSize: '0.9rem' }}></i>
                        </button>
                        <button
                          className="btn btn-sm rounded-3 p-2 border-0 text-danger bg-danger bg-opacity-10"
                          onClick={() => handleDelete(role.id)}
                          title="Supprimer le rôle"
                        >
                          <i className="bi bi-trash" style={{ fontSize: '0.9rem' }}></i>
                        </button>
                        {permCount > 8 && (
                          <button
                            className="btn btn-sm rounded-3 p-2 border-0 text-secondary bg-light"
                            onClick={() => toggleExpandRole(role.id)}
                            title={isExpanded ? 'Réduire' : 'Voir tout'}
                          >
                            <i className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`} style={{ fontSize: '0.9rem' }}></i>
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* PAGINATION */}
      <div className="card border-0 shadow-sm rounded-4 bg-white p-3 d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 text-secondary" style={{ fontSize: '0.8125rem' }}>
        <div className="text-muted" style={{ fontSize: '12px' }}>
          Affichage de <span className="fw-semibold text-dark">{filteredRoles.length > 0 ? startIndex + 1 : 0}</span> à{' '}
          <span className="fw-semibold text-dark">{Math.min(startIndex + itemsPerPage, filteredRoles.length)}</span> sur{' '}
          <span className="fw-semibold text-dark">{filteredRoles.length}</span> rôles
        </div>

        <div className="d-flex align-items-center gap-1">
          <button
            className="btn btn-sm btn-white bg-white border px-2 py-1 rounded-2 text-secondary"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            <i className="bi bi-chevron-left"></i>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              className={`btn btn-sm px-3 py-1 rounded-2 fw-medium ${
                currentPage === page ? 'btn-primary' : 'btn-white bg-white border text-secondary'
              }`}
              onClick={() => setCurrentPage(page)}
              style={{ fontSize: '0.8125rem' }}
            >
              {page}
            </button>
          ))}

          <button
            className="btn btn-sm btn-white bg-white border px-2 py-1 rounded-2 text-secondary"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>

      {/* MODALE DE CRÉATION / ÉDITION (DESIGN UI EXACT - SMART PORT MANAGEMENT) */}
      {showModal && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setShowModal(false)}
            style={{ zIndex: 1040, backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)' }}
          ></div>
          
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden bg-white">
                
                {/* MODAL HEADER */}
                <div className="modal-header border-bottom px-4 py-3 bg-white align-items-center">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{ width: 44, height: 44, backgroundColor: '#eff6ff', color: '#2563eb' }}
                    >
                      <i className="bi bi-shield-lock-fill fs-5"></i>
                    </div>
                    <div>
                      <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.125rem', letterSpacing: '-0.01em' }}>
                        {editingId ? 'Modifier le rôle' : 'Nouveau rôle'}
                      </h5>
                      <p className="text-muted small mb-0" style={{ fontSize: '0.8125rem' }}>
                        Définissez le nom du rôle et attribuez les permissions portuaires associées.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-close shadow-none ms-auto"
                    onClick={() => setShowModal(false)}
                    aria-label="Close"
                  ></button>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="modal-body p-4" style={{ backgroundColor: '#ffffff' }}>
                    
                    {/* NOM DU RÔLE */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark small mb-1">
                        Nom du rôle <span className="text-danger">*</span>
                      </label>
                      <div className="input-group sp-input-group rounded-3 overflow-hidden">
                        <span className="input-group-text border-end-0">
                          <i className="bi bi-shield-check fs-6"></i>
                        </span>
                        <input
                          type="text"
                          className="form-control border-start-0 ps-2"
                          style={{ fontSize: '0.875rem', height: 42 }}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ex: Administrateur Système, Responsable Financier..."
                          required
                        />
                      </div>
                    </div>

                    {/* SÉLECTION DES PERMISSIONS */}
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <label className="form-label fw-semibold text-dark small mb-0">
                          Permissions attribuées
                          <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary ms-2 fw-semibold" style={{ fontSize: '0.75rem' }}>
                            {selectedPerms.length} sélectionnée(s)
                          </span>
                        </label>

                        {permissions.length > 0 && (
                          <button
                            type="button"
                            className="btn btn-sm btn-link text-primary text-decoration-none p-0 fw-semibold d-flex align-items-center gap-1"
                            onClick={toggleSelectAll}
                            style={{ fontSize: '0.8125rem' }}
                          >
                            <i className={`bi bi-${selectedPerms.length === permissions.length ? 'dash-circle' : 'check-all'}`}></i>
                            {selectedPerms.length === permissions.length
                              ? 'Tout désélectionner'
                              : 'Tout sélectionner'}
                          </button>
                        )}
                      </div>

                      {permissions.length === 0 ? (
                        <div className="p-4 text-center text-muted bg-light rounded-3 border" style={{ fontSize: '0.875rem' }}>
                          Aucune permission disponible. Créez-en d'abord dans la page Permissions.
                        </div>
                      ) : (
                        <div
                          className="border rounded-3 p-3 bg-slate-50 sp-custom-scrollbar"
                          style={{ maxHeight: '320px', overflowY: 'auto', backgroundColor: '#f8fafc' }}
                        >
                          <div className="row g-2">
                            {permissions.map((perm) => {
                              const isChecked = selectedPerms.includes(perm.id)
                              return (
                                <div className="col-md-6" key={perm.id}>
                                  <div
                                    className={`p-2.5 rounded-3 d-flex align-items-start gap-2.5 cursor-pointer sp-perm-card ${
                                      isChecked ? 'active shadow-sm' : 'bg-white'
                                    }`}
                                    onClick={() => togglePerm(perm.id)}
                                    style={{ cursor: 'pointer', padding: '10px 12px' }}
                                  >
                                    <input
                                      className="form-check-input mt-1 cursor-pointer flex-shrink-0"
                                      type="checkbox"
                                      id={`perm-${perm.id}`}
                                      checked={isChecked}
                                      onChange={() => {}}
                                      style={{ cursor: 'pointer' }}
                                    />
                                    <label
                                      className="form-check-label cursor-pointer w-100 me-1"
                                      style={{ cursor: 'pointer', fontSize: '0.85rem' }}
                                    >
                                      <div className="fw-semibold text-dark mb-0.5" style={{ fontSize: '0.85rem', lineHeight: '1.2' }}>
                                        {perm.name}
                                      </div>
                                      <div className="font-monospace text-muted" style={{ fontSize: '0.725rem' }}>
                                        {perm.codename}
                                      </div>
                                    </label>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                  </div>

                  {/* MODAL FOOTER */}
                  <div className="modal-footer border-top px-4 py-3 bg-white d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-3 btn-sm px-4 fw-medium text-secondary"
                      onClick={() => setShowModal(false)}
                      style={{ height: 38, fontSize: '0.875rem', borderColor: '#cbd5e1' }}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary rounded-3 btn-sm px-4 fw-medium d-flex align-items-center gap-2 shadow-sm"
                      style={{ height: 38, fontSize: '0.875rem', backgroundColor: '#2563eb', borderColor: '#2563eb' }}
                    >
                      <i className={`bi bi-${editingId ? 'check-lg' : 'plus-lg'}`}></i>
                      <span>{editingId ? 'Enregistrer' : 'Créer'}</span>
                    </button>
                  </div>
                </form>

              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}