import { useState } from 'react'
import { Link } from 'react-router-dom'
import './ForgotPassword.css' // or reuse './AuthPage.css'
import AuthLayout from '../components/layout/AuthLayout'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <AuthLayout>
      <div className="forgot-card">
        {/* Branding Logo */}
        <div className="auth-brand">
          <div className="brand-logo-icon">
            <i className="bi bi-globe-americas"></i>
          </div>
          <span className="brand-title">PORTCONNECT</span>
        </div>

        <h1 className="auth-heading">Forgot Password?</h1>
        <p className="auth-subtext">
          Enter your registered email address and we&apos;ll send you instructions to reset your password.
        </p>

        {submitted ? (
          <div className="alert alert-success">
            Check your email! Reset instructions have been sent.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <i className="bi bi-envelope"></i>
              <input
                type="email"
                className="auth-input"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-btn">
              Send Reset Link
            </button>
          </form>
        )}

        <p className="auth-switch-prompt">
          Remembered your password?{' '}
          <Link to="/login" className="auth-switch-link">
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}