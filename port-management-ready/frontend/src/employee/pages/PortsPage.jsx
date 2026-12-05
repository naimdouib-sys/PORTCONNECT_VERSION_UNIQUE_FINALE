import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPorts, createPort } from '../../features/companies/portsSlice';

// Image de secours / par défaut
const DEFAULT_IMAGE = '/images/port-placeholder.jpg';

const normalizeText = (text = '') => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim();
const getPositionsCount = (port) => Array.isArray(port.positions) ? port.positions.length : Number(port.positionsCount ?? port.quaysCount ?? 0);

// Helper pour le code ISO du pays (drapeau)
const getCountryCode = (countryName = '') => {
  const name = countryName.toLowerCase().trim();
  const countryMap = {
    'égypte': 'eg',
    'tunisie': 'tn',
    'france': 'fr',
    'spain': 'es',
    'espagne': 'es',
    'italy': 'it',
    'italie': 'it',
    'morocco': 'ma',
    'maroc': 'ma',
    'germany': 'de',
    'allemagne': 'de',
    'united kingdom': 'gb',
    'uk': 'gb',
    'usa': 'us',
    'turkey': 'tr',
    'turquie': 'tr',
    'greece': 'gr',
    'grèce': 'gr',
    'egypt': 'eg',
    'algeria': 'dz',
    'algérie': 'dz',
    'pays-bas': 'nl',
    'belgique': 'be',
    'royaume-uni': 'gb',
    'portugal': 'pt',
    'états-unis': 'us',
    'canada': 'ca',
    'brésil': 'br',
    'mexique': 'mx',
    'chine': 'cn',
    'japon': 'jp',
    'corée du sud': 'kr',
    'inde': 'in',
    'émirats arabes unis': 'ae',
    'arabie saoudite': 'sa',
    'malaisie': 'my',
    'singapour': 'sg',
    'afrique du sud': 'za',
    'australie': 'au',
    'chili': 'cl',
    'indonésie': 'id',
    'pakistan': 'pk',
    'vietnam': 'vn',
    'nigeria': 'ng',
    'kenya': 'ke',
    'nouvelle-zélande': 'nz',
    'sri lanka': 'lk',
  };
  return countryMap[name] || 'un';
};

export default function PortsPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { ports = [], loading, error } = useSelector((state) => state.ports);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [positionsFilter, setPositionsFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newPort, setNewPort] = useState({ name: '', country: '', imageFile: null });
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    dispatch(fetchPorts());
  }, [dispatch]);

  // CALCULS KPIS DYNAMIQUES
  const kpis = useMemo(() => {
    const totalPorts = ports.length;
    const countriesCount = new Set(ports.map((p) => p.country).filter(Boolean)).size;
    const totalPositions = ports.reduce((acc, p) => acc + getPositionsCount(p), 0);
    const activePorts = ports.filter((p) => p.latitude != null && p.longitude != null).length;

    return { totalPorts, countriesCount, totalPositions, activePorts };
  }, [ports]);

  const countriesList = useMemo(() => {
    return Array.from(new Set(ports.map((p) => p.country))).filter(Boolean).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [ports]);

  // Filtres appliqués sur le catalogue complet ; pagination uniquement sur les résultats.
  const filteredPorts = useMemo(() => {
    const query = normalizeText(searchTerm);
    return ports
      .filter((port) => {
        const matchesSearch = !query || normalizeText(`${port.name || ''} ${port.country || ''}`).includes(query);
        const matchesCountry = selectedCountry === 'All' || port.country === selectedCountry;
        const positions = getPositionsCount(port);
        const matchesPositions = positionsFilter === 'all' || (positionsFilter === 'with' ? positions > 0 : positions === 0);
        return matchesSearch && matchesCountry && matchesPositions;
      })
      .sort((a, b) => {
        if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '', 'fr', { sensitivity: 'base' });
        if (sortBy === 'name-desc') return (b.name || '').localeCompare(a.name || '', 'fr', { sensitivity: 'base' });
        if (sortBy === 'country-asc') return (a.country || '').localeCompare(b.country || '', 'fr', { sensitivity: 'base' }) || (a.name || '').localeCompare(b.name || '', 'fr');
        if (sortBy === 'positions-desc') return getPositionsCount(b) - getPositionsCount(a) || (a.name || '').localeCompare(b.name || '', 'fr');
        return 0;
      });
  }, [ports, searchTerm, selectedCountry, positionsFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredPorts.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const paginatedPorts = useMemo(
    () => filteredPorts.slice(startIndex, startIndex + itemsPerPage),
    [filteredPorts, startIndex, itemsPerPage]
  );
  const visiblePages = useMemo(() => {
    const pages = new Set([1, totalPages]);
    for (let page = Math.max(1, safePage - 2); page <= Math.min(totalPages, safePage + 2); page++) pages.add(page);
    const ordered = Array.from(pages).sort((a, b) => a - b);
    const result = [];
    ordered.forEach((page, index) => {
      if (index && page - ordered[index - 1] > 1) result.push(`dots-${page}`);
      result.push(page);
    });
    return result;
  }, [safePage, totalPages]);
  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCountry('All');
    setPositionsFilter('all');
    setSortBy('name-asc');
    setCurrentPage(1);
  };
  const hasFilters = searchTerm.trim() || selectedCountry !== 'All' || positionsFilter !== 'all' || sortBy !== 'name-asc';

  const handlePortClick = (portId) => {
    navigate(`/employee/ports/${portId}`);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setNewPort((prev) => ({ ...prev, imageFile: file }));
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAddPortSubmit = async (e) => {
    e.preventDefault();
    if (!newPort.name || !newPort.country) return;

    const formData = new FormData();
    formData.append('name', newPort.name);
    formData.append('country', newPort.country);
    if (newPort.imageFile) {
      formData.append('image', newPort.imageFile);
    }

    try {
      await dispatch(createPort(formData)).unwrap();
      setNewPort({ name: '', country: '', imageFile: null });
      setImagePreview(null);
      setShowAddModal(false);
      setCurrentPage(1);
      dispatch(fetchPorts());
    } catch (err) {
      console.error('Erreur lors de la création du port:', err);
    }
  };

  const getPortImageUrl = (port) => {
    const imgSrc = port.image || port.imageUrl || port.image_url || port.photo;
    if (!imgSrc) return DEFAULT_IMAGE;
    return imgSrc;
  };

  if (loading && ports.length === 0) {
    return (
      <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status" />
          <p className="text-muted mt-2 mb-0">Chargement des ports…</p>
        </div>
      </div>
    );
  }

  if (error && ports.length === 0) {
    return (
      <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
        <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3 shadow-sm">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>Erreur : {typeof error === 'string' ? error : 'Impossible de charger les ports.'}</span>
          <button className="btn btn-outline-danger btn-sm ms-auto" onClick={() => dispatch(fetchPorts())}>
            <i className="bi bi-arrow-clockwise me-1"></i>Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      <style>{`
        .port-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .port-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08) !important;
        }
      `}</style>

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2
            className="fw-bold mb-1 text-dark d-flex align-items-center gap-2"
            style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}
          >
            <i className="bi bi-geo-alt text-primary"></i>
            Ports
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Gérez et consultez tous les ports enregistrés.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary btn-sm rounded-3 px-3 fw-medium d-flex align-items-center gap-2"
          style={{ height: 38 }}
        >
          <i className="bi bi-plus-lg"></i>
          <span>Ajouter un port</span>
        </button>
      </div>

      {/* KPI DASHBOARD */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48, backgroundColor: '#eff6ff' }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 text-primary"
              >
                <i className="bi bi-buildings fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total des ports
                </span>
                <p className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {kpis.totalPorts}
                </p>
                <span className="text-muted" style={{ fontSize: '11px' }}>
                  Ports enregistrés
                </span>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48, backgroundColor: '#ecfdf5' }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 text-success"
              >
                <i className="bi bi-globe2 fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Pays couverts
                </span>
                <p className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {kpis.countriesCount}
                </p>
                <span className="text-muted" style={{ fontSize: '11px' }}>
                  Pays différents
                </span>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#f5f3ff', color: '#8b5cf6' }}
              >
                <i className="bi bi-pin-map fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Positions totales
                </span>
                <p className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {kpis.totalPositions}
                </p>
                <span className="text-muted" style={{ fontSize: '11px' }}>
                  Emplacements
                </span>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                style={{ width: 48, height: 48, backgroundColor: '#fff7ed', color: '#f97316' }}
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
              >
                <i className="bi bi-buildings fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Ports géolocalisés
                </span>
                <p className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {kpis.activePorts}
                </p>
                <span className="text-muted" style={{ fontSize: '11px' }}>
                  Coordonnées renseignées
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FILTRES */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div
          className="input-group input-group-sm bg-white rounded-3 border shadow-sm"
          style={{ width: 380, height: 38 }}
        >
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            style={{ fontSize: '0.875rem' }}
            placeholder="Rechercher un port par nom ou pays..."
            value={searchTerm}
            aria-label="Rechercher un port par nom ou pays"
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select
            className="form-select form-select-sm bg-white border shadow-sm rounded-3 text-secondary"
            style={{ fontSize: '0.875rem', height: 38, width: 170 }}
            value={selectedCountry}
            onChange={(e) => {
              setSelectedCountry(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">🌐 Tous les pays</option>
            {countriesList.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>

          <select
            className="form-select form-select-sm bg-white border shadow-sm rounded-3 text-secondary"
            style={{ fontSize: '0.875rem', height: 38, width: 155 }}
            aria-label="Filtrer par présence de positions"
            value={positionsFilter}
            onChange={(e) => { setPositionsFilter(e.target.value); setCurrentPage(1); }}
          >
            <option value="all">Toutes les positions</option>
            <option value="with">Avec positions</option>
            <option value="without">Sans positions</option>
          </select>

          <select
            className="form-select form-select-sm bg-white border shadow-sm rounded-3 text-secondary"
            style={{ fontSize: '0.875rem', height: 38, width: 160 }}
            aria-label="Trier les ports"
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
          >
            <option value="name-asc">↕ Nom (A-Z)</option>
            <option value="name-desc">↕ Nom (Z-A)</option>
            <option value="country-asc">↕ Pays (A-Z)</option>
            <option value="positions-desc">↕ Plus de positions</option>
          </select>

          <select
            className="form-select form-select-sm bg-white border shadow-sm rounded-3 text-secondary"
            style={{ fontSize: '0.875rem', height: 38, width: 95 }}
            aria-label="Ports par page"
            value={itemsPerPage}
            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
          >
            <option value={8}>8 / page</option>
            <option value={12}>12 / page</option>
            <option value={24}>24 / page</option>
          </select>

          <div className="btn-group btn-group-sm shadow-sm rounded-3" role="group">
            <button
              type="button"
              className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
              onClick={() => setViewMode('grid')}
              style={{ height: 38, width: 38 }}
              title="Vue Grille"
            >
              <i className="bi bi-grid-fill"></i>
            </button>
            <button
              type="button"
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
              onClick={() => setViewMode('list')}
              style={{ height: 38, width: 38 }}
              title="Vue Liste"
            >
              <i className="bi bi-list-ul"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Résultats et réinitialisation, mêmes composants Bootstrap que le design d'origine */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <span className="text-muted small" aria-live="polite">
          {filteredPorts.length === 0 ? '0 port trouvé' : `${startIndex + 1}–${Math.min(startIndex + itemsPerPage, filteredPorts.length)} sur ${filteredPorts.length} ports`}
          {hasFilters ? ` (sur ${ports.length} au total)` : ''}
        </span>
        {hasFilters && (
          <button type="button" className="btn btn-outline-secondary btn-sm rounded-3" onClick={resetFilters}>
            <i className="bi bi-x-circle me-1" aria-hidden="true"></i>Effacer les filtres
          </button>
        )}
      </div>

      {/* VUE GRILLE / LISTE */}
      {paginatedPorts.length === 0 ? (
        <div className="card border-0 shadow-sm rounded-4 bg-white p-5 text-center text-secondary">
          <i className="bi bi-geo-alt fs-1 text-muted mb-2"></i>
          <p className="mb-0">Aucun port trouvé.</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="row g-3 mb-4">
          {paginatedPorts.map((port) => {
            const countryCode = getCountryCode(port.country);
            const positions = getPositionsCount(port);

            return (
              <div key={port.id || port._id} className="col-12 col-sm-6 col-lg-3">
                <div
                  className="card border-0 shadow-sm rounded-4 overflow-hidden h-100 bg-white port-card"
                  onClick={() => handlePortClick(port.id || port._id)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="position-relative">
                    <img
                      src={getPortImageUrl(port)}
                      alt={port.name}
                      className="w-100"
                      style={{
                        height: '140px',
                        objectFit: 'cover',
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = DEFAULT_IMAGE;
                      }}
                    />

                    <span
                      className="position-absolute top-0 end-0 m-2 rounded-2 px-2 py-1 bg-white shadow-sm d-flex align-items-center gap-1"
                      style={{ fontSize: '13px' }}
                    >
                      <img
                        src={`https://flagcdn.com/w40/${countryCode}.png`}
                        alt={port.country || 'Flag'}
                        style={{ width: '18px', height: '12px', objectFit: 'cover', borderRadius: '2px' }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    </span>

                    {/* Icône ancre SVG locale dans le cercle bleu existant */}
                    <div
                      className="position-absolute bg-primary text-white rounded-circle d-flex align-items-center justify-content-center shadow"
                      style={{
                        width: 36,
                        height: 36,
                        bottom: -18,
                        left: 16,
                        zIndex: 2,
                        border: '2px solid #ffffff',
                      }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="5" r="3" />
                        <path d="M12 8v14M5 12H2a10 10 0 0 0 20 0h-3" />
                      </svg>
                    </div>
                  </div>

                  <div className="card-body px-3 pt-4 pb-3 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mt-1">
                        <h6
                          className="fw-bold text-dark mb-0 text-truncate text-capitalize"
                          style={{ fontSize: '0.95rem' }}
                          title={port.name}
                        >
                          {port.name}
                        </h6>
                        <i className="bi bi-chevron-right text-muted" style={{ fontSize: '0.75rem' }}></i>
                      </div>

                      <div className="text-secondary mt-1 d-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
                        <i className="bi bi-geo-alt" style={{ fontSize: '11px' }}></i>
                        <span>{port.country || 'Tunisie'}</span>
                      </div>
                      <div className="text-muted mt-2" style={{ fontSize: '0.75rem' }}>Postes à quai (référence) : {port.reference_berth_count ?? 'À vérifier'}</div>
                    </div>

                    <div className="d-flex justify-content-end align-items-center mt-3">
                      <span
                        className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill bg-primary-subtle text-primary"
                        style={{
                          fontSize: '12px',
                          padding: '4px 12px',
                        }}
                      >
                        <i className="bi bi-pin-map me-1"></i>
                        {positions} position{positions > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VUE LISTE */
        <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden mb-4">
          <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
            <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2" style={{ fontSize: '1rem' }}>
              <i className="bi bi-list-task text-primary"></i>
              Liste des ports
            </h6>
          </div>
          <div className="card-body p-3">
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr className="border-bottom" style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}>
                    <th className="py-2 px-2">Nom du port</th>
                    <th className="py-2 px-2">Pays</th>
                    <th className="py-2 px-2">Positions</th>
                    <th className="py-2 px-2">Postes à quai (référence)</th>
                    <th className="py-2 px-2 text-end">Action</th>
                  </tr>
                </thead>
                <tbody style={{ fontSize: '13px' }}>
                  {paginatedPorts.map((port) => (
                    <tr
                      key={port.id || port._id}
                      style={{ cursor: 'pointer' }}
                      onClick={() => handlePortClick(port.id || port._id)}
                    >
                      <td className="fw-bold text-dark px-2 py-3">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={getPortImageUrl(port)}
                            alt={port.name}
                            className="rounded-2"
                            style={{ width: 36, height: 36, objectFit: 'cover' }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = DEFAULT_IMAGE;
                            }}
                          />
                          <span>{port.name}</span>
                        </div>
                      </td>
                      <td className="text-secondary px-2 py-3">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={`https://flagcdn.com/w40/${getCountryCode(port.country)}.png`}
                            alt={port.country}
                            style={{ width: '18px', height: '12px', objectFit: 'cover', borderRadius: '2px' }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                          <span>{port.country || 'Tunisie'}</span>
                        </div>
                      </td>
                      <td className="text-secondary px-2 py-3">
                        <span
                          className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill bg-primary-subtle text-primary"
                          style={{ fontSize: '12px', padding: '2px 10px', minWidth: '38px' }}
                        >
                          <i className="bi bi-pin-map me-1"></i>
                          {getPositionsCount(port)} position{getPositionsCount(port) > 1 ? 's' : ''}
                        </span>
                      </td>
                      <td className="text-secondary px-2 py-3">{port.reference_berth_count ?? 'À vérifier'}</td>
                      <td className="text-end px-2 py-3">
                        <i className="bi bi-chevron-right text-muted"></i>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PAGINATION COMPACTE (jamais tous les numéros affichés) */}
      {totalPages > 1 && (
        <nav className="d-flex justify-content-center align-items-center flex-wrap gap-2 mt-4" aria-label="Pagination des ports">
          <button
            type="button"
            className="btn btn-sm btn-white bg-white border rounded-3"
            aria-label="Page précédente"
            onClick={() => setCurrentPage(Math.max(safePage - 1, 1))}
            disabled={safePage === 1}
          >
            <i className="bi bi-arrow-left" aria-hidden="true"></i>
          </button>

          {visiblePages.map((page) => typeof page === 'string' ? (
            <span key={page} className="px-1 text-muted" aria-hidden="true">…</span>
          ) : (
            <button
              type="button"
              key={page}
              className={`btn btn-sm rounded-3 ${safePage === page ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
              aria-current={safePage === page ? 'page' : undefined}
              aria-label={`Page ${page}`}
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            className="btn btn-sm btn-white bg-white border rounded-3"
            aria-label="Page suivante"
            onClick={() => setCurrentPage(Math.min(safePage + 1, totalPages))}
            disabled={safePage === totalPages}
          >
            <i className="bi bi-arrow-right" aria-hidden="true"></i>
          </button>
          <span className="small text-muted ms-2">Page {safePage} / {totalPages}</span>
        </nav>
      )}

      {/* MODAL AJOUT PORT */}
      {showAddModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '580px' }}>
            <div
              className="modal-content border-0 shadow-lg p-4 position-relative bg-white"
              style={{ borderRadius: '20px' }}
            >
              <button
                type="button"
                className="btn-close position-absolute"
                style={{ top: '24px', right: '24px', opacity: 0.5, cursor: 'pointer' }}
                onClick={() => setShowAddModal(false)}
              ></button>

              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                  style={{
                    width: '52px',
                    height: '52px',
                    backgroundColor: '#e0f2fe',
                  }}
                >
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="5" r="2" />
                    <line x1="12" y1="7" x2="12" y2="21" />
                    <line x1="9" y1="11" x2="15" y2="11" />
                    <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
                  </svg>
                </div>
                <div>
                  <h4 className="fw-bold text-dark mb-0" style={{ fontSize: '1.35rem', letterSpacing: '-0.01em' }}>
                    Ajouter un nouveau port
                  </h4>
                  <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
                    Remplissez les informations pour enregistrer un nouveau port.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddPortSubmit}>
                <div
                  className="p-3 p-md-4 rounded-4 mb-4"
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark d-flex align-items-center gap-2 mb-2" style={{ fontSize: '0.9rem' }}>
                      <i className="bi bi-tsunami text-primary"></i>
                      <span>Nom du port</span>
                      <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control rounded-3 py-2 px-3"
                      style={{ borderColor: '#cbd5e1', fontSize: '0.9rem', color: '#1e293b' }}
                      placeholder="Entrez le nom du port"
                      required
                      value={newPort.name}
                      onChange={(e) => setNewPort({ ...newPort, name: e.target.value })}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark d-flex align-items-center gap-2 mb-2" style={{ fontSize: '0.9rem' }}>
                      <i className="bi bi-globe text-primary"></i>
                      <span>Pays</span>
                      <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select rounded-3 py-2 px-3"
                      style={{
                        borderColor: '#cbd5e1',
                        fontSize: '0.9rem',
                        color: newPort.country ? '#1e293b' : '#94a3b8',
                      }}
                      required
                      value={newPort.country}
                      onChange={(e) => setNewPort({ ...newPort, country: e.target.value })}
                    >
                      <option value="" disabled hidden>
                        Sélectionnez un pays
                      </option>
                      <option value="Tunisie">Tunisie</option>
                      <option value="France">France</option>
                      <option value="Espagne">Espagne</option>
                      <option value="Italie">Italie</option>
                      <option value="Maroc">Maroc</option>
                      <option value="Allemagne">Allemagne</option>
                      <option value="Royaume-Uni">Royaume-Uni</option>
                      <option value="Turquie">Turquie</option>
                      <option value="Égypte">Égypte</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label fw-bold text-dark d-flex align-items-center gap-2 mb-2" style={{ fontSize: '0.9rem' }}>
                      <i className="bi bi-image text-primary"></i>
                      <span>Photo du port</span>
                      <span className="text-danger">*</span>
                    </label>
                    <div
                      className="rounded-3 border p-2 d-flex align-items-center"
                      style={{ borderStyle: 'dashed', borderColor: '#cbd5e1', backgroundColor: '#f8fafc' }}
                    >
                      <div
                        className="d-flex align-items-center justify-content-center rounded-3 me-3 flex-shrink-0 overflow-hidden"
                        style={{ width: '40px', height: '40px', backgroundColor: '#e0f2fe', color: '#0284c7' }}
                      >
                        {imagePreview ? (
                          <img src={imagePreview} alt="Aperçu" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <i className="bi bi-image fs-5"></i>
                        )}
                      </div>
                      <div className="flex-grow-1 overflow-hidden">
                        <input
                          type="file"
                          accept="image/png, image/jpeg, image/webp"
                          className="form-control form-control-sm border-0 bg-transparent p-0 shadow-none"
                          style={{ fontSize: '0.85rem' }}
                          onChange={handleImageChange}
                          required
                        />
                        <div className="text-muted small" style={{ fontSize: '0.75rem', marginTop: '2px' }}>
                          Formats acceptés : JPG, PNG, WebP (max. 5 Mo)
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end align-items-center gap-2">
                  <button
                    type="button"
                    className="btn border rounded-3 px-3 py-2 d-flex align-items-center gap-2"
                    style={{
                      backgroundColor: '#f8fafc',
                      borderColor: '#e2e8f0',
                      color: '#334155',
                      fontWeight: 500,
                      fontSize: '0.9rem',
                    }}
                    onClick={() => setShowAddModal(false)}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-3 py-2 d-flex align-items-center gap-2"
                    style={{
                      fontWeight: 500,
                      fontSize: '0.9rem',
                    }}
                  >
                    <i className="bi bi-check-lg"></i>
                    <span>Ajouter</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}