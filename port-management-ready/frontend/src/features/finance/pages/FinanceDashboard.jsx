import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchFinanceSummary } from '../financeSlice'

export default function FinanceDashboard() {
  const dispatch = useDispatch()
  const { summary, error } = useSelector((state) => state.finance)
  useEffect(() => { dispatch(fetchFinanceSummary()) }, [dispatch])
  const metrics = [
    { title: 'Total facturé', value: summary?.total_invoiced, icon: 'bi-receipt', color: 'primary' },
    { title: 'Total encaissé', value: summary?.total_received, icon: 'bi-cash-stack', color: 'success' },
    { title: 'Reste à recevoir', value: summary?.outstanding, icon: 'bi-hourglass-split', color: 'warning' },
    { title: 'Brouillons en attente', value: summary?.draft_count, icon: 'bi-file-earmark', color: 'secondary', count: true },
  ]
  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-calculator me-2"></i>Tableau de bord — Finance
      </h2>
      <div className="row g-3">
        <div className="col-md-4">
          <Link to="/finance/invoices" className="card text-decoration-none text-dark h-100 shadow-sm border-0">
            <div className="card-body text-center py-5">
              <i className="bi bi-file-earmark-text display-4 text-primary mb-3 d-block"></i>
              <h5>Factures</h5>
              <p className="text-muted small mb-0">Consulter et valider les factures</p>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/finance/invoices/new" className="card text-decoration-none text-dark h-100 shadow-sm border-0">
            <div className="card-body text-center py-5">
              <i className="bi bi-file-earmark-plus display-4 text-success mb-3 d-block"></i>
              <h5>Générer une facture</h5>
              <p className="text-muted small mb-0">Calculer le coût de transport et créer une facture</p>
            </div>
          </Link>
        </div>
        <div className="col-md-4">
          <Link to="/finance/payments" className="card text-decoration-none text-dark h-100 shadow-sm border-0">
            <div className="card-body text-center py-5">
              <i className="bi bi-wallet2 display-4 text-info mb-3 d-block"></i>
              <h5>Paiements</h5>
              <p className="text-muted small mb-0">Consulter et enregistrer les encaissements</p>
            </div>
          </Link>
        </div>
      </div>
      {error && <div className="alert alert-danger mt-3">{error}</div>}
      <div className="row g-3 mt-2">
        {metrics.map((item) => (
          <div className="col-sm-6 col-lg-3" key={item.title}>
            <div className="card h-100 shadow-sm border-0"><div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <span className="text-muted small">{item.title}</span>
                <i className={`bi ${item.icon} text-${item.color}`}></i>
              </div>
              <h4 className="mb-0 mt-2">{item.value == null ? '—' : item.count ? item.value : `${Number(item.value).toFixed(2)} DT`}</h4>
            </div></div>
          </div>
        ))}
      </div>
      <div className="card border-0 shadow-sm mt-4"><div className="card-body p-4">
        <h5 className="mb-3"><i className="bi bi-bar-chart me-2"></i>Évolution mensuelle des factures validées</h5>
        {!summary?.monthly?.length ? <p className="text-muted small mb-0">Aucune donnée mensuelle.</p> :
          summary.monthly.map((item) => {
            const max = Math.max(1, ...summary.monthly.map((m) => Number(m.amount) || 0))
            const percentage = Math.min(100, Math.max(0, 100 * Number(item.amount) / max))
            return <div className="row align-items-center g-2 mb-2" key={item.month}>
              <div className="col-md-2 small text-muted">{item.month}</div>
              <div className="col-md-8"><div className="progress" role="progressbar" aria-label={`Factures ${item.month}`} aria-valuenow={percentage} aria-valuemin="0" aria-valuemax="100">
                <div className="progress-bar bg-primary" style={{ width: `${percentage}%` }} />
              </div></div>
              <div className="col-md-2 small text-end">{Number(item.amount).toFixed(2)} DT</div>
            </div>
          })}
      </div></div>
    </div>
  )
}
