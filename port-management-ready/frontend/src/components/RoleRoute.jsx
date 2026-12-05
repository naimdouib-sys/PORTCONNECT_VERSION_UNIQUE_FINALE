import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

export default function RoleRoute({ children, allowedRoles, requiredPermissions }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Si on est authentifié mais que le profil n'est pas encore chargé
  if (!user) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement…</span>
          </div>
          <p className="text-muted mt-2 mb-0">Chargement du profil…</p>
        </div>
      </div>
    )
  }

  // Allow Django superusers to bypass role checks
  if (user?.is_superuser) return children

  // Reuse the permissions returned by the existing role API. This permits
  // administrator-created roles to enter the same existing interfaces.
  const roleName = user?.role_detail?.name || user?.role
  const granted = new Set((user?.role_detail?.permissions || []).map((p) => p.codename))
  const allowedByRole = (allowedRoles || []).includes(roleName)
  const allowedByPermission = (requiredPermissions || []).some((p) => granted.has(p))
  if (allowedRoles?.length || requiredPermissions?.length) {
    if (!allowedByRole && !allowedByPermission) {
      return <Navigate to="/unauthorized" replace />
    }
  }

  return children
}
