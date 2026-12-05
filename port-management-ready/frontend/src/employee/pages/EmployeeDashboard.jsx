import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, Legend
} from 'recharts'

import { fetchEmployeeStats } from '../../features/operations/employeeStatsSlice'

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

const statusColors = {
  planned: 'secondary',
  confirmed: 'info',
  arrived: 'success',
  delayed: 'danger',
}

const statusLabels = {
  planned: 'Planifié',
  confirmed: 'Confirmé',
  arrived: 'Arrivé',
  delayed: 'En retard',
}

export default function EmployeeDashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { stats, loading, error } = useSelector((state) => state.employeeStats)
  const roleName = user?.role_detail?.name

  useEffect(() => {
    dispatch(fetchEmployeeStats())
  }, [dispatch])

  if (loading) return <div className="p-4 text-center text-muted">Chargement du tableau de bord...</div>
  if (error || !stats) return <div className="alert alert-danger m-4">Impossible de charger les statistiques. <button className="btn btn-sm btn-outline-danger ms-2" onClick={() => dispatch(fetchEmployeeStats())}>Réessayer</button></div>

  // Logique du graphique en anneau pour l'occupation de l'entrepôt
  const occupancyValue = stats.warehouse_occupancy || 0;
  const occupancyData = [
    { name: 'Occupé', value: occupancyValue },
    { name: 'Disponible', value: 100 - occupancyValue }
  ];

  return (
    <div className="container-fluid mt-4 bg-light pb-5" style={{ minHeight: '100vh' }}>
      
      {/* 1. LIGNE DES KPI (6 Colonnes) */}
      <div className="row g-3 row-cols-1 row-cols-md-3 row-cols-xl-6 mb-4">

        {/* 1. Navires aujourd'hui */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <div className="d-flex align-items-center text-muted mb-3 fw-semibold small">
              <div 
                className="bg-primary bg-opacity-10 text-primary rounded-3 me-2 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38 }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M14 13.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5L1 9.5h14l-1 4zM2.5 8.5 3 4.5h10l.5 4h-11z"/>
                  <path d="M8 1v3.5M6 2.5h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
              </div>
              <span>Navires enregistrés</span>
            </div>
            <div className="fs-3 fw-bold text-dark">{stats.boats_registered ?? 0}</div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>Présents dans la base</div>
          </div>
        </div>

        {/* 2. Cargaisons en attente */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <div className="d-flex align-items-center text-muted mb-3 fw-semibold small">
              <div 
                className="bg-info bg-opacity-10 text-info rounded-3 me-2 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38 }}
              >
                <i className="bi bi-box-seam fs-5"></i>
              </div>
              <span>Cargaisons en Attente</span>
            </div>
            <div className="fs-3 fw-bold text-dark">{stats.cargo_waiting || 0} <span className="fs-6 text-muted fw-normal">EVP</span></div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>Zone de stockage</div>
          </div>
        </div>

        {/* 3. Occupation de l'entrepôt */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <div className="d-flex align-items-center text-muted mb-3 fw-semibold small">
              <div 
                className="bg-success bg-opacity-10 text-success rounded-3 me-2 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38 }}
              >
                <i className="bi bi-buildings fs-5"></i>
              </div>
              <span>Occupation Entrepôt</span>
            </div>
            <div className="fs-3 fw-bold text-dark">{stats.warehouse_occupancy || 0}%</div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>{stats.total_slots ?? 0} créneaux enregistrés</div>
          </div>
        </div>

        {/* 4. Compagnies actives */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <div className="d-flex align-items-center text-muted mb-3 fw-semibold small">
              <div 
                className="bg-secondary bg-opacity-10 text-secondary rounded-3 me-2 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38 }}
              >
                <i className="bi bi-building fs-5"></i>
              </div>
              <span>Compagnies Actives</span>
            </div>
            <div className="fs-3 fw-bold text-dark">{stats.active_companies || 0}</div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>Enregistrées & Actives</div>
          </div>
        </div>

        {/* 5. Opérations de déchargement */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <div className="d-flex align-items-center text-muted mb-3 fw-semibold small">
              <div 
                className="bg-primary bg-opacity-10 text-primary rounded-3 me-2 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38 }}
              >
                <i className="bi bi-cone-striped fs-5"></i>
              </div>
              <span>Déchargements</span>
            </div>
            <div className="fs-3 fw-bold text-dark">{stats.unloading_operations || 0} <span className="fs-6 text-muted fw-normal">Actifs</span></div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>En cours d'exécution</div>
          </div>
        </div>

        {/* 6. Notifications */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <div className="d-flex align-items-center text-muted mb-3 fw-semibold small">
              <div 
                className="bg-warning bg-opacity-10 text-warning rounded-3 me-2 d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38 }}
              >
                <i className="bi bi-bell fs-5"></i>
              </div>
              <span>Notifications</span>
            </div>
            <div className="fs-3 fw-bold text-dark">{stats.unread_notifications ?? 0} <span className="fs-6 text-muted fw-normal">Nouvelles</span></div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>Nécessite une attention</div>
          </div>
        </div>

      </div>

      {/* 2. LIGNE DES GRAPHIQUES (4 Colonnes) */}
      <div className="row g-3 row-cols-1 row-cols-lg-2 row-cols-xl-4 mb-4">
        
        {/* Arrivées quotidiennes de navires */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <div className="d-flex justify-content-between mb-2">
              <h6 className="mb-0 fw-bold">Arrivées de Navires</h6>
              <span className="text-muted small">14 derniers jours</span>
            </div>
            <span className="text-muted small mb-3">Graphique en aires</span>
            <div style={{ height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.daily_arrivals || []}>
                  <defs>
                    <linearGradient id="colorArrivals" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip />
                  <Area type="monotone" dataKey="arrivals" stroke="#2563eb" strokeWidth={3} fillOpacity={1} fill="url(#colorArrivals)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Occupation de l'entrepôt */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <h6 className="mb-0 fw-bold">Occupation Entrepôt</h6>
            <span className="text-muted small mb-3">Graphique en anneau</span>
            <div style={{ height: '180px', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyData}
                    innerRadius={55}
                    outerRadius={80}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill="#2563eb" />
                    <Cell fill="#e5e7eb" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="position-absolute top-50 start-50 translate-middle text-center">
                <span className="fs-4 fw-bold">{occupancyValue}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Catégories de cargaison */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
            <h6 className="mb-0 fw-bold">Catégories de Cargaison</h6>
            <span className="text-muted small mb-3">Répartition par secteur</span>
            <div style={{ height: '180px' }}>
              {stats.cargo_by_category?.length === 0 ? (
                <p className="text-muted small">Aucune donnée disponible.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.cargo_by_category}
                      dataKey="count"
                      nameKey="category"
                      cx="40%"
                      cy="50%"
                      outerRadius={75}
                      stroke="#fff"
                      strokeWidth={2}
                    >
                      {stats.cargo_by_category?.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend layout="vertical" verticalAlign="middle" align="right" iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Statistiques mensuelles */}
        <div className="col">
          <div className="card h-100 p-3 border-0 shadow-sm rounded-3">
             <div className="d-flex justify-content-between mb-2">
              <h6 className="mb-0 fw-bold">Statistiques Mensuelles</h6>
              <span className="text-muted small">6 derniers mois</span>
            </div>
            <span className="text-muted small mb-3">Cargaisons enregistrées (6 mois)</span>
            <div style={{ height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthly_stats || []}>
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f3f4f6' }} />
                  <Bar dataKey="value" fill="#2563eb" radius={[2, 2, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 3. LIGNE DES TABLEAUX */}
      <div className="row g-3 mb-4">
        {/* Arrivées récentes */}
        <div className="col-xl-6">
          <div className="card border-0 shadow-sm rounded-3 h-100 p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">Arrivées Récentes</h6>
              <i className="bi bi-three-dots text-muted cursor-pointer"></i>
            </div>
            <div className="table-responsive">
              <table className="table table-borderless table-hover align-middle mb-0">
                <thead className="table-light text-muted small">
                  <tr>
                    <th className="fw-semibold">Navire</th>
                    <th className="fw-semibold">Heure d'arrivée</th>
                    <th className="fw-semibold">Origine</th>
                    <th className="fw-semibold">Statut</th>
                    <th className="fw-semibold">Port</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {stats.recent_arrivals?.length === 0 && (
                    <tr><td colSpan="5" className="text-muted text-center py-3">Aucune arrivée récente.</td></tr>
                  )}
                  {stats.recent_arrivals?.slice(0, 4).map((a) => (
                    <tr key={a.id} className="border-bottom">
                      <td className="fw-medium">{a.boat_name}</td>
                      <td>{(a.actual_arrival ? new Date(a.actual_arrival).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '—')}</td>
                      <td>{a.origin || 'Inconnue'}</td>
                      <td>
                        <span className={`badge bg-${statusColors[a.status] || 'secondary'} bg-opacity-25 text-${statusColors[a.status] || 'secondary'} rounded-pill px-3`}>
                          {statusLabels[a.status] || a.status}
                        </span>
                      </td>
                      <td>{a.port_name}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Navires attendus */}
        <div className="col-xl-6">
           <div className="card border-0 shadow-sm rounded-3 h-100 p-3">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0">Navires Attendus</h6>
              <i className="bi bi-three-dots text-muted cursor-pointer"></i>
            </div>
            <div className="table-responsive">
              <table className="table table-borderless table-hover align-middle mb-0">
                <thead className="table-light text-muted small">
                  <tr>
                    <th className="fw-semibold">Navire</th>
                    <th className="fw-semibold">Heure d'arrivée</th>
                    <th className="fw-semibold">Origine</th>
                    <th className="fw-semibold">Cargaison</th>
                    <th className="fw-semibold">Compagnie</th>
                  </tr>
                </thead>
                <tbody className="small">
                  {stats.upcoming_boats?.length === 0 && (
                    <tr><td colSpan="5" className="text-muted text-center py-3">Aucun navire attendu.</td></tr>
                  )}
                  {stats.upcoming_boats?.slice(0, 4).map((a) => (
                    <tr key={a.id} className="border-bottom">
                      <td className="fw-medium">{a.boat_name}</td>
                      <td>{new Date(a.eta).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                      <td>{a.origin || 'Origine'}</td>
                      <td>{a.cargo_type || 'Cargaison'}</td>
                      <td>{a.company || 'Compagnie'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <RoleSpecificSection roleName={roleName} />
    </div>
  )
}

function RoleSpecificSection({ roleName }) {
  const sectionsByRole = {
    'Coordinateur Opérations': [
      { title: 'Voyages', icon: 'bi-signpost-2', path: '/employee/voyages', color: 'primary' },
      { title: 'Arrivées', icon: 'bi-box-arrow-in-down', path: '/employee/arrivals', color: 'warning' },
      { title: 'Ports', icon: 'bi-geo-alt', path: '/employee/ports', color: 'info' },
    ],
    'Responsable Flotte': [
      { title: 'Flotte', icon: 'bi-truck', path: '/employee/fleet', color: 'primary' },
      { title: 'Propriétaires', icon: 'bi-person-badge', path: '/employee/partners', color: 'secondary' },
      { title: 'Compagnies maritimes', icon: 'bi-building', path: '/employee/partners', color: 'success' },
    ],
    'Responsable Tracking': [
      { title: 'Suivi en temps réel', icon: 'bi-geo-alt', path: '/employee/tracking', color: 'info' },
    ],
    'Gestionnaire Cargaisons': [
      { title: 'Cargaisons', icon: 'bi-box-seam', path: '/employee/cargo', color: 'danger' },
    ],
    'Gestionnaire Clients': [
      { title: 'Clients', icon: 'bi-people', path: '/employee/clients', color: 'success' },
    ],
  }

  const sections = sectionsByRole[roleName] || []
  if (sections.length === 0) return null

  return (
    <div className="mt-4">
      <h6 className="fw-bold mb-3">Raccourcis Rôle : {roleName}</h6>
      <div className="row g-3">
        {sections.map((sec, idx) => (
          <div key={idx} className="col-md-4">
            <Link to={sec.path} className="text-decoration-none">
              <div className="card border-0 shadow-sm p-3 rounded-3 d-flex flex-row align-items-center">
                <div className={`bg-${sec.color} bg-opacity-10 text-${sec.color} p-3 rounded-3 me-3`}>
                  <i className={`bi ${sec.icon} fs-4`}></i>
                </div>
                <div>
                  <h6 className="mb-0 text-dark fw-bold">{sec.title}</h6>
                  <small className="text-muted">Accéder au module</small>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}