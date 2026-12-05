import { useState, useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchProducts, deleteProduct } from '../../features/cargo/cargoSlice'
import ProductFormModal from './ProductFormModal'

export default function ProductPage() {
  const dispatch = useDispatch()
  const { products = [], loading } = useSelector((state) => state.cargo)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  // Calculs KPI issus des données
  const totalProducts = products?.length || 0
  const totalQuantity = useMemo(
    () => (products || []).reduce((acc, p) => acc + Number(p.quantity || 0), 0),
    [products]
  )
  const totalWeight = useMemo(
    () => (products || []).reduce((acc, p) => acc + Number(p.weight || 0), 0),
    [products]
  )
  const totalTypes = useMemo(
    () => new Set((products || []).map((p) => p.type).filter(Boolean)).size,
    [products]
  )

  const uniqueTypes = useMemo(() => {
    const types = (products || []).map((p) => p.type).filter(Boolean)
    return Array.from(new Set(types))
  }, [products])

  const filteredProducts = useMemo(() => {
    return (products || []).filter((p) => {
      const q = search.toLowerCase().trim()
      const matchesSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.type?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)

      const matchesType = typeFilter === 'all' || p.type === typeFilter

      return matchesSearch && matchesType
    })
  }, [products, search, typeFilter])

  const handleOpenCreate = () => {
    setEditingProduct(null)
    setShowModal(true)
  }

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod)
    setShowModal(true)
  }

  const handleDelete = (prod) => {
    if (window.confirm(`Supprimer le produit "${prod.name}" ?`)) {
      dispatch(deleteProduct(prod.id))
    }
  }

  return (
    <div
      className="container-fluid py-4 px-4"
      style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}
    >
      {/* 2. EN-TÊTE DE LA PAGE (PAGE HEADER) */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <h2
            className="fw-bold mb-1 text-dark d-flex align-items-center gap-2"
            style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}
          >
            <i className="bi bi-tags-fill text-primary"></i>
            Gestion des Produits
          </h2>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            Catalogue des marchandises réutilisables dans les cargaisons.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link
            to="/employee/cargo"
            className="btn btn-white bg-white border text-secondary px-3 rounded-3 fw-medium d-flex align-items-center gap-2"
            style={{ fontSize: '0.875rem' }}
          >
            <i className="bi bi-arrow-left"></i> Retour aux Cargaisons
          </Link>
          <button
            className="btn btn-primary px-3 rounded-3 fw-medium d-flex align-items-center gap-2"
            style={{ fontSize: '0.875rem' }}
            onClick={handleOpenCreate}
          >
            <i className="bi bi-plus-lg"></i> Nouveau Produit
          </button>
        </div>
      </div>

      {/* 3. TABLEAU DE BORD / CARTES KPI (KPI DASHBOARD) */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#e0f2fe', color: '#0284c7' }}
              >
                <i className="bi bi-box-seam fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Total Produits
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalProducts}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#fef3c7', color: '#d97706' }}
              >
                <i className="bi bi-layers fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Catégories / Types
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalTypes}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#d1fae5', color: '#10b981' }}
              >
                <i className="bi bi-stack fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Quantité Totale
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalQuantity}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: 48, height: 48, backgroundColor: '#f3e8ff', color: '#9333ea' }}
              >
                <i className="bi bi-speedometer2 fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Poids Cumulé
                </span>
                <h4
                  className="fw-bold text-dark mb-0 tabular-nums"
                  style={{ fontSize: '1.5rem' }}
                >
                  {totalWeight} kg
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. BARRE DE FILTRES ET RECHERCHE */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${
              typeFilter === 'all' ? 'btn-primary' : 'btn-white bg-white border text-secondary'
            }`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setTypeFilter('all')}
          >
            Tous
          </button>
          {uniqueTypes.map((type) => (
            <button
              key={type}
              type="button"
              className={`btn btn-sm rounded-3 px-3 fw-medium ${
                typeFilter === type ? 'btn-primary' : 'btn-white bg-white border text-secondary'
              }`}
              style={{ fontSize: '0.875rem' }}
              onClick={() => setTypeFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="d-flex align-items-center gap-2">
          <div
            className="input-group input-group-sm bg-white rounded-3 border shadow-sm"
            style={{ width: 280, height: 38 }}
          >
            <span className="input-group-text bg-transparent border-0 text-muted ps-3">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 bg-transparent shadow-none"
              style={{ fontSize: '0.875rem' }}
              placeholder="Rechercher par nom, type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* 5. DESIGN ET TYPOGRAPHIE DES TABLEAUX */}
      <div className="card border-0 shadow-sm rounded-4 bg-white overflow-hidden">
        <div className="card-header bg-transparent border-0 pt-3 px-3 pb-0">
          <h6
            className="fw-bold text-dark mb-0 d-flex align-items-center gap-2"
            style={{ fontSize: '1rem' }}
          >
            <i className="bi bi-list-task text-primary"></i>
            Liste des Produits
          </h6>
        </div>

        <div className="card-body p-3">
          <div className="table-responsive">
            <table className="table align-middle table-hover mb-0">
              <thead>
                <tr
                  className="border-bottom"
                  style={{ fontSize: '12px', fontWeight: '700', color: '#111827' }}
                >
                  <th className="py-2 px-2">NOM DU PRODUIT</th>
                  <th className="py-2 px-2">TYPE</th>
                  <th className="py-2 px-2">QUANTITÉ</th>
                  <th className="py-2 px-2">POIDS UNITAIRE</th>
                  <th className="py-2 px-2">UNITÉ</th>
                  <th className="py-2 px-2">DESCRIPTION</th>
                  <th className="py-2 px-2 text-end">ACTIONS</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '13px' }}>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-5">
                      <div className="spinner-border spinner-border-sm text-primary me-2" role="status"></div>
                      <span className="text-muted">Chargement des produits...</span>
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-5 px-2">
                      <i className="bi bi-box fs-2 d-block text-secondary mb-2"></i>
                      Aucun produit trouvé.
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((p) => (
                    <tr key={p.id}>
                      {/* Colonne Principale */}
                      <td className="fw-bold text-dark px-2 py-3">
                        <span className="text-primary">{p.name}</span>
                      </td>

                      {/* Type */}
                      <td className="text-secondary px-2 py-3">
                        <span
                          className="d-inline-flex align-items-center justify-content-center fw-semibold rounded-pill"
                          style={{
                            fontSize: '12px',
                            padding: '2px 10px',
                            minWidth: '38px',
                            backgroundColor: '#f1f5f9',
                            color: '#475569'
                          }}
                        >
                          {p.type || 'Général'}
                        </span>
                      </td>

                      {/* Quantité */}
                      <td className="text-secondary px-2 py-3">
                        <span className="fw-medium text-dark">{p.quantity ?? '—'}</span>
                      </td>

                      {/* Poids Unitaire */}
                      <td className="text-secondary px-2 py-3">
                        <span className="fw-medium text-dark">
                          {p.weight ? `${p.weight} ${p.unit || 'kg'}` : '—'}
                        </span>
                      </td>

                      {/* Unité */}
                      <td className="text-secondary px-2 py-3">
                        <span style={{ color: '#6b7280', fontSize: '12px' }}>
                          {p.unit || '—'}
                        </span>
                      </td>

                      {/* Description */}
                      <td className="text-secondary px-2 py-3">
                        <div
                          style={{ color: '#6b7280', fontSize: '12px', maxWidth: '250px' }}
                          className="text-truncate"
                          title={p.description}
                        >
                          {p.description || '—'}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-2 py-3 text-end">
                        <div className="d-inline-flex gap-1 align-items-center">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary rounded-3 px-2 py-1"
                            title="Modifier"
                            onClick={() => handleOpenEdit(p)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1"
                            title="Supprimer"
                            onClick={() => handleDelete(p)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pied du tableau */}
          <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
            <small style={{ color: '#6b7280', fontSize: '12px' }}>
              Affichage de <strong>{filteredProducts.length}</strong> sur <strong>{products.length}</strong> produit(s)
            </small>
          </div>
        </div>
      </div>

      {/* Modal Formulaire */}
      <ProductFormModal
        show={showModal}
        productToEdit={editingProduct}
        onClose={() => {
          setShowModal(false)
          setEditingProduct(null)
        }}
      />
    </div>
  )
}