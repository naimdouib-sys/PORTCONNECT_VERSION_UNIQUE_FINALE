import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchOwners,
  deleteOwner,
  fetchShippingCompanies,
  deleteShippingCompany,
} from '../../features/partners/partnersSlice';
import OwnerFormModal from './OwnerFormModal';
import ShippingCompanyFormModal from './ShippingCompanyFormModal.jsx';

export default function PartnersManagementPage() {
  const dispatch = useDispatch();
  const { owners = [], shippingCompanies = [], loading, error } = useSelector((s) => s.partners);

  const [activeTab, setActiveTab] = useState('owners'); // 'owners' ou 'shipping'
  const [searchTerm, setSearchTerm] = useState('');

  // Modales states
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [editingOwner, setEditingOwner] = useState(null);

  const [showShippingModal, setShowShippingModal] = useState(false);
  const [editingShipping, setEditingShipping] = useState(null);

  useEffect(() => {
    dispatch(fetchOwners());
    dispatch(fetchShippingCompanies());
  }, [dispatch]);

  // Handlers Propriétaires
  const handleEditOwner = (owner) => {
    setEditingOwner(owner);
    setShowOwnerModal(true);
  };

  const handleDeleteOwner = async (owner) => {
    if (window.confirm(`Supprimer le propriétaire "${owner.name}" ?`)) {
      await dispatch(deleteOwner(owner.id));
    }
  };

  // Handlers Compagnies Maritimes
  const handleEditShipping = (sc) => {
    setEditingShipping(sc);
    setShowShippingModal(true);
  };

  const handleDeleteShipping = async (sc) => {
    if (window.confirm(`Supprimer la compagnie "${sc.name}" ?`)) {
      await dispatch(deleteShippingCompany(sc.id));
    }
  };

  // Filtrage
  const filteredOwners = useMemo(() => {
    return owners.filter((o) => {
      const term = searchTerm.toLowerCase();
      return (
        o.name?.toLowerCase().includes(term) ||
        o.country?.toLowerCase().includes(term) ||
        o.phone?.includes(term) ||
        o.email?.toLowerCase().includes(term) ||
        o.address?.toLowerCase().includes(term) ||
        o.registration_number?.toLowerCase().includes(term) ||
        o.tax_id?.toLowerCase().includes(term)
      );
    });
  }, [owners, searchTerm]);

  const filteredShipping = useMemo(() => {
    return shippingCompanies.filter((c) => {
      const term = searchTerm.toLowerCase();
      return (
        c.name?.toLowerCase().includes(term) ||
        c.country?.toLowerCase().includes(term) ||
        c.contact?.toLowerCase().includes(term) ||
        c.email?.toLowerCase().includes(term) ||
        c.imo_company_number?.toLowerCase().includes(term) ||
        c.pi_club?.toLowerCase().includes(term)
      );
    });
  }, [shippingCompanies, searchTerm]);

  // Calculs KPI
  const totalFleet = useMemo(() => {
    return shippingCompanies.reduce(
      (acc, sc) => acc + (sc.fleet_size ?? sc.boats?.length ?? 0),
      0
    );
  }, [shippingCompanies]);

  return (
    <div
      className="container-fluid py-4 px-4"
      style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}
    >
      {/* 2. EN-TÊTE DE LA PAGE (PAGE HEADER) */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2
            className="fw-bold mb-1 text-dark d-flex align-items-center gap-2"
            style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}
          >
            <i className="bi bi-people-fill text-primary"></i>
            Gestion des Partenaires
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Gestion administrative des propriétaires et compagnies maritimes.
          </p>
        </div>

        <div>
          {activeTab === 'owners' ? (
            <button
              type="button"
              className="btn btn-primary rounded-3 px-3 fw-medium d-flex align-items-center gap-2"
              style={{ fontSize: '0.875rem' }}
              onClick={() => {
                setEditingOwner(null);
                setShowOwnerModal(true);
              }}
            >
              <i className="bi bi-plus-lg"></i> Nouveau Propriétaire
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary rounded-3 px-3 fw-medium d-flex align-items-center gap-2"
              style={{ fontSize: '0.875rem' }}
              onClick={() => {
                setEditingShipping(null);
                setShowShippingModal(true);
              }}
            >
              <i className="bi bi-plus-lg"></i> Nouvelle Compagnie
            </button>
          )}
        </div>
      </div>

      {/* 3. TABLEAU DE BORD / CARTES KPI (KPI DASHBOARD) */}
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
                  Total Partenaires
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {owners.length + shippingCompanies.length}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#fef3c7', color: '#d97706' }}
              >
                <i className="bi bi-person-badge fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Propriétaires
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {owners.length}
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
                <i className="bi bi-buildings fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Compagnies Maritimes
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {shippingCompanies.length}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-water fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Flotte Totale
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalFleet} navires
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              activeTab === 'owners' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setActiveTab('owners')}
          >
            <i className="bi bi-person-badge me-2"></i>Propriétaires ({owners.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              activeTab === 'shipping' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setActiveTab('shipping')}
          >
            <i className="bi bi-buildings me-2"></i>Compagnies Maritimes ({shippingCompanies.length})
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
              placeholder="Rechercher par nom, pays, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 5. DESIGN ET TYPOGRAPHIE DES TABLEAUX */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6
            className="fw-bold text-dark mb-0 d-flex align-items-center gap-2"
            style={{ fontSize: '1rem' }}
          >
            <i
              className={`bi bi-${
                activeTab === 'owners' ? 'person-badge' : 'buildings'
              } text-primary`}
            ></i>
            {activeTab === 'owners'
              ? 'Liste des Propriétaires'
              : 'Liste des Compagnies Maritimes'}
          </h6>
        </div>

        <div className="card-body p-3">
          {loading ? (
            <div className="text-center py-5">
              <div
                className="spinner-border spinner-border-sm text-primary me-2"
                role="status"
              ></div>
              <span className="text-muted">Chargement des données...</span>
            </div>
          ) : error ? (
            <div className="alert alert-danger mb-0">{error}</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr
                    className="border-bottom"
                    style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}
                  >
                    {activeTab === 'owners' ? (
                      <>
                        <th className="py-2 px-2">NOM / ENTREPRISE</th>
                        <th className="py-2 px-2">PAYS</th>
                        <th className="py-2 px-2">TÉLÉPHONE</th>
                        <th className="py-2 px-2">EMAIL</th>
                        <th className="py-2 px-2">ADRESSE</th>
                        <th className="py-2 px-2">N° REG / TAX ID</th>
                        <th className="py-2 px-2 text-end">ACTIONS</th>
                      </>
                    ) : (
                      <>
                        <th className="py-2 px-2">NOM / COMPAGNIE</th>
                        <th className="py-2 px-2">PAYS</th>
                        <th className="py-2 px-2">TÉLÉPHONE</th>
                        <th className="py-2 px-2">EMAIL</th>
                        <th className="py-2 px-2">IMO / P&I CLUB</th>
                        <th className="py-2 px-2 text-center">NB DE NAVIRES</th>
                        <th className="py-2 px-2 text-end">ACTIONS</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody style={{ fontSize: '13px' }}>
                  {/* TABLEAU PROPRIÉTAIRES */}
                  {activeTab === 'owners' &&
                    (filteredOwners.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-5 px-2">
                          <i className="bi bi-inbox fs-2 d-block text-secondary mb-2"></i>
                          Aucun propriétaire enregistré.
                        </td>
                      </tr>
                    ) : (
                      filteredOwners.map((owner) => (
                        <tr key={owner.id}>
                          <td className="fw-bold text-dark px-2 py-3">
                            <span className="text-primary">{owner.name}</span>
                          </td>
                          <td className="text-secondary px-2 py-3">
                            {owner.country || '—'}
                          </td>
                          <td className="text-secondary px-2 py-3">
                            {owner.phone || '—'}
                          </td>
                          <td className="text-secondary px-2 py-3">
                            {owner.email || '—'}
                          </td>
                          <td className="text-secondary px-2 py-3">
                            {owner.address || '—'}
                          </td>
                          <td className="text-secondary px-2 py-3">
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              <span className="fw-medium">Reg:</span>{' '}
                              {owner.registration_number || '—'}
                            </div>
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              <span className="fw-medium">Tax ID:</span>{' '}
                              {owner.tax_id || '—'}
                            </div>
                          </td>
                          <td className="px-2 py-3 text-end">
                            <div className="d-inline-flex gap-1 align-items-center">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary rounded-3 px-2 py-1"
                                title="Modifier"
                                onClick={() => handleEditOwner(owner)}
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                                title="Supprimer"
                                onClick={() => handleDeleteOwner(owner)}
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ))}

                  {/* TABLEAU COMPAGNIES MARITIMES */}
                  {activeTab === 'shipping' &&
                    (filteredShipping.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-5 px-2">
                          <i className="bi bi-inbox fs-2 d-block text-secondary mb-2"></i>
                          Aucune compagnie maritime enregistrée.
                        </td>
                      </tr>
                    ) : (
                      filteredShipping.map((sc) => {
                        const count = sc.fleet_size ?? sc.boats?.length ?? 0;
                        return (
                          <tr key={sc.id}>
                            <td className="fw-bold text-dark px-2 py-3">
                              <span className="text-primary">{sc.name}</span>
                            </td>
                            <td className="text-secondary px-2 py-3">
                              {sc.country || '—'}
                            </td>
                            <td className="text-secondary px-2 py-3">
                              {sc.contact || '—'}
                            </td>
                            <td className="text-secondary px-2 py-3">
                              {sc.email || '—'}
                            </td>
                            <td className="text-secondary px-2 py-3">
                              <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                <span className="fw-medium">IMO:</span>{' '}
                                {sc.imo_company_number || '—'}
                              </div>
                              <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                <span className="fw-medium">P&I:</span>{' '}
                                {sc.pi_club || '—'}
                              </div>
                            </td>
                            <td className="px-2 py-3 text-center">
                              <span
                                className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                                style={{
                                  fontSize: '12px',
                                  padding: '2px 10px',
                                  minWidth: '38px',
                                  backgroundColor: '#e0f2fe',
                                  color: '#0369a1',
                                }}
                              >
                                {count}
                              </span>
                            </td>
                            <td className="px-2 py-3 text-end">
                              <div className="d-inline-flex gap-1 align-items-center">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-primary rounded-3 px-2 py-1"
                                  title="Modifier"
                                  onClick={() => handleEditShipping(sc)}
                                >
                                  <i className="bi bi-pencil"></i>
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                                  title="Supprimer"
                                  onClick={() => handleDeleteShipping(sc)}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pied du tableau */}
          <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Affichage de{' '}
              <strong>
                {activeTab === 'owners' ? filteredOwners.length : filteredShipping.length}
              </strong>{' '}
              sur{' '}
              <strong>
                {activeTab === 'owners' ? owners.length : shippingCompanies.length}
              </strong>{' '}
              enregistrement(s)
            </small>
          </div>
        </div>
      </div>

      {/* Modales */}
      <OwnerFormModal
        show={showOwnerModal}
        onClose={() => setShowOwnerModal(false)}
        editing={editingOwner}
      />

      <ShippingCompanyFormModal
        show={showShippingModal}
        onClose={() => setShowShippingModal(false)}
        editing={editingShipping}
      />
    </div>
  );
}