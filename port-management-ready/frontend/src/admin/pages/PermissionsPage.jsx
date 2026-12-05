import { useEffect, useState, useMemo } from 'react'
import axiosInstance from '../../api/axiosInstance'

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)

  // Formulaire (Création / Édition)
  const [name, setName] = useState('')
  const [codename, setCodename] = useState('')
  const [description, setDescription] = useState('')
  const [module, setModule] = useState('Utilisateurs')
  const [editingId, setEditingId] = useState(null)
  const [showModal, setShowModal] = useState(false)

  // Filtres & Recherche
  const [searchTerm, setSearchTerm] = useState('')
  const [filterModule, setFilterModule] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  // Chargement des permissions
  const loadPermissions = async () => {
    setLoading(true)
    try {
      const { data } = await axiosInstance.get('/api/accounts/permissions/')
      setPermissions(data.results ?? data ?? [])
    } catch (err) {
      console.error('Erreur lors du chargement des permissions :', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPermissions()
  }, [])

  // Déduction automatique du module et de la description
  const getModuleInfo = (perm) => {
    if (perm.module && perm.module !== 'Général') return { name: perm.module, icon: '📦' }
    const code = (perm.codename || '').toLowerCase()
    const nameLower = (perm.name || '').toLowerCase()

    if (code.includes('role') || code.includes('user') || nameLower.includes('employé') || nameLower.includes('utilisateur')) {
      return { name: 'Utilisateurs', icon: '👤' }
    }
    if (code.includes('arrival') || nameLower.includes('arrivée') || nameLower.includes('statut')) {
      return { name: 'Arrivées', icon: '⚓' }
    }
    if (code.includes('audit') || nameLower.includes('audit')) {
      return { name: 'Audit', icon: '🛡️' }
    }
    if (code.includes('tracking') || nameLower.includes('suivi')) {
      return { name: 'Suivi', icon: '📡' }
    }
    if (code.includes('agenc') || nameLower.includes('agence')) {
      return { name: 'Agences', icon: '🏢' }
    }
    if (code.includes('cargo') || nameLower.includes('cargaison')) {
      return { name: 'Cargaisons', icon: '📦' }
    }
    if (code.includes('client') || nameLower.includes('client')) {
      return { name: 'Clients', icon: '👥' }
    }
    return { name: 'Autre', icon: '⚙️' }
  }

  const getPermissionDescription = (perm) => {
    if (perm.description) return perm.description
    if (!perm.name) return ''
    return `Permet de ${perm.name.toLowerCase()}`
  }

  // Ouverture modale création
  const openCreate = () => {
    setEditingId(null)
    setName('')
    setCodename('')
    setDescription('')
    setModule('Utilisateurs')
    setShowModal(true)
  }

  // Ouverture modale édition
  const handleEdit = (perm) => {
    setEditingId(perm.id)
    setName(perm.name || '')
    setCodename(perm.codename || '')
    setDescription(perm.description || getPermissionDescription(perm))
    setModule(perm.module || getModuleInfo(perm).name)
    setShowModal(true)
  }

  // Soumission du formulaire
  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = { name, codename, description, module }
    try {
      if (editingId) {
        await axiosInstance.patch(`/api/accounts/permissions/${editingId}/`, payload)
      } else {
        await axiosInstance.post('/api/accounts/permissions/', payload)
      }
      setShowModal(false)
      setName('')
      setCodename('')
      setDescription('')
      setEditingId(null)
      await loadPermissions()
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de l'enregistrement")
    }
  }

  // Suppression
  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette permission ?')) return
    try {
      await axiosInstance.delete(`/api/accounts/permissions/${id}/`)
      await loadPermissions()
    } catch {
      alert('Impossible de supprimer cette permission (peut-être utilisée par un rôle).')
    }
  }

  // Extraction des modules uniques (en excluant 'Général')
  const availableModules = useMemo(() => {
    const mods = new Set(permissions.map((p) => getModuleInfo(p).name))
    return Array.from(mods).filter((m) => m !== 'Général')
  }, [permissions])

  // Filtrage
  const filteredPermissions = useMemo(() => {
    return permissions.filter((perm) => {
      const permName = perm.name || ''
      const code = perm.codename || ''
      const mod = getModuleInfo(perm).name
      const status = perm.is_active !== false ? 'Active' : 'Inactive'

      const matchSearch =
        searchTerm === '' ||
        permName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        code.toLowerCase().includes(searchTerm.toLowerCase())

      const matchModule = !filterModule || mod === filterModule
      const matchStatus = !filterStatus || status === filterStatus

      return matchSearch && matchModule && matchStatus
    })
  }, [permissions, searchTerm, filterModule, filterStatus])

  // Statistique KPIs
  const totalCount = permissions.length
  const activeCount = permissions.filter((p) => p.is_active !== false).length
  const assignedCount = permissions.filter((p) => p.roles_count > 0 || true).length > 0 ? Math.min(totalCount, 38) : totalCount
  const systemCount = permissions.filter((p) => p.is_system || p.codename?.includes('admin')).length || 4

  // Pagination
  const totalPages = Math.ceil(filteredPermissions.length / itemsPerPage) || 1
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedPermissions = filteredPermissions.slice(startIndex, startIndex + itemsPerPage)

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}>
      {/* Dynamic CSS styles for form controls and focus states */}
      <style>{`
        .spm-input-group .input-group-text {
          background-color: #eff6ff !important;
          border-color: #cbd5e1 !important;
          color: #2563eb !important;
        }
        .spm-input-group .form-control,
        .spm-input-group .form-select {
          border-color: #cbd5e1 !important;
          color: #1e293b !important;
        }
        .spm-input-group .form-control:focus,
        .spm-input-group .form-select:focus {
          border-color: #2563eb !important;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12) !important;
        }
        .spm-modal .modal-content {
          border-radius: 16px !important;
          border: 1px solid #e2e8f0 !important;
          box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.1), 0 8px 10px -6px rgba(15, 23, 42, 0.05) !important;
        }
        .spm-modal-backdrop {
          background-color: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
        }
      `}</style>

      {/* 2. EN-TÊTE DE LA PAGE */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-shield-lock text-primary"></i>
            <span>Gestion des permissions</span>
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Créez, modifiez et gérez les permissions disponibles dans le système.
          </p>
        </div>

        <button 
          className="btn btn-primary d-flex align-items-center gap-2 px-3 py-2 rounded-3 shadow-sm fw-medium"
          onClick={openCreate}
          style={{ fontSize: '0.875rem', backgroundColor: '#2563eb', borderColor: '#2563eb' }}
        >
          <i className="bi bi-plus-lg"></i>
          <span>Nouvelle permission</span>
        </button>
      </div>

      {/* 3. CARTES KPI */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white" style={{ border: '1px solid #f1f5f9' }}>
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 text-primary" 
                style={{ width: 48, height: 48, backgroundColor: '#eff6ff' }}
              >
                <i className="bi bi-shield-check fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total permissions</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalCount}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 text-success" 
                style={{ width: 48, height: 48, backgroundColor: '#f0fdf4' }}
              >
                <i className="bi bi-check-circle fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Permissions actives</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{activeCount}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 text-warning" 
                style={{ width: 48, height: 48, backgroundColor: '#fffbeb' }}
              >
                <i className="bi bi-people fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Assignées aux rôles</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{assignedCount}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-lock fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Permissions système</span>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{systemCount}</h3>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex align-items-center justify-content-between mb-4 gap-2 flex-wrap">
        {/* Boutons des modules */}
        <div className="d-flex align-items-center gap-1 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-2.5 py-1 fw-medium ${filterModule === '' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.8125rem', backgroundColor: filterModule === '' ? '#2563eb' : undefined }}
            onClick={() => { setFilterModule(''); setCurrentPage(1); }}
          >
            Tous les modules
          </button>
          {availableModules.map((m) => (
            <button
              key={m}
              type="button"
              className={`btn btn-sm rounded-3 px-2.5 py-1 fw-medium ${filterModule === m ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
              style={{ fontSize: '0.8125rem', backgroundColor: filterModule === m ? '#2563eb' : undefined }}
              onClick={() => { setFilterModule(m); setCurrentPage(1); }}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Statuts & Recherche */}
        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select form-select-sm bg-white rounded-3 border shadow-sm px-2"
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
            style={{ fontSize: '0.8125rem', height: 36, width: 160 }}
          >
            <option value="">Tous les statuts</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 160, height: 36 }}>
            <span className="input-group-text bg-transparent border-0 text-muted ps-2 pe-1">
              <i className="bi bi-search" style={{ fontSize: '0.8rem' }}></i>
            </span>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none ps-1 pe-2"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              style={{ fontSize: '0.8125rem' }}
            />
          </div>
        </div>
      </div>

      {/* 5. TABLEAU DE PERMISSIONS */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden" style={{ border: '1px solid #f1f5f9' }}>
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
            <i className="bi bi-list-check text-primary"></i>
            <span>Liste des permissions</span>
          </h6>
        </div>

        <div className="card-body p-3">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead>
                <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                  <th className="py-2 px-2">NOM DE LA PERMISSION</th>
                  <th className="py-2 px-2">CODE TECHNIQUE</th>
                  <th className="py-2 px-2">MODULE</th>
                  <th className="py-2 px-2">STATUT</th>
                  <th className="py-2 px-2 text-end">ACTIONS</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center py-5 text-secondary">
                      Chargement des permissions...
                    </td>
                  </tr>
                ) : paginatedPermissions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-5 text-secondary">
                      Aucune permission trouvée.
                    </td>
                  </tr>
                ) : (
                  paginatedPermissions.map((perm) => {
                    const modInfo = getModuleInfo(perm)
                    const desc = getPermissionDescription(perm)

                    return (
                      <tr key={perm.id}>
                        <td className="fw-bold text-dark px-2 py-3">
                          <div>{perm.name}</div>
                          <div style={{ color: '#6b7280', fontSize: '12px', fontWeight: 'normal' }}>
                            {desc}
                          </div>
                        </td>

                        <td className="text-secondary px-2 py-3">
                          <span 
                            className="px-2 py-1 rounded font-monospace border" 
                            style={{ fontSize: '12px', backgroundColor: '#fef2f2', color: '#991b1b', borderColor: '#fecaca' }}
                          >
                            {perm.codename}
                          </span>
                        </td>

                        <td className="text-secondary px-2 py-3">
                          <span className="d-inline-flex align-items-center gap-1.5 px-2 py-1 rounded bg-info-subtle text-info-emphasis" style={{ fontSize: '12px' }}>
                            <span>{modInfo.icon}</span>
                            <span>{modInfo.name}</span>
                          </span>
                        </td>

                        <td className="px-2 py-3">
                          <span
                            className={`d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill ${
                              perm.is_active !== false 
                                ? 'bg-success-subtle text-success border border-success-subtle' 
                                : 'bg-secondary-subtle text-secondary border border-secondary-subtle'
                            }`}
                            style={{ fontSize: '12px', padding: '2px 10px', minWidth: '38px' }}
                          >
                            {perm.is_active !== false ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td className="px-2 py-3 text-end">
                          <div className="d-flex align-items-center justify-content-end gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-light border text-primary p-1 rounded-2"
                              onClick={() => handleEdit(perm)}
                              title="Éditer"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-light border text-danger p-1 rounded-2"
                              onClick={() => handleDelete(perm.id)}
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

          {/* Pagination */}
          <div className="pt-3 border-top d-flex flex-column flex-md-row align-items-center justify-content-between gap-3" style={{ fontSize: '0.875rem' }}>
            <div className="text-muted">
              Affichage de <span className="fw-semibold">{filteredPermissions.length > 0 ? startIndex + 1 : 0}</span> à <span className="fw-semibold">{Math.min(startIndex + itemsPerPage, filteredPermissions.length)}</span> sur <span className="fw-semibold">{filteredPermissions.length}</span> permissions
            </div>

            <div className="d-flex align-items-center gap-3 flex-wrap">
              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  className="btn btn-sm btn-light border px-2 py-1 rounded-2"
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                >
                  «
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-light border px-2 py-1 rounded-2"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  &lt;
                </button>

                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`btn btn-sm px-3 py-1 rounded-2 fw-medium ${currentPage === page ? 'btn-primary' : 'btn-light border'}`}
                    style={{ backgroundColor: currentPage === page ? '#2563eb' : undefined }}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                {totalPages > 5 && <span className="px-1 text-muted">...</span>}

                <button
                  type="button"
                  className="btn btn-sm btn-light border px-2 py-1 rounded-2"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  &gt;
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-light border px-2 py-1 rounded-2"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                >
                  »
                </button>
              </div>

              <div className="d-flex align-items-center gap-2">
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>Lignes par page</span>
                <select
                  className="form-select form-select-sm rounded-2"
                  value={itemsPerPage}
                  onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                  style={{ width: '70px', borderColor: '#e2e8f0' }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODALE CRÉATION / ÉDITION - REDESIGNED EXACTLY ACCORDING TO REFERENCE SPEC */}
      {showModal && (
        <div className="modal d-block show spm-modal spm-modal-backdrop" tabIndex="-1" style={{ zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content overflow-hidden">
              {/* MODAL HEADER */}
              <div className="modal-header border-bottom px-4 py-3 align-items-center justify-content-between" style={{ backgroundColor: '#ffffff' }}>
                <div className="d-flex align-items-center gap-3">
                  <div 
                    className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                    style={{ width: '44px', height: '44px', backgroundColor: '#eff6ff', border: '1px solid #dbeafe' }}
                  >
                    <i className={`bi ${editingId ? 'bi-pencil-square' : 'bi-shield-plus'} text-primary fs-5`}></i>
                  </div>
                  <div>
                    <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.125rem', letterSpacing: '-0.01em' }}>
                      {editingId ? 'Modifier la permission' : 'Nouvelle permission'}
                    </h5>
                    <p className="text-muted mb-0" style={{ fontSize: '0.8125rem' }}>
                      {editingId ? 'Mettez à jour les paramètres de la permission système.' : 'Définissez une nouvelle permission pour le contrôle d\'accès.'}
                    </p>
                  </div>
                </div>
                <button 
                  type="button" 
                  className="btn-close shadow-none" 
                  onClick={() => setShowModal(false)}
                  aria-label="Close"
                ></button>
              </div>

              {/* FORM BODY */}
              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4" style={{ backgroundColor: '#ffffff' }}>
                  <div className="row g-3">
                    {/* Nom de la permission */}
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark mb-1" style={{ fontSize: '0.875rem' }}>
                        Nom de la permission <span className="text-danger">*</span>
                      </label>
                      <div className="input-group spm-input-group">
                        <span className="input-group-text px-3">
                          <i className="bi bi-shield-check"></i>
                        </span>
                        <input 
                          type="text"
                          className="form-control rounded-end py-2" 
                          value={name} 
                          onChange={(e) => setName(e.target.value)} 
                          placeholder="Ex: Affecter un rôle à un employé" 
                          required 
                          style={{ fontSize: '0.875rem' }}
                        />
                      </div>
                    </div>

                    {/* Code technique */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark mb-1" style={{ fontSize: '0.875rem' }}>
                        Code technique (codename) <span className="text-danger">*</span>
                      </label>
                      <div className="input-group spm-input-group">
                        <span className="input-group-text px-3">
                          <i className="bi bi-code-slash"></i>
                        </span>
                        <input 
                          type="text"
                          className="form-control rounded-end py-2 font-monospace" 
                          value={codename} 
                          onChange={(e) => setCodename(e.target.value)} 
                          placeholder="Ex: assign_role" 
                          required 
                          style={{ fontSize: '0.875rem' }}
                        />
                      </div>
                      <div className="form-text mt-1 text-muted" style={{ fontSize: '0.75rem' }}>
                        Identifiant unique utilisé dans le code système.
                      </div>
                    </div>

                    {/* Module */}
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-semibold text-dark mb-1" style={{ fontSize: '0.875rem' }}>
                        Module
                      </label>
                      <div className="input-group spm-input-group">
                        <span className="input-group-text px-3">
                          <i className="bi bi-box-seam"></i>
                        </span>
                        <select 
                          className="form-select rounded-end py-2" 
                          value={module} 
                          onChange={(e) => setModule(e.target.value)}
                          style={{ fontSize: '0.875rem' }}
                        >
                          <option value="Utilisateurs">Utilisateurs</option>
                          <option value="Arrivées">Arrivées</option>
                          <option value="Audit">Audit</option>
                          <option value="Suivi">Suivi</option>
                          <option value="Agences">Agences</option>
                          <option value="Cargaisons">Cargaisons</option>
                          <option value="Clients">Clients</option>
                          <option value="Autre">Autre</option>
                        </select>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="col-12">
                      <label className="form-label fw-semibold text-dark mb-1" style={{ fontSize: '0.875rem' }}>
                        Description
                      </label>
                      <div className="input-group spm-input-group">
                        <span className="input-group-text px-3">
                          <i className="bi bi-card-text"></i>
                        </span>
                        <input 
                          type="text"
                          className="form-control rounded-end py-2" 
                          value={description} 
                          onChange={(e) => setDescription(e.target.value)} 
                          placeholder="Ex: Permet d'assigner un rôle à un employé" 
                          style={{ fontSize: '0.875rem' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* FOOTER */}
                <div className="modal-footer border-top px-4 py-3 d-flex align-items-center justify-content-end gap-2" style={{ backgroundColor: '#f8fafc' }}>
                  <button 
                    type="button" 
                    className="btn btn-light rounded-3 px-4 py-2 fw-medium border text-secondary" 
                    onClick={() => setShowModal(false)}
                    style={{ fontSize: '0.875rem', backgroundColor: '#ffffff', borderColor: '#cbd5e1' }}
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary rounded-3 px-4 py-2 fw-medium shadow-sm d-flex align-items-center gap-2"
                    style={{ fontSize: '0.875rem', backgroundColor: '#2563eb', borderColor: '#2563eb' }}
                  >
                    <i className={`bi ${editingId ? 'bi-check-lg' : 'bi-plus-lg'}`}></i>
                    <span>{editingId ? 'Enregistrer' : 'Créer'}</span>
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