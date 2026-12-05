import { useEffect, useState, useMemo } from 'react';
import axiosInstance from '../../api/axiosInstance';
import formatApiError from '../../api/formatApiError';

function AgencyModal({ isOpen, onClose, onSubmit, initialData }) {
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    email: '',
    phone_mobile: '',
    phone_fixe: '',
    fax: '',
    employee_count: 0,
    address: '',
    is_active: true,
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        city: initialData.city || '',
        email: initialData.email || '',
        phone_mobile: initialData.phone_mobile || '',
        phone_fixe: initialData.phone_fixe || '',
        fax: initialData.fax || '',
        employee_count: initialData.employee_count || 0,
        address: initialData.address || '',
        is_active: initialData.is_active ?? true,
      });
    } else {
      setFormData({
        name: '',
        city: '',
        email: '',
        phone_mobile: '',
        phone_fixe: '',
        fax: '',
        employee_count: 0,
        address: '',
        is_active: true,
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const inputGroupIconStyle = {
    backgroundColor: '#eff6ff',
    borderColor: '#cbd5e1',
    color: '#2563eb',
    fontSize: '0.95rem',
  };

  const inputStyle = {
    borderColor: '#cbd5e1',
    fontSize: '0.875rem',
  };

  return (
    <>
      {/* Backdrop / Overlay */}
      <div
        className="modal-backdrop fade show"
        onClick={onClose}
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          backdropFilter: 'blur(4px)',
          zIndex: 1050,
        }}
      ></div>

      {/* Modal Dialog */}
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        style={{ zIndex: 1055 }}
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden bg-white">
            
            {/* Header with Blue Icon Badge */}
            <div className="modal-header border-bottom p-4 bg-white d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{
                    width: 46,
                    height: 46,
                    backgroundColor: '#eff6ff',
                    color: '#2563eb',
                    border: '1px solid #dbeafe',
                  }}
                >
                  <i className="bi bi-building fs-4"></i>
                </div>
                <div>
                  <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.15rem' }}>
                    {initialData ? "Modifier l'Agence Maritime" : 'Nouvelle Agence Maritime'}
                  </h5>
                  <p className="text-muted mb-0 small" style={{ fontSize: '0.8125rem' }}>
                    Saisissez les détails de configuration et coordonnées de l'agence
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn-close shadow-none"
                onClick={onClose}
                aria-label="Fermer"
              ></button>
            </div>

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSubmit(formData);
              }}
            >
              <div className="modal-body p-4 row g-3" style={{ backgroundColor: '#ffffff' }}>
                
                {/* Nom de l'Agence */}
                <div className="col-12">
                  <label className="form-label fw-semibold text-secondary small mb-1">
                    Nom de l'Agence <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-building"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ex: Carthage Maritime Services"
                      required
                    />
                  </div>
                </div>

                {/* Ville */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-secondary small mb-1">Ville</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-geo-alt"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Ex: Sfax"
                    />
                  </div>
                </div>

                {/* Email de Contact */}
                <div className="col-md-6">
                  <label className="form-label fw-semibold text-secondary small mb-1">
                    Email de Contact <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="contact@agence.tn"
                      required
                    />
                  </div>
                </div>

                {/* Tél. Mobile */}
                <div className="col-md-4">
                  <label className="form-label fw-semibold text-secondary small mb-1">Tél. Mobile</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-phone"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.phone_mobile}
                      onChange={(e) => setFormData({ ...formData, phone_mobile: e.target.value })}
                      placeholder="+216 98 000 000"
                    />
                  </div>
                </div>

                {/* Tél. Fixe */}
                <div className="col-md-4">
                  <label className="form-label fw-semibold text-secondary small mb-1">Tél. Fixe</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-telephone"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.phone_fixe}
                      onChange={(e) => setFormData({ ...formData, phone_fixe: e.target.value })}
                      placeholder="+216 74 000 000"
                    />
                  </div>
                </div>

                {/* Fax */}
                <div className="col-md-4">
                  <label className="form-label fw-semibold text-secondary small mb-1">Fax</label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-printer"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.fax}
                      onChange={(e) => setFormData({ ...formData, fax: e.target.value })}
                      placeholder="+216 74 000 001"
                    />
                  </div>
                </div>

                {/* Nombre d'employés */}
                <div className="col-12">
                  <label className="form-label fw-semibold text-secondary small mb-1">
                    Nombre d'employés
                  </label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-people"></i>
                    </span>
                    <input
                      type="number"
                      min="0"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.employee_count}
                      onChange={(e) => setFormData({ ...formData, employee_count: e.target.value })}
                    />
                  </div>
                </div>

                {/* Adresse Siège / Bureau */}
                <div className="col-12">
                  <label className="form-label fw-semibold text-secondary small mb-1">
                    Adresse Siège / Bureau
                  </label>
                  <div className="input-group">
                    <span className="input-group-text border-end-0" style={inputGroupIconStyle}>
                      <i className="bi bi-geo"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control rounded-end-3"
                      style={inputStyle}
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Rue du Port, Zone Portuaire"
                    />
                  </div>
                </div>

                {/* Agence Active Switch */}
                <div className="col-12 pt-2">
                  <div className="p-3 border rounded-3 bg-light d-flex align-items-center justify-content-between">
                    <div>
                      <div className="fw-semibold text-dark small">Statut d'activité</div>
                      <div className="text-muted extra-small" style={{ fontSize: '0.75rem' }}>
                        Activer ou désactiver l'agence dans la plateforme
                      </div>
                    </div>
                    <div className="form-check form-switch m-0 p-0 d-flex align-items-center">
                      <input
                        className="form-check-input m-0 cursor-pointer"
                        type="checkbox"
                        role="switch"
                        id="activeSwitch"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        style={{ width: '2.75em', height: '1.4em', cursor: 'pointer' }}
                      />
                      <label
                        className="form-check-label fw-semibold small mb-0 ms-2 cursor-pointer"
                        htmlFor="activeSwitch"
                        style={{ color: formData.is_active ? '#059669' : '#dc2626' }}
                      >
                        {formData.is_active ? 'Active' : 'Inactive'}
                      </label>
                    </div>
                  </div>
                </div>

              </div>

              {/* Bottom Separator & Actions Footer */}
              <div className="modal-footer border-top bg-light p-3 px-4 d-flex justify-content-end align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary border-1 rounded-3 px-4 fw-medium text-dark bg-white"
                  onClick={onClose}
                  style={{ fontSize: '0.875rem' }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary rounded-3 px-4 fw-semibold shadow-sm d-flex align-items-center gap-2"
                  style={{ backgroundColor: '#2563eb', borderColor: '#2563eb', fontSize: '0.875rem' }}
                >
                  <i className="bi bi-check-lg fs-6"></i>
                  {initialData ? 'Enregistrer' : "Créer l'agence"}
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>
    </>
  );
}

export default function AgenciesPage() {
  const [agencies, setAgencies] = useState([]);
  const [defaultCompanyId, setDefaultCompanyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAgency, setSelectedAgency] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const loadData = async () => {
    try {
      setLoading(true);
      const [agenciesRes, companiesRes] = await Promise.all([
        axiosInstance.get('/api/companies/agencies/'),
        axiosInstance.get('/api/companies/companies/'),
      ]);

      setAgencies(agenciesRes.data.results ?? agenciesRes.data);
      const fetchedCompanies = companiesRes.data.results ?? companiesRes.data;
      if (fetchedCompanies.length > 0) setDefaultCompanyId(fetchedCompanies[0].id);
    } catch (error) {
      console.error('Erreur lors du chargement des données :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Remettre à la page 1 si la recherche ou le filtre change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const handleCreateOrUpdate = async (formData) => {
    try {
      const payload = { ...formData };
      if (defaultCompanyId) payload.company = defaultCompanyId;
      else if (selectedAgency?.company) payload.company = selectedAgency.company;
      if (selectedAgency) {
        await axiosInstance.put(`/api/companies/agencies/${selectedAgency.id}/`, payload);
      } else {
        await axiosInstance.post('/api/companies/agencies/', payload);
      }
      setIsModalOpen(false);
      setSelectedAgency(null);
      await loadData();
    } catch (error) {
      console.error('Erreur Backend :', error);
      alert(formatApiError(error, "Erreur lors de l'enregistrement de l'agence."));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette agence ?')) return;
    try {
      await axiosInstance.delete(`/api/companies/agencies/${id}/`);
      await loadData();
    } catch (error) {
      alert(formatApiError(error, "Erreur lors de la suppression de l'agence."));
    }
  };

  const filteredAgencies = useMemo(() => {
    return agencies.filter((agency) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        agency.name?.toLowerCase().includes(term) ||
        agency.city?.toLowerCase().includes(term) ||
        agency.email?.toLowerCase().includes(term) ||
        agency.phone_mobile?.includes(term) ||
        agency.phone_fixe?.includes(term) ||
        agency.fax?.includes(term);

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && agency.is_active !== false) ||
        (statusFilter === 'inactive' && agency.is_active === false);

      return matchesSearch && matchesStatus;
    });
  }, [agencies, searchTerm, statusFilter]);

  // Calculs de pagination
  const totalItems = filteredAgencies.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  const paginatedAgencies = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAgencies.slice(start, start + itemsPerPage);
  }, [filteredAgencies, currentPage, itemsPerPage]);

  const totalEmployees = useMemo(() => {
    return agencies.reduce((acc, a) => acc + (Number(a.employee_count) || 0), 0);
  }, [agencies]);

  return (
    <div
      className="container-fluid py-4 px-4"
      style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}
    >
      {/* 1. EN-TÊTE DE LA PAGE */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <h2
            className="fw-bold mb-1 text-dark d-flex align-items-center gap-2"
            style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}
          >
            <i className="bi bi-building text-primary"></i>
            Gestion des Agences
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Consignataires et représentants maritimes
          </p>
        </div>

        <button
          className="btn btn-primary px-3 rounded-3 fw-medium d-flex align-items-center gap-2 shadow-sm"
          style={{ backgroundColor: '#2563eb', borderColor: '#2563eb' }}
          onClick={() => {
            setSelectedAgency(null);
            setIsModalOpen(true);
          }}
        >
          <i className="bi bi-plus-lg"></i> Nouvelle Agence
        </button>
      </div>

      {/* 2. TABLEAU DE BORD / CARTES KPI */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#e0f2fe', color: '#0284c7' }}
              >
                <i className="bi bi-building fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total Agences
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {agencies.length}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#d1fae5', color: '#10b981' }}
              >
                <i className="bi bi-geo-alt fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Villes
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {new Set(agencies.map((a) => a.city).filter(Boolean)).size}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-people fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total Employés
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalEmployees}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#ffedd5', color: '#ea580c' }}
              >
                <i className="bi bi-water fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Secteur
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  Maritime
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'all'
                ? 'btn-primary text-white'
                : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('all')}
          >
            Toutes les agences
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'active'
                ? 'btn-primary text-white'
                : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('active')}
          >
            Actives
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              statusFilter === 'inactive'
                ? 'btn-primary text-white'
                : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setStatusFilter('inactive')}
          >
            Inactives
          </button>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div
            className="input-group input-group-sm bg-white rounded-3 border shadow-sm"
            style={{ width: 280, height: 38 }}
          >
            <span className="input-group-text bg-transparent border-0 text-muted ps-3">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none"
              style={{ fontSize: '0.875rem' }}
              placeholder="Rechercher une agence..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 4. TABLEAU DES DONNÉES */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6
            className="fw-bold text-dark mb-0 d-flex align-items-center gap-2"
            style={{ fontSize: '1rem' }}
          >
            <i className="bi bi-list-task text-primary"></i>
            Liste des Agences
          </h6>
        </div>

        <div className="card-body p-3">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Chargement...</span>
              </div>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table align-middle table-hover mb-0">
                  <thead>
                    <tr
                      className="border-bottom"
                      style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}
                    >
                      <th className="py-2 px-2">NOM DE L'AGENCE</th>
                      <th className="py-2 px-2">VILLE / ADRESSE</th>
                      <th className="py-2 px-2">CONTACTS</th>
                      <th className="py-2 px-2">FAX</th>
                      <th className="py-2 px-2">EMPLOYÉS</th>
                      <th className="py-2 px-2">STATUT</th>
                      <th className="py-2 px-2 text-end">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody style={{ fontSize: '13px' }}>
                    {paginatedAgencies.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-muted px-2">
                          Aucune agence trouvée.
                        </td>
                      </tr>
                    ) : (
                      paginatedAgencies.map((agency) => (
                        <tr key={agency.id}>
                          <td className="fw-bold text-dark px-2 py-3">
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                                style={{
                                  width: 40,
                                  height: 40,
                                  backgroundColor: '#e0f2fe',
                                  color: '#0284c7',
                                }}
                              >
                                <i className="bi bi-building"></i>
                              </div>
                              <div>
                                <div className="fw-bold text-dark mb-1">{agency.name}</div>
                                {agency.email && (
                                  <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                    {agency.email}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="text-secondary px-2 py-3">
                            {agency.city || agency.address ? (
                              <div>
                                <div className="fw-medium text-dark">{agency.city || '—'}</div>
                                {agency.address && (
                                  <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                    {agency.address}
                                  </div>
                                )}
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>

                          <td className="text-secondary px-2 py-3">
                            <div className="d-flex flex-column gap-1">
                              {agency.phone_mobile && (
                                <div className="d-flex align-items-center gap-2">
                                  <i className="bi bi-phone text-primary"></i>
                                  <span>{agency.phone_mobile}</span>
                                </div>
                              )}
                              {agency.phone_fixe && (
                                <div
                                  className="d-flex align-items-center gap-2"
                                  style={{ color: '#6b7280', fontSize: '12px' }}
                                >
                                  <i className="bi bi-telephone text-secondary"></i>
                                  <span>{agency.phone_fixe}</span>
                                </div>
                              )}
                              {!agency.phone_mobile && !agency.phone_fixe && '—'}
                            </div>
                          </td>

                          <td className="text-secondary px-2 py-3">
                            {agency.fax ? (
                              <div className="d-flex align-items-center gap-2">
                                <i className="bi bi-printer text-muted"></i>
                                <span>{agency.fax}</span>
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>

                          <td className="text-secondary px-2 py-3">
                            <span
                              className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                              style={{
                                fontSize: '12px',
                                padding: '2px 10px',
                                minWidth: '38px',
                                backgroundColor: '#f1f5f9',
                                color: '#334155',
                              }}
                            >
                              <i className="bi bi-people me-1 text-primary"></i>
                              {agency.employee_count ?? 0}
                            </span>
                          </td>

                          <td className="text-secondary px-2 py-3">
                            <span
                              className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                              style={{
                                fontSize: '12px',
                                padding: '2px 10px',
                                minWidth: '38px',
                                backgroundColor:
                                  agency.is_active !== false ? '#d1fae5' : '#fee2e2',
                                color: agency.is_active !== false ? '#065f46' : '#991b1b',
                              }}
                            >
                              {agency.is_active !== false ? 'Active' : 'Inactive'}
                            </span>
                          </td>

                          <td className="px-2 py-3 text-end">
                            <div className="d-inline-flex gap-1 align-items-center">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary rounded-3 px-2 py-1"
                                title="Éditer"
                                onClick={() => {
                                  setSelectedAgency(agency);
                                  setIsModalOpen(true);
                                }}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                                title="Supprimer"
                                onClick={() => handleDelete(agency.id)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* BARRE DE PAGINATION */}
              <div className="d-flex justify-content-between align-items-center mt-4 pt-2 border-top flex-wrap gap-2">
                <small style={{ color: '#6b7280', fontSize: '12px' }}>
                  Affichage de {startIndex} à {endIndex} sur {totalItems} agences
                </small>

                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-sm btn-light border text-muted px-2"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  >
                    &lt;
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      className={`btn btn-sm px-3 rounded-2 ${
                        currentPage === page ? 'btn-primary' : 'btn-light border text-muted'
                      }`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    className="btn btn-sm btn-light border text-muted px-2"
                    disabled={currentPage === totalPages || totalItems === 0}
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  >
                    &gt;
                  </button>

                  <select
                    className="form-select form-select-sm rounded-3 border ms-2"
                    style={{ width: 110 }}
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 5. MODALE DE FORMULAIRE */}
      <AgencyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateOrUpdate}
        initialData={selectedAgency}
      />
    </div>
  );
}