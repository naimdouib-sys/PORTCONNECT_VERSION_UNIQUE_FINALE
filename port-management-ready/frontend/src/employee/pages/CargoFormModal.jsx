import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createCargo, updateCargo, addCargoProduct, deleteCargoProduct, fetchProducts } from '../../features/cargo/cargoSlice'
import { fetchClients } from '../../features/clients/clientsSlice'
import { fetchVoyages } from '../../features/operations/operationsSlice'

const emptyForm = {
  reference: '', client: '', voyage: '', boat: '', category: 'Perishables',
  total_weight: '', weight_unit: 'kg', volume: '',
  is_dangerous: false, temperature: '', owner_company: '',
  priority: 'Medium', status: 'pending',
  departure_date: '', arrival_date: '', special_instructions: ''
}

export default function CargoFormModal({ show, onClose, cargoToEdit }) {
  const dispatch = useDispatch()
  const { products } = useSelector((state) => state.cargo)
  const { clients } = useSelector((state) => state.clients)
  const { voyages } = useSelector((state) => state.operations)

  const [form, setForm] = useState(emptyForm)
  const [newProductId, setNewProductId] = useState('')
  const [newProductQty, setNewProductQty] = useState(1)

  useEffect(() => {
    if (show) {
      dispatch(fetchProducts())
      dispatch(fetchClients())
      dispatch(fetchVoyages())
    }
  }, [show, dispatch])

  useEffect(() => {
    if (cargoToEdit) {
      setForm({
        reference: cargoToEdit.reference ?? '',
        client: cargoToEdit.client ?? '',
        voyage: cargoToEdit.voyage ?? '',
        boat: cargoToEdit.boat ?? '',
        category: cargoToEdit.category ?? 'Perishables',
        total_weight: cargoToEdit.total_weight ?? '',
        weight_unit: cargoToEdit.weight_unit ?? 'kg',
        volume: cargoToEdit.volume ?? '',
        is_dangerous: cargoToEdit.is_dangerous ?? false,
        temperature: cargoToEdit.temperature ?? '',
        owner_company: cargoToEdit.owner_company ?? '',
        priority: cargoToEdit.priority ?? 'Medium',
        status: cargoToEdit.status ?? 'pending',
        departure_date: cargoToEdit.departure_date ?? '',
        arrival_date: cargoToEdit.arrival_date ?? '',
        special_instructions: cargoToEdit.special_instructions ?? '',
      })
    } else {
      setForm(emptyForm)
    }
  }, [cargoToEdit, show])

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      client: form.client ? parseInt(form.client, 10) : null,
      voyage: form.voyage ? parseInt(form.voyage, 10) : null,
      total_weight: form.total_weight ? parseFloat(form.total_weight) : 0,
      volume: form.volume ? parseFloat(form.volume) : 0,
      departure_date: form.departure_date || null,
      arrival_date: form.arrival_date || null,
    }

    if (cargoToEdit) {
      await dispatch(updateCargo({ id: cargoToEdit.id, ...payload }))
    } else {
      await dispatch(createCargo(payload))
    }
    onClose()
  }

  const handleAddProduct = async () => {
    if (!newProductId || !cargoToEdit) return
    await dispatch(addCargoProduct({
      cargo: cargoToEdit.id,
      product: parseInt(newProductId, 10),
      quantity: parseInt(newProductQty, 10) || 1,
    }))
    setNewProductId('')
    setNewProductQty(1)
  }

  if (!show) return null

  return (
    <div
      className="modal show d-block fade show"
      tabIndex="-1"
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(6px)',
      }}
    >
      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div
          className="modal-content border-0 shadow-lg rounded-4 overflow-hidden"
          style={{ maxHeight: '90vh' }}
        >
          {/* Header */}
          <div className="modal-header border-bottom px-4 py-3 bg-white align-items-center">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-3 flex-shrink-0"
                style={{ width: '44px', height: '44px' }}
              >
                <i className="bi bi-box-seam fs-5"></i>
              </div>
              <div>
                <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.125rem', letterSpacing: '-0.01em' }}>
                  {cargoToEdit ? 'Modifier la Cargaison' : 'Nouvelle Cargaison'}
                </h5>
                <p className="text-muted small mb-0 mt-1" style={{ fontSize: '0.8125rem' }}>
                  {cargoToEdit
                    ? 'Mettre à jour les informations et produits de la cargaison'
                    : 'Renseignez les détails logistiques de la nouvelle cargaison'}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn-close shadow-none rounded-circle p-2"
              onClick={onClose}
              aria-label="Close"
            ></button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="d-flex flex-column overflow-hidden flex-grow-1">
            {/* Body */}
            <div className="modal-body p-4 bg-white overflow-y-auto">
              <div className="row g-3">
                
                {/* 1. Informations Générales */}
                <div className="col-12">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="badge bg-primary-subtle text-primary fw-bold rounded-2 px-2 py-1">1</span>
                    <h6 className="fw-bold text-dark mb-0 small text-uppercase" style={{ letterSpacing: '0.03em' }}>
                      Informations Générales
                    </h6>
                  </div>
                </div>

                {/* Référence */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Référence <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-hash"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      placeholder="ex: CARGO-2026-001"
                      value={form.reference}
                      onChange={handleChange('reference')}
                      required
                    />
                  </div>
                </div>

                {/* Client */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Client <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-person-badge"></i>
                    </span>
                    <select
                      className="form-select border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.client}
                      onChange={handleChange('client')}
                      required
                    >
                      <option value="">— Sélectionner —</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Voyage Associé */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Voyage Associé
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-compass"></i>
                    </span>
                    <select
                      className="form-select border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.voyage}
                      onChange={handleChange('voyage')}
                    >
                      <option value="">— Aucun —</option>
                      {voyages.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.voyage_number}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Bateau / Navire */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Bateau / Navire
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-water"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      placeholder="Nom du navire"
                      value={form.boat}
                      onChange={handleChange('boat')}
                    />
                  </div>
                </div>

                {/* Société Propriétaire */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Société Propriétaire
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-briefcase"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      placeholder="ex: Sunkist Inc."
                      value={form.owner_company}
                      onChange={handleChange('owner_company')}
                    />
                  </div>
                </div>

                {/* 2. Spécifications & Logistique */}
                <div className="col-12 mt-4">
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className="badge bg-primary-subtle text-primary fw-bold rounded-2 px-2 py-1">2</span>
                    <h6 className="fw-bold text-dark mb-0 small text-uppercase" style={{ letterSpacing: '0.03em' }}>
                      Spécifications & Logistique
                    </h6>
                  </div>
                </div>

                {/* Catégorie */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Catégorie
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-tags"></i>
                    </span>
                    <select
                      className="form-select border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.category}
                      onChange={handleChange('category')}
                    >
                      <option value="Perishables">Périssables</option>
                      <option value="Dry Goods">Marchandises sèches</option>
                      <option value="Electronics">Électronique</option>
                      <option value="Chemicals">Produits chimiques</option>
                    </select>
                  </div>
                </div>

                {/* Poids Total */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Poids Total
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-speedometer2"></i>
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control border-start-0 py-2 text-dark"
                      placeholder="0.00"
                      value={form.total_weight}
                      onChange={handleChange('total_weight')}
                    />
                    <select
                      className="form-select border-start-0 rounded-end-3 text-dark fw-medium"
                      style={{ maxWidth: '85px', backgroundColor: '#f8fafc' }}
                      value={form.weight_unit}
                      onChange={handleChange('weight_unit')}
                    >
                      <option value="kg">kg</option>
                      <option value="tons">tons</option>
                    </select>
                  </div>
                </div>

                {/* Volume (m³) */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Volume (m³)
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-box"></i>
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      placeholder="0.00"
                      value={form.volume}
                      onChange={handleChange('volume')}
                    />
                  </div>
                </div>

                {/* Priorité */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Priorité
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-flag"></i>
                    </span>
                    <select
                      className="form-select border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.priority}
                      onChange={handleChange('priority')}
                    >
                      <option value="Urgent">Urgent</option>
                      <option value="High">Élevée</option>
                      <option value="Medium">Moyenne</option>
                      <option value="Low">Basse</option>
                    </select>
                  </div>
                </div>

                {/* Statut */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Statut
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-activity"></i>
                    </span>
                    <select
                      className="form-select border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.status}
                      onChange={handleChange('status')}
                    >
                      <option value="pending">En attente</option>
                      <option value="in_transit">En transit</option>
                      <option value="at_port">Au port</option>
                      <option value="at_customs">En douane</option>
                      <option value="delivered">Livrée</option>
                      <option value="cancelled">Annulée</option>
                    </select>
                  </div>
                </div>

                {/* Température Recommandée */}
                <div className="col-md-4">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Température Recommandée
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-thermometer-half"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      placeholder="ex: 2°C ou Ambiante"
                      value={form.temperature}
                      onChange={handleChange('temperature')}
                    />
                  </div>
                </div>

                {/* Date de Départ */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Date de Départ
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-calendar-event"></i>
                    </span>
                    <input
                      type="date"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.departure_date}
                      onChange={handleChange('departure_date')}
                    />
                  </div>
                </div>

                {/* Date d'Arrivée estimée */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Date d'Arrivée estimée
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-calendar-check"></i>
                    </span>
                    <input
                      type="date"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.arrival_date}
                      onChange={handleChange('arrival_date')}
                    />
                  </div>
                </div>

                {/* Switch Matières Dangereuses */}
                <div className="col-12">
                  <div className="p-3 rounded-3 bg-light border d-flex align-items-center justify-content-between my-1">
                    <div className="d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-triangle-fill text-warning fs-5"></i>
                      <div>
                        <div className="fw-semibold text-dark small">Matières Dangereuses</div>
                        <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                          Cochez cette option si la cargaison contient des produits réglementés ou dangereux
                        </div>
                      </div>
                    </div>
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input shadow-none"
                        type="checkbox"
                        role="switch"
                        id="dangerousSwitch"
                        checked={form.is_dangerous}
                        onChange={handleChange('is_dangerous')}
                        style={{ cursor: 'pointer', width: '2.4em', height: '1.2em' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Instructions Spéciales */}
                <div className="col-12">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Instructions Spéciales
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3 align-items-start pt-2">
                      <i className="bi bi-chat-left-text"></i>
                    </span>
                    <textarea
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      rows="2"
                      placeholder="Notes complémentaires, consignes de manutention..."
                      value={form.special_instructions}
                      onChange={handleChange('special_instructions')}
                    ></textarea>
                  </div>
                </div>

                {/* 3. Produits (en mode Édition) */}
                {cargoToEdit && (
                  <div className="col-12 mt-4">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="badge bg-primary-subtle text-primary fw-bold rounded-2 px-2 py-1">3</span>
                      <h6 className="fw-bold text-dark mb-0 small text-uppercase" style={{ letterSpacing: '0.03em' }}>
                        Produits de la Cargaison
                      </h6>
                    </div>

                    <ul className="list-group mb-3 border-0 shadow-sm rounded-3 overflow-hidden">
                      {cargoToEdit.cargo_products?.map((cp) => (
                        <li
                          key={cp.id}
                          className="list-group-item d-flex justify-content-between align-items-center py-2 px-3 small border-light"
                        >
                          <div className="d-flex align-items-center gap-2">
                            <i className="bi bi-box text-primary"></i>
                            <span>
                              <strong className="text-dark">{cp.product_name}</strong>
                              <span className="text-muted ms-2">Quantité: {cp.quantity}</span>
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-circle p-1 d-inline-flex align-items-center justify-content-center"
                            style={{ width: '26px', height: '26px' }}
                            onClick={() => dispatch(deleteCargoProduct(cp.id))}
                            title="Supprimer le produit"
                          >
                            <i className="bi bi-x-lg" style={{ fontSize: '0.75rem' }}></i>
                          </button>
                        </li>
                      ))}
                      {(!cargoToEdit.cargo_products || cargoToEdit.cargo_products.length === 0) && (
                        <li className="list-group-item text-muted small py-3 text-center border-light">
                          Aucun produit associé pour le moment.
                        </li>
                      )}
                    </ul>

                    <div className="row g-2 align-items-center">
                      <div className="col">
                        <div className="input-group">
                          <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                            <i className="bi bi-plus-circle"></i>
                          </span>
                          <select
                            className="form-select border-start-0 rounded-end-3 py-2 text-dark"
                            value={newProductId}
                            onChange={(e) => setNewProductId(e.target.value)}
                          >
                            <option value="">— Ajouter un produit —</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="col-auto" style={{ width: '110px' }}>
                        <input
                          type="number"
                          min="1"
                          className="form-control rounded-3 py-2 text-dark"
                          placeholder="Qté"
                          value={newProductQty}
                          onChange={(e) => setNewProductQty(e.target.value)}
                        />
                      </div>

                      <div className="col-auto">
                        <button
                          type="button"
                          className="btn btn-outline-primary rounded-3 px-3 py-2 fw-medium small d-inline-flex align-items-center gap-1"
                          onClick={handleAddProduct}
                        >
                          <i className="bi bi-plus-lg"></i>
                          <span>Ajouter</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer bg-light border-top px-4 py-3 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-white bg-white border text-secondary rounded-3 px-4 py-2 fw-medium small shadow-sm"
                onClick={onClose}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn btn-primary rounded-3 px-4 py-2 fw-medium small d-inline-flex align-items-center gap-2 shadow-sm"
              >
                <i className="bi bi-check-lg fs-6"></i>
                <span>{cargoToEdit ? 'Enregistrer' : 'Créer la cargaison'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}