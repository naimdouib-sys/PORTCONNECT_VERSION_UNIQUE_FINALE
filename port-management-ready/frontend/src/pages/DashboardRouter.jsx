import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

export default function DashboardRouter() {
  const { user } = useSelector((state) => state.auth)
  const roleName = user?.role_detail?.name || user?.role

  if (user?.is_superuser || roleName === 'Administrateur Système' || roleName === 'Admin') {
    return <Navigate to="/admin/dashboard" replace />
  }
  const assignedPermissions = user?.role_detail?.permissions || []
  const canUseFinance = assignedPermissions.some((p) => ['view_invoices', 'generate_invoice', 'manage_payments'].includes(p.codename))
  if (roleName === 'Responsable Financier' || canUseFinance) {
    const codes = new Set(assignedPermissions.map((p) => p.codename))
    if (codes.has('view_invoices')) return <Navigate to="/finance/dashboard" replace />
    if (codes.has('manage_payments')) return <Navigate to="/finance/payments" replace />
    if (codes.has('generate_invoice')) return <Navigate to="/finance/invoices/new" replace />
    return <Navigate to="/unauthorized" replace />
  }
  return <Navigate to="/employee/dashboard" replace />
}