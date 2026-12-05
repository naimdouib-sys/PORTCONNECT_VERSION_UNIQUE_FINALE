import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { registerUser } from '../features/auth/authSlice'
import AuthLayout from '../components/layout/AuthLayout'
import AuthLogo from '../components/layout/AuthLogo'


export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    confirm_password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [success, setSuccess] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state) => state.auth)

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await dispatch(registerUser(formData))
    if (!result.error) {
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    }
  }

  return (
    <AuthLayout
      activeTab="register"
      illustration={
        <img src="/loginpage.png" alt="Modern smart shipping port" />
      }
    >
      <AuthLogo />
      <h2 className="auth-title">Create Account</h2>
      <p className="auth-subtitle">Register to access the port management platform.</p>

      {success && (
        <div className="alert alert-success py-2">
          Account created! Redirecting to login...
        </div>
      )}
      {error && (
        <div className="alert alert-danger py-2">
          {typeof error === 'string' ? error : JSON.stringify(error)}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="col-md-6">
            <div className="auth-input-group">
              <i className="bi bi-person-badge"></i>
              <input
                type="text"
                name="first_name"
                className="form-control"
                placeholder="First Name"
                value={formData.first_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="col-md-6">
            <div className="auth-input-group">
              <i className="bi bi-person-badge"></i>
              <input
                type="text"
                name="last_name"
                className="form-control"
                placeholder="Last Name"
                value={formData.last_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        <div className="auth-input-group">
          <i className="bi bi-person"></i>
          <input
            type="text"
            name="username"
            className="form-control"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-input-group">
          <i className="bi bi-envelope"></i>
          <input
            type="email"
            name="email"
            className="form-control"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="auth-input-group">
          <i className="bi bi-lock"></i>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            className="form-control"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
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

        <div className="auth-input-group">
          <i className="bi bi-lock-fill"></i>
          <input
            type={showPassword ? 'text' : 'password'}
            name="confirm_password"
            className="form-control"
            placeholder="Confirm Password"
            value={formData.confirm_password}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>

      <div className="auth-footer-link">
        Already have an account? <Link to="/login">Log in</Link>
      </div>
    </AuthLayout>
  )
}
