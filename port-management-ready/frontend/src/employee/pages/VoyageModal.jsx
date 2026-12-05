import { useState, useEffect, useRef } from 'react'

const emptyForm = {
  voyage_number: '',
  boat: '',
  agency: '',
  shipping_company: '',
  departure_port: '',
  destination_port: '',
  departure_date: '',
  arrival_date: '',
  status: 'planned',
}

const STATUS_OPTIONS = [
  { value: 'planned', label: 'Planifié', color: '#2563EB', bg: '#EFF6FF' },
  { value: 'in_progress', label: 'En cours', color: '#059669', bg: '#ECFDF5' },
  { value: 'completed', label: 'Terminé', color: '#475569', bg: '#F1F5F9' },
  { value: 'cancelled', label: 'Annulé', color: '#DC2626', bg: '#FEF2F2' },
]

export default function VoyageModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  boats = [],
  agencies = [],
  ports = [],
}) {
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!isOpen) return

    if (initialData) {
      setFormData({
        voyage_number: initialData.voyage_number ?? '',
        boat: initialData.boat ?? '',
        agency: initialData.agency ?? '',
        shipping_company: initialData.shipping_company ?? '',
        departure_port: initialData.departure_port ?? '',
        destination_port: initialData.destination_port ?? '',
        departure_date: initialData.departure_date ?? '',
        arrival_date: initialData.arrival_date ?? '',
        status: initialData.status ?? 'planned',
      })
    } else {
      setFormData(emptyForm)
    }
    setErrors({})
  }, [isOpen, initialData])

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }))
    }
  }

  const validate = () => {
    const newErrors = {}
    if (!formData.voyage_number.trim()) newErrors.voyage_number = 'Ce champ est obligatoire'
    if (!formData.boat) newErrors.boat = 'Veuillez sélectionner un navire'
    if (!formData.departure_port) newErrors.departure_port = 'Le port de départ est requis'
    if (!formData.destination_port) newErrors.destination_port = 'Le port de destination est requis'
    if (!formData.departure_date) newErrors.departure_date = 'La date de départ est requise'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      ...formData,
      boat: formData.boat ? parseInt(formData.boat, 10) : null,
      agency: formData.agency ? parseInt(formData.agency, 10) : null,
      shipping_company: formData.shipping_company ? parseInt(formData.shipping_company, 10) : null,
      departure_port: formData.departure_port ? parseInt(formData.departure_port, 10) : null,
      destination_port: formData.destination_port ? parseInt(formData.destination_port, 10) : null,
      arrival_date: formData.arrival_date || null,
    }

    onSubmit(payload)
  }

  if (!isOpen) return null

  const boatOptions = boats.map((b) => ({
    value: b.id,
    label: `${b.name} (${b.imo || 'IMO N/A'})`,
  }))

  const agencyOptions = agencies.map((a) => ({
    value: a.id,
    label: a.name,
  }))

  const portOptions = ports.map((p) => ({
    value: p.id,
    label: p.name,
  }))

  return (
    <div className="sp-modal-overlay">
      <div className="sp-modal-card">
        {/* HEADER */}
        <div className="sp-modal-header">
          <div className="sp-header-content">
            <div className="sp-header-icon-badge">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 21c1.25 0 2.5-.5 3.5-1.5 1-1 2.25-1.5 3.5-1.5s2.5.5 3.5 1.5c1 1 2.25 1.5 3.5 1.5s2.5-.5 3.5-1.5c1-1 2.25-1.5 3.5-1.5" />
                <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7" />
                <path d="M12 10V4" />
                <path d="M8 7h8" />
              </svg>
            </div>
            <div className="sp-header-text">
              <h2>{initialData ? 'Modifier le Voyage' : 'Nouveau Voyage'}</h2>
              <p>
                {initialData
                  ? 'Mettez à jour les détails opérationnels de la traversée.'
                  : 'Créez un nouveau voyage pour planifier une traversée'}
              </p>
            </div>
          </div>
          <button type="button" className="sp-close-btn" onClick={onClose} aria-label="Fermer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* FORM BODY */}
        <form onSubmit={handleSubmit} noValidate className="sp-modal-form">
          <div className="sp-modal-body">
            <div className="sp-form-grid">
              {/* N° Voyage */}
              <div className="sp-field">
                <label className="sp-label">
                  N° Voyage <span className="sp-required">*</span>
                </label>
                <div className={`sp-input-group ${errors.voyage_number ? 'has-error' : ''}`}>
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="4" y1="9" x2="20" y2="9" />
                      <line x1="4" y1="15" x2="20" y2="15" />
                      <line x1="10" y1="3" x2="8" y2="21" />
                      <line x1="16" y1="3" x2="14" y2="21" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    className="sp-input"
                    placeholder="Ex. VYG-2025-0012"
                    value={formData.voyage_number}
                    onChange={(e) => handleChange('voyage_number', e.target.value)}
                  />
                </div>
                {errors.voyage_number && <div className="sp-error-text">⚠ {errors.voyage_number}</div>}
              </div>

              {/* Navire */}
              <div className="sp-field">
                <label className="sp-label">
                  Navire <span className="sp-required">*</span>
                </label>
                <CustomSelect
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 21c1.25 0 2.5-.5 3.5-1.5 1-1 2.25-1.5 3.5-1.5s2.5.5 3.5 1.5c1 1 2.25 1.5 3.5 1.5s2.5-.5 3.5-1.5c1-1 2.25-1.5 3.5-1.5" />
                      <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7" />
                      <path d="M12 10V4" />
                    </svg>
                  }
                  placeholder="Sélectionner un navire"
                  options={boatOptions}
                  value={formData.boat}
                  onChange={(val) => handleChange('boat', val)}
                  searchable
                  error={errors.boat}
                />
                {errors.boat && <div className="sp-error-text">⚠ {errors.boat}</div>}
              </div>

              {/* Agence */}
              <div className="sp-field">
                <label className="sp-label">Agence</label>
                <CustomSelect
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="4" y="2" width="16" height="20" rx="2" />
                      <path d="M9 22v-4h6v4" />
                      <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" />
                    </svg>
                  }
                  placeholder="Sélectionner une agence"
                  options={agencyOptions}
                  value={formData.agency}
                  onChange={(val) => handleChange('agency', val)}
                  searchable
                />
              </div>

              {/* Statut */}
              <div className="sp-field">
                <label className="sp-label">Statut</label>
                <StatusSelect
                  options={STATUS_OPTIONS}
                  value={formData.status}
                  onChange={(val) => handleChange('status', val)}
                />
              </div>

              {/* Port de départ */}
              <div className="sp-field">
                <label className="sp-label">
                  Port de départ <span className="sp-required">*</span>
                </label>
                <CustomSelect
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  }
                  placeholder="Sélectionner le port de départ"
                  options={portOptions}
                  value={formData.departure_port}
                  onChange={(val) => handleChange('departure_port', val)}
                  searchable
                  error={errors.departure_port}
                />
                {errors.departure_port && <div className="sp-error-text">⚠ {errors.departure_port}</div>}
              </div>

              {/* Port de destination */}
              <div className="sp-field">
                <label className="sp-label">
                  Port de destination <span className="sp-required">*</span>
                </label>
                <CustomSelect
                  icon={
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  }
                  placeholder="Sélectionner le port de destination"
                  options={portOptions}
                  value={formData.destination_port}
                  onChange={(val) => handleChange('destination_port', val)}
                  searchable
                  error={errors.destination_port}
                />
                {errors.destination_port && <div className="sp-error-text">⚠ {errors.destination_port}</div>}
              </div>

              {/* Date de départ */}
              <div className="sp-field">
                <label className="sp-label">
                  Date de départ <span className="sp-required">*</span>
                </label>
                <div className={`sp-input-group ${errors.departure_date ? 'has-error' : ''}`}>
                  <div className="sp-input-icon-box">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </div>
                  <input
                    type="date"
                    className="sp-input"
                    value={formData.departure_date}
                    onChange={(e) => handleChange('departure_date', e.target.value)}
                  />
                </div>
                {errors.departure_date && <div className="sp-error-text">⚠ {errors.departure_date}</div>}
              </div>

              {/* Date d'arrivée (estimée) */}
              <div className="sp-field">
                <label className="sp-label">Date d'arrivée (estimée)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </div>
                  <input
                    type="date"
                    className="sp-input"
                    value={formData.arrival_date}
                    onChange={(e) => handleChange('arrival_date', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="sp-modal-footer">
            <button type="button" className="sp-btn sp-btn-secondary" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Annuler
            </button>
            <button type="submit" className="sp-btn sp-btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {initialData ? 'Mettre à jour' : 'Créer le voyage'}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .sp-modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1050;
          padding: 20px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }

        .sp-modal-card {
          background: #ffffff;
          border-radius: 14px;
          width: 100%;
          max-width: 820px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2e8f0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          animation: spModalIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes spModalIn {
          from { opacity: 0; transform: translateY(8px) scale(0.99); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        /* HEADER */
        .sp-modal-header {
          padding: 20px 28px;
          background: #ffffff;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .sp-header-content {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .sp-header-icon-badge {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: #eff6ff;
          border: 1px solid #dbeafe;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2563eb;
          flex-shrink: 0;
        }

        .sp-header-text h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 700;
          color: #0f172a;
          line-height: 1.3;
        }

        .sp-header-text p {
          margin: 2px 0 0 0;
          font-size: 13.5px;
          color: #64748b;
        }

        .sp-close-btn {
          background: transparent;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.15s ease;
        }

        .sp-close-btn:hover {
          background: #f1f5f9;
          color: #334155;
        }

        /* BODY */
        .sp-modal-form {
          display: flex;
          flex-direction: column;
        }

        .sp-modal-body {
          padding: 28px;
          max-height: 75vh;
          overflow-y: auto;
        }

        .sp-form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px 24px;
        }

        @media (max-width: 680px) {
          .sp-form-grid { grid-template-columns: 1fr; }
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sp-label {
          font-size: 13.5px;
          font-weight: 600;
          color: #334155;
        }

        .sp-required {
          color: #dc2626;
          font-weight: 700;
        }

        /* INPUT GROUP WITH LIGHT BLUE ICON SLOT */
        .sp-input-group {
          position: relative;
          display: flex;
          align-items: center;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #ffffff;
          overflow: hidden;
          transition: all 0.15s ease;
          height: 44px;
        }

        .sp-input-group:focus-within {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
        }

        .sp-input-group.has-error {
          border-color: #dc2626 !important;
          background-color: #fef2f2;
        }

        .sp-input-icon-box {
          width: 42px;
          height: 100%;
          background: #eff6ff;
          border-right: 1px solid #dbeafe;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #2563eb;
          flex-shrink: 0;
        }

        .sp-input {
          flex: 1;
          height: 100%;
          padding: 0 14px;
          font-size: 14px;
          color: #0f172a;
          background: transparent;
          border: none;
          outline: none;
          width: 100%;
          box-sizing: border-box;
        }

        .sp-input::placeholder { color: #94a3b8; }

        .sp-error-text {
          font-size: 12px;
          color: #dc2626;
          font-weight: 500;
          margin-top: 2px;
        }

        /* CUSTOM SELECT DROPDOWN */
        .sp-select-container {
          position: relative;
          width: 100%;
        }

        .sp-select-trigger {
          flex: 1;
          height: 100%;
          padding: 0 14px;
          font-size: 14px;
          color: #0f172a;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          user-select: none;
        }

        .sp-select-placeholder { color: #94a3b8; }

        .sp-select-chevron {
          color: #64748b;
          display: flex;
          align-items: center;
          transition: transform 0.2s ease;
        }

        .sp-select-container.open .sp-select-chevron {
          transform: rotate(180deg);
        }

        .sp-dropdown-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.05);
          z-index: 100;
          overflow: hidden;
        }

        .sp-dropdown-search {
          padding: 8px;
          border-bottom: 1px solid #f1f5f9;
        }

        .sp-dropdown-search input {
          width: 100%;
          height: 36px;
          padding: 0 10px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          font-size: 13px;
          outline: none;
          box-sizing: border-box;
        }

        .sp-dropdown-search input:focus {
          border-color: #2563eb;
        }

        .sp-dropdown-list {
          max-height: 190px;
          overflow-y: auto;
          margin: 0;
          padding: 4px 0;
          list-style: none;
        }

        .sp-dropdown-item {
          height: 38px;
          padding: 0 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13.5px;
          color: #334155;
          cursor: pointer;
        }

        .sp-dropdown-item:hover { background-color: #f8fafc; }

        .sp-dropdown-item.selected {
          background-color: #eff6ff;
          color: #2563eb;
          font-weight: 600;
        }

        /* STATUS BADGE */
        .sp-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 500;
        }

        .sp-status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
        }

        /* FOOTER */
        .sp-modal-footer {
          padding: 16px 28px;
          background: #f8fafc;
          border-top: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 12px;
        }

        .sp-btn {
          height: 42px;
          padding: 0 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.15s ease;
        }

        .sp-btn-secondary {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #475569;
        }
        .sp-btn-secondary:hover {
          background: #f1f5f9;
          border-color: #94a3b8;
          color: #1e293b;
        }

        .sp-btn-primary {
          background: #2563eb;
          border: none;
          color: #ffffff;
          box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }
        .sp-btn-primary:hover {
          background: #1d4ed8;
        }
      `}</style>
    </div>
  )
}

/* CUSTOM DROPDOWN COMPONENT */
function CustomSelect({ icon, placeholder, options, value, onChange, searchable, error }) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)

  const selected = options.find((o) => String(o.value) === String(value))
  const filtered = options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={`sp-select-container ${isOpen ? 'open' : ''}`} ref={ref}>
      <div className={`sp-input-group ${error ? 'has-error' : ''}`}>
        <div className="sp-input-icon-box">{icon}</div>
        <div className="sp-select-trigger" onClick={() => setIsOpen(!isOpen)}>
          {selected ? (
            <span>{selected.label}</span>
          ) : (
            <span className="sp-select-placeholder">{placeholder}</span>
          )}
          <span className="sp-select-chevron">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </div>
      </div>

      {isOpen && (
        <div className="sp-dropdown-menu">
          {searchable && (
            <div className="sp-dropdown-search">
              <input
                type="text"
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>
          )}
          <ul className="sp-dropdown-list">
            {filtered.length > 0 ? (
              filtered.map((opt) => (
                <li
                  key={opt.value}
                  className={`sp-dropdown-item ${String(opt.value) === String(value) ? 'selected' : ''}`}
                  onClick={() => {
                    onChange(opt.value)
                    setIsOpen(false)
                    setSearch('')
                  }}
                >
                  <span>{opt.label}</span>
                  {String(opt.value) === String(value) && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </li>
              ))
            ) : (
              <li className="sp-dropdown-item" style={{ color: '#94a3b8', cursor: 'default' }}>
                Aucun résultat
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

/* STATUS SELECT COMPONENT */
function StatusSelect({ options, value, onChange }) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef(null)

  const selected = options.find((o) => o.value === value) || options[0]

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={`sp-select-container ${isOpen ? 'open' : ''}`} ref={ref}>
      <div className="sp-input-group">
        <div className="sp-input-icon-box">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div className="sp-select-trigger" onClick={() => setIsOpen(!isOpen)}>
          <span className="sp-status-badge" style={{ backgroundColor: selected.bg, color: selected.color }}>
            <span className="sp-status-dot" style={{ backgroundColor: selected.color }} />
            {selected.label}
          </span>
          <span className="sp-select-chevron">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </div>
      </div>

      {isOpen && (
        <div className="sp-dropdown-menu">
          <ul className="sp-dropdown-list">
            {options.map((opt) => (
              <li
                key={opt.value}
                className={`sp-dropdown-item ${opt.value === value ? 'selected' : ''}`}
                onClick={() => {
                  onChange(opt.value)
                  setIsOpen(false)
                }}
              >
                <span className="sp-status-badge" style={{ backgroundColor: opt.bg, color: opt.color }}>
                  <span className="sp-status-dot" style={{ backgroundColor: opt.color }} />
                  {opt.label}
                </span>
                {opt.value === value && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}