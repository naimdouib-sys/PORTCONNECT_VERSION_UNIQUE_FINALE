import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { createProduct, updateProduct } from '../../features/cargo/cargoSlice'

const emptyProductForm = {
  name: '',
  description: '',
  weight: '',
  quantity: '',
  type: '',
  unit: 'kg',
}

export default function ProductFormModal({ show, onClose, productToEdit }) {
  const dispatch = useDispatch()
  const [form, setForm] = useState(emptyProductForm)

  useEffect(() => {
    if (productToEdit) {
      setForm({
        name: productToEdit.name ?? '',
        description: productToEdit.description ?? '',
        weight: productToEdit.weight ?? '',
        quantity: productToEdit.quantity ?? '',
        type: productToEdit.type ?? '',
        unit: productToEdit.unit ?? 'kg',
      })
    } else {
      setForm(emptyProductForm)
    }
  }, [productToEdit, show])

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      weight: form.weight ? parseFloat(form.weight) : null,
      quantity: form.quantity ? parseInt(form.quantity, 10) : null,
    }

    if (productToEdit) {
      await dispatch(updateProduct({ id: productToEdit.id, ...payload }))
    } else {
      await dispatch(createProduct(payload))
    }
    onClose()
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
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          {/* Header */}
          <div className="modal-header border-bottom px-4 py-3 bg-white align-items-center">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-3 flex-shrink-0"
                style={{ width: '44px', height: '44px' }}
              >
                <i className="bi bi-tags fs-5"></i>
              </div>
              <div>
                <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.125rem', letterSpacing: '-0.01em' }}>
                  {productToEdit ? 'Modifier le Produit' : 'Nouveau Produit'}
                </h5>
                <p className="text-muted small mb-0 mt-1" style={{ fontSize: '0.8125rem' }}>
                  {productToEdit
                    ? 'Mettre à jour les informations enregistrées pour ce produit'
                    : 'Saisissez les spécifications du nouveau produit'}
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
          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4 bg-white">
              <div className="row g-3">
                {/* Nom du Produit */}
                <div className="col-12">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Nom du Produit <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-tag"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.name}
                      onChange={handleChange('name')}
                      required
                      placeholder="ex: Oranges Thomson"
                    />
                  </div>
                </div>

                {/* Type */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Type
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-grid"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.type}
                      onChange={handleChange('type')}
                      placeholder="ex: Périssable, Fragile..."
                    />
                  </div>
                </div>

                {/* Unité */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Unité
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-box-seam"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.unit}
                      onChange={handleChange('unit')}
                      placeholder="ex: kg, tonne, carton..."
                    />
                  </div>
                </div>

                {/* Quantité */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Quantité
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-hash"></i>
                    </span>
                    <input
                      type="number"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.quantity}
                      onChange={handleChange('quantity')}
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Poids Unitaire */}
                <div className="col-md-6">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Poids Unitaire
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3">
                      <i className="bi bi-speedometer2"></i>
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      value={form.weight}
                      onChange={handleChange('weight')}
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="col-12">
                  <label className="form-label text-secondary fw-semibold small mb-1">
                    Description
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-primary-subtle border-end-0 text-primary px-3 rounded-start-3 align-items-start pt-2">
                      <i className="bi bi-card-text"></i>
                    </span>
                    <textarea
                      className="form-control border-start-0 rounded-end-3 py-2 text-dark"
                      rows="3"
                      value={form.description}
                      onChange={handleChange('description')}
                      placeholder="Remarques ou détails complémentaires sur le produit..."
                    ></textarea>
                  </div>
                </div>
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
                <span>{productToEdit ? 'Enregistrer' : 'Créer'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}