import { useSelector } from 'react-redux'
import { Outlet } from 'react-router-dom'

import AdminLayout from './AdminLayout'
import EmployeeLayout from './EmployeeLayout'
import FinanceLayout from './FinanceLayout'

export default function ProfileLayout() {
  const { user } = useSelector((state) => state.auth || {})
  
  // Extraire le nom du rôle avec fallback de sécurité
  const roleName = user?.role_detail?.name || user?.role || ''

  // Admin
  if (user?.is_superuser || roleName === 'Administrateur Système' || roleName === 'Admin') {
    return (
      <AdminLayout>
        <Outlet />
      </AdminLayout>
    )
  }

  // Finance
  const permissionCodes = new Set((user?.role_detail?.permissions || []).map((permission) => permission.codename))
  if (roleName === 'Responsable Financier' || ['view_invoices', 'generate_invoice', 'manage_payments'].some((code) => permissionCodes.has(code))) {
    return (
      <FinanceLayout>
        <Outlet />
      </FinanceLayout>
    )
  }

  // Par défaut : Employé
  return (
    <EmployeeLayout>
      <Outlet />
    </EmployeeLayout>
  )
}