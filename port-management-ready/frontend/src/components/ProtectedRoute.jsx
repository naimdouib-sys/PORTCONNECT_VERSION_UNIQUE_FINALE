import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'

/**
 * allowedRoles : tableau de noms de rôles autorisés, ex: ['Admin']
 * Si vide/non fourni : accepte tout utilisateur authentifié (peu importe le rôle)
 */
export default function RoleRoute({ children, allowedRoles = [] }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  const userRole = user?.role_detail?.name
  const isSuperuser = user?.is_superuser

  if (allowedRoles.length > 0 && !isSuperuser && !allowedRoles.includes(userRole)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}