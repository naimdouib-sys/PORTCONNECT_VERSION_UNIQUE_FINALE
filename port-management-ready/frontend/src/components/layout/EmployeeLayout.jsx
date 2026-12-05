import { useSelector } from 'react-redux'
import Sidebar from './Sidebar'
import { Outlet } from 'react-router-dom'
const employeeMenus = [
  { label: 'Dashboard', icon: 'bi bi-grid', path: '/employee/dashboard' },
  { label: 'Ports', icon: 'bi-geo-alt', path: '/employee/ports', permissionCodes: ['view_ports'] },
  { label: 'Voyages', icon: 'bi-ship', path: '/employee/voyages', permissionCodes: ['view_voyages'] },
  { label: 'Arrivals', icon: 'bi-download', path: '/employee/arrivals', permissionCodes: ['view_arrivals'] },
  { label: 'Fleet', icon: 'bi-ship', path: '/employee/fleet', permissionCodes: ['view_boats'] },
  { label: 'Tracking', icon: 'bi-crosshair', path: '/employee/tracking', permissionCodes: ['view_tracking'] },
  { label: 'Clients', icon: 'bi-person-badge', path: '/employee/clients', permissionCodes: ['view_clients'] }, 
  { label: 'Agencies', icon: 'bi-buildings', path: '/employee/agencies', permissionCodes: ['view_agencies'] },
  { label: 'Cargo', icon: 'bi-box-seam', path: '/employee/cargo', permissionCodes: ['view_cargo'] },
  { label: 'Products', icon: 'bi-boxes', path: '/employee/products', permissionCodes: ['manage_products'] },
  { label: 'Maintenances', icon: 'bi-tools', path: '/employee/maintenances', permissionCodes: ['manage_maintenance'] },
  { label: 'Port Space', icon: 'bi-map', path: '/employee/port-space', permissionCodes: ['view_docks'] },
  { label: 'Partners', icon: 'bi-people', path: '/employee/partners', permissionCodes: ['view_owners', 'view_shipping_companies'] }, // Nouveau lien pour la gestion des partenaires
]

export default function EmployeeLayout() {
  const user = useSelector((state) => state.auth.user)
  const allowed = new Set((user?.role_detail?.permissions || []).map((p) => p.codename))
  const visibleMenus = employeeMenus.filter((menu) =>
    user?.is_superuser || !menu.permissionCodes || menu.permissionCodes.some((code) => allowed.has(code))
  )
  return (
    <div className="app-layout d-flex min-vh-100">
      <Sidebar menus={visibleMenus} />
      <main className="app-content flex-grow-1 bg-light overflow-auto p-4">
        <Outlet />
      </main>
    </div>
  )
}