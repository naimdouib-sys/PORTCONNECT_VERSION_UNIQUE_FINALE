import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import AppRouter from './router/AppRouter'
import { fetchCurrentUser } from './features/auth/authSlice'
import { fetchCompany } from './features/company/companySlice'
import { fetchAdminStats } from './features/admin/adminStatsSlice'
import PermissionDeniedAlert from './components/PermissionDeniedAlert'

function AuthLoader({ children }) {
  const dispatch = useDispatch()
  const { isAuthenticated, user } = useSelector((state) => state.auth)

  useEffect(() => {
    if (isAuthenticated && !user) {
      dispatch(fetchCurrentUser())
    }
    if (isAuthenticated) {
      dispatch(fetchCompany())
      if (user?.is_superuser || user?.role_detail?.name === 'Administrateur Système' || user?.role === 'Administrateur Système') {
        dispatch(fetchAdminStats())
      }
    }
  }, [dispatch, isAuthenticated, user])

  return children
}

function App() {
  return (
    <AuthLoader>
      <PermissionDeniedAlert />
      <AppRouter />
    </AuthLoader>
  )
}

export default App
