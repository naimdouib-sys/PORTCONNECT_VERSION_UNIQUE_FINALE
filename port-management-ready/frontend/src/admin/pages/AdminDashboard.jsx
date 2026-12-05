import { useState, useMemo, useEffect } from 'react'
import api from '../../api/axiosInstance'
import './AdminDashboard.css'

export default function AdminDashboard() {
  // -------------------------------------------------------------
  // ÉTAT DES NOTIFICATIONS
  // -------------------------------------------------------------
  const [notifications, setNotifications] = useState([])
  const [isNotifOpen, setIsNotifOpen] = useState(false)

  // Chargement des notifications depuis Django (Application Fleet)
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/monitoring/notifications/')
      setNotifications(res.data.results || res.data)
    } catch (err) {
      console.error('Erreur chargement notifications:', err)
    }
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.is_read).length
  }, [notifications])

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/api/monitoring/notifications/${id}/mark_as_read/`)
      setNotifications((previous) => previous.map((item) => item.id === id ? { ...item, is_read: true } : item))
    } catch (err) { console.error('Impossible de marquer la notification comme lue', err) }
  }

  const handleNotifClick = async (notif) => {
    if (!notif.is_read) {
      await handleMarkAsRead(notif.id)
    }

    if (notif.category === 'VESSEL' && notif.target_id) {
      setSearchQuery(notif.target_id)
      setIsNotifOpen(false)
    }
  }

  // Statistiques et conteneurs chargés depuis PostgreSQL, jamais des valeurs locales fictives.
  const [summary, setSummary] = useState(null)
  const [dashboardError, setDashboardError] = useState('')
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Tous')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({ vessel: '', cargo: '', bay: '', status: 'À quai' })

  const reloadSummary = async () => {
    try {
      const { data } = await api.get('/api/accounts/admin-stats/')
      setSummary(data)
      setDashboardError('')
    } catch (error) {
      setDashboardError(error.response?.data?.detail || 'Impossible de charger les indicateurs. Réessayez.')
    }
  }
  useEffect(() => { reloadSummary() }, [])

  const containers = summary?.recent_containers || []
  const totalShips = summary?.active_boats_count ?? 0
  const pendingCustoms = summary?.customs_pending_count ?? 0
  const activeCargo = summary?.cargo_count ?? 0
  const occupancy = summary?.berth_occupancy_percent ?? 0
  const storageCategories = summary?.container_categories || { dry: 0, reefer: 0, dangerous: 0 }
  const weekly = summary?.weekly_containers || []
  const maxWeekly = Math.max(1, ...weekly.map(item => item.count))
  const chartPoints = weekly.map((item, index) => `${Math.round(index * 500 / 6)},${Math.round(130 - item.count * 110 / maxWeekly)}`).join(' ')
  const chartLine = chartPoints ? `M ${chartPoints.replaceAll(' ', ' L ')}` : 'M 0,130 L 500,130'
  const chartArea = `${chartLine} L 500,150 L 0,150 Z`

  const filteredContainers = useMemo(() => containers.filter((item) => {
    const q = searchQuery.toLowerCase()
    return (!q || [item.id, item.vessel, item.cargo, item.bay].some(value => String(value || '').toLowerCase().includes(q))) &&
      (statusFilter === 'Tous' || item.status === statusFilter)
  }), [containers, searchQuery, statusFilter])

  const handleCreateContainer = async (e) => {
    e.preventDefault()
    if (saving) return
    setSaving(true)
    try {
      await api.post('/api/accounts/dashboard-containers/', formData)
      setFormData({ vessel: '', cargo: '', bay: '', status: 'À quai' })
      setIsModalOpen(false)
      await reloadSummary()
    } catch (error) {
      setDashboardError(error.response?.data?.detail || 'Enregistrement impossible. Vérifiez les champs.')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce conteneur ?')) return
    try {
      await api.delete(`/api/accounts/dashboard-containers/${id}/`)
      await reloadSummary()
    } catch (error) { setDashboardError(error.response?.data?.detail || 'Suppression impossible.') }
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'À quai': return 'status-badge status-blue'
      case 'En transit': return 'status-badge status-amber'
      case 'Dédouané': return 'status-badge status-green'
      case 'En attente de douane': return 'status-badge status-red'
      default: return 'status-badge'
    }
  }

  return (
    <div className="admin-main">
      {/* En-tête avec recherche en direct et icône de notification interactive */}
      <header className="admin-header">
        <div className="search-bar">
          <i className="bi bi-search"></i>
          <input 
            type="text" 
            placeholder="Rechercher par ID conteneur, navire, cargaison ou travée..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search" onClick={() => setSearchQuery('')}>&times;</button>
          )}
        </div>

        <div className="header-actions">
          {/* Conteneur du menu de notification */}
          <div className="notif-wrapper">
            <button 
              className="icon-btn" 
              title="Notifications"
              onClick={() => setIsNotifOpen(!isNotifOpen)}
            >
              <i className="bi bi-bell"></i>
              {unreadCount > 0 && <span className="notification-dot"></span>}
            </button>

            {/* Menu Déroulant des Notifications */}
            {isNotifOpen && (
              <div className="notif-dropdown">
                <div className="notif-header">
                  <h4>Notifications</h4>
                  {unreadCount > 0 && <span className="notif-badge-count">{unreadCount} nouvelles</span>}
                </div>

                {notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={`notif-item ${notif.is_read ? 'read' : 'unread'} ${notif.severity}`}
                    onClick={() => handleNotifClick(notif)}
                  >
                    <div className="notif-item-header">
                      {notif.category === 'VESSEL' ? (
                        <i className="bi bi-tsunami notif-icon vessel-icon"></i>
                      ) : (
                        <i className="bi bi-info-circle notif-icon"></i>
                      )}
                      <span className="notif-item-title">{notif.title}</span>
                    </div>
                    <div className="notif-item-message">{notif.message}</div>
                    <div className="notif-item-time">
                      {new Date(notif.created_at).toLocaleString('fr-FR')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Profil Admin */}
          <div className="user-profile">
            <div className="avatar">A</div>
            <div className="user-info">
              <span className="user-name">Administrateur</span>
              <span className="user-role">Gestionnaire du port</span>
            </div>
          </div>
        </div>
      </header>

      {/* Contenu principal du tableau de bord */}
      <main className="dashboard-content">
        {dashboardError && <div className="alert alert-danger" role="alert">{dashboardError} <button className="btn btn-sm btn-outline-danger ms-2" onClick={reloadSummary}>Réessayer</button></div>}
        {summary?.has_demo_containers && <div className="alert alert-warning py-2">Données de démonstration : les enregistrements DEMO ne représentent pas une activité réelle.</div>}
        <div className="page-header">
          <div>
            <h1 className="page-title">Tableau de bord Smart Port</h1>
            <p className="page-subtitle">Indicateurs calculés à partir des données enregistrées dans PostgreSQL.</p>
          </div>
          <button className="primary-action-btn" onClick={() => setIsModalOpen(true)}>
            <i className="bi bi-plus-lg"></i> Enregistrer un nouveau conteneur
          </button>
        </div>

        {/* KPIs dynamiques en direct */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon icon-blue"><i className="bi bi-tsunami"></i></div>
            <div className="kpi-data">
              <span className="kpi-label">Navires actifs</span>
              <h3 className="kpi-value">{totalShips}</h3>
              <span className="kpi-trend positive">Suivi en temps réel</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon icon-green"><i className="bi bi-box-seam-fill"></i></div>
            <div className="kpi-data">
              <span className="kpi-label">Occupation des quais</span>
              <h3 className="kpi-value">{occupancy}%</h3>
              <span className="kpi-trend neutral">Quais occupés / total</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon icon-amber"><i className="bi bi-truck"></i></div>
            <div className="kpi-data">
              <span className="kpi-label">Total des cargaisons</span>
              <h3 className="kpi-value">{activeCargo}</h3>
              <span className="kpi-trend positive">Enregistrées dans la base</span>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon icon-red"><i className="bi bi-shield-exclamation"></i></div>
            <div className="kpi-data">
              <span className="kpi-label">En attente de douane</span>
              <h3 className="kpi-value">{pendingCustoms}</h3>
              <span className="kpi-trend negative">{pendingCustoms > 0 ? 'Action requise' : 'Tout est réglé'}</span>
            </div>
          </div>
        </div>

        {/* Section des graphiques dynamiques */}
        <div className="charts-grid">
          <div className="card-panel chart-panel">
            <div className="panel-header">
              <div>
                <h3>Activité hebdomadaire des conteneurs</h3>
                <span className="panel-subtitle">Conteneurs enregistrés (7 derniers jours)</span>
              </div>
            </div>
            <div className="svg-chart-container">
              <svg viewBox="0 0 500 150" className="area-chart-svg">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d={chartArea} fill="url(#chartGradient)" />
                <path d={chartLine} fill="none" stroke="#2563eb" strokeWidth="3" />

              </svg>
              <div className="chart-labels">
                {weekly.map((item) => <span key={item.day}>{item.day}</span>)}
              </div>
            </div>
          </div>

          <div className="card-panel widget-panel">
            <div className="panel-header">
              <h3>Répartition des conteneurs enregistrés</h3>
            </div>
            <div className="storage-meter">
              <div className="storage-info">
                <span>Zone Conteneurs Dry (secs)</span>
                <span className="font-semibold">{storageCategories.dry}%</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${storageCategories.dry}%`, backgroundColor: '#2563eb' }}></div>
              </div>

              <div className="storage-info mt-3">
                <span>Zone Frigorifique (Reefer)</span>
                <span className="font-semibold">{storageCategories.reefer}%</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${storageCategories.reefer}%`, backgroundColor: '#10b981' }}></div>
              </div>

              <div className="storage-info mt-3">
                <span>Zone Marchandises Dangereuses</span>
                <span className="font-semibold">{storageCategories.dangerous}%</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill" style={{ width: `${storageCategories.dangerous}%`, backgroundColor: '#f59e0b' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Tableau filtrable */}
        <div className="card-panel table-panel mt-4">
          <div className="panel-header">
            <h3>Activité récente des conteneurs ({filteredContainers.length})</h3>
            <div className="filter-tabs">
              {['Tous', 'À quai', 'En transit', 'Dédouané', 'En attente de douane'].map(status => (
                <button 
                  key={status}
                  className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>ID Conteneur</th>
                  <th>Nom du navire</th>
                  <th>Description de la cargaison</th>
                  <th>Emplacement</th>
                  <th>Statut</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredContainers.length > 0 ? (
                  filteredContainers.map((op) => (
                    <tr key={op.id}>
                      <td className="font-semibold">{op.id}</td>
                      <td>{op.vessel}</td>
                      <td>{op.cargo}</td>
                      <td><span className="bay-tag">{op.bay}</span></td>
                      <td><span className={getStatusBadgeClass(op.status)}>{op.status}</span></td>
                      <td className="text-muted">{op.date}</td>
                      <td>
                        <button className="delete-btn" title="Supprimer" onClick={() => handleDelete(op.db_id)} disabled={!op.can_delete}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="empty-table-msg">Aucun enregistrement correspondant trouvé.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Formulaire modal Smart Port repensé */}
      {isModalOpen && (
        <div 
          className="modal-backdrop" 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1050,
            padding: '1rem'
          }}
        >
          <div 
            className="modal-card" 
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              width: '100%',
              maxWidth: '560px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden',
              border: '1px solid #e2e8f0'
            }}
          >
            {/* Header */}
            <div 
              className="modal-header" 
              style={{
                padding: '1.25rem 1.5rem',
                borderBottom: '1px solid #f1f5f9',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  flexShrink: 0
                }}>
                  <i className="bi bi-box-seam-fill"></i>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: '#0f172a', lineHeight: 1.3 }}>
                    Enregistrer un nouveau conteneur
                  </h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '0.8125rem', color: '#64748b' }}>
                    Saisissez les détails du conteneur et son emplacement
                  </p>
                </div>
              </div>
              <button 
                className="close-btn" 
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '1.125rem',
                  cursor: 'pointer',
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease'
                }}
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateContainer} className="modal-form" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                {/* Vessel Name */}
                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                    Nom du navire <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', borderRadius: '10px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                    <div style={{
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      padding: '0 0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRight: '1px solid #e2e8f0',
                      fontSize: '1rem'
                    }}>
                      <i className="bi bi-tsunami"></i>
                    </div>
                    <input 
                      type="text" 
                      placeholder="ex. Ever Given" 
                      value={formData.vessel}
                      onChange={(e) => setFormData({ ...formData, vessel: e.target.value })}
                      required
                      style={{
                        flex: 1,
                        border: 'none',
                        outline: 'none',
                        padding: '0.625rem 0.875rem',
                        fontSize: '0.875rem',
                        color: '#0f172a',
                        backgroundColor: '#ffffff'
                      }}
                    />
                  </div>
                </div>

                {/* Cargo Description */}
                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                  <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                    Description de la cargaison <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div style={{ display: 'flex', borderRadius: '10px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                    <div style={{
                      backgroundColor: '#eff6ff',
                      color: '#2563eb',
                      padding: '0 0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRight: '1px solid #e2e8f0',
                      fontSize: '1rem'
                    }}>
                      <i className="bi bi-box"></i>
                    </div>
                    <input 
                      type="text" 
                      placeholder="ex. Machines, Électronique" 
                      value={formData.cargo}
                      onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                      required
                      style={{
                        flex: 1,
                        border: 'none',
                        outline: 'none',
                        padding: '0.625rem 0.875rem',
                        fontSize: '0.875rem',
                        color: '#0f172a',
                        backgroundColor: '#ffffff'
                      }}
                    />
                  </div>
                </div>

                {/* Storage Bay & Status Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  {/* Storage Bay Allocation */}
                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                      Attribution de la travée <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <div style={{ display: 'flex', borderRadius: '10px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                      <div style={{
                        backgroundColor: '#eff6ff',
                        color: '#2563eb',
                        padding: '0 0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRight: '1px solid #e2e8f0',
                        fontSize: '1rem'
                      }}>
                        <i className="bi bi-geo-alt"></i>
                      </div>
                      <input 
                        type="text" 
                        placeholder="ex. Travée A-04" 
                        value={formData.bay}
                        onChange={(e) => setFormData({ ...formData, bay: e.target.value })}
                        required
                        style={{
                          flex: 1,
                          width: '100%',
                          border: 'none',
                          outline: 'none',
                          padding: '0.625rem 0.75rem',
                          fontSize: '0.875rem',
                          color: '#0f172a',
                          backgroundColor: '#ffffff'
                        }}
                      />
                    </div>
                  </div>

                  {/* Status */}
                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#334155' }}>
                      Statut
                    </label>
                    <div style={{ display: 'flex', borderRadius: '10px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                      <div style={{
                        backgroundColor: '#eff6ff',
                        color: '#2563eb',
                        padding: '0 0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRight: '1px solid #e2e8f0',
                        fontSize: '1rem'
                      }}>
                        <i className="bi bi-tag"></i>
                      </div>
                      <select 
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        style={{
                          flex: 1,
                          width: '100%',
                          border: 'none',
                          outline: 'none',
                          padding: '0.625rem 0.75rem',
                          fontSize: '0.875rem',
                          color: '#0f172a',
                          backgroundColor: '#ffffff',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="À quai">À quai</option>
                        <option value="En transit">En transit</option>
                        <option value="Dédouané">Dédouané</option>
                        <option value="En attente de douane">En attente de douane</option>
                      </select>
                    </div>
                  </div>
                </div>

              </div>

              {/* Bottom Separator & Actions */}
              <div 
                style={{
                  marginTop: '1.75rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '0.75rem'
                }}
              >
                <button 
                  type="button" 
                  className="secondary-btn" 
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    padding: '0.625rem 1.25rem',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: '#475569',
                    fontWeight: 500,
                    fontSize: '0.875rem',
                    cursor: 'pointer'
                  }}
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="primary-action-btn"
                  style={{
                    padding: '0.625rem 1.25rem',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#2563eb',
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(37, 99, 235, 0.2)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <i className="bi bi-check-lg"></i> Enregistrer le conteneur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}