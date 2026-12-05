import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { login, registerUser, clearError } from '../features/auth/authSlice'
import './AuthPage.css'
import AuthLayout from '../components/layout/AuthLayout'

export default function AuthPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const isRegister = location.pathname === '/register'

  // État du conteneur (animation classique à deux panneaux)
  const [isActive, setIsActive] = useState(isRegister)

  // État Redux
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth)

  // État du formulaire de connexion
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [showLoginPassword, setShowLoginPassword] = useState(false)

  // État du formulaire d'inscription
  const [registerData, setRegisterData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    confirm_password: '',
  })
  const [showRegPassword, setShowRegPassword] = useState(false)
  const [regSuccess, setRegSuccess] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, from])

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch, location.pathname])

  // Synchroniser la classe active du conteneur avec l'URL
  useEffect(() => {
    setIsActive(location.pathname === '/register')
  }, [location.pathname])

  const handleLoginSubmit = (e) => {
    e.preventDefault()
    dispatch(clearError())
    dispatch(login({ username: loginData.email, password: loginData.password }))
  }

  const handleRegisterChange = (e) => {
    setRegisterData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    dispatch(clearError())
    const result = await dispatch(registerUser(registerData))
    if (!result.error) {
      setRegSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    }
  }

  return (
    <AuthLayout>
      <div className={`auth-container ${isActive ? 'active' : ''}`}>
        
        {/* ── PANNEAU D'INSCRIPTION (Côté droit) ─────────────────────────── */}
        <div className="sign-up">
          <form onSubmit={handleRegisterSubmit}>
            <h1 className="auth-heading">Créer un compte</h1>
            <p className="auth-subtext">Inscrivez-vous pour accéder à la plateforme de gestion portuaire.</p>

            {regSuccess && (
              <div className="alert alert-success py-1">Compte créé ! Redirection vers la connexion...</div>
            )}
            {error && isActive && (
              <div className="alert alert-danger py-1">
                {typeof error === 'string' ? error : JSON.stringify(error)}
              </div>
            )}

            <div className="split-inputs">
              <div className="auth-input-group">
                <i className="bi bi-person-badge"></i>
                <input
                  type="text"
                  name="first_name"
                  className="auth-input"
                  placeholder="Prénom"
                  value={registerData.first_name}
                  onChange={handleRegisterChange}
                  required
                />
              </div>
              <div className="auth-input-group">
                <i className="bi bi-person-badge"></i>
                <input
                  type="text"
                  name="last_name"
                  className="auth-input"
                  placeholder="Nom"
                  value={registerData.last_name}
                  onChange={handleRegisterChange}
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <i className="bi bi-person"></i>
              <input
                type="text"
                name="username"
                className="auth-input"
                placeholder="Nom d'utilisateur"
                value={registerData.username}
                onChange={handleRegisterChange}
                required
              />
            </div>

            <div className="auth-input-group">
              <i className="bi bi-envelope"></i>
              <input
                type="email"
                name="email"
                className="auth-input"
                placeholder="E-mail"
                value={registerData.email}
                onChange={handleRegisterChange}
                required
              />
            </div>

            <div className="auth-input-group">
              <i className="bi bi-lock"></i>
              <input
                type={showRegPassword ? 'text' : 'password'}
                name="password"
                className="auth-input"
                placeholder="Mot de passe"
                value={registerData.password}
                onChange={handleRegisterChange}
                required
              />
              <button
                type="button"
                className="pass-toggle-btn"
                onClick={() => setShowRegPassword(!showRegPassword)}
              >
                <i className={`bi ${showRegPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>

            <div className="auth-input-group">
              <i className="bi bi-lock-fill"></i>
              <input
                type={showRegPassword ? 'text' : 'password'}
                name="confirm_password"
                className="auth-input"
                placeholder="Confirmer le mot de passe"
                value={registerData.confirm_password}
                onChange={handleRegisterChange}
                required
              />
            </div>

            <button type="submit" className="auth-btn solid" disabled={loading}>
              {loading ? 'Création du compte...' : "S'inscrire"}
            </button>
            <p className="auth-switch-prompt">
              Vous avez déjà un compte ?{' '}
              <button type="button" className="auth-switch-link" onClick={() => setIsActive(false)}>
                Se connecter
              </button>
            </p>
          </form>
        </div>

        {/* ── PANNEAU DE CONNEXION (Côté gauche) ─────────────────────────── */}
        <div className="sign-in">
          <form onSubmit={handleLoginSubmit}>
            <h1 className="auth-heading">Bon retour</h1>
            <p className="auth-subtext">Connectez-vous à votre compte pour gérer les opérations portuaires.</p>

            {error && !isActive && (
              <div className="alert alert-danger py-1">{error}</div>
            )}

            <div className="auth-input-group">
              <i className="bi bi-envelope"></i>
              <input
                type="text"
                className="auth-input"
                placeholder="E-mail ou nom d'utilisateur"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                required
              />
            </div>

            <div className="auth-input-group">
              <i className="bi bi-lock"></i>
              <input
                type={showLoginPassword ? 'text' : 'password'}
                className="auth-input"
                placeholder="Mot de passe"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                required
              />
              <button
                type="button"
                className="pass-toggle-btn"
                onClick={() => setShowLoginPassword(!showLoginPassword)}
              >
                <i className={`bi ${showLoginPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>

            <div className="pw-row">
              <Link to="/forgot-password" className="forgot-password-link">Mot de passe oublié ?</Link>
            </div>

            <button type="submit" className="auth-btn solid" disabled={loading}>
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
            <p className="auth-switch-prompt">
              Vous n'avez pas de compte ?{' '}
              <button type="button" className="auth-switch-link" onClick={() => setIsActive(true)}>
                S'inscrire
              </button>
            </p>
          </form>
        </div>

        {/* ── OVERLAY (Panneau coulissant animé) ──────────────────── */}
        <div className="overlay-container">
          <div className="overlay">
            <div className="overlay-panel overlay-left">
              <h2 className="overlay-title">Vous avez déjà un compte ?</h2>
              <p className="overlay-text">
                Restez connecté à vos opérations portuaires. Connectez-vous avec vos identifiants existants.
              </p>
              <button
                type="button"
                className="ghost"
                onClick={() => setIsActive(false)}
              >
                Se connecter
              </button>
            </div>
            <div className="overlay-panel overlay-right">
              <h2 className="overlay-title">Bonjour !</h2>
              <p className="overlay-text">
                Rejoignez PORT CONNECT et commencez à gérer la logistique portuaire intelligente dès aujourd'hui.
              </p>
              <button
                type="button"
                className="ghost"
                onClick={() => setIsActive(true)}
              >
                S'inscrire
              </button>
            </div>
          </div>
        </div>

        {/* ── Titre de la marque ────────────────────────────────────────── */}
        <div className="auth-brand">
          <div className="brand-logo-icon">
            <i className="bi bi-globe-americas"></i>
          </div>
          <span className="brand-title">PORTCONNECT</span>
        </div>

      </div>
    </AuthLayout>
  )
}