import Sidebar from './Sidebar'
import './AdminLayout.css'

const adminMenus = [
  { label: 'Dashboard', icon: 'bi bi-grid', path: '/admin/dashboard' },
  { label: "Vue d'ensemble", icon: 'bi-diagram-3', path: '/admin/partners-overview' },
  { label: 'Clients', icon: 'bi-people', path: '/admin/clients-overview' },
  { label: 'Agences', icon: 'bi-person-badge', path: '/admin/agencies-overview' },
  { label: 'Users', icon: 'bi-people', path: '/admin/users' },
  { label: 'Roles', icon: 'bi-shield-check', path: '/admin/roles' },
  { label: 'Permissions', icon: 'bi-key', path: '/admin/permissions' },
  { label: 'Paramètres de la société', icon: 'bi-building', path: '/admin/companies' },
  { label: "Journal d'audit", icon: 'bi-journal-text', path: '/admin/audit-logs' },
  { label: 'Port Space', icon: 'bi-map', path: '/admin/port-space' },
]

export default function AdminLayout({ children }) {
  return (
    <div className="app-layout">
      {/* Composant Sidebar (doit retourner un élément avec className="sidebar") */}
      <Sidebar menus={adminMenus} />
      
      {/* Contenu principal de la page */}
      <main className="app-content">
        <div className="app-content__inner">
          {children}
        </div>
      </main>
    </div>
  )
}