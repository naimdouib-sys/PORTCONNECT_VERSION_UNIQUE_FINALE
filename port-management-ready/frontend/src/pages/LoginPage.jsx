import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { login, clearError } from '../features/auth/authSlice'
import AuthLayout from '../components/layout/AuthLayout'
import AuthLogo from '../components/layout/AuthLogo'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, from])

  useEffect(() => {
    return () => {
      dispatch(clearError())
    }
  }, [dispatch])

  const handleSubmit = (e) => {
    e.preventDefault()
    dispatch(clearError())
    dispatch(login({ username, password }))
  }

  return (
    <AuthLayout
      activeTab="login"
      illustration={
        <img src="/loginpage.png" alt="Modern smart shipping port" />
      }
    >
      <AuthLogo />
      <h2 className="auth-title">Welcome Back</h2>
      <p className="auth-subtitle">Log in to your account to manage port operations.</p>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="auth-input-group">
          <i className="bi bi-person"></i>
          <input
            type="text"
            className="form-control"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div className="auth-input-group">
          <i className="bi bi-lock"></i>
          <input
            type={showPassword ? 'text' : 'password'}
            className="form-control"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="auth-toggle-password"
            onClick={() => setShowPassword(!showPassword)}
          >
            <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
          </button>
        </div>

        <div className="auth-options-row">
          <div className="form-check">
            <input className="form-check-input" type="checkbox" id="rememberMe" />
            <label className="form-check-label" htmlFor="rememberMe">Remember me</label>
          </div>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? 'Connexion...' : 'Log In'}
        </button>
      </form>

      <div className="auth-footer-link">
        Don&apos;t have an account? <Link to="/register">Sign up</Link>
      </div>
    </AuthLayout>
  ) 
}
