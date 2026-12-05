import { useState, useEffect } from 'react';

const BoatFormModal = ({ isOpen, onClose, onSubmit, initialData = null, shippingCompanies = [] }) => {
  const [formData, setFormData] = useState({
    name: '',
    registration_number: '',
    imo: '',
    mmsi: '',
    call_sign: '',
    flag: 'Tunisie',
    vessel_type: 'container',
    status: 'active',
    year_built: new Date().getFullYear(),
    loa: '',
    beam: '',
    summer_draft: '',
    grt: '',
    dwt: '',
    capacity: 0,
    shipping_company: '',
  });

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      setFormData({
        ...initialData,
        shipping_company: initialData.shipping_company || '',
        imo: initialData.imo || '',
        mmsi: initialData.mmsi || '',
        call_sign: initialData.call_sign || '',
        flag: initialData.flag || 'Tunisie',
        loa: initialData.loa ?? '',
        beam: initialData.beam ?? '',
        summer_draft: initialData.summer_draft ?? '',
        grt: initialData.grt ?? '',
        dwt: initialData.dwt ?? '',
        capacity: initialData.capacity ?? 0,
      });
    } else {
      setFormData({
        name: '',
        registration_number: `REG-${Math.floor(10000 + Math.random() * 90000)}`,
        imo: `IMO${Math.floor(1000000 + Math.random() * 9000000)}`,
        mmsi: `211${Math.floor(100000 + Math.random() * 90000)}`,
        call_sign: '',
        flag: 'Tunisie',
        vessel_type: 'container',
        status: 'active',
        year_built: new Date().getFullYear(),
        loa: '',
        beam: '',
        summer_draft: '',
        grt: '',
        dwt: '',
        capacity: 1000,
        shipping_company: shippingCompanies[0]?.id || '',
      });
    }
  }, [initialData, isOpen, shippingCompanies]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      shipping_company: formData.shipping_company || null,
      year_built: formData.year_built ? parseInt(formData.year_built, 10) : null,
      loa: formData.loa !== '' ? parseFloat(formData.loa) : 0,
      beam: formData.beam !== '' ? parseFloat(formData.beam) : 0,
      summer_draft: formData.summer_draft !== '' ? parseFloat(formData.summer_draft) : null,
      grt: formData.grt !== '' ? parseFloat(formData.grt) : null,
      dwt: formData.dwt !== '' ? parseFloat(formData.dwt) : null,
      capacity: formData.capacity !== '' ? parseFloat(formData.capacity) : 0,
    };

    onSubmit(payload);
  };

  if (!isOpen) return null;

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
              <h2>{initialData ? 'Modifier la Fiche Navire' : 'Nouveau Navire'}</h2>
              <p>
                {initialData
                  ? 'Mettez à jour les caractéristiques et spécifications du navire.'
                  : 'Enregistrez un nouveau navire dans le système de gestion portuaire.'}
              </p>
            </div>
          </div>
          <button type="button" className="sp-close-btn" onClick={onClose} aria-label="Fermer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* FORM BODY */}
        <form onSubmit={handleSubmit} noValidate className="sp-modal-form">
          <div className="sp-modal-body">
            {/* SECTION 1 */}
            <div className="sp-section-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <line x1="7" y1="8" x2="17" y2="8" />
                <line x1="7" y1="12" x2="13" y2="12" />
              </svg>
              <span>1. Identification & Registre Maritime</span>
            </div>

            <div className="sp-form-grid">
              {/* Nom du Navire */}
              <div className="sp-field">
                <label className="sp-label">
                  Nom du Navire <span className="sp-required">*</span>
                </label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 21c1.25 0 2.5-.5 3.5-1.5 1-1 2.25-1.5 3.5-1.5s2.5.5 3.5 1.5c1 1 2.25 1.5 3.5 1.5s2.5-.5 3.5-1.5c1-1 2.25-1.5 3.5-1.5" />
                      <path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    className="sp-input"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Ex: MV Tanit"
                  />
                </div>
              </div>

              {/* N° Immatriculation */}
              <div className="sp-field">
                <label className="sp-label">
                  N° Immatriculation / Matricule <span className="sp-required">*</span>
                </label>
                <div className="sp-input-group">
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
                    name="registration_number"
                    value={formData.registration_number}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Numéro IMO */}
              <div className="sp-field">
                <label className="sp-label">
                  Numéro IMO <span className="sp-required">*</span>
                </label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    className="sp-input"
                    name="imo"
                    value={formData.imo}
                    onChange={handleChange}
                    required
                    placeholder="Ex: IMO9123456"
                  />
                </div>
              </div>

              {/* Numéro MMSI */}
              <div className="sp-field">
                <label className="sp-label">Numéro MMSI (AIS)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
                      <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
                      <circle cx="12" cy="12" r="2" />
                      <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
                      <path d="M19.1 4.9c3.9 3.9 3.9 10.3 0 14.2" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    className="sp-input"
                    name="mmsi"
                    value={formData.mmsi}
                    onChange={handleChange}
                    placeholder="Ex: 211234560"
                  />
                </div>
              </div>

              {/* Indicatif Radio */}
              <div className="sp-field sp-col-full">
                <label className="sp-label">Indicatif Radio (Call Sign)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M2 12h5l2 5 4-10 2 5h7" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    className="sp-input"
                    name="call_sign"
                    value={formData.call_sign}
                    onChange={handleChange}
                    placeholder="Ex: TS-AB1"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2 */}
            <div className="sp-section-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="2" width="16" height="20" rx="2" />
                <path d="M9 22v-4h6v4" />
                <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" />
              </svg>
              <span>2. Type, Armateur & Statut</span>
            </div>

            <div className="sp-form-grid">
              {/* Type de Navire */}
              <div className="sp-field">
                <label className="sp-label">Type de Navire</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    </svg>
                  </div>
                  <select
                    className="sp-select"
                    name="vessel_type"
                    value={formData.vessel_type}
                    onChange={handleChange}
                  >
                    <option value="container">Porte-conteneurs</option>
                    <option value="tanker">Pétrolier / Chimiquier</option>
                    <option value="bulk">Vraquier</option>
                    <option value="ro-ro">Roulier (Ro-Ro)</option>
                    <option value="tug">Remorqueur</option>
                    <option value="passenger">Ferry / Passagers</option>
                    <option value="fishing">Navire de pêche</option>
                  </select>
                </div>
              </div>

              {/* Compagnie / Armateur */}
              <div className="sp-field">
                <label className="sp-label">Compagnie / Armateur</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                    </svg>
                  </div>
                  <select
                    className="sp-select"
                    name="shipping_company"
                    value={formData.shipping_company}
                    onChange={handleChange}
                  >
                    <option value="">-- Sélectionner Armateur --</option>
                    {shippingCompanies.map((sc) => (
                      <option key={sc.id} value={sc.id}>{sc.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pavillon (Pays) */}
              <div className="sp-field">
                <label className="sp-label">Pavillon (Pays)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                      <line x1="4" y1="22" x2="4" y2="15" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    className="sp-input"
                    name="flag"
                    value={formData.flag}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Statut Opérationnel */}
              <div className="sp-field">
                <label className="sp-label">Statut Opérationnel</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <select
                    className="sp-select"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="active">Active</option>
                    <option value="maintenance">En maintenance</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Année de construction */}
              <div className="sp-field sp-col-full">
                <label className="sp-label">Année de construction</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    className="sp-input"
                    name="year_built"
                    value={formData.year_built}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* SECTION 3 */}
            <div className="sp-section-header">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.4 2.4 0 0 1 0-3.4l2.6-2.6a2.4 2.4 0 0 1 3.4 0l12.6 12.6z" />
                <path d="m14.5 12.5 2-2" />
                <path d="m11.5 9.5 2-2" />
                <path d="m8.5 6.5 2-2" />
                <path d="m17.5 15.5 2-2" />
              </svg>
              <span>3. Dimensions & Capacité de Charge</span>
            </div>

            <div className="sp-form-grid">
              {/* LOA */}
              <div className="sp-field">
                <label className="sp-label">
                  Longueur Hors-Tout (LOA - m) <span className="sp-required">*</span>
                </label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="2" y1="12" x2="22" y2="12" />
                      <polyline points="5 9 2 12 5 15" />
                      <polyline points="19 9 22 12 19 15" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    className="sp-input"
                    name="loa"
                    value={formData.loa}
                    onChange={handleChange}
                    required
                    placeholder="Ex: 210.5"
                  />
                </div>
              </div>

              {/* Beam */}
              <div className="sp-field">
                <label className="sp-label">
                  Largeur / Maître-bau (m) <span className="sp-required">*</span>
                </label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="2" x2="12" y2="22" />
                      <polyline points="9 5 12 2 15 5" />
                      <polyline points="9 19 12 22 15 19" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    className="sp-input"
                    name="beam"
                    value={formData.beam}
                    onChange={handleChange}
                    required
                    placeholder="Ex: 32.2"
                  />
                </div>
              </div>

              {/* Summer Draft */}
              <div className="sp-field">
                <label className="sp-label">Tirant d'eau Été (m)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2v14" />
                      <path d="M5 10l7 7 7-7" />
                      <line x1="5" y1="21" x2="19" y2="21" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    className="sp-input"
                    name="summer_draft"
                    value={formData.summer_draft}
                    onChange={handleChange}
                    placeholder="Ex: 11.5"
                  />
                </div>
              </div>

              {/* GRT */}
              <div className="sp-field">
                <label className="sp-label">Jauge Brute (GRT)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <ellipse cx="12" cy="5" rx="9" ry="3" />
                      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    className="sp-input"
                    name="grt"
                    value={formData.grt}
                    onChange={handleChange}
                    placeholder="Ex: 35000"
                  />
                </div>
              </div>

              {/* DWT */}
              <div className="sp-field">
                <label className="sp-label">Port en lourd (DWT - tonnes)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                      <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    className="sp-input"
                    name="dwt"
                    value={formData.dwt}
                    onChange={handleChange}
                    placeholder="Ex: 42000"
                  />
                </div>
              </div>

              {/* Capacité Nominale */}
              <div className="sp-field">
                <label className="sp-label">Capacité Nominale (EVP/Tonnes)</label>
                <div className="sp-input-group">
                  <div className="sp-input-icon-box">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      <polyline points="2 17 12 22 22 17" />
                      <polyline points="2 12 12 17 22 12" />
                    </svg>
                  </div>
                  <input
                    type="number"
                    className="sp-input"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER */}
          <div className="sp-modal-footer">
            <button type="button" className="sp-btn sp-btn-secondary" onClick={onClose}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
              Annuler
            </button>
            <button type="submit" className="sp-btn sp-btn-primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {initialData ? 'Mettre à jour' : 'Créer le navire'}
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
          padding: 24px 28px;
          max-height: 70vh;
          overflow-y: auto;
        }

        /* SECTION HEADER */
        .sp-section-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13.5px;
          font-weight: 700;
          color: #1e293b;
          padding-bottom: 8px;
          margin-top: 10px;
          margin-bottom: 14px;
          border-bottom: 1px solid #f1f5f9;
        }

        .sp-section-header svg {
          color: #2563eb;
        }

        /* FORM GRID */
        .sp-form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px 20px;
          margin-bottom: 20px;
        }

        .sp-col-full {
          grid-column: span 2;
        }

        @media (max-width: 680px) {
          .sp-form-grid { grid-template-columns: 1fr; }
          .sp-col-full { grid-column: span 1; }
        }

        .sp-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .sp-label {
          font-size: 13px;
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
          height: 42px;
        }

        .sp-input-group:focus-within {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
        }

        .sp-input-icon-box {
          width: 40px;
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
          font-size: 13.5px;
          color: #0f172a;
          background: transparent;
          border: none;
          outline: none;
          width: 100%;
          box-sizing: border-box;
        }

        .sp-input::placeholder { color: #94a3b8; }

        .sp-select {
          flex: 1;
          height: 100%;
          padding: 0 36px 0 14px;
          font-size: 13.5px;
          color: #0f172a;
          background: #ffffff;
          border: none;
          outline: none;
          width: 100%;
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
          background-repeat: no-repeat;
          background-position: right 12px center;
          background-size: 14px;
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
  );
};

export default BoatFormModal;