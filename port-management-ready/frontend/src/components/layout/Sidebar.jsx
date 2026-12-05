import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { fetchCompany } from '../../features/company/companySlice'
import { logout } from '../../features/auth/authSlice'
import axiosInstance from '../../api/axiosInstance'
import './Sidebar.css'

// Icône SVG de navire
const ShipIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ minWidth: '20px', flexShrink: 0 }}
  >
    <path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
    <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 6" />
    <path d="M12 10V4" />
    <path d="M12 4L17 7H12" />
  </svg>
)

const defaultEmployeeMenus = [
  { label: 'Dashboard', path: '/employee/dashboard', icon: 'bi bi-grid' },
  { label: 'Ports', path: '/employee/ports', icon: 'bi bi-geo-alt' },
  { label: 'Voyages', path: '/employee/voyages', icon: 'bi-ship' },
  { label: 'Arrivées', path: '/employee/arrivals', icon: 'bi-download' },
  { label: 'Flotte / Bateaux', path: '/employee/fleet', icon: 'bi-ship' },
  { label: 'Suivi (Tracking)', path: '/employee/tracking', icon: 'bi-crosshair' },
  { label: 'Clients', path: '/employee/clients', icon: 'bi-person-badge' },
  { label: 'Ma Société', path: '/employee/agencies', icon: 'bi-buildings' },
  { label: 'Produits / Cargaison', path: '/employee/cargo', icon: 'bi-box-seam' },
  { label: 'Produits', path: '/employee/products', icon: 'bi-boxes' },
  { label: 'Maintenances', path: '/employee/maintenances', icon: 'bi-tools' },
  { label: 'Port Space', path: '/employee/port-space', icon: 'bi-map' },
  { label: 'Partenaires', path: '/employee/partners', icon: 'bi-people' },
]

export default function Sidebar({ menus }) {
  const dispatch = useDispatch()
  const location = useLocation()
  
  const { user } = useSelector((state) => state.auth || {})
  const { company } = useSelector((state) => state.company || {})

  // Chargement des données de la société si elles ne sont pas encore présentes dans Redux
  useEffect(() => {
    if (!company) {
      dispatch(fetchCompany())
    }
  }, [dispatch, company])

  const itemsToRender = menus ?? defaultEmployeeMenus

  const handleLogout = async () => {
    const refresh = localStorage.getItem('refresh_token')
    try {
      if (refresh) await axiosInstance.post('/api/auth/logout/', { refresh })
    } catch { /* Invalid/revoked token; still log out locally. */ }
    dispatch(logout())
    sessionStorage.removeItem('portmgmt_session')
    window.location.href = '/login'
  }

  // Helper pour afficher l'icône appropriée
  const renderIcon = (item) => {
    if (item.isCustomIcon && item.CustomIcon) {
      return <item.CustomIcon />
    }
    if (item.icon === 'bi-ship') {
      return <ShipIcon />
    }
    return <i className={`bi ${item.icon}`}></i>
  }

  return (
    <aside className="sidebar">
      {/* Header / Logo dynamique */}
      <Link to="/dashboard" className="sidebar-head text-decoration-none">
        {company?.logo ? (
          <img
            src={company.logo}
            alt={company?.name || 'Logo société'}
            className="rounded-3 object-fit-cover sidebar-logo"
            style={{ width: '36px', height: '36px', flexShrink: 0 }}
          />
        ) : (
          <div className="bg-primary rounded-3 d-flex align-items-center justify-content-center fw-bold text-white sidebar-logo">
            <i className="bi bi-shield-check" style={{ fontSize: '1.1rem' }}></i>
          </div>
        )}
        <h3 className="sidebar-title text-truncate">
          {company?.name || 'Brocode'}
        </h3>
      </Link>

      {/* Navigation */}
      <nav className="sidebar-links">
        {itemsToRender.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`)
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <div className="sidebar-icon">
                {renderIcon(item)}
              </div>
              <span className="sidebar-text">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Footer & Profil */}
      <div className="sidebar-footer">
        <Link
          to="/profile"
          className={`sidebar-item ${location.pathname.includes('/profile') ? 'active' : ''}`}
        >
          <div className="sidebar-icon">
            <i className="bi bi-person-circle"></i>
          </div>
          <span className="sidebar-text">Mon Profil</span>
        </Link>

        <button onClick={handleLogout} className="sidebar-item logout-item">
          <div className="sidebar-icon">
            <i className="bi bi-box-arrow-right"></i>
          </div>
          <span className="sidebar-text">Déconnexion</span>
        </button>

        {/* Profile Card */}
        <div className="sidebar-role d-flex align-items-center gap-2">
          <img
            src={user?.avatar || user?.photo || 'https://via.placeholder.com/32'}
            alt="Avatar"
            className="rounded-circle border border-primary object-fit-cover"
            style={{ width: '28px', height: '28px', flexShrink: 0 }}
            onError={(e) => {
              e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user?.username || 'User')
            }}
          />
          <div className="sidebar-text text-truncate">
            <div className="fw-semibold text-white" style={{ fontSize: '0.8rem' }}>
              {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username || 'Utilisateur'}
            </div>
            <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>
              {user?.role || 'Utilisateur'}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}