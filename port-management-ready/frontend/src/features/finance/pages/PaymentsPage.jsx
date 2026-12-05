import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import axiosInstance from '../../../api/axiosInstance'

const methods = {
  bank_transfer: 'Virement bancaire', check: 'Chèque', cash: 'Espèces', card: 'Carte bancaire',
}
const paymentStates = { pending: 'En attente', completed: 'Effectué', failed: 'Échoué' }

export default function PaymentsPage() {
  const [searchParams] = useSearchParams()
  const initialInvoice = searchParams.get('invoice') || ''
  const [payments, setPayments] = useState([])
  const [invoices, setInvoices] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    invoice: initialInvoice, amount: '', payment_date: new Date().toISOString().slice(0, 10),
    method: 'bank_transfer', status: 'pending',
  })

  const refresh = async () => {
    try {
      // The payment table is paginated by the backend; read subsequent pages without loading other resources.
      let next = '/api/finance/payments/'
      const output = []
      while (next) {
        const { data } = await axiosInstance.get(next)
        if (Array.isArray(data)) { output.push(...data); break }
        output.push(...data.results)
        next = data.next ? new URL(data.next, window.location.origin).pathname + new URL(data.next, window.location.origin).search : null
      }
      setPayments(output)
      const opts = []
      let invoiceNext = '/api/finance/invoices/'
      while (invoiceNext) {
        const { data } = await axiosInstance.get(invoiceNext)
        if (Array.isArray(data)) { opts.push(...data); break }
        opts.push(...data.results)
        invoiceNext = data.next ? new URL(data.next, window.location.origin).pathname + new URL(data.next, window.location.origin).search : null
      }
      setInvoices(opts.filter((item) => item.status === 'validated' || item.status === 'paid'))
      setError('')
    } catch { setError('Chargement des paiements impossible.') }
    finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, []) // initial load

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await axiosInstance.post('/api/finance/payments/', { ...form, invoice: Number(form.invoice) })
      setForm((previous) => ({ ...previous, amount: '', status: 'pending' }))
      await refresh()
    } catch (err) {
      setError(err?.response?.data ? JSON.stringify(err.response.data) : 'Paiement impossible.')
    } finally { setSaving(false) }
  }

  const completePayment = async (payment) => {
    if (!window.confirm('Confirmer cet encaissement enregistré ?')) return
    setSaving(true)
    try {
      await axiosInstance.patch(`/api/finance/payments/${payment.id}/`, { status: 'completed' })
      await refresh()
    } catch (err) { setError(err?.response?.data ? JSON.stringify(err.response.data) : 'Confirmation impossible.') }
    finally { setSaving(false) }
  }

  const displayed = initialInvoice ? payments.filter((payment) => String(payment.invoice) === String(initialInvoice)) : payments

  return <div className="container mt-4">
    <h2 className="mb-4"><i className="bi bi-wallet2 me-2"></i>Paiements</h2>
    {error && <div className="alert alert-danger" role="alert">{error}</div>}
    <div className="card border-0 shadow-sm mb-4"><div className="card-body p-4">
      <h5 className="mb-3">Enregistrer un paiement</h5>
      <form onSubmit={submit}><div className="row g-3 align-items-end">
        <div className="col-md-4">
          <label className="form-label">Facture</label>
          <select className="form-select" value={form.invoice} onChange={(e) => setForm({ ...form, invoice: e.target.value })} required>
            <option value="">— Sélectionner —</option>
            {invoices.map((item) => <option key={item.id} value={item.id}>{item.number} — reste {item.balance} DT</option>)}
          </select>
        </div>
        <div className="col-md-2"><label className="form-label">Montant (DT)</label>
          <input className="form-control" type="number" step="0.01" min="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
        </div>
        <div className="col-md-2"><label className="form-label">Date</label>
          <input className="form-control" type="date" value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} required />
        </div>
        <div className="col-md-2"><label className="form-label">Méthode</label>
          <select className="form-select" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
            {Object.entries(methods).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div className="col-md-2"><button className="btn btn-primary w-100" disabled={saving}>{saving ? 'Patientez…' : 'Enregistrer'}</button></div>
      </div></form>
      <p className="text-muted small mb-0 mt-3">Le paiement est créé « en attente ». Confirmez-le uniquement après réception réelle des fonds.</p>
    </div></div>
    <div className="card border-0 shadow-sm"><div className="card-body p-4">
      <h5 className="mb-3">Historique des paiements</h5>
      {loading ? <div className="text-muted">Chargement…</div> : <div className="table-responsive"><table className="table table-hover align-middle">
        <thead className="table-light"><tr><th>Facture</th><th>Date</th><th>Méthode</th><th>Montant</th><th>Statut</th><th>Actions</th></tr></thead>
        <tbody>{displayed.length ? displayed.map((payment) => <tr key={payment.id}>
          <td><Link to={`/finance/invoices/${payment.invoice}`}>{payment.invoice_number}</Link></td>
          <td>{payment.payment_date}</td><td>{methods[payment.method] || payment.method}</td>
          <td>{payment.amount} DT</td><td><span className={`badge bg-${payment.status === 'completed' ? 'success' : 'secondary'}`}>
            {paymentStates[payment.status] || payment.status}</span></td>
          <td>{payment.status === 'pending' && <button type="button" disabled={saving} className="btn btn-sm btn-outline-success" onClick={() => completePayment(payment)}>Confirmer</button>}</td>
        </tr>) : <tr><td colSpan={6} className="text-center text-muted">Aucun paiement</td></tr>}</tbody>
      </table></div>}
    </div></div>
  </div>
}
