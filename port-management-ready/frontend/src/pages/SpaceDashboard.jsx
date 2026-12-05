import { useEffect, useState } from 'react'
import axiosInstance from '../api/axiosInstance'

const DEFAULT_PORT_IMAGE = '/images/port-placeholder.jpg'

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

export default function SpaceDashboard() {
  const [ports, setPorts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const pageSize = 9

  useEffect(() => {
    axiosInstance
      .get('/api/operations/port-space/')
      .then(({ data }) => {
        setPorts(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.response?.data?.detail || 'Erreur de chargement')
        setLoading(false)
      })
  }, [])

  const getPortImageUrl = (port) => {
    const imgSrc =
      port?.image ||
      port?.port_image ||
      port?.image_url ||
      port?.imageUrl ||
      port?.photo ||
      port?.port?.image

    if (!imgSrc) return DEFAULT_PORT_IMAGE

    if (imgSrc.startsWith('http://') || imgSrc.startsWith('https://') || imgSrc.startsWith('data:')) {
      return imgSrc
    }

    let backendOrigin = window.location.origin
    const baseURL = axiosInstance.defaults.baseURL || ''

    if (baseURL.startsWith('http')) {
      try {
        backendOrigin = new URL(baseURL).origin
      } catch {
        // conserver valeur par défaut
      }
    }

    const cleanPath = imgSrc.startsWith('/') ? imgSrc : `/${imgSrc}`
    return `${backendOrigin}${cleanPath}`
  }

  if (loading) return (
    <div className="p-5 text-center">
      <div className="spinner-border text-primary" role="status"></div>
      <p className="mt-2 text-muted">Chargement des données portuaires...</p>
    </div>
  )

  if (error) return (
    <div className="container py-4">
      <div className="alert alert-danger">{error}</div>
    </div>
  )

  const referencePosts = ports.reduce((s, p) => s + (p.reference_berth_count || 0), 0)
  const verifiedPorts = ports.filter((p) => p.reference_berth_count != null).length
  const totalDocks = ports.reduce((s, p) => s + (p.total_docks || 0), 0)
  const availableDocks = ports.reduce((s, p) => s + (p.available_docks || 0), 0)
  const occupiedDocks = ports.reduce((s, p) => s + (p.occupied_docks || 0), 0)
  const maintenanceDocks = ports.reduce((s, p) => s + (p.maintenance_docks || 0), 0)

  const availablePercent = totalDocks > 0 ? Math.round((availableDocks / totalDocks) * 100) : 0
  const occupiedPercent = totalDocks > 0 ? Math.round((occupiedDocks / totalDocks) * 100) : 0
  const maintenancePercent = totalDocks > 0 ? Math.round((maintenanceDocks / totalDocks) * 100) : 0

  const filteredPorts = ports.filter((port) => {
    const name = port.port_name || port.name || ''
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase())
    if (statusFilter === 'available') return matchesSearch && port.available_docks > 0
    if (statusFilter === 'occupied') return matchesSearch && port.occupied_docks > 0
    if (statusFilter === 'maintenance') return matchesSearch && port.maintenance_docks > 0
    return matchesSearch
  })

  const pageCount = Math.max(1, Math.ceil(filteredPorts.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const shownPorts = filteredPorts.slice((safePage - 1) * pageSize, safePage * pageSize)

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      <style>{`
        .port-grid-card {
          border-radius: 24px !important;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .port-grid-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08) !important;
        }
      `}</style>

      {/* En-tête */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ letterSpacing: '-0.02em' }}>
            <i className="bi bi-grid-3x3-gap-fill text-primary"></i>
            Espace portuaire
          </h2>
          <p className="text-muted mb-0 small">Vue d'ensemble de l'occupation des quais par port</p>
        </div>
        <div className="border rounded-3 px-3 py-2 bg-white text-muted small d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-calendar3"></i>
          <span>{new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Cartes KPI */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div className="card-body d-flex align-items-center p-3">
              <div className="rounded-3 p-3 bg-primary bg-opacity-10 text-primary me-3">
                <i className="bi bi-intersect fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-dark tabular-nums">{totalDocks}</h3>
                <div className="fw-semibold text-dark small">Total quais</div>
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>Tous ports confondus</small>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div className="card-body d-flex align-items-center p-3">
              <div className="rounded-3 p-3 bg-success bg-opacity-10 text-success me-3">
                <i className="bi bi-check-circle-fill fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-success tabular-nums">{availableDocks}</h3>
                <div className="fw-semibold text-dark small">Disponibles</div>
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>Quais libres</small>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div className="card-body d-flex align-items-center p-3">
              <div className="rounded-3 p-3 bg-danger bg-opacity-10 text-danger me-3">
                <i className="bi bi-pin-angle-fill fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-danger tabular-nums">{occupiedDocks}</h3>
                <div className="fw-semibold text-dark small">Occupés</div>
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>Quais en service</small>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 h-100 bg-white">
            <div className="card-body d-flex align-items-center p-3">
              <div className="rounded-3 p-3 bg-warning bg-opacity-10 text-warning me-3">
                <i className="bi bi-wrench-adjustable fs-4"></i>
              </div>
              <div>
                <h3 className="fw-bold mb-0 text-warning tabular-nums">{maintenanceDocks}</h3>
                <div className="fw-semibold text-dark small">En maintenance</div>
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>Quais indisponibles</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recherche et Filtres */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3">
          <div className="col-md-8">
            <div className="input-group input-group-sm bg-light rounded-3 border">
              <span className="input-group-text bg-transparent border-0 text-muted ps-3">
                <i className="bi bi-search"></i>
              </span>
              <input
                type="text"
                className="form-control border-0 bg-transparent shadow-none"
                placeholder="Rechercher un port..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm bg-light border rounded-3 text-secondary"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            >
              <option value="all">Statut : Tous</option>
              <option value="available">Disponibles</option>
              <option value="occupied">Occupés</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <span className="small text-muted">{filteredPorts.length} port(s) · Page {safePage} / {pageCount} · 9 ports par page</span>
        <nav className="d-flex gap-2 align-items-center" aria-label="Pagination des ports">
          <button className="btn btn-outline-primary btn-sm" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>Précédent</button>
          <span className="small fw-semibold">{safePage} / {pageCount}</span>
          <button className="btn btn-outline-primary btn-sm" disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}>Suivant</button>
        </nav>
      </div>
      {verifiedPorts > 0 && <div className="alert alert-secondary py-2 small">Référentiel public : {referencePosts} postes à quai publiés pour {verifiedPorts} ports. Ces nombres sont distincts des quais opérationnels et ne déterminent pas leur disponibilité.</div>}
      {totalDocks === 0 && <div className="alert alert-info py-2 small">Aucun quai enregistré : les statistiques d'occupation sont à 0 tant qu'aucune infrastructure n'est ajoutée.</div>}
      {ports.some((port) => port.has_demo_docks) && <div className="alert alert-warning py-2 small">Quais DEMO : données fictives ajoutées uniquement pour une présentation, pas des informations portuaires réelles.</div>}
      {/* Cartes des ports */}
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="row g-3">
            {shownPorts.map((port, index) => {
              const portName = port.port_name || port.name || 'bizerte'
              const portImg = getPortImageUrl(port)
              const countryCode = getCountryCode(port.country)
              const positionsCount = port.total_docks ?? port.positions_count ?? 0

              return (
                <div className="col-12 col-md-6 col-xl-4" key={port.port_id || port.id || index}>
                  <div
                    className="card border-0 shadow-sm port-grid-card overflow-hidden h-100 bg-white"
                    style={{ borderRadius: '24px' }}
                  >
                    
                    {/* Image Header Container */}
                    <div className="position-relative" style={{ height: '165px' }}>
                      <img
                        src={portImg}
                        alt={portName}
                        className="w-100 h-100"
                        style={{ objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.src = DEFAULT_PORT_IMAGE
                        }}
                      />

                      {/* Flag Badge Top Right */}
                      <img
                        src={`https://flagcdn.com/w40/${countryCode}.png`}
                        alt={port.country || 'TN'}
                        className="position-absolute shadow-sm"
                        style={{
                          top: '12px',
                          right: '12px',
                          zIndex: 1,
                          width: '28px',
                          height: '18px',
                          objectFit: 'cover',
                          borderRadius: '4px'
                        }}
                        onError={(e) => { e.target.style.display = 'none' }}
                      />

                      {/* Floating Circle Bottom Left */}
                      <div
                        className="position-absolute bg-primary rounded-circle shadow-sm"
                        style={{
                          width: '48px',
                          height: '48px',
                          bottom: '-24px',
                          left: '20px',
                          zIndex: 2,
                          border: '4px solid #ffffff',
                          backgroundColor: '#0066ff'
                        }}
                        aria-label="Port maritime"
                      >
                        <i className="bi bi-anchor position-absolute text-white" style={{ fontSize: 20, top: 10, left: 10 }} aria-hidden="true"></i>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="card-body p-4 pt-4 d-flex flex-column justify-content-between">
                      <div>
                        {/* Port Name & Chevron */}
                        <div className="d-flex justify-content-between align-items-center mt-2 mb-1">
                          <h5 className="fw-bold text-dark mb-0 text-truncate" title={portName} style={{ fontSize: '1.25rem', letterSpacing: '-0.01em' }}>
                            {portName}
                          </h5>
                          <i className="bi bi-chevron-right text-secondary" style={{ fontSize: '0.9rem' }}></i>
                        </div>

                        {/* Country Location */}
                        <div className="text-secondary d-flex align-items-center gap-1 mb-4" style={{ fontSize: '0.95rem' }}>
                          <i className="bi bi-geo-alt" style={{ fontSize: '0.95rem' }}></i>
                          <span>{port.country || 'Tunisie'}</span>
                        </div>
                        <div className="small text-muted mb-2" title="Nombre publié, distinct des quais opérationnels enregistrés">
                          Postes à quai (référence) : {port.reference_berth_count ?? 'À vérifier'}
                          {port.reference_berth_source && <a href={port.reference_berth_source} target="_blank" rel="noopener noreferrer" className="ms-1" aria-label={`Source officielle : ${portName}`} title="Source officielle"><i className="bi bi-box-arrow-up-right"></i></a>}
                        </div>
                      </div>

                      {/* Positions Pill Badge */}
                      <div className="d-flex justify-content-end align-items-center">
                        <div
                          className="d-inline-flex align-items-center gap-2 fw-medium rounded-pill"
                          style={{
                            backgroundColor: '#eff6ff',
                            color: '#2563eb',
                            padding: '8px 18px',
                            fontSize: '0.875rem'
                          }}
                        >
                          <i className="bi bi-person" style={{ fontSize: '1rem' }}></i>
                          <span>{positionsCount} position{positionsCount > 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              )
            })}

            {filteredPorts.length === 0 && (
              <div className="col-12 text-center text-muted py-5 bg-white rounded-4 shadow-sm">
                <i className="bi bi-inbox display-5"></i>
                <p className="mt-2 mb-0">Aucun port ne correspond à votre recherche.</p>
              </div>
            )}
          </div>
        </div>

        {/* Panneau latéral */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 bg-white">
            <div className="card-body p-4">
              <h6 className="fw-bold text-dark mb-4 d-flex align-items-center gap-2">
                <i className="bi bi-pie-chart-fill text-primary"></i>
                Résumé de l'occupation
              </h6>

              <div className="text-center mb-4">
                <div
                  className="d-inline-flex flex-column justify-content-center align-items-center rounded-circle border border-4 border-light shadow-sm"
                  style={{ width: '130px', height: '130px', backgroundColor: '#f8fafc' }}
                >
                  <span className="fs-3 fw-bold text-dark">{occupiedPercent}%</span>
                  <small className="text-muted lh-1 text-center" style={{ fontSize: '0.75rem' }}>Occupation<br />globale</small>
                </div>
              </div>

              <div className="d-flex flex-column gap-3">
                <div className="d-flex justify-content-between align-items-center small">
                  <span className="d-flex align-items-center gap-2">
                    <span className="rounded-circle bg-success" style={{ width: '10px', height: '10px' }}></span>
                    Disponibles
                  </span>
                  <span className="fw-semibold">{availableDocks} <span className="text-muted font-normal">({availablePercent}%)</span></span>
                </div>

                <div className="d-flex justify-content-between align-items-center small">
                  <span className="d-flex align-items-center gap-2">
                    <span className="rounded-circle bg-danger" style={{ width: '10px', height: '10px' }}></span>
                    Occupés
                  </span>
                  <span className="fw-semibold">{occupiedDocks} <span className="text-muted font-normal">({occupiedPercent}%)</span></span>
                </div>

                <div className="d-flex justify-content-between align-items-center small">
                  <span className="d-flex align-items-center gap-2">
                    <span className="rounded-circle bg-warning" style={{ width: '10px', height: '10px' }}></span>
                    Maintenance
                  </span>
                  <span className="fw-semibold">{maintenanceDocks} <span className="text-muted font-normal">({maintenancePercent}%)</span></span>
                </div>

                <hr className="my-2" />

                <div className="d-flex justify-content-between align-items-center fw-bold text-dark small">
                  <span>Total quais</span>
                  <span>{totalDocks}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}