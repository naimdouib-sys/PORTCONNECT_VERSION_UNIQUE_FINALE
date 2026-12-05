import { useEffect, useState, useMemo } from 'react';
import axiosInstance from '../../api/axiosInstance';

export default function AgenciesOverviewPage() {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Chargement des agences depuis l'API
  const loadAgencies = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/api/companies/agencies/');
      setAgencies(response.data.results ?? response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des agences :', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgencies();
  }, []);

  // Filtrage des agences selon la barre de recherche
  const filteredAgencies = useMemo(() => {
    return agencies.filter((agency) => {
      const term = searchTerm.toLowerCase();
      return (
        agency.name?.toLowerCase().includes(term) ||
        agency.city?.toLowerCase().includes(term) ||
        agency.address?.toLowerCase().includes(term) ||
        agency.email?.toLowerCase().includes(term) ||
        agency.phone_mobile?.includes(term) ||
        agency.phone_fixe?.includes(term) ||
        agency.fax?.includes(term)
      );
    });
  }, [agencies, searchTerm]);

  // Calcul du total des employés
  const totalEmployees = useMemo(() => {
    return agencies.reduce((acc, a) => acc + (Number(a.employee_count) || 0), 0);
  }, [agencies]);

  // Calcul du nombre de villes uniques
  const totalCities = useMemo(() => {
    return new Set(agencies.map((a) => a.city).filter(Boolean)).size;
  }, [agencies]);

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 1. EN-TÊTE DE LA PAGE */}
      <div className="mb-4">
        <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
          <i className="bi bi-building text-primary"></i>
          <span>Gestion des Agences</span>
        </h2>
        <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
          Consignataires et représentants maritimes (Vue d'ensemble)
        </p>
      </div>

      {/* 2. TABLEAU DE BORD (CARTES KPI) */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          
          {/* Total Agences */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#e0f2fe', color: '#0284c7' }}
              >
                <i className="bi bi-building fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total Agences</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{agencies.length}</h3>
              </div>
            </div>
          </div>

          {/* Villes */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#d1fae5', color: '#10b981' }}
              >
                <i className="bi bi-geo-alt fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Villes</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalCities}</h3>
              </div>
            </div>
          </div>

          {/* Total Employés */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-people fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total Employés</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalEmployees}</h3>
              </div>
            </div>
          </div>

          {/* Secteur */}
          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#ffedd5', color: '#ea580c' }}
              >
                <i className="bi bi-water fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Secteur</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>Maritime</h3>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-start align-items-center mb-4 flex-wrap gap-3">
        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Rechercher une agence..."
            style={{ fontSize: '0.875rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 4. TABLEAU DES AGENCES */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
            <i className="bi bi-building text-primary"></i>
            <span>Liste des Agences</span>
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
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                    <th className="py-2 px-2">NOM DE L'AGENCE</th>
                    <th className="py-2 px-2">VILLE / ADRESSE</th>
                    <th className="py-2 px-2">EMAIL</th>
                    <th className="py-2 px-2">CONTACTS</th>
                    <th className="py-2 px-2">FAX</th>
                    <th className="py-2 px-2">EMPLOYÉS</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: '13px' }}>
                  {filteredAgencies.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center py-4 text-muted">
                        Aucune agence trouvée.
                      </td>
                    </tr>
                  ) : (
                    filteredAgencies.map((agency) => (
                      <tr key={agency.id}>
                        
                        {/* NOM DE L'AGENCE */}
                        <td className="fw-bold text-dark px-2 py-3">
                          <div className="d-flex align-items-center gap-2">
                            <div 
                              className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                              style={{ width: 36, height: 36, backgroundColor: '#e0f2fe', color: '#0284c7' }}
                            >
                              <i className="bi bi-building"></i>
                            </div>
                            <span>{agency.name}</span>
                          </div>
                        </td>

                        {/* VILLE / ADRESSE */}
                        <td className="text-secondary px-2 py-3">
                          <div>{agency.city || '—'}</div>
                          {agency.address && (
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              {agency.address}
                            </div>
                          )}
                        </td>

                        {/* EMAIL */}
                        <td className="text-secondary px-2 py-3">
                          {agency.email ? (
                            <div className="d-flex align-items-center gap-2">
                              <i className="bi bi-envelope text-primary"></i>
                              <span>{agency.email}</span>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>

                        {/* CONTACTS */}
                        <td className="text-secondary px-2 py-3">
                          {agency.phone_mobile && (
                            <div>
                              <i className="bi bi-phone text-primary me-1"></i>
                              {agency.phone_mobile}
                            </div>
                          )}
                          {agency.phone_fixe && (
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              Fixe: {agency.phone_fixe}
                            </div>
                          )}
                          {!agency.phone_mobile && !agency.phone_fixe && '—'}
                        </td>

                        {/* FAX */}
                        <td className="text-secondary px-2 py-3">
                          {agency.fax ? (
                            <div>
                              <i className="bi bi-printer text-muted me-1"></i>
                              {agency.fax}
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>

                        {/* EMPLOYÉS */}
                        <td className="text-secondary px-2 py-3">
                          <span 
                            className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                            style={{ 
                              backgroundColor: '#e0f2fe', 
                              color: '#0284c7', 
                              fontSize: '12px', 
                              padding: '2px 10px',
                              minWidth: '38px' 
                            }}
                          >
                            {agency.employee_count ?? 0} employé(s)
                          </span>
                        </td>

                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}