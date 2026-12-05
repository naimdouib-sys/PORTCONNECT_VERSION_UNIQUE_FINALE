import { useState, useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCompany, updateCompany } from '../../features/company/companySlice'

export default function CompanySettingsPage() {
  const dispatch = useDispatch()
  const { company, loading } = useSelector((state) => state.company)

  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '' })
  const isEditing = useRef(false)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  // Chargement des données Redux au montage
  useEffect(() => {
    dispatch(fetchCompany())
  }, [dispatch])

  // Synchronisation du formulaire dès que le store Redux est mis à jour
  useEffect(() => {
    // Never replace unsaved user edits with a late response from a background GET.
    if (company && !isEditing.current) {
      setForm({
        name: company.name || '',
        address: company.address || '',
        phone: company.phone || '',
        email: company.email || '',
      })
      if (company.logo) {
        setLogoPreview(company.logo)
      }
    }
  }, [company])

  const handleFieldChange = (field, value) => {
    isEditing.current = true
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  const handleFileChange = (file) => {
    if (file && file.type.startsWith('image/')) {
      isEditing.current = true
      setLogoFile(file)
      setLogoPreview(URL.createObjectURL(file))
    }
  }

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true) }
  const handleDragLeave = () => { setIsDragging(false) }
  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    const snapshot = { ...form }
    const formData = new FormData()
    for (const field of ['name', 'address', 'phone', 'email']) {
      formData.append(field, snapshot[field] || '')
    }
    if (logoFile) formData.append('logo', logoFile)

    try {
      await dispatch(updateCompany(formData)).unwrap()
      // Read after write: the database must return the saved information.
      const verified = await dispatch(fetchCompany()).unwrap()
      if (['name', 'address', 'phone', 'email'].some((field) =>
        (verified?.[field] || '').trim() !== (snapshot[field] || '').trim()
      )) {
        throw new Error('Les valeurs enregistrées ne correspondent pas à la saisie. Réessayez.')
      }
      isEditing.current = false
      setForm({
        name: verified.name || '', address: verified.address || '',
        phone: verified.phone || '', email: verified.email || '',
      })
      setLogoPreview(verified.logo || null)
      setLogoFile(null)
      setMessage({ type: 'success', text: 'Paramètres enregistrés et vérifiés avec succès !' })
    } catch (error) {
      const detail = error?.detail || error?.message ||
        (error && typeof error === 'object' ? Object.values(error).flat().join(' ') : '')
      setMessage({ type: 'danger', text: detail || "Échec de l'enregistrement. Les valeurs saisies sont conservées." })
    }
  }

  const handleCancel = () => {
    isEditing.current = false
    if (company) {
      setForm({
        name: company.name || '',
        address: company.address || '',
        phone: company.phone || '',
        email: company.email || '',
      })
      setLogoPreview(company.logo || null)
      setLogoFile(null)
    }
  }

  return (
    <div className="container py-4" style={{ maxWidth: '960px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div className="d-flex align-items-center mb-4 gap-3">
        <div 
          className="d-flex align-items-center justify-content-center rounded-4 shadow-sm"
          style={{ width: '60px', height: '60px', backgroundColor: '#eff6ff', color: '#2563eb' }}
        >
          <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0v-4a2 2 0 012-2h2a2 2 0 012 2v4m-6 0h6M9 7h1m-1 4h1m4-4h1m-1 4h1" />
          </svg>
        </div>
        <div>
          <h2 className="fw-bold mb-1" style={{ color: '#0f172a', fontSize: '1.6rem' }}>Paramètres de la société</h2>
          <p className="text-muted mb-0" style={{ fontSize: '0.95rem' }}>Gérez les informations générales de votre société</p>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type} rounded-3 mb-4`} role="alert">
          {message.text}
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-4 p-4" style={{ backgroundColor: '#ffffff' }}>
        <form onSubmit={handleSubmit}>
          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <label className="form-label fw-medium d-flex align-items-center gap-2" style={{ color: '#1e293b', fontSize: '0.9rem' }}>
                <svg width="16" height="16" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0v-4a2 2 0 012-2h2a2 2 0 012 2v4m-6 0h6" />
                </svg>
                Nom de la société
              </label>
              <input
                type="text"
                className="form-control form-control-lg rounded-3 fs-6"
                placeholder="Nom de la société"
                value={form.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-medium d-flex align-items-center gap-2" style={{ color: '#1e293b', fontSize: '0.9rem' }}>
                <svg width="16" height="16" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Adresse
              </label>
              <input
                type="text"
                className="form-control form-control-lg rounded-3 fs-6"
                placeholder="Adresse complète de la société"
                value={form.address}
                onChange={(e) => handleFieldChange('address', e.target.value)}
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-md-6">
              <label className="form-label fw-medium d-flex align-items-center gap-2" style={{ color: '#1e293b', fontSize: '0.9rem' }}>
                <svg width="16" height="16" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                Téléphone
              </label>
              <input
                type="text"
                className="form-control form-control-lg rounded-3 fs-6"
                placeholder="Numéro de téléphone"
                value={form.phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-medium d-flex align-items-center gap-2" style={{ color: '#1e293b', fontSize: '0.9rem' }}>
                <svg width="16" height="16" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email <span className="text-muted fw-normal">(optionnel)</span>
              </label>
              <input
                type="email"
                className="form-control form-control-lg rounded-3 fs-6"
                placeholder="contact@societe.com"
                value={form.email}
                onChange={(e) => handleFieldChange('email', e.target.value)}
                style={{ borderColor: '#e2e8f0' }}
              />
            </div>
          </div>

          <div className="mt-4 pt-2">
            <label className="form-label fw-medium d-flex align-items-center gap-2 mb-3" style={{ color: '#1e293b', fontSize: '0.9rem' }}>
              <svg width="16" height="16" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Logo de la société
            </label>

            <div className="row g-4">
              <div className="col-md-6">
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className="d-flex flex-column align-items-center justify-content-center p-4 rounded-4 text-center h-100"
                  style={{
                    border: isDragging ? '2px dashed #2563eb' : '2px dashed #cbd5e1',
                    backgroundColor: isDragging ? '#eff6ff' : '#fafafa',
                    transition: 'all 0.2s ease',
                    minHeight: '200px',
                    cursor: 'pointer'
                  }}
                  onClick={() => document.getElementById('logoInput').click()}
                >
                  <input
                    id="logoInput"
                    type="file"
                    accept="image/png, image/jpeg, image/svg+xml"
                    className="d-none"
                    onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
                  />
                  <div className="mb-3 text-primary">
                    <svg width="42" height="42" fill="none" stroke="#2563eb" strokeWidth="1.8" viewBox="0 0 24 24">
                      <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="fw-semibold mb-1" style={{ color: '#1e293b', fontSize: '0.95rem' }}>
                    Glissez-déposez votre logo ici
                  </p>
                  <p className="text-primary fw-medium mb-2" style={{ fontSize: '0.9rem' }}>
                    ou cliquez pour parcourir
                  </p>
                  <p className="text-muted small mb-0" style={{ fontSize: '0.8rem' }}>
                    Formats acceptés : PNG, JPG, SVG (max. 2MB)
                  </p>
                </div>
              </div>

              <div className="col-md-6">
                <div 
                  className="p-3 rounded-4 border h-100 d-flex flex-column" 
                  style={{ backgroundColor: '#f8fafc', borderColor: '#f1f5f9' }}
                >
                  <span className="fw-semibold text-dark mb-3" style={{ fontSize: '0.85rem' }}>
                    Aperçu actuel
                  </span>
                  <div className="d-flex align-items-center justify-content-center flex-grow-1 p-3">
                    {logoPreview ? (
                      <img 
                        src={logoPreview} 
                        alt="Logo aperçu" 
                        style={{ maxHeight: '130px', maxWidth: '100%', objectFit: 'contain' }} 
                      />
                    ) : (
                      <div className="text-center">
                        <svg width="120" height="100" viewBox="0 0 120 100" fill="none">
                          <circle cx="60" cy="50" r="40" fill="#e0f2fe" />
                          <path d="M45 68V42a2 2 0 012-2h26a2 2 0 012 2v26m-30 0h30m-20 0v-6a2 2 0 012-2h4a2 2 0 012 2v6" stroke="#2563eb" strokeWidth="2.5" />
                          <rect x="52" y="47" width="4" height="4" rx="1" fill="#2563eb" />
                          <rect x="64" y="47" width="4" height="4" rx="1" fill="#2563eb" />
                          <rect x="52" y="54" width="4" height="4" rx="1" fill="#2563eb" />
                          <rect x="64" y="54" width="4" height="4" rx="1" fill="#2563eb" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div 
              className="mt-3 p-3 rounded-3 d-flex align-items-center gap-2"
              style={{ backgroundColor: '#eff6ff', color: '#1e40af', fontSize: '0.875rem' }}
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="flex-shrink-0">
                <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Utilisez un logo clair et lisible. Il sera utilisé sur vos documents et factures.</span>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-3 mt-5 pt-3 border-top">
            <button
              type="button"
              className="btn btn-light border px-4 py-2 rounded-3 fw-medium"
              onClick={handleCancel}
              disabled={loading}
              style={{ color: '#475569', backgroundColor: '#ffffff', borderColor: '#cbd5e1' }}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn btn-primary px-4 py-2 rounded-3 fw-medium d-flex align-items-center gap-2"
              disabled={loading}
              style={{ backgroundColor: '#1d4ed8', borderColor: '#1d4ed8' }}
            >
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}