import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { confirmPasswordReset } from '../features/auth/authSlice'
import AuthLayout from '../components/layout/AuthLayout'
import AuthLogo from '../components/layout/AuthLogo'

export default function ResetPasswordPage() {
  const { uidb64, token } = useParams()
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [success, setSuccess] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector((state) => state.auth)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await dispatch(
      confirmPasswordReset({
        uidb64,
        token,
        new_password: newPassword,
      })
    )

    if (!result.error) {
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2500)
    }
  }

  return (
    <AuthLayout
      activeTab="login"
      illustration={
        <img src="/loginpage.png" alt="Modern smart shipping port" />
      }
    >
      <AuthLogo />
      <h2 className="auth-title">New Password</h2>
      <p className="auth-subtitle">Enter your new password below.</p>

      {success && (
        <div className="alert alert-success py-2">
          Password reset! Redirecting...
        </div>
      )}
      {error && (
        <div className="alert alert-danger py-2">
          {typeof error === 'string' ? error : 'Invalid or expired link.'}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="auth-input-group">
          <i className="bi bi-lock"></i>
          <input
            type={showPassword ? 'text' : 'password'}
            className="form-control"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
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

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? 'Updating...' : 'Reset Password'}
        </button>
      </form>

      <div className="auth-footer-link">
        <Link to="/login">&larr; Back to login</Link>
      </div>
    </AuthLayout>
  )
}
