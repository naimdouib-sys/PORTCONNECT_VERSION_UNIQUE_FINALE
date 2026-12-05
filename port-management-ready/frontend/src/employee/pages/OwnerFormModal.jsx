import { useState, useEffect } from 'react';
import formatApiError from '../../api/formatApiError';
import { useDispatch } from 'react-redux';
import { createOwner, updateOwner } from '../../features/partners/partnersSlice';

const initialFormState = {
    name: '',
    email: '',
    phone: '',
    address: '',
    country: '',
    registration_number: '',
    tax_id: '',
    website: '',
    notes: '',
  };


export default function OwnerFormModal({ show, onClose, editing = null }) {
  const dispatch = useDispatch();
  

  const [form, setForm] = useState(initialFormState);

  useEffect(() => {
    if (editing) {
      setForm({
        name: editing.name || '',
        email: editing.email || '',
        phone: editing.phone || '',
        address: editing.address || '',
        country: editing.country || '',
        registration_number: editing.registration_number || '',
        tax_id: editing.tax_id || '',
        website: editing.website || '',
        notes: editing.notes || '',
      });
    } else if (show) {
      setForm(initialFormState);
    }
  }, [editing, show]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing && editing.id) {
        await dispatch(updateOwner({ id: editing.id, ...form })).unwrap();
      } else {
        await dispatch(createOwner(form)).unwrap();
      }
      onClose();
    } catch (err) {
      console.error("Erreur lors de la sauvegarde du propriétaire :", err);
      alert(formatApiError(err, "Erreur lors de l'enregistrement. Vérifiez vos données."));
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
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h5 className="modal-title fw-bold text-dark mb-0 fs-5">
                  {editing ? 'Modifier le propriétaire' : 'Nouveau propriétaire'}
                </h5>
                <p className="text-muted small mb-0 fs-7">
                  {editing ? 'Modifiez les informations du propriétaire' : 'Saisissez les informations de l’armateur ou propriétaire'}
                </p>
              </div>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none" 
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              <div className="row g-3">
                
                {/* Nom */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">
                    Nom / Entreprise <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3 py-2"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                      placeholder="Nom complet ou raison sociale"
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
                      placeholder="proprietaire@domain.com"
                    />
                  </div>
                </div>

                {/* Téléphone */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Téléphone</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3 py-2"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+33 6 00 00 00 00"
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
                      type="text"
                      className="form-control rounded-end-3 py-2"
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      placeholder="Ex: France"
                    />
                  </div>
                </div>

                {/* N° d'immatriculation */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">N° Immatriculation / Registre</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3 py-2"
                      value={form.registration_number}
                      onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
                      placeholder="Numéro SIREN / RCS"
                    />
                  </div>
                </div>

                {/* Identifiant Fiscal (Tax ID) */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-dark small mb-1">Identifiant Fiscal (Tax ID)</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3 py-2"
                      value={form.tax_id}
                      onChange={(e) => setForm({ ...form, tax_id: e.target.value })}
                      placeholder="FR123456789"
                    />
                  </div>
                </div>

                {/* Site Web */}
                <div className="col-md-12">
                  <label className="form-label fw-semibold text-dark small mb-1">Site Web</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                    </span>
                    <input
                      type="url"
                      placeholder="https://example.com"
                      className="form-control rounded-end-3 py-2"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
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
                      type="text"
                      className="form-control rounded-end-3 py-2"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Adresse complète"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="col-md-12">
                  <label className="form-label fw-semibold text-dark small mb-1">Notes / Remarques</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0 text-primary align-items-start pt-2" style={{ backgroundColor: '#f0f7ff' }}>
                      <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </span>
                    <textarea
                      className="form-control rounded-end-3 py-2"
                      rows="2"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Informations ou remarques complémentaires..."
                    ></textarea>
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
              >
                Annuler
              </button>
              <button 
                type="submit" 
                className="btn btn-primary rounded-3 px-4 py-2 fw-semibold shadow-sm"
                style={{ backgroundColor: '#2563eb', borderColor: '#2563eb' }}
              >
                {editing ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}