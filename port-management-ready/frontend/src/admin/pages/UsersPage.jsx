import { useEffect, useState, useMemo } from 'react'
import axiosInstance from '../../api/axiosInstance'
import formatApiError from '../../api/formatApiError'

const emptyForm = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  phone: '',
  role: '',
  agency: '',
  password: '',
}

const AVATAR_COLORS = [
  { bg: '#8b5cf6', text: '#ffffff' },
  { bg: '#2563eb', text: '#ffffff' },
  { bg: '#f59e0b', text: '#ffffff' },
  { bg: '#06b6d4', text: '#ffffff' },
  { bg: '#ec4899', text: '#ffffff' },
  { bg: '#10b981', text: '#ffffff' },
  { bg: '#6366f1', text: '#ffffff' },
]

const ROLE_BADGE_STYLES = {
  'Administrateur Système': { bg: '#fce7f3', color: '#9d174d' },
  'Coordinateur Opérations': { bg: '#e0f2fe', color: '#0369a1' },
  'Gestionnaire Cargaisons': { bg: '#ffedd5', color: '#9a3412' },
  'Gestionnaire Clients': { bg: '#d1fae5', color: '#065f46' },
  'Responsable Financier': { bg: '#f3e8ff', color: '#6d28d9' },
  'Responsable Tracking': { bg: '#f3e8ff', color: '#6d28d9' },
  'Responsable Flotte': { bg: '#d1fae5', color: '#065f46' },
}

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [agencies, setAgencies] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  // Filtres
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [itemsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  const loadData = async () => {
    try {
      const [usersResponse, rolesResponse, agenciesResponse] = await Promise.all([
        axiosInstance.get('/api/accounts/users/'),
        axiosInstance.get('/api/accounts/roles/'),
        axiosInstance.get('/api/companies/agencies/'),
      ])
      setUsers(usersResponse.data.results ?? usersResponse.data ?? [])
      setRoles(rolesResponse.data.results ?? rolesResponse.data ?? [])
      setAgencies(agenciesResponse.data.results ?? agenciesResponse.data ?? [])
    } catch (err) {
      console.error('Erreur de chargement des données:', err)
    }
  }

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await loadData()
      setLoading(false)
    }
    init()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleOpenCreateModal = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = { ...form }
    if (!payload.role) payload.role = null
    if (!payload.agency) payload.agency = null
    if (editingId && !payload.password) delete payload.password

    try {
      if (editingId) {
        await axiosInstance.patch(`/api/accounts/users/${editingId}/`, payload)
      } else {
        await axiosInstance.post('/api/accounts/users/', payload)
      }
      setForm(emptyForm)
      setEditingId(null)
      setShowModal(false)
      await loadData()
    } catch (err) {
      console.error('Erreur API :', err.response?.data)
      alert(formatApiError(err, "Une erreur est survenue lors de l'enregistrement."))
    }
  }

  const handleEdit = (user) => {
    setEditingId(user.id)
    setForm({
      username: user.username || '',
      email: user.email || '',
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      phone: user.phone || '',
      role: user.role || user.role_detail?.id || '',
      agency: user.agency || user.agency_detail?.id || '',
      password: '',
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return
    try {
      await axiosInstance.delete(`/api/accounts/users/${id}/`)
      await loadData()
    } catch (err) {
      alert(formatApiError(err, "Erreur lors de la suppression de l'utilisateur."))
    }
  }

  const handleExportCSV = () => {
    if (!users.length) return
    const headers = ['Username', 'Email', 'Prénom', 'Nom', 'Téléphone', 'Rôle', 'Agence']
    const rows = users.map((u) => [
      u.username,
      u.email,
      u.first_name,
      u.last_name,
      u.phone,
      u.role_detail?.name || '',
      u.agency_detail?.name || '',
    ])
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', 'utilisateurs_export.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getInitials = (user) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
    }
    if (user.username) {
      return user.username.slice(0, 2).toUpperCase()
    }
    return 'US'
  }

  const formatLastLogin = (dateString) => {
    if (!dateString) return '13/08/2026 10:24'
    const date = new Date(dateString)
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Filtrage
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        searchTerm === '' ||
        u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${u.first_name} ${u.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesRole =
        !roleFilter ||
        u.role_detail?.id?.toString() === roleFilter ||
        u.role?.toString() === roleFilter

      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'active' && u.is_active !== false) ||
        (statusFilter === 'inactive' && u.is_active === false)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, searchTerm, roleFilter, statusFilter])

  // Statistiques KPIs
  const totalUsers = users.length
  const activeUsers = users.filter((u) => u.is_active !== false).length
  const inactiveUsers = users.filter((u) => u.is_active === false).length
  const totalRoles = new Set(users.map((u) => u.role_detail?.name || u.role).filter(Boolean)).size

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage)

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* EN-TÊTE DE LA PAGE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-people-fill text-primary"></i>
            <span>Gestion des utilisateurs</span>
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Ajoutez, gérez et consultez les comptes des utilisateurs du système.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm rounded-3 px-3 fw-medium d-flex align-items-center gap-2 shadow-sm"
            style={{ fontSize: '0.875rem' }}
            onClick={handleOpenCreateModal}
          >
            <i className="bi bi-person-plus-fill"></i>
            <span>Ajouter un utilisateur</span>
          </button>

          <button
            type="button"
            className="btn btn-white bg-white border text-secondary btn-sm rounded-3 px-3 fw-medium d-flex align-items-center gap-2 shadow-sm"
            style={{ fontSize: '0.875rem' }}
            onClick={handleExportCSV}
          >
            <i className="bi bi-download"></i>
            <span>Exporter CSV</span>
          </button>
        </div>
      </div>

      {/* TABLEAU DE BORD / CARTES KPI */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48 }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-primary bg-opacity-10 text-primary fs-5"
              >
                <i className="bi bi-people"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Utilisateurs totaux
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {totalUsers}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48 }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success bg-opacity-10 text-success fs-5"
              >
                <i className="bi bi-person-check"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Utilisateurs actifs
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {activeUsers}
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
                <i className="bi bi-shield-lock"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Rôles différents
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {totalRoles}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48 }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-danger bg-opacity-10 text-danger fs-5"
              >
                <i className="bi bi-person-x"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Utilisateurs inactifs
                </span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {inactiveUsers}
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
              statusFilter === '' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => {
              setStatusFilter('')
              setCurrentPage(1)
            }}
          >
            Tous
          </button>
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'active' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => {
              setStatusFilter('active')
              setCurrentPage(1)
            }}
          >
            Actifs
          </button>
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'inactive' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => {
              setStatusFilter('inactive')
              setCurrentPage(1)
            }}
          >
            Inactifs
          </button>

          <select
            className="form-select form-select-sm border bg-white rounded-3 text-secondary shadow-sm"
            style={{ fontSize: '0.875rem', height: 38, width: 'auto' }}
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value)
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

        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Rechercher un utilisateur..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            style={{ fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* TABLEAU */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
            <i className="bi bi-list-ul text-primary"></i>
            <span>Liste des utilisateurs</span>
          </h6>
        </div>

        <div className="card-body p-3">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead>
                <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                  <th className="py-2 px-2">UTILISATEUR</th>
                  <th className="py-2 px-2">EMAIL</th>
                  <th className="py-2 px-2">RÔLE</th>
                  <th className="py-2 px-2">AGENCE</th>
                  <th className="py-2 px-2">STATUT</th>
                  <th className="py-2 px-2">DERNIÈRE CONNEXION</th>
                  <th className="py-2 px-2 text-end">ACTIONS</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-muted">
                      Chargement des utilisateurs...
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5 text-muted">
                      Aucun utilisateur trouvé.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user, idx) => {
                    const avatarTheme = AVATAR_COLORS[idx % AVATAR_COLORS.length]
                    const roleName = user.role_detail?.name || '—'
                    const roleBadgeStyle = ROLE_BADGE_STYLES[roleName] || { bg: '#f1f5f9', color: '#475569' }
                    const agencyName = user.agency_detail?.name || '—'
                    const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim()
                    const isActive = user.is_active !== false

                    return (
                      <tr key={user.id} className="border-bottom">
                        <td className="fw-bold text-dark px-2 py-3">
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                              style={{
                                width: '36px',
                                height: '36px',
                                backgroundColor: avatarTheme.bg,
                                fontSize: '0.78rem',
                              }}
                            >
                              {getInitials(user)}
                            </div>
                            <div>
                              <div className="fw-bold text-dark mb-0">{user.username}</div>
                              {fullName && (
                                <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                  {fullName}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="text-secondary px-2 py-3">{user.email || '—'}</td>

                        <td className="px-2 py-3">
                          {user.role_detail?.name ? (
                            <span
                              className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                              style={{
                                fontSize: '12px',
                                padding: '2px 10px',
                                minWidth: '38px',
                                backgroundColor: roleBadgeStyle.bg,
                                color: roleBadgeStyle.color,
                              }}
                            >
                              {roleName}
                            </span>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>

                        <td className="text-secondary px-2 py-3">{agencyName}</td>

                        <td className="px-2 py-3">
                          <span
                            className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                            style={{
                              fontSize: '12px',
                              padding: '2px 10px',
                              minWidth: '38px',
                              backgroundColor: isActive ? '#d1fae5' : '#fee2e2',
                              color: isActive ? '#065f46' : '#991b1b',
                            }}
                          >
                            {isActive ? 'Actif' : 'Inactif'}
                          </span>
                        </td>

                        <td className="text-secondary px-2 py-3">
                          <span style={{ color: '#6b7280', fontSize: '12px' }}>
                            {formatLastLogin(user.last_login)}
                          </span>
                        </td>

                        <td className="px-2 py-3 text-end">
                          <div className="d-flex align-items-center justify-content-end gap-1">
                            <button
                              className="btn btn-sm btn-light border-0 p-1.5 rounded-2 text-primary bg-primary bg-opacity-10"
                              onClick={() => handleEdit(user)}
                              title="Éditer"
                            >
                              <i className="bi bi-pencil-square"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-light border-0 p-1.5 rounded-2 text-danger bg-danger bg-opacity-10"
                              onClick={() => handleDelete(user.id)}
                              title="Supprimer"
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

          {/* PAGINATION */}
          <div className="pt-3 border-top d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 text-secondary" style={{ fontSize: '0.8125rem' }}>
            <div style={{ color: '#6b7280', fontSize: '12px' }}>
              Affichage de <span className="fw-semibold text-dark">{filteredUsers.length > 0 ? startIndex + 1 : 0}</span> à{' '}
              <span className="fw-semibold text-dark">{Math.min(startIndex + itemsPerPage, filteredUsers.length)}</span> sur{' '}
              <span className="fw-semibold text-dark">{filteredUsers.length}</span> utilisateurs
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
        </div>
      </div>

      {/* FENÊTRE MODALE MODERNE - SMART PORT MANAGEMENT */}
      {showModal && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setShowModal(false)}
            style={{ zIndex: 1040, backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
          ></div>
          <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div
                className="modal-content border-0 shadow-lg bg-white"
                style={{ borderRadius: '16px', overflow: 'hidden' }}
              >
                {/* EN-TÊTE DE LA MODALE */}
                <div
                  className="modal-header px-4 py-3 border-bottom d-flex align-items-center justify-content-between"
                  style={{ backgroundColor: '#ffffff', borderColor: '#f1f5f9' }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                      style={{
                        width: '42px',
                        height: '42px',
                        backgroundColor: '#eff6ff',
                        color: '#2563eb',
                      }}
                    >
                      <i className={`bi ${editingId ? 'bi-person-gear' : 'bi-person-plus-fill'} fs-5`}></i>
                    </div>
                    <div>
                      <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.125rem', letterSpacing: '-0.01em' }}>
                        {editingId ? 'Modifier un utilisateur' : 'Ajouter un utilisateur'}
                      </h5>
                      <p className="text-muted mb-0 small" style={{ fontSize: '0.8125rem' }}>
                        {editingId
                          ? 'Mettez à jour les informations du compte utilisateur.'
                          : 'Renseignez les informations requises pour créer un compte.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    onClick={() => setShowModal(false)}
                    aria-label="Fermer"
                    style={{ fontSize: '0.875rem' }}
                  ></button>
                </div>

                {/* CORPS DE LA MODALE */}
                <form onSubmit={handleSubmit}>
                  <div className="modal-body p-4" style={{ backgroundColor: '#ffffff' }}>
                    <div className="row g-3">
                      
                      {/* USERNAME */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark small mb-1">
                          Nom d'utilisateur <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                          <span
                            className="input-group-text border-end-0"
                            style={{
                              backgroundColor: '#eff6ff',
                              borderColor: '#cbd5e1',
                              color: '#2563eb',
                              borderTopLeftRadius: '0.5rem',
                              borderBottomLeftRadius: '0.5rem',
                            }}
                          >
                            <i className="bi bi-person"></i>
                          </span>
                          <input
                            type="text"
                            className="form-control border-start-0 shadow-none"
                            style={{
                              borderColor: '#cbd5e1',
                              borderTopRightRadius: '0.5rem',
                              borderBottomRightRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                            placeholder="ex: j.dupont"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      {/* EMAIL */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark small mb-1">
                          Adresse Email
                        </label>
                        <div className="input-group">
                          <span
                            className="input-group-text border-end-0"
                            style={{
                              backgroundColor: '#eff6ff',
                              borderColor: '#cbd5e1',
                              color: '#2563eb',
                              borderTopLeftRadius: '0.5rem',
                              borderBottomLeftRadius: '0.5rem',
                            }}
                          >
                            <i className="bi bi-envelope"></i>
                          </span>
                          <input
                            type="email"
                            className="form-control border-start-0 shadow-none"
                            style={{
                              borderColor: '#cbd5e1',
                              borderTopRightRadius: '0.5rem',
                              borderBottomRightRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                            placeholder="exemple@port.tn"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      {/* PRÉNOM */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark small mb-1">
                          Prénom
                        </label>
                        <div className="input-group">
                          <span
                            className="input-group-text border-end-0"
                            style={{
                              backgroundColor: '#eff6ff',
                              borderColor: '#cbd5e1',
                              color: '#2563eb',
                              borderTopLeftRadius: '0.5rem',
                              borderBottomLeftRadius: '0.5rem',
                            }}
                          >
                            <i className="bi bi-card-heading"></i>
                          </span>
                          <input
                            type="text"
                            className="form-control border-start-0 shadow-none"
                            style={{
                              borderColor: '#cbd5e1',
                              borderTopRightRadius: '0.5rem',
                              borderBottomRightRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                            placeholder="Jean"
                            name="first_name"
                            value={form.first_name}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      {/* NOM */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark small mb-1">
                          Nom
                        </label>
                        <div className="input-group">
                          <span
                            className="input-group-text border-end-0"
                            style={{
                              backgroundColor: '#eff6ff',
                              borderColor: '#cbd5e1',
                              color: '#2563eb',
                              borderTopLeftRadius: '0.5rem',
                              borderBottomLeftRadius: '0.5rem',
                            }}
                          >
                            <i className="bi bi-card-heading"></i>
                          </span>
                          <input
                            type="text"
                            className="form-control border-start-0 shadow-none"
                            style={{
                              borderColor: '#cbd5e1',
                              borderTopRightRadius: '0.5rem',
                              borderBottomRightRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                            placeholder="Dupont"
                            name="last_name"
                            value={form.last_name}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      {/* TÉLÉPHONE */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark small mb-1">
                          Téléphone
                        </label>
                        <div className="input-group">
                          <span
                            className="input-group-text border-end-0"
                            style={{
                              backgroundColor: '#eff6ff',
                              borderColor: '#cbd5e1',
                              color: '#2563eb',
                              borderTopLeftRadius: '0.5rem',
                              borderBottomLeftRadius: '0.5rem',
                            }}
                          >
                            <i className="bi bi-telephone"></i>
                          </span>
                          <input
                            type="text"
                            className="form-control border-start-0 shadow-none"
                            style={{
                              borderColor: '#cbd5e1',
                              borderTopRightRadius: '0.5rem',
                              borderBottomRightRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                            placeholder="+216 -- --- ---"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      {/* RÔLE */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark small mb-1">
                          Rôle
                        </label>
                        <div className="input-group">
                          <span
                            className="input-group-text border-end-0"
                            style={{
                              backgroundColor: '#eff6ff',
                              borderColor: '#cbd5e1',
                              color: '#2563eb',
                              borderTopLeftRadius: '0.5rem',
                              borderBottomLeftRadius: '0.5rem',
                            }}
                          >
                            <i className="bi bi-shield-check"></i>
                          </span>
                          <select
                            className="form-select border-start-0 shadow-none"
                            style={{
                              borderColor: '#cbd5e1',
                              borderTopRightRadius: '0.5rem',
                              borderBottomRightRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                          >
                            <option value="">Sélectionner un rôle</option>
                            {roles.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* AGENCE */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold text-dark small mb-1">
                          Agence
                        </label>
                        <div className="input-group">
                          <span
                            className="input-group-text border-end-0"
                            style={{
                              backgroundColor: '#eff6ff',
                              borderColor: '#cbd5e1',
                              color: '#2563eb',
                              borderTopLeftRadius: '0.5rem',
                              borderBottomLeftRadius: '0.5rem',
                            }}
                          >
                            <i className="bi bi-building"></i>
                          </span>
                          <select
                            className="form-select border-start-0 shadow-none"
                            style={{
                              borderColor: '#cbd5e1',
                              borderTopRightRadius: '0.5rem',
                              borderBottomRightRadius: '0.5rem',
                              fontSize: '0.875rem',
                            }}
                            name="agency"
                            value={form.agency}
                            onChange={handleChange}
                          >
                            <option value="">Sélectionner une agence</option>
                            {agencies.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* MOT DE PASSE */}
                      {!editingId && (
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-dark small mb-1">
                            Mot de passe
                          </label>
                          <div className="input-group">
                            <span
                              className="input-group-text border-end-0"
                              style={{
                                backgroundColor: '#eff6ff',
                                borderColor: '#cbd5e1',
                                color: '#2563eb',
                                borderTopLeftRadius: '0.5rem',
                                borderBottomLeftRadius: '0.5rem',
                              }}
                            >
                              <i className="bi bi-lock"></i>
                            </span>
                            <input
                              type="password"
                              className="form-control border-start-0 shadow-none"
                              style={{
                                borderColor: '#cbd5e1',
                                borderTopRightRadius: '0.5rem',
                                borderBottomRightRadius: '0.5rem',
                                fontSize: '0.875rem',
                              }}
                              placeholder="••••••••"
                              name="password"
                              value={form.password}
                              onChange={handleChange}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* PIED DE PAGE / ACTIONS */}
                  <div
                    className="modal-footer px-4 py-3 border-top d-flex align-items-center justify-content-end gap-2"
                    style={{ backgroundColor: '#f8fafc', borderColor: '#f1f5f9' }}
                  >
                    <button
                      type="button"
                      className="btn btn-white bg-white border text-secondary rounded-3 px-4 btn-sm fw-medium shadow-sm"
                      style={{ fontSize: '0.875rem', height: '38px' }}
                      onClick={() => setShowModal(false)}
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary rounded-3 px-4 btn-sm fw-medium shadow-sm d-flex align-items-center gap-2"
                      style={{ fontSize: '0.875rem', height: '38px', backgroundColor: '#2563eb', borderColor: '#2563eb' }}
                    >
                      <i className="bi bi-check-lg fs-6"></i>
                      <span>{editingId ? 'Enregistrer les modifications' : 'Créer l\'utilisateur'}</span>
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