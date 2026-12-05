import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOwners, fetchShippingCompanies } from '../../features/partners/partnersSlice';

export default function PartnersOverviewPage() {
  const dispatch = useDispatch();
  const { owners = [], shippingCompanies = [], loading, error } = useSelector((s) => s.partners);

  // Filtre et recherche
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'owners', 'shipping'
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination pour Propriétaires
  const [currentPageOwners, setCurrentPageOwners] = useState(1);
  const [itemsPerPageOwners] = useState(5);

  // Pagination pour Compagnies Maritimes
  const [currentPageShipping, setCurrentPageShipping] = useState(1);
  const [itemsPerPageShipping] = useState(5);

  useEffect(() => {
    dispatch(fetchOwners());
    dispatch(fetchShippingCompanies());
  }, [dispatch]);

  // Réinitialiser la pagination lors d'une recherche
  useEffect(() => {
    setCurrentPageOwners(1);
    setCurrentPageShipping(1);
  }, [searchTerm, activeTab]);

  // Calculs KPI
  const totalOwners = owners.length;
  const totalShipping = shippingCompanies.length;
  const totalPartners = totalOwners + totalShipping;
  const countriesCount = new Set([
    ...owners.map((o) => o.country),
    ...shippingCompanies.map((c) => c.country),
  ].filter(Boolean)).size;

  // Filtrage des Propriétaires
  const filteredOwners = useMemo(() => {
    return owners.filter((o) => {
      const term = searchTerm.toLowerCase();
      return (
        o.name?.toLowerCase().includes(term) ||
        o.email?.toLowerCase().includes(term) ||
        o.phone?.includes(term) ||
        o.country?.toLowerCase().includes(term) ||
        o.address?.toLowerCase().includes(term) ||
        o.registration_number?.toLowerCase().includes(term) ||
        o.tax_id?.toLowerCase().includes(term)
      );
    });
  }, [owners, searchTerm]);

  // Filtrage des Compagnies Maritimes
  const filteredShipping = useMemo(() => {
    return shippingCompanies.filter((c) => {
      const term = searchTerm.toLowerCase();
      return (
        c.name?.toLowerCase().includes(term) ||
        c.country?.toLowerCase().includes(term) ||
        c.phone?.includes(term) ||
        c.email?.toLowerCase().includes(term) ||
        c.imo_company_number?.toLowerCase().includes(term) ||
        c.pi_club?.toLowerCase().includes(term)
      );
    });
  }, [shippingCompanies, searchTerm]);

  // Pagination
  const paginatedOwners = useMemo(() => {
    const start = (currentPageOwners - 1) * itemsPerPageOwners;
    return filteredOwners.slice(start, start + itemsPerPageOwners);
  }, [filteredOwners, currentPageOwners, itemsPerPageOwners]);

  const paginatedShipping = useMemo(() => {
    const start = (currentPageShipping - 1) * itemsPerPageShipping;
    return filteredShipping.slice(start, start + itemsPerPageShipping);
  }, [filteredShipping, currentPageShipping, itemsPerPageShipping]);

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 1. HEADER PAGE */}
      <div className="mb-4">
        <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
          <i className="bi bi-diagram-3 text-primary"></i>
          <span>Partenaires</span>
        </h2>
        <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
          Vue d'ensemble et consultation des propriétaires et compagnies maritimes.
        </p>
      </div>

      {/* 2. TABLEAU DE BORD (KPI) */}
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
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total Partenaires</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalPartners}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#d1fae5', color: '#10b981' }}
              >
                <i className="bi bi-person-badge fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Propriétaires</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalOwners}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-buildings fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Compagnies Maritimes</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalShipping}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#ffedd5', color: '#ea580c' }}
              >
                <i className="bi bi-globe fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Pays Couverts</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{countriesCount}</h3>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        
        <div className="d-flex gap-2">
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              activeTab === 'all' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setActiveTab('all')}
          >
            Tous les partenaires
          </button>
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              activeTab === 'owners' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setActiveTab('owners')}
          >
            Propriétaires
          </button>
          <button
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              activeTab === 'shipping' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setActiveTab('shipping')}
          >
            Compagnies Maritimes
          </button>
        </div>

        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Rechercher un partenaire..."
            style={{ fontSize: '0.875rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

      </div>

      {/* 4. TABLEAUX CÔTE À CÔTE (ROW) */}
      {loading ? (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <div className="row g-4">
          
          {/* TABLEAU 1: PROPRIÉTAIRES */}
          {(activeTab === 'all' || activeTab === 'owners') && (
            <div className={activeTab === 'all' ? 'col-xl-6 col-12' : 'col-12'}>
              <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden h-100">
                <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
                  <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                    <i className="bi bi-person-badge text-primary"></i>
                    <span>Propriétaires</span>
                  </h6>
                </div>
                <div className="card-body p-3">
                  <div className="table-responsive">
                    <table className="table align-middle table-hover mb-0">
                      <thead>
                        <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                          <th className="py-2 px-2">NOM / ENTREPRISE</th>
                          <th className="py-2 px-2">PAYS</th>
                          <th className="py-2 px-2">TÉLÉPHONE</th>
                          <th className="py-2 px-2">EMAIL</th>
                          <th className="py-2 px-2">ADRESSE</th>
                          <th className="py-2 px-2">N° REG / TAX ID</th>
                        </tr>
                      </thead>
                      <tbody style={{ fontSize: '13px' }}>
                        {paginatedOwners.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="text-center py-4 text-muted">
                              Aucun propriétaire trouvé
                            </td>
                          </tr>
                        ) : (
                          paginatedOwners.map((o) => (
                            <tr key={o.id}>
                              <td className="fw-bold text-dark px-2 py-3">{o.name}</td>
                              <td className="text-secondary px-2 py-3">{o.country || '—'}</td>
                              <td className="text-secondary px-2 py-3">{o.phone || '—'}</td>
                              <td className="text-secondary px-2 py-3">{o.email || '—'}</td>
                              <td className="text-secondary px-2 py-3">{o.address || '—'}</td>
                              <td className="text-secondary px-2 py-3" style={{ color: '#6b7280', fontSize: '12px' }}>
                                <div>Reg: {o.registration_number || '—'}</div>
                                <div>Tax ID: {o.tax_id || '—'}</div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TABLEAU 2: COMPAGNIES MARITIMES */}
          {(activeTab === 'all' || activeTab === 'shipping') && (
            <div className={activeTab === 'all' ? 'col-xl-6 col-12' : 'col-12'}>
              <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden h-100">
                <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
                  <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
                    <i className="bi bi-buildings text-primary"></i>
                    <span>Compagnies Maritimes</span>
                  </h6>
                </div>
                <div className="card-body p-3">
                  <div className="table-responsive">
                    <table className="table align-middle table-hover mb-0">
                      <thead>
                        <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                          <th className="py-2 px-2">NOM / COMPAGNIE</th>
                          <th className="py-2 px-2">PAYS</th>
                          <th className="py-2 px-2">TÉLÉPHONE</th>
                          <th className="py-2 px-2">EMAIL</th>
                          <th className="py-2 px-2">IMO / P&I CLUB</th>
                          <th className="py-2 px-2 text-center">NB DE NAVIRES</th>
                        </tr>
                      </thead>
                      <tbody style={{ fontSize: '13px' }}>
                        {paginatedShipping.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="text-center py-4 text-muted">
                              Aucune compagnie trouvée
                            </td>
                          </tr>
                        ) : (
                          paginatedShipping.map((c) => (
                            <tr key={c.id}>
                              <td className="fw-bold text-dark px-2 py-3">{c.name}</td>
                              <td className="text-secondary px-2 py-3">{c.country || '—'}</td>
                              <td className="text-secondary px-2 py-3">{c.phone || c.contact || '—'}</td>
                              <td className="text-secondary px-2 py-3">{c.email || '—'}</td>
                              <td className="text-secondary px-2 py-3" style={{ color: '#6b7280', fontSize: '12px' }}>
                                <div>IMO: {c.imo_company_number || '—'}</div>
                                <div>P&I: {c.pi_club || '—'}</div>
                              </td>
                              <td className="px-2 py-3 text-center">
                                <span 
                                  className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                                  style={{ 
                                    backgroundColor: '#dbeafe', 
                                    color: '#2563eb', 
                                    minWidth: '38px', 
                                    padding: '2px 10px',
                                    fontSize: '12px'
                                  }}
                                >
                                  {c.ships_count || c.vessels_count || 0}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}