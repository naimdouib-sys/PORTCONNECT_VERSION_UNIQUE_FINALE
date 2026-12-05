import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateProfile, changePassword } from '../features/auth/authSlice'
import './Profile.css'

const formatApiErrors = (payload) => {
  if (typeof payload === 'string') return payload
  if (!payload || typeof payload !== 'object') return 'Erreur de connexion au serveur.'
  return Object.entries(payload).flatMap(([field, messages]) => {
    const list = Array.isArray(messages) ? messages : [messages]
    const title = { current_password: 'Mot de passe actuel', new_password: 'Nouveau mot de passe', non_field_errors: 'Validation', detail: '' }[field] || field
    return list.map((message) => `${title ? title + ' : ' : ''}${typeof message === 'string' ? message : JSON.stringify(message)}`)
  }).join(' | ')
}


export default function ProfilePage() {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)

  const [profileForm, setProfileForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  })
  const [profileMessage, setProfileMessage] = useState(null)

  const [passwordForm, setPasswordForm] = useState({ 
    current_password: '', 
    new_password: '', 
    confirm_password: '' 
  })
  const [passwordMessage, setPasswordMessage] = useState(null)

  // Masquer / afficher les mots de passe
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setProfileMessage(null)
    const result = await dispatch(updateProfile(profileForm))
    if (updateProfile.fulfilled.match(result)) {
      setProfileMessage({ type: 'success', text: 'Profil mis à jour avec succès.' })
    } else {
      setProfileMessage({ type: 'danger', text: "Erreur lors de la mise à jour." })
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPasswordMessage(null)

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordMessage({ type: 'danger', text: 'La confirmation ne correspond pas au nouveau mot de passe.' })
      return
    }

    const result = await dispatch(changePassword({
      current_password: passwordForm.current_password,
      new_password: passwordForm.new_password,
    }))

    if (changePassword.fulfilled.match(result)) {
      setPasswordMessage({ type: 'success', text: 'Mot de passe modifié avec succès.' })
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' })
    } else {
      setPasswordMessage({
        type: 'danger',
        text: formatApiErrors(result.payload),
      })
    }
  }

  return (
    <div className="profile-wrapper">
      <div className="container py-4" style={{ maxWidth: 800 }}>
        
        {/* EN-TÊTE DE LA PAGE (PAGE HEADER UNIFIÉ) */}
        <div className="mb-4">
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-person-circle text-primary"></i>
            Mon profil
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Gérez vos informations personnelles
          </p>
        </div>

        {/* CARTE 1: RESUME PROFIL */}
        <div className="card profile-card border-0 shadow-lg rounded-4 mb-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center">
              <div className="avatar-circle me-4">
                <i className="bi bi-person-fill fs-2 text-primary"></i>
              </div>

              <div className="row w-100 g-3">
                <div className="col-6 col-md-6">
                  <span className="profile-label">Nom d'utilisateur</span>
                  <p className="fw-bold text-dark mb-0 fs-5">{user?.username || 'employee'}</p>
                  
                  <span className="profile-label mt-2 d-block">Agence</span>
                  <p className="fw-semibold text-dark mb-0">{user?.agency_name || '—'}</p>
                </div>

                <div className="col-6 col-md-6">
                  <span className="profile-label">Rôle</span>
                  <div className="mb-2">
                    <span className="badge rounded-pill bg-primary px-3 py-2 fw-medium">
                      {user?.is_superuser ? 'Administrateur Système' : (user?.role_detail?.name || 'Aucun rôle assigné')}
                    </span>
                  </div>

                  <span className="profile-label">Membre depuis</span>
                  <p className="fw-semibold text-dark mb-0">
                    <i className="bi bi-calendar3 me-2 text-muted"></i>
                    {user?.date_joined ? new Date(user.date_joined).toLocaleDateString('fr-FR') : '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CARTE 2: INFORMATIONS PERSONNELLES */}
        <div className="card profile-card border-0 shadow-lg rounded-4 mb-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center mb-3">
              <i className="bi bi-file-earmark-person text-primary fs-4 me-2"></i>
              <h5 className="fw-bold mb-0 text-dark">Informations personnelles</h5>
            </div>

            {profileMessage && (
              <div className={`alert alert-${profileMessage.type} py-2 rounded-3 mb-3`}>
                {profileMessage.text}
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label profile-input-label">Prénom</label>
                  <input
                    type="text"
                    className="form-control custom-input"
                    value={profileForm.first_name}
                    onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label profile-input-label">Nom</label>
                  <input
                    type="text"
                    className="form-control custom-input"
                    value={profileForm.last_name}
                    onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label profile-input-label">Email</label>
                <div className="input-group">
                  <span className="input-group-text custom-input-icon">
                    <i className="bi bi-envelope"></i>
                  </span>
                  <input
                    type="email"
                    className="form-control custom-input border-start-0"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label profile-input-label">Téléphone</label>
                <div className="input-group">
                  <span className="input-group-text custom-input-icon">
                    <i className="bi bi-telephone"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control custom-input border-start-0"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary px-4 py-2 rounded-3 fw-medium d-inline-flex align-items-center">
                <i className="bi bi-floppy me-2"></i> Enregistrer
              </button>
            </form>
          </div>
        </div>

        {/* CARTE 3: MOT DE PASSE */}
        <div className="card profile-card border-0 shadow-lg rounded-4 mb-4">
          <div className="card-body p-4">
            <div className="d-flex align-items-center mb-3">
              <i className="bi bi-lock text-primary fs-4 me-2"></i>
              <h5 className="fw-bold mb-0 text-dark">Changer le mot de passe</h5>
            </div>

            {passwordMessage && (
              <div className={`alert alert-${passwordMessage.type} py-2 rounded-3 mb-3`}>
                {passwordMessage.text}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit}>
              <div className="row g-3 mb-3">
                {/* Mot de passe actuel */}
                <div className="col-md-6">
                  <label className="form-label profile-input-label">Mot de passe actuel</label>
                  <div className="input-group">
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      className="form-control custom-input border-end-0"
                      value={passwordForm.current_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      className="input-group-text custom-input-icon bg-white"
                      onClick={() => setShowCurrent(!showCurrent)}
                    >
                      <i className={`bi bi-eye${showCurrent ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                </div>

                {/* Nouveau mot de passe */}
                <div className="col-md-6">
                  <label className="form-label profile-input-label">Nouveau mot de passe</label>
                  <div className="input-group">
                    <input
                      type={showNew ? 'text' : 'password'}
                      className="form-control custom-input border-end-0"
                      value={passwordForm.new_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      className="input-group-text custom-input-icon bg-white"
                      onClick={() => setShowNew(!showNew)}
                    >
                      <i className={`bi bi-eye${showNew ? '-slash' : ''}`}></i>
                    </button>
                  </div>
                </div>
              </div>

              {/* Confirmer mot de passe */}
              <div className="mb-4">
                <label className="form-label profile-input-label">Confirmer le nouveau mot de passe</label>
                <div className="input-group">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    className="form-control custom-input border-end-0"
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="input-group-text custom-input-icon bg-white"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    <i className={`bi bi-eye${showConfirm ? '-slash' : ''}`}></i>
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-purple w-100 py-2 rounded-3 fw-medium d-flex align-items-center justify-content-center">
                <i className="bi bi-lock me-2"></i> Mettre à jour le mot de passe
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  )
}