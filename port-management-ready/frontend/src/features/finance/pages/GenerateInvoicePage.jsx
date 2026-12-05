import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { generateInvoice } from '../financeSlice'
import { fetchClients } from '../../clients/clientsSlice'
import { fetchCargos } from '../../cargo/cargoSlice'

export default function GenerateInvoicePage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((state) => state.finance)
  const { clients } = useSelector((state) => state.clients)
  const { cargos } = useSelector((state) => state.cargo)

  const [form, setForm] = useState({
    cargo: '',
    client: '',
    number: '',
    distance_km: '',
    rate_per_km_per_ton: '0.5',
  })

  const [error, setError] = useState('')

  useEffect(() => {
    if (!clients.length) {
      dispatch(fetchClients())
    }
    if (!cargos.length) {
      dispatch(fetchCargos())
    }
  }, [dispatch, clients.length, cargos.length])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.cargo || !form.client || !form.number || !form.distance_km) {
      setError('Veuillez remplir tous les champs obligatoires.')
      return
    }
    try {
      await dispatch(generateInvoice({
        cargo: Number(form.cargo),
        client: Number(form.client),
        number: form.number,
        distance_km: Number(form.distance_km),
        rate_per_km_per_ton: form.rate_per_km_per_ton,
      })).unwrap()
      navigate('/finance/invoices')
    } catch {
      setError('Erreur lors de la création de la facture. Vérifiez les valeurs et le numéro unique.')
    }
  }

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h4 className="mb-4">
                <i className="bi bi-file-earmark-plus me-2"></i>Générer une facture
              </h4>

              {error && (
                <div className="alert alert-danger py-2 small">{error}</div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Marchandise (Cargo) <span className="text-danger">*</span></label>
                    <select className="form-select" name="cargo" value={form.cargo} onChange={handleChange} required>
                      <option value="">— Sélectionner —</option>
                      {cargos.map((c) => (
                        <option key={c.id} value={c.id}>{c.reference} — {c.client_name || c.client}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Client <span className="text-danger">*</span></label>
                    <select className="form-select" name="client" value={form.client} onChange={handleChange} required>
                      <option value="">— Sélectionner —</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Numéro de facture <span className="text-danger">*</span></label>
                  <input className="form-control" name="number" value={form.number} onChange={handleChange} placeholder="Ex: INV-2026-001" required />
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Distance (km) <span className="text-danger">*</span></label>
                    <input type="number" step="0.1" className="form-control" name="distance_km" value={form.distance_km} onChange={handleChange} placeholder="Ex: 150" required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Tarif (par km/tonne)</label>
                    <input type="number" step="0.001" className="form-control" name="rate_per_km_per_ton" value={form.rate_per_km_per_ton} onChange={handleChange} />
                    <div className="form-text small">Tarif par défaut : 0.5 DT / km / tonne</div>
                  </div>
                </div>

                <p className="text-muted small mb-4">
                  <i className="bi bi-info-circle me-1"></i>
                  Le montant est calculé automatiquement : distance × poids total (tonnes) × tarif.
                </p>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? (
                      <><span className="spinner-border spinner-border-sm me-1" /> Génération…</>
                    ) : (
                      <><i className="bi bi-calculator me-1"></i>Générer la facture</>
                    )}
                  </button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/finance/invoices')}>
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
