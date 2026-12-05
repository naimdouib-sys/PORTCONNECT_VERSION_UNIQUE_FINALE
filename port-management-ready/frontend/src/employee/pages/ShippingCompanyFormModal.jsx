import { useState, useEffect } from 'react';
import formatApiError from '../../api/formatApiError';
import { useDispatch, useSelector } from 'react-redux';
import { createShippingCompany, updateShippingCompany } from '../../features/partners/partnersSlice';
import { fetchBoats } from '../../features/fleet/fleetSlice';

const initialFormState = {
    name: '',
    country: '',
    contact: '',
    address: '',
    email: '',
    website: '',
    imo_company_number: '',
    doc_holder: '',
    pi_club: '',
    boat_ids: []
  };


export default function ShippingCompanyFormModal({ show, onClose, editing = null }) {
  const dispatch = useDispatch();
  const { boats } = useSelector((state) => state.fleet);
  
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  

  const [form, setForm] = useState(initialFormState);

  useEffect(() => {
    if (!show) return;
    setErrorMessage('');

    if (editing) {
      setForm({
        name: editing.name || '',
        country: editing.country || '',
        contact: editing.contact || '',
        address: editing.address || '',
        email: editing.email || '',
        website: editing.website || '',
        imo_company_number: editing.imo_company_number || '',
        doc_holder: editing.doc_holder || '',
        pi_club: editing.pi_club || '',
        boat_ids: (editing.boats || []).map((b) => b.id) || [],
      });
    } else {
      setForm(initialFormState);
    }
  }, [show, editing]);

  useEffect(() => {
    if (show) {
      dispatch(fetchBoats());
    }
  }, [show, dispatch]);

  const handleBoatToggle = (boatId) => {
    setForm((prev) => ({
      ...prev,
      boat_ids: prev.boat_ids.includes(boatId)
        ? prev.boat_ids.filter((id) => id !== boatId)
        : [...prev.boat_ids, boatId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      if (editing && editing.id) {
        await dispatch(updateShippingCompany({ id: editing.id, ...form })).unwrap();
      } else {
        await dispatch(createShippingCompany(form)).unwrap();
      }
      onClose();
    } catch (err) {
      console.error("Erreur lors de la sauvegarde :", err);
      setErrorMessage(formatApiError(err, "Erreur lors de l'enregistrement. Vérifiez vos informations."));
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div 
      className="modal d-block show" 
      tabIndex="-1" 
      style={{ 
        backgroundColor: 'rgba(15, 23, 42, 0.65)', 
        backdropFilter: 'blur(4px)',
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100vw', 
        height: '100vh', 
        zIndex: 1050 
      }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden bg-white">
          
          {/* Header */}
          <div className="modal-header border-bottom border-light px-4 pt-4 pb-3 align-items-center">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 text-primary"
                style={{ width: '44px', height: '44px', backgroundColor: '#eff6ff' }}
              >
                <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0v-5a2 2 0 012-2h2a2 2 0 012 2v5m-6 0h6" />
                </svg>
              </div>
              <div>
                <h5 className="modal-title fw-bold text-dark mb-0 fs-5">
                  {editing ? 'Modifier la compagnie maritime' : 'Nouvelle compagnie maritime'}
                </h5>
                <p className="text-muted small mb-0 fs-7">
                  {editing ? 'Mettez à jour les détails de la compagnie' : 'Renseignez les détails pour ajouter une nouvelle compagnie'}
                </p>
              </div>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none" 
              onClick={onClose} 
              disabled={loading}
              aria-label="Close"
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              
              {errorMessage && (
                <div className="alert alert-danger rounded-3 py-2 px-3 small d-flex align-items-center gap-2 mb-3" role="alert">
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="row g-3">
                {/* Nom */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">
                    Nom de la compagnie <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-blue-light border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                      </svg>
                    </span>
                    <input 
                      className="form-control rounded-end-3 py-2" 
                      value={form.name} 
                      onChange={(e) => setForm({ ...form, name: e.target.value })} 
                      required 
                      disabled={loading}
                      placeholder="Ex: Maersk Line"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Email</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <input 
                      type="email"
                      className="form-control rounded-end-3 py-2" 
                      value={form.email} 
                      onChange={(e) => setForm({ ...form, email: e.target.value })} 
                      disabled={loading}
                      placeholder="contact@company.com"
                    />
                  </div>
                </div>

                {/* Pays */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Pays</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 002 2h1.5a2.5 2.5 0 002.5-2.5V11a2 2 0 00-2-2h-1c-1 0-2-.4-2.5-1L12 4.5V4a2 2 0 00-2-2h-1.065z" />
                      </svg>
                    </span>
                    <input 
                      className="form-control rounded-end-3 py-2" 
                      value={form.country} 
                      onChange={(e) => setForm({ ...form, country: e.target.value })} 
                      disabled={loading}
                      placeholder="Ex: France"
                    />
                  </div>
                </div>

                {/* Contact */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Contact / Téléphone</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </span>
                    <input 
                      className="form-control rounded-end-3 py-2" 
                      value={form.contact} 
                      onChange={(e) => setForm({ ...form, contact: e.target.value })} 
                      disabled={loading}
                      placeholder="+33 1 23 45 67 89"
                    />
                  </div>
                </div>

                {/* IMO Company Number */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Numéro IMO Compagnie</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                    </span>
                    <input 
                      className="form-control rounded-end-3 py-2" 
                      placeholder="Ex: IMO 1234567"
                      value={form.imo_company_number} 
                      onChange={(e) => setForm({ ...form, imo_company_number: e.target.value })} 
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Club P&I */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Club P&I (Assurance)</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                    </span>
                    <input 
                      className="form-control rounded-end-3 py-2" 
                      value={form.pi_club} 
                      onChange={(e) => setForm({ ...form, pi_club: e.target.value })} 
                      disabled={loading}
                      placeholder="Ex: Gard P&I Club"
                    />
                  </div>
                </div>

                {/* Détenteur DOC (ISM) */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Détenteur DOC (ISM)</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </span>
                    <input 
                      className="form-control rounded-end-3 py-2" 
                      value={form.doc_holder} 
                      onChange={(e) => setForm({ ...form, doc_holder: e.target.value })} 
                      disabled={loading}
                      placeholder="Ex: Bureau Veritas"
                    />
                  </div>
                </div>

                {/* Site Web */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Site Web</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                    </span>
                    <input 
                      type="url"
                      className="form-control rounded-end-3 py-2" 
                      placeholder="https://..."
                      value={form.website} 
                      onChange={(e) => setForm({ ...form, website: e.target.value })} 
                      disabled={loading}
                    />
                  </div>
                </div>

                {/* Adresse */}
                <div className="col-md-12">
                  <label className="form-label fw-semibold text-dark small mb-1">Adresse</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </span>
                    <input 
                      className="form-control rounded-end-3 py-2" 
                      value={form.address} 
                      onChange={(e) => setForm({ ...form, address: e.target.value })} 
                      disabled={loading}
                      placeholder="Adresse du siège social"
                    />
                  </div>
                </div>

                {/* Navires associés */}
                <div className="col-md-12">
                  <label className="form-label fw-semibold text-dark small mb-1">Navires associés</label>
                  <div className="border rounded-3 p-3" style={{ maxHeight: 140, overflowY: 'auto', backgroundColor: '#f8fafc' }}>
                    {boats.length === 0 ? (
                      <small className="text-muted fstyle-italic">Aucun navire disponible.</small>
                    ) : (
                      <div className="row g-2">
                        {boats.map((boat) => (
                          <div className="col-md-6" key={boat.id}>
                            <div className="form-check d-flex align-items-center gap-2 m-0 p-1 rounded hover-bg">
                              <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                id={`boat-${boat.id}`}
                                checked={form.boat_ids.includes(boat.id)}
                                onChange={() => handleBoatToggle(boat.id)}
                                disabled={loading}
                              />
                              <label className="form-check-label small text-dark cursor-pointer text-truncate" htmlFor={`boat-${boat.id}`}>
                                <span className="fw-medium">{boat.name}</span> {boat.imo ? <span className="text-muted ms-1">({boat.imo})</span> : ''}
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer border-top border-light p-3 px-4 d-flex justify-content-end gap-2 bg-light bg-opacity-25">
              <button 
                type="button" 
                className="btn btn-outline-secondary rounded-3 px-4 py-2 border-0 fw-medium" 
                onClick={onClose} 
                disabled={loading}
              >
                Annuler
              </button>
              <button 
                type="submit" 
                className="btn btn-primary rounded-3 px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2 shadow-sm"
                style={{ backgroundColor: '#2563eb', borderColor: '#2563eb' }}
                disabled={loading}
              >
                {loading && (
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                )}
                {loading ? 'Enregistrement...' : (editing ? 'Mettre à jour' : 'Créer la compagnie')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}