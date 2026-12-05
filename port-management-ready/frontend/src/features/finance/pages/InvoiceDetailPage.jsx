import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axiosInstance from '../../../api/axiosInstance'

const displayStatus = { draft: 'Brouillon', validated: 'Validée', paid: 'Payée', cancelled: 'Annulée' }

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    axiosInstance.get(`/api/finance/invoices/${id}/`)
      .then(({ data }) => { if (active) setInvoice(data) })
      .catch(() => { if (active) setError('Facture introuvable ou accès interdit.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  const download = async () => {
    try {
      const { data } = await axiosInstance.get(`/api/finance/invoices/${id}/pdf/`, { responseType: 'blob' })
      const objectUrl = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = objectUrl; link.download = `facture-${id}.pdf`; link.click()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    } catch { setError('Téléchargement impossible.') }
  }

  if (loading) return <div className="container mt-4 text-muted">Chargement…</div>
  if (error && !invoice) return <div className="container mt-4 alert alert-danger">{error}</div>

  return <div className="container mt-4">
    <div className="d-flex justify-content-between align-items-center mb-4">
      <h2 className="mb-0"><i className="bi bi-receipt me-2"></i>Facture {invoice.number}</h2>
      <Link to="/finance/invoices" className="btn btn-outline-secondary btn-sm">Retour aux factures</Link>
    </div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="card border-0 shadow-sm mb-3"><div className="card-body p-4">
      <div className="row g-3">
        {[
          ['Client', invoice.client_name], ['Marchandise', invoice.cargo_reference],
          ['Date', invoice.date], ['Statut', displayStatus[invoice.status] || invoice.status],
          ['Distance', `${invoice.distance_km} km`], ['Tarif', `${invoice.rate_per_km_per_ton} DT/km/t`],
          ['Montant', `${invoice.amount} DT`], ['Encaissé', `${invoice.paid_amount} DT`],
          ['Reste à recevoir', `${invoice.balance} DT`],
        ].map(([label, value]) => <div key={label} className="col-md-4">
          <div className="text-muted small">{label}</div><div className="fw-semibold">{value ?? '—'}</div>
        </div>)}
      </div>
      <div className="d-flex gap-2 mt-4">
        <button onClick={download} className="btn btn-primary"><i className="bi bi-file-pdf me-2"></i>Télécharger PDF</button>
        {invoice.status !== 'draft' && <Link className="btn btn-outline-success" to={`/finance/payments?invoice=${invoice.id}`}>Paiements</Link>}
      </div>
    </div></div>
    <div className="card border-0 shadow-sm"><div className="card-body p-4">
      <h5 className="mb-3">Historique des paiements</h5>
      <div className="table-responsive"><table className="table table-hover align-middle"><thead className="table-light">
        <tr><th>Date</th><th>Méthode</th><th>Montant</th><th>Statut</th></tr>
      </thead><tbody>{invoice.payments.length ? invoice.payments.map((payment) => <tr key={payment.id}>
        <td>{payment.payment_date}</td><td>{payment.method}</td><td>{payment.amount} DT</td><td>{payment.status}</td>
      </tr>) : <tr><td colSpan={4} className="text-muted text-center">Aucun paiement</td></tr>}</tbody></table></div>
    </div></div>
  </div>
}
