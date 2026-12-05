import { useSelector } from 'react-redux'
import Sidebar from './Sidebar'

const financeMenus = [
  { label: 'Dashboard', icon: 'bi bi-grid', path: '/finance/dashboard', permissionCodes: ['view_invoices'] },
  { label: 'Invoices', icon: 'bi-receipt', path: '/finance/invoices', permissionCodes: ['view_invoices'] },
  { label: 'Generate Invoice', icon: 'bi-file-earmark-plus', path: '/finance/invoices/new', permissionCodes: ['generate_invoice'] },
  { label: 'Paiements', icon: 'bi-wallet2', path: '/finance/payments', permissionCodes: ['manage_payments'] },
]

export default function FinanceLayout({ children }) {
  const user = useSelector((state) => state.auth.user)
  const allowed = new Set((user?.role_detail?.permissions || []).map((p) => p.codename))
  const visibleMenus = financeMenus.filter((menu) =>
    !menu.permissionCodes || menu.permissionCodes.some((code) => allowed.has(code))
  )
  return (
    <div className="app-layout">
      <Sidebar menus={visibleMenus} />
      <main className="app-content">
        <div className="app-content__inner">{children}</div>
      </main>
    </div>
  )
}
