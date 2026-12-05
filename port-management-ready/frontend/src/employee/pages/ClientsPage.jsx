import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchClients,
  createClient,
  updateClient,
  deleteClient,
} from '../../features/clients/clientsSlice';
import formatApiError from '../../api/formatApiError';

const ClientsPage = () => {
  const dispatch = useDispatch();
  const { clients = [], loading, error } = useSelector((state) => state.clients);

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    phone_fixe: '',
    email: '',
    address: '',
    type: 'entreprise', // 'entreprise' | 'startup'
  });

  useEffect(() => {
    dispatch(fetchClients());
  }, [dispatch]);

  const resetForm = () => {
    setForm({
      name: '',
      phone: '',
      phone_fixe: '',
      email: '',
      address: '',
      type: 'entreprise',
    });
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (client) => {
    setForm({
      name: client.name || '',
      phone: client.phone || '',
      phone_fixe: client.phone_fixe || '',
      email: client.email || '',
      address: client.address || '',
      type: client.type || 'entreprise',
    });
    setEditing(client);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await dispatch(updateClient({ id: editing.id, ...form })).unwrap();
      } else {
        await dispatch(createClient(form)).unwrap();
      }
      resetForm(); // Ne fermer le formulaire qu'après succès serveur.
    } catch (error) {
      alert(formatApiError(error, 'Impossible de sauvegarder le client.'));
    }
  };

  const handleDelete = async (client) => {
    if (!window.confirm(`Voulez-vous supprimer ${client.name} ?`)) return;
    try {
      await dispatch(deleteClient(client.id)).unwrap();
    } catch (error) {
      alert(formatApiError(error, 'Suppression impossible.'));
    }
  };

  // KPIs
  const totalCount = clients.length;
  const withPhoneCount = clients.filter((c) => c.phone || c.phone_fixe).length;
  const withEmailCount = clients.filter((c) => c.email).length;
  const entreprisesCount = clients.filter((c) => (c.type || 'entreprise') === 'entreprise').length;

  const phonePercent = totalCount ? Math.round((withPhoneCount / totalCount) * 100) : 100;
  const emailPercent = totalCount ? Math.round((withEmailCount / totalCount) * 100) : 100;

  // Filtered Clients List
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const matchesSearch =
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.phone?.includes(search) ||
        c.phone_fixe?.includes(search) ||
        c.email?.toLowerCase().includes(search.toLowerCase()) ||
        c.address?.toLowerCase().includes(search.toLowerCase());

      const matchesType =
        filterType === 'all' || (c.type || 'entreprise') === filterType;

      return matchesSearch && matchesType;
    });
  }, [clients, search, filterType]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
        <div className="alert alert-danger rounded-3 shadow-sm">{error}</div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 1. EN-TÊTE DE LA PAGE */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
            <i className="bi bi-people text-primary"></i>
            Clients
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Gérez votre liste de clients, coordonnées et informations.
          </p>
        </div>

        <button
          className="btn btn-primary px-3 rounded-3 fw-medium d-flex align-items-center gap-2"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <i className="bi bi-plus-lg"></i> Ajouter un client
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
                <i className="bi bi-people fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total Clients
                </span>
                <div className="d-flex align-items-baseline gap-2">
                  <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                    {totalCount}
                  </h4>
                  <small className="text-success tiny fw-semibold">+2 ce mois</small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#d1fae5', color: '#10b981' }}
              >
                <i className="bi bi-telephone fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Contacts
                </span>
                <div className="d-flex align-items-baseline gap-2">
                  <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                    {withPhoneCount}
                  </h4>
                  <small className="text-success tiny fw-medium">{phonePercent}% avec téléphone</small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-envelope fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Emails
                </span>
                <div className="d-flex align-items-baseline gap-2">
                  <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                    {withEmailCount}
                  </h4>
                  <small className="tiny fw-medium" style={{ color: '#9333ea' }}>{emailPercent}% avec email</small>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#ffedd5', color: '#ea580c' }}
              >
                <i className="bi bi-building fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Entreprises
                </span>
                <div className="d-flex align-items-baseline gap-2">
                  <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                    {entreprisesCount}
                  </h4>
                  <small className="tiny fw-semibold" style={{ color: '#ea580c' }}>Actives</small>
                </div>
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
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterType === 'all' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterType('all')}
          >
            Tous les clients
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterType === 'entreprise' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterType('entreprise')}
          >
            Entreprises
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterType === 'startup' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterType('startup')}
          >
            Startups
          </button>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
            <span className="input-group-text bg-transparent border-0 text-muted ps-3">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none"
              style={{ fontSize: '0.875rem' }}
              placeholder="Rechercher un client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            className="btn btn-sm btn-outline-secondary rounded-3"
            style={{ height: 38 }}
            onClick={() => dispatch(fetchClients())}
            title="Rafraîchir"
          >
            <i className="bi bi-arrow-clockwise"></i>
          </button>
        </div>
      </div>

      {/* 4. TABLEAU DES CLIENTS */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
            <i className="bi bi-list-task text-primary"></i>
            Liste des Clients
          </h6>
        </div>

        <div className="card-body p-3">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead>
                <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                  <th className="py-2 px-2">CLIENT</th>
                  <th className="py-2 px-2">TÉLÉPHONE / FIXE</th>
                  <th className="py-2 px-2">EMAIL</th>
                  <th className="py-2 px-2">ADRESSE</th>
                  <th className="py-2 px-2">AJOUTÉ LE</th>
                  <th className="py-2 px-2 text-end">ACTIONS</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted px-2">
                      Aucun client trouvé.
                    </td>
                  </tr>
                ) : (
                  filteredClients.map((client) => {
                    const isEntreprise = (client.type || 'entreprise') === 'entreprise';
                    return (
                      <tr key={client.id}>
                        <td className="fw-bold text-dark px-2 py-3">
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                              style={{
                                width: 40,
                                height: 40,
                                backgroundColor: isEntreprise ? '#e0f2fe' : '#ffedd5',
                                color: isEntreprise ? '#0284c7' : '#ea580c',
                              }}
                            >
                              {isEntreprise ? (
                                <i className="bi bi-building"></i>
                              ) : (
                                <i className="bi bi-rocket-takeoff"></i>
                              )}
                            </div>
                            <div>
                              <div className="fw-bold text-dark mb-1">{client.name}</div>
                              <span
                                className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                                style={{
                                  fontSize: '12px',
                                  padding: '2px 10px',
                                  minWidth: '38px',
                                  backgroundColor: isEntreprise ? '#e0f2fe' : '#ffedd5',
                                  color: isEntreprise ? '#0284c7' : '#ea580c',
                                }}
                              >
                                {isEntreprise ? 'Entreprise' : 'Startup'}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="text-secondary px-2 py-3">
                          <div className="d-flex flex-column gap-1">
                            {client.phone && (
                              <div className="d-flex align-items-center gap-2">
                                <i className="bi bi-phone text-primary"></i>
                                <span>{client.phone}</span>
                              </div>
                            )}
                            {client.phone_fixe && (
                              <div className="d-flex align-items-center gap-2" style={{ color: '#6b7280', fontSize: '12px' }}>
                                <i className="bi bi-telephone text-secondary"></i>
                                <span>{client.phone_fixe}</span>
                              </div>
                            )}
                            {!client.phone && !client.phone_fixe && '—'}
                          </div>
                        </td>

                        <td className="text-secondary px-2 py-3">
                          {client.email ? (
                            <div className="d-flex align-items-center gap-2">
                              <i className="bi bi-envelope text-primary"></i>
                              <span>{client.email}</span>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>

                        <td className="text-secondary px-2 py-3">
                          {client.address ? (
                            <div className="d-flex align-items-center gap-2">
                              <i className="bi bi-geo-alt text-danger"></i>
                              <span>{client.address}</span>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>

                        <td className="text-secondary px-2 py-3">
                          <div className="d-flex align-items-center gap-2">
                            <i className="bi bi-calendar3 text-success"></i>
                            <div>
                              <div className="fw-medium text-dark">
                                {client.created_at
                                  ? new Date(client.created_at).toLocaleDateString('fr-FR')
                                  : '11/08/2026'}
                              </div>
                              <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                {client.created_at
                                  ? new Date(client.created_at).toLocaleTimeString('fr-FR', {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })
                                  : '11:30 AM'}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-2 py-3 text-end">
                          <div className="d-inline-flex gap-1 align-items-center">
                            <button
                              className="btn btn-sm btn-outline-primary rounded-3 px-2 py-1"
                              onClick={() => handleEdit(client)}
                              title="Modifier"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                              onClick={() => handleDelete(client)}
                              title="Supprimer"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-4 pt-2 border-top">
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Affichage de 1 à {filteredClients.length} sur {totalCount} clients
            </small>

            <div className="d-flex align-items-center gap-2">
              <button className="btn btn-sm btn-light border text-muted px-2" disabled>
                &lt;
              </button>
              <button className="btn btn-sm btn-primary px-3 rounded-2">1</button>
              <button className="btn btn-sm btn-light border text-muted px-2" disabled>
                &gt;
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5. MODALE POP-UP SMART PORT MANAGEMENT DESIGN */}
      {showForm && (
        <div className="sp-modal-overlay">
          <div className="sp-modal-card">
            {/* HEADER */}
            <div className="sp-modal-header">
              <div className="sp-header-content">
                <div className="sp-header-icon-badge">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div className="sp-header-text">
                  <h2>{editing ? 'Modifier la Fiche Client' : 'Nouveau Client'}</h2>
                  <p>
                    {editing
                      ? 'Mettez à jour les coordonnées et informations du client.'
                      : 'Enregistrez un nouveau client dans le système de gestion.'}
                  </p>
                </div>
              </div>
              <button type="button" className="sp-close-btn" onClick={resetForm} aria-label="Fermer">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* FORM BODY */}
            <form onSubmit={handleSubmit} noValidate className="sp-modal-form">
              <div className="sp-modal-body">
                <div className="sp-form-grid">
                  {/* Nom du client */}
                  <div className="sp-field">
                    <label className="sp-label">
                      Nom du client <span className="sp-required">*</span>
                    </label>
                    <div className="sp-input-group">
                      <div className="sp-input-icon-box">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="Nom ou Entreprise"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {/* Type */}
                  <div className="sp-field">
                    <label className="sp-label">Type</label>
                    <div className="sp-input-group">
                      <div className="sp-input-icon-box">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="4" y="2" width="16" height="20" rx="2" />
                          <path d="M9 22v-4h6v4" />
                          <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01" />
                        </svg>
                      </div>
                      <select
                        className="sp-select"
                        value={form.type}
                        onChange={(e) => setForm({ ...form, type: e.target.value })}
                      >
                        <option value="entreprise">Entreprise</option>
                        <option value="startup">Startup</option>
                      </select>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="sp-field">
                    <label className="sp-label">Email</label>
                    <div className="sp-input-group">
                      <div className="sp-input-icon-box">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                          <polyline points="22,6 12,13 2,6" />
                        </svg>
                      </div>
                      <input
                        type="email"
                        className="sp-input"
                        placeholder="email@domaine.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Téléphone Mobile */}
                  <div className="sp-field">
                    <label className="sp-label">Téléphone Mobile</label>
                    <div className="sp-input-group">
                      <div className="sp-input-icon-box">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                          <line x1="12" y1="18" x2="12.01" y2="18" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="+216 -- --- ---"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Téléphone Fixe */}
                  <div className="sp-field">
                    <label className="sp-label">Téléphone Fixe</label>
                    <div className="sp-input-group">
                      <div className="sp-input-icon-box">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="+216 71 --- ---"
                        value={form.phone_fixe}
                        onChange={(e) => setForm({ ...form, phone_fixe: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Adresse */}
                  <div className="sp-field">
                    <label className="sp-label">Adresse</label>
                    <div className="sp-input-group">
                      <div className="sp-input-icon-box">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        className="sp-input"
                        placeholder="Rue, Ville, Code Postal"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="sp-modal-footer">
                <button type="button" className="sp-btn sp-btn-secondary" onClick={resetForm}>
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
                  {editing ? 'Enregistrer' : 'Créer le client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SMART PORT MODAL STYLES */}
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
          max-width: 760px;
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

        /* FORM GRID */
        .sp-form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px 20px;
        }

        @media (max-width: 640px) {
          .sp-form-grid { grid-template-columns: 1fr; }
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

export default ClientsPage;