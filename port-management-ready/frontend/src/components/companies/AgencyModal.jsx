import { useState, useEffect } from 'react';

export default function AgencyModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  defaultCompanyId = null,
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone_mobile: '',
    address: '',
    city: '',
    company: defaultCompanyId,
    is_active: true,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        email: initialData.email || '',
        phone_mobile: initialData.phone_mobile || '',
        address: initialData.address || '',
        city: initialData.city || '',
        company: initialData.company || defaultCompanyId,
        is_active: initialData.is_active ?? true,
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone_mobile: '',
        address: '',
        city: '',
        company: defaultCompanyId,
        is_active: true,
      });
    }
  }, [initialData, isOpen, defaultCompanyId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal show d-block"
      tabIndex="-1"
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          {/* Header */}
          <div className="modal-header border-bottom px-4 py-3 bg-white align-items-center">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-3"
                style={{ width: '42px', height: '42px' }}
              >
                <i className="bi bi-building fs-5"></i>
              </div>
              <div>
                <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.1rem' }}>
                  {initialData ? "Modifier l'Agence" : 'Nouvelle Agence Maritime'}
                </h5>
                <p className="text-muted small mb-0" style={{ fontSize: '0.8125rem' }}>
                  {initialData
                    ? "Mettre à jour les informations de l'agence maritime"
                    : 'Saisissez les informations de la nouvelle agence maritime'}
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

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4 bg-white">
              {/* Nom de l'Agence */}
              <div className="mb-3">
                <label className="form-label text-dark fw-semibold small mb-1">
                  Nom de l'Agence <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted rounded-start-3">
                    <i className="bi bi-building-gear"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-start-0 rounded-end-3 py-2"
                    placeholder="Nom de l'agence..."
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Ville & Téléphone */}
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label text-dark fw-semibold small mb-1">
                    Ville
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted rounded-start-3">
                      <i className="bi bi-geo-alt"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 rounded-end-3 py-2"
                      placeholder="ex: Tunis, Sfax..."
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label className="form-label text-dark fw-semibold small mb-1">
                    Téléphone
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0 text-muted rounded-start-3">
                      <i className="bi bi-telephone"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control bg-light border-start-0 rounded-end-3 py-2"
                      placeholder="+216 -- --- ---"
                      name="phone_mobile"
                      value={formData.phone_mobile}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              {/* Email de Contact */}
              <div className="mb-3">
                <label className="form-label text-dark fw-semibold small mb-1">
                  Email de Contact <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted rounded-start-3">
                    <i className="bi bi-envelope"></i>
                  </span>
                  <input
                    type="email"
                    className="form-control bg-light border-start-0 rounded-end-3 py-2"
                    placeholder="contact@agence.com"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Adresse Siège / Bureau */}
              <div className="mb-3">
                <label className="form-label text-dark fw-semibold small mb-1">
                  Adresse Siège / Bureau
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted rounded-start-3">
                    <i className="bi bi-map"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-start-0 rounded-end-3 py-2"
                    placeholder="Adresse complète..."
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Statut Agence Switch */}
              <div className="p-3 rounded-3 bg-light border d-flex align-items-center justify-content-between mt-4">
                <div>
                  <div className="fw-semibold text-dark small">Agence Active</div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    Activer ou désactiver l'accès et les activités de cette agence
                  </div>
                </div>
                <div className="form-check form-switch mb-0">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    name="is_active"
                    id="is_active_agency"
                    checked={formData.is_active}
                    onChange={handleChange}
                    style={{ cursor: 'pointer', width: '2.5em', height: '1.25em' }}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer bg-light border-top px-4 py-3 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-white bg-white border text-secondary rounded-3 px-4 py-2 fw-medium small"
                onClick={onClose}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn btn-primary rounded-3 px-4 py-2 fw-medium small d-inline-flex align-items-center gap-2 shadow-sm"
              >
                <i className="bi bi-check-lg"></i>
                <span>{initialData ? 'Mettre à jour' : "Créer l'agence"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}