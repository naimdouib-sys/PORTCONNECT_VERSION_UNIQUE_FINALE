import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axiosInstance from '../../../api/axiosInstance'
import { useDispatch, useSelector } from 'react-redux'
import { fetchInvoices, validateInvoice } from '../financeSlice'

const statusColors = { draft: 'secondary', validated: 'success', paid: 'primary', cancelled: 'danger' }
const statusLabels = { draft: 'Brouillon', validated: 'Validée', paid: 'Payée', cancelled: 'Annulée' }

export default function InvoicesPage() {
  const dispatch = useDispatch()
  const { invoices, loading, error, total } = useSelector((state) => state.finance)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [busy, setBusy] = useState(false)
  const downloadPdf = async (id) => {
    setBusy(true)
    try {
      const { data } = await axiosInstance.get(`/api/finance/invoices/${id}/pdf/`, { responseType: 'blob' })
      const href = URL.createObjectURL(new Blob([data], {type: 'application/pdf'}))
      const a = document.createElement('a'); a.href = href; a.download = `facture-${id}.pdf`; a.click()
      setTimeout(() => URL.revokeObjectURL(href), 1000)
    } catch { alert('Impossible de télécharger la facture.') }
    finally { setBusy(false) }
  }

  useEffect(() => {
    dispatch(fetchInvoices({ page, status: statusFilter || undefined }))
  }, [dispatch, page, statusFilter])

  if (loading) return <div className="p-4 text-center text-muted">Chargement des factures…</div>

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">
          <i className="bi bi-file-earmark-text me-2"></i>Factures
        </h2>
        <span className="text-muted small">{total} facture{total !== 1 ? 's' : ''}</span>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="d-flex gap-2 mb-3">
        <label htmlFor="invoice-filter" className="visually-hidden">Filtrer par statut</label>
        <select id="invoice-filter" className="form-select w-auto" value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value) }}>
          <option value="">Tous les statuts</option>
          {Object.entries(statusLabels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
        </select>
      </div>
      {invoices.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-inbox" style={{ fontSize: '2.5rem' }}></i>
          <p className="mt-2 mb-0">Aucune facture pour le moment.</p>
        </div>
      )}

      {invoices.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>N° Facture</th>
                <th>Client</th>
                <th>Marchandise</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="fw-medium">{inv.number}</td>
                  <td>{inv.client_name}</td>
                  <td>{inv.cargo_reference || '—'}</td>
                  <td className="fw-semibold">{inv.amount} DT</td>
                  <td>
                    <span className={`badge bg-${statusColors[inv.status] || 'secondary'}`}>
                      {statusLabels[inv.status] || inv.status}
                    </span>
                  </td>
                  <td>
                    {inv.status === 'draft' && (
                      <button
                        className="btn btn-sm btn-outline-success"
                        onClick={async () => { if (window.confirm('Valider définitivement cette facture ?')) { await dispatch(validateInvoice(inv.id)); dispatch(fetchInvoices({ page, status: statusFilter || undefined })) } }}
                        title="Valider la facture"
                      >
                        <i className="bi bi-check-lg me-1"></i>Valider
                      </button>
                    )}
                    <Link to={`/finance/invoices/${inv.id}`} className="btn btn-sm btn-outline-primary ms-2" title="Détail facture">Détail</Link>
                    <button type="button" className="btn btn-sm btn-outline-secondary ms-2" disabled={busy} onClick={() => downloadPdf(inv.id)} title="Télécharger PDF"><i className="bi bi-file-pdf"></i></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {total > 20 && <nav className="d-flex justify-content-end gap-2 align-items-center mt-3" aria-label="Pagination factures">
        <button className="btn btn-outline-secondary btn-sm" disabled={page === 1} onClick={() => setPage((v) => v - 1)}>Précédent</button>
        <span className="small text-muted">Page {page} / {Math.ceil(total / 20)}</span>
        <button className="btn btn-outline-secondary btn-sm" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage((v) => v + 1)}>Suivant</button>
      </nav>}
    </div>
  )
}
