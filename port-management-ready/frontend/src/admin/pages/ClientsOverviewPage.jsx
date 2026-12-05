import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClients } from '../../features/clients/clientsSlice';

export default function ClientsOverviewPage() {
  const dispatch = useDispatch();
  const { clients = [], loading, error } = useSelector((state) => state.clients);

  const [searchTerm, setSearchTerm] = useState('');

  // États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    dispatch(fetchClients());
  }, [dispatch]);

  // Réinitialiser la page à 1 en cas de recherche
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculs KPI
  const totalCount = clients.length;
  const withPhoneCount = clients.filter((c) => c.phone || c.phone_fixe).length;
  const withEmailCount = clients.filter((c) => c.email).length;
  const entreprisesCount = clients.filter((c) => (c.type || 'entreprise') === 'entreprise').length;

  const phonePercent = totalCount ? Math.round((withPhoneCount / totalCount) * 100) : 0;
  const emailPercent = totalCount ? Math.round((withEmailCount / totalCount) * 100) : 0;

  // Filtrage
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const term = searchTerm.toLowerCase();
      return (
        c.name?.toLowerCase().includes(term) ||
        c.email?.toLowerCase().includes(term) ||
        c.phone?.includes(term) ||
        c.phone_fixe?.includes(term) ||
        c.address?.toLowerCase().includes(term)
      );
    });
  }, [clients, searchTerm]);

  // Calculs de Pagination
  const totalItems = filteredClients.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

  const startIndex = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endIndex = Math.min(currentPage * itemsPerPage, totalItems);

  const paginatedClients = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredClients.slice(start, start + itemsPerPage);
  }, [filteredClients, currentPage, itemsPerPage]);

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* 1. EN-TÊTE DE LA PAGE */}
      <div className="mb-4">
        <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
          <i className="bi bi-people text-primary"></i>
          <span>Clients</span>
        </h2>
        <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
          Gérez votre liste de clients, coordonnées et informations.
        </p>
      </div>

      {/* 2. TABLEAU DE BORD (KPI) */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          
          {/* Total Clients */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#e0f2fe', color: '#0284c7' }}
              >
                <i className="bi bi-people fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Total Clients</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{totalCount}</h3>
              </div>
            </div>
          </div>

          {/* Contacts */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#d1fae5', color: '#10b981' }}
              >
                <i className="bi bi-telephone fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Contacts</small>
                <div className="d-flex align-items-baseline gap-2">
                  <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{withPhoneCount}</h3>
                  <small className="text-success fw-medium" style={{ fontSize: '0.75rem' }}>{phonePercent}%</small>
                </div>
              </div>
            </div>
          </div>

          {/* Emails */}
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-envelope fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Emails</small>
                <div className="d-flex align-items-baseline gap-2">
                  <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{withEmailCount}</h3>
                  <small className="fw-medium" style={{ color: '#9333ea', fontSize: '0.75rem' }}>{emailPercent}%</small>
                </div>
              </div>
            </div>
          </div>

          {/* Entreprises */}
          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" 
                style={{ width: 48, height: 48, backgroundColor: '#ffedd5', color: '#ea580c' }}
              >
                <i className="bi bi-building fs-5"></i>
              </div>
              <div>
                <small className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>Entreprises</small>
                <h3 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>{entreprisesCount}</h3>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 3. BARRE DE FILTRES ET RECHERCHE (ALIGNÉE À GAUCHE) */}
      <div className="d-flex justify-content-start align-items-center mb-4 flex-wrap gap-3">
        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            placeholder="Rechercher un client..."
            style={{ fontSize: '0.875rem' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* 4. TABLEAU DES CLIENTS */}
      {loading ? (
        <div className="text-center py-5 bg-white rounded-4 shadow-sm">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
          <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
            <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
              <i className="bi bi-people text-primary"></i>
              <span>Liste des Clients</span>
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
                  </tr>
                </thead>
                <tbody style={{ fontSize: '13px' }}>
                  {paginatedClients.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        Aucun client trouvé.
                      </td>
                    </tr>
                  ) : (
                    paginatedClients.map((client) => {
                      const isStartup = client.type === 'startup';
                      return (
                        <tr key={client.id}>
                          {/* CLIENT */}
                          <td className="fw-bold text-dark px-2 py-3">
                            <div className="d-flex align-items-center gap-2">
                              <span>{client.name}</span>
                              <span 
                                className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill ms-1"
                                style={{ 
                                  backgroundColor: isStartup ? '#ffedd5' : '#e0f2fe', 
                                  color: isStartup ? '#ea580c' : '#0284c7', 
                                  fontSize: '12px', 
                                  padding: '2px 10px',
                                  minWidth: '38px' 
                                }}
                              >
                                {isStartup ? 'Startup' : 'Entreprise'}
                              </span>
                            </div>
                          </td>

                          {/* TÉLÉPHONE / FIXE */}
                          <td className="text-secondary px-2 py-3">
                            <div>{client.phone || '—'}</div>
                            {client.phone_fixe && (
                              <div style={{ color: '#6b7280', fontSize: '12px' }}>
                                Fixe: {client.phone_fixe}
                              </div>
                            )}
                          </td>

                          {/* EMAIL */}
                          <td className="text-secondary px-2 py-3">
                            {client.email || '—'}
                          </td>

                          {/* ADRESSE */}
                          <td className="text-secondary px-2 py-3">
                            {client.address || '—'}
                          </td>

                          {/* AJOUTÉ LE */}
                          <td className="text-secondary px-2 py-3">
                            <div>
                              {client.created_at
                                ? new Date(client.created_at).toLocaleDateString('fr-FR')
                                : '12/08/2026'}
                            </div>
                            <div style={{ color: '#6b7280', fontSize: '12px' }}>
                              {client.created_at
                                ? new Date(client.created_at).toLocaleTimeString('fr-FR', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : '13:03'}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="d-flex justify-content-between align-items-center mt-4 pt-2 border-top flex-wrap gap-2">
              <small className="text-muted" style={{ fontSize: '0.8125rem' }}>
                Affichage de {startIndex} à {endIndex} sur {totalItems} clients
              </small>

              <div className="d-flex align-items-center gap-2">
                <button
                  className="btn btn-sm btn-white bg-white border text-secondary rounded-3 px-2"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                >
                  &lt;
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`btn btn-sm rounded-3 px-3 fw-medium ${
                      currentPage === page ? 'btn-primary' : 'btn-white bg-white border text-secondary'
                    }`}
                    style={{ fontSize: '0.875rem' }}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  className="btn btn-sm btn-white bg-white border text-secondary rounded-3 px-2"
                  disabled={currentPage === totalPages || totalItems === 0}
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                >
                  &gt;
                </button>

                <select
                  className="form-select form-select-sm border rounded-3 ms-2 bg-white text-secondary"
                  style={{ width: '115px', fontSize: '0.875rem' }}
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
          </div>
        </div>
      )}

    </div>
  );
}