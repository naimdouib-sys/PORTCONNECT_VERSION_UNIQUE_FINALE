import { useEffect, useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams, useNavigate } from 'react-router-dom'
import {
  fetchPortInfrastructure,
  createBerthSlot,
  updateBerthSlot,
  deleteBerthSlot,
  clearInfrastructure,
  createDock,
  deleteDock,
} from '../../features/companies/portsSlice'
import { fetchBoats } from '../../features/fleet/fleetSlice'
import { fetchVoyages, createReservation } from '../../features/operations/operationsSlice'
import BerthSlotGrid from '../../components/ports/BerthSlotGrid'

const SLOT_MODAL_DEFAULTS = {
  label: '',
  order: 0,
  max_length: '',
  max_width: '',
  max_draft: '',
}

const DOCK_MODAL_DEFAULTS = {
  number: '',
  capacity: 0,
  status: 'available',
}

/* ── Reservation Modal ────────────────────────────────────────── */
function ReservationModal({ show, onClose, onSubmit, slot, loading }) {
  const { boats } = useSelector((state) => state.fleet)
  const { voyages } = useSelector((state) => state.operations)

  const [form, setForm] = useState({
    boat: '',
    voyage: '',
    start_time: '',
    end_time: '',
  })
  const [validationMsg, setValidationMsg] = useState('')

  useEffect(() => {
    if (show) {
      setForm({ boat: '', voyage: '', start_time: '', end_time: '' })
      setValidationMsg('')
    }
  }, [show])

  if (!show) return null

  const selectedBoat = boats.find((b) => String(b.id) === String(form.boat))

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setValidationMsg('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (selectedBoat) {
      const boatLen = Number(selectedBoat.length)
      const maxLen = Number(slot.max_length)
      if (boatLen && maxLen && boatLen > maxLen) {
        setValidationMsg(
          `Ce bateau (${boatLen}m) dépasse la longueur maximale autorisée pour ce créneau (${maxLen}m).`
        )
        return
      }
    }

    onSubmit({
      berth_slot: slot.id,
      boat: Number(form.boat),
      voyage: Number(form.voyage),
      start_time: form.start_time,
      end_time: form.end_time,
      reservation_date: form.start_time.split('T')[0],
      status: 'confirmed',
    })
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="bi bi-calendar-check me-2"></i>
              Réservation — {slot?.label}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="bg-light rounded p-3 mb-3 small">
                <div className="fw-medium mb-1">{slot?.label}</div>
                <div className="text-muted">
                  Dimensions max : {slot?.max_length} × {slot?.max_width} × {slot?.max_draft} m
                </div>
              </div>

              {validationMsg && (
                <div className="alert alert-danger py-2 small">{validationMsg}</div>
              )}

              <div className="mb-3">
                <label className="form-label">Bateau <span className="text-danger">*</span></label>
                <select
                  className="form-select"
                  name="boat"
                  value={form.boat}
                  onChange={handleChange}
                  required
                >
                  <option value="">— Sélectionner un bateau —</option>
                  {boats.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.length ?? '?'}m)
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Voyage <span className="text-danger">*</span></label>
                <select
                  className="form-select"
                  name="voyage"
                  value={form.voyage}
                  onChange={handleChange}
                  required
                >
                  <option value="">— Sélectionner un voyage —</option>
                  {voyages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.voyage_number} — {v.departure_port_name} → {v.destination_port_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Date/Heure de début <span className="text-danger">*</span></label>
                <input
                  type="datetime-local"
                  className="form-control"
                  name="start_time"
                  value={form.start_time}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Date/Heure de fin <span className="text-danger">*</span></label>
                <input
                  type="datetime-local"
                  className="form-control"
                  name="end_time"
                  value={form.end_time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? 'Enregistrement…' : 'Confirmer la réservation'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ── BerthSlot Modal ─────────────────────────────────────────── */
function BerthSlotModal({ show, onClose, onSubmit, editingSlot, loading }) {
  const [form, setForm] = useState(SLOT_MODAL_DEFAULTS)

  useEffect(() => {
    if (editingSlot) {
      setForm({
        label: editingSlot.label || '',
        order: editingSlot.order ?? 0,
        max_length: editingSlot.max_length ?? '',
        max_width: editingSlot.max_width ?? '',
        max_draft: editingSlot.max_draft ?? '',
      })
    } else {
      setForm(SLOT_MODAL_DEFAULTS)
    }
  }, [editingSlot, show])

  if (!show) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...form,
      order: Number(form.order),
      max_length: Number(form.max_length),
      max_width: Number(form.max_width),
      max_draft: Number(form.max_draft),
    })
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className={`bi ${editingSlot ? 'bi-pencil-square' : 'bi-plus-square'} me-2`}></i>
              {editingSlot ? 'Modifier le créneau' : 'Nouveau créneau'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="mb-3">
                <label className="form-label">Label <span className="text-danger">*</span></label>
                <input
                  className="form-control"
                  name="label"
                  value={form.label}
                  onChange={handleChange}
                  placeholder="Ex: Pos. 1"
                  required
                />
              </div>
              <div className="row mb-3">
                <div className="col-md-4">
                  <label className="form-label">Ordre</label>
                  <input
                    type="number"
                    className="form-control"
                    name="order"
                    value={form.order}
                    onChange={handleChange}
                    min="0"
                  />
                </div>
                <div className="col-md-8">
                  <label className="form-label">Longueur max (m) <span className="text-danger">*</span></label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    name="max_length"
                    value={form.max_length}
                    onChange={handleChange}
                    placeholder="Ex: 235.00"
                    required
                  />
                </div>
              </div>
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label">Largeur max (m) <span className="text-danger">*</span></label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    name="max_width"
                    value={form.max_width}
                    onChange={handleChange}
                    placeholder="Ex: 30"
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Tirant d'eau max (m) <span className="text-danger">*</span></label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    name="max_draft"
                    value={form.max_draft}
                    onChange={handleChange}
                    placeholder="Ex: 12"
                    required
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Enregistrement…' : editingSlot ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ── Dock Modal ──────────────────────────────────────────────── */
function DockModal({ show, onClose, onSubmit, editingDock, loading }) {
  const [form, setForm] = useState(DOCK_MODAL_DEFAULTS)

  useEffect(() => {
    if (editingDock) {
      setForm({
        number: editingDock.number || '',
        capacity: editingDock.capacity ?? 0,
        status: editingDock.status || 'available',
      })
    } else {
      setForm(DOCK_MODAL_DEFAULTS)
    }
  }, [editingDock, show])

  if (!show) return null

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, capacity: Number(form.capacity) })
  }

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} onClick={onClose}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '540px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
          {/* Header */}
          <div className="modal-header border-bottom px-4 py-3 d-flex align-items-center justify-content-between bg-white">
            <div className="d-flex align-items-center gap-2">
              <div 
                className="d-flex align-items-center justify-content-center text-primary rounded-3 border border-primary border-opacity-50"
                style={{ width: 34, height: 34, backgroundColor: '#f0f6ff' }}
              >
                <i className={`bi ${editingDock ? 'bi-pencil-square' : 'bi-plus-lg'} fs-5`}></i>
              </div>
              <h5 className="modal-title fw-bold text-dark mb-0" style={{ fontSize: '1.35rem' }}>
                {editingDock ? 'Modifier le quai' : 'Nouveau quai'}
              </h5>
            </div>
            <button type="button" className="btn-close shadow-none" onClick={onClose}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body px-4 py-4 bg-white">
              {/* Field 1: Numéro / Nom */}
              <div className="mb-4">
                <label className="form-label fw-semibold text-dark mb-2" style={{ fontSize: '0.95rem' }}>
                  Numéro / Nom <span className="text-danger">*</span>
                </label>
                <div className="input-group rounded-3 overflow-hidden border">
                  <span className="input-group-text bg-white border-0 pe-2 ps-3">
                    <span 
                      className="d-inline-flex align-items-center justify-content-center text-primary rounded-2 border border-primary border-opacity-25"
                      style={{ width: 32, height: 32, backgroundColor: '#f0f6ff' }}
                    >
                      <i className="bi bi-building fs-6"></i>
                    </span>
                  </span>
                  <input
                    type="text"
                    className="form-control border-0 shadow-none ps-2 py-2 text-dark"
                    name="number"
                    value={form.number}
                    onChange={handleChange}
                    placeholder="Ex. Q-01 ou Quai Principal"
                    required
                  />
                </div>
              </div>

              {/* Field 2: Capacité */}
              <div className="mb-4">
                <label className="form-label fw-semibold text-dark mb-2" style={{ fontSize: '0.95rem' }}>
                  Capacité <span className="text-danger">*</span>
                </label>
                <div className="input-group rounded-3 overflow-hidden border">
                  <span className="input-group-text bg-white border-0 pe-2 ps-3">
                    <span 
                      className="d-inline-flex align-items-center justify-content-center text-primary rounded-2 border border-primary border-opacity-25 fw-bold"
                      style={{ width: 32, height: 32, backgroundColor: '#f0f6ff', fontSize: '0.7rem' }}
                    >
                      KG
                    </span>
                  </span>
                  <input
                    type="number"
                    className="form-control border-0 shadow-none ps-2 py-2 text-dark"
                    name="capacity"
                    value={form.capacity}
                    onChange={handleChange}
                    placeholder="0"
                    required
                  />
                </div>
                <div className="form-text text-muted mt-2 ms-1" style={{ fontSize: '0.825rem' }}>
                  Capacité maximale en tonnes.
                </div>
              </div>

              {/* Field 3: Statut */}
              <div className="mb-2">
                <label className="form-label fw-semibold text-dark mb-2" style={{ fontSize: '0.95rem' }}>
                  Statut
                </label>
                <div className="input-group rounded-3 overflow-hidden border">
                  <span className="input-group-text bg-white border-0 pe-2 ps-3">
                    <span 
                      className="d-inline-flex align-items-center justify-content-center text-primary rounded-2 border border-primary border-opacity-25"
                      style={{ width: 32, height: 32, backgroundColor: '#f0f6ff' }}
                    >
                      <i className="bi bi-record-circle fs-6"></i>
                    </span>
                  </span>
                  <select
                    className="form-select border-0 shadow-none ps-2 py-2 text-dark bg-white"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="available">Disponible</option>
                    <option value="occupied">Occupé</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
                <div className="form-text text-muted mt-2 ms-1" style={{ fontSize: '0.825rem' }}>
                  Sélectionnez le statut du quai.
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="modal-footer border-top px-4 py-3 d-flex justify-content-end gap-2 bg-white">
              <button
                type="button"
                className="btn btn-light text-dark border px-3 py-2 rounded-3 fw-medium d-flex align-items-center gap-2"
                style={{ backgroundColor: '#f8fafc', fontSize: '0.9rem' }}
                onClick={onClose}
              >
                <i className="bi bi-x-lg"></i>
                Annuler
              </button>
              <button
                type="submit"
                className="btn btn-primary px-3 py-2 rounded-3 fw-medium d-flex align-items-center gap-2"
                style={{ backgroundColor: '#0d6efd', fontSize: '0.9rem' }}
                disabled={loading}
              >
                <i className="bi bi-water"></i>
                {loading ? 'Enregistrement…' : editingDock ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ── Dock Section Component ───────────────────────────────────── */
function DockSection({ dock, index, onAddSlot, onEditSlot, onDeleteSlot, onReserveSlot, onDeleteDock }) {
  const slots = dock.berth_slots || []
  const borderClass = index % 2 === 0 ? 'border-start border-4 border-success' : 'border-start border-4 border-primary'

  return (
    <div className={`card border-0 shadow-sm mb-4 ${borderClass}`} style={{ borderRadius: '12px' }}>
      <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center py-3 border-0">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-light p-2 rounded-3 text-secondary">
            <i className="bi bi-water fs-5"></i>
          </div>
          <h5 className="mb-0 fw-bold">Quai {dock.number}</h5>
        </div>

        <div className="d-flex align-items-center gap-2 small">
          <button className="btn btn-outline-primary btn-sm rounded-pill px-3" onClick={() => onAddSlot(dock)}>
            <i className="bi bi-plus-lg me-1"></i>Ajouter Position
          </button>
          <button className="btn btn-outline-danger btn-sm rounded-pill px-3" onClick={() => onDeleteDock && onDeleteDock(dock)}>
            <i className="bi bi-trash me-1"></i>Supprimer Quai
          </button>
          <span className="text-muted ms-2">
            Capacité : <strong>{dock.capacity}</strong>
          </span>
          <span className={`badge rounded-pill px-3 py-2 ms-1 ${
            dock.status === 'available' ? 'bg-success' : dock.status === 'occupied' ? 'bg-warning text-dark' : 'bg-secondary'
          }`}>
            {dock.status === 'available' ? 'Disponible' : dock.status === 'occupied' ? 'Occupé' : 'Maintenance'}
          </span>
        </div>
      </div>

      <div className="card-body pt-0">
        {/* Slot status summary row */}
        <div className="d-flex gap-4 mb-3 small text-secondary">
          <span>
            <span className="d-inline-block rounded-circle me-1" style={{ width: 8, height: 8, background: '#22c55e' }}></span>
            {slots.filter((s) => s.status === 'free').length} libre(s)
          </span>
          <span>
            <span className="d-inline-block rounded-circle me-1" style={{ width: 8, height: 8, background: '#eab308' }}></span>
            {slots.filter((s) => s.status === 'reserved').length} réservé(s)
          </span>
          <span>
            <span className="d-inline-block rounded-circle me-1" style={{ width: 8, height: 8, background: '#ef4444' }}></span>
            {slots.filter((s) => s.status === 'occupied').length} occupé(s)
          </span>
          <span>
            <span className="d-inline-block rounded-circle me-1" style={{ width: 8, height: 8, background: '#6b7280' }}></span>
            {slots.filter((s) => s.status === 'maintenance').length} en maintenance
          </span>
        </div>

        {/* Empty slots placeholder */}
        {slots.length === 0 ? (
          <div className="text-center py-4 rounded-3 border border-dashed text-muted bg-light bg-opacity-50">
            <i className="bi bi-anchor fs-4 d-block mb-1 text-secondary opacity-50"></i>
            <span className="small">Aucun créneau de stationnement.</span>
          </div>
        ) : (
          <BerthSlotGrid
            slots={slots}
            onSlotClick={onReserveSlot}
            onEdit={onEditSlot}
            onDelete={onDeleteSlot}
          />
        )}
      </div>
    </div>
  )
}

/* ── Main Port Detail Page ────────────────────────────────────── */
export default function PortDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { infrastructure, loading, slotLoading, error, dockLoading } = useSelector((state) => state.ports)
  const { loading: resLoading } = useSelector((state) => state.operations)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingSlot, setEditingSlot] = useState(null)
  const [activeDockId, setActiveDockId] = useState(null)

  const [resModalOpen, setResModalOpen] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)

  const [dockModalOpen, setDockModalOpen] = useState(false)
  const [editingDock, setEditingDock] = useState(null)

  // Filters and Search State
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const loadInfrastructure = useCallback(() => {
    dispatch(clearInfrastructure())
    dispatch(fetchPortInfrastructure(id))
  }, [dispatch, id])

  useEffect(() => {
    loadInfrastructure()
    dispatch(fetchBoats())
    dispatch(fetchVoyages())
  }, [loadInfrastructure, dispatch])

  /* Dock Handlers */
  const openAddDockModal = () => {
    setEditingDock(null)
    setDockModalOpen(true)
  }

  const handleCloseDockModal = () => {
    setDockModalOpen(false)
    setEditingDock(null)
  }

  const handleSubmitDock = async (formData) => {
    try {
      await dispatch(createDock({ ...formData, port: Number(id) })).unwrap()
      handleCloseDockModal()
      loadInfrastructure()
    } catch { /* Requête facultative; aucun état à modifier. */ }
  }

  const handleDeleteDock = (dock) => {
    if (dock.berth_slots && dock.berth_slots.length > 0) {
      alert('Le quai contient des créneaux ; supprimez-les d\'abord.')
      return
    }
    if (!window.confirm(`Supprimer le quai "${dock.number}" ?`)) return
    dispatch(deleteDock(dock.id)).unwrap().then(() => loadInfrastructure()).catch(() => {})
  }

  /* Slot Handlers */
  const openAddModal = (dock) => {
    setEditingSlot(null)
    setActiveDockId(dock.id)
    setModalOpen(true)
  }

  const openEditModal = (slot) => {
    if (slot.status !== 'free') return
    setEditingSlot(slot)
    setActiveDockId(slot.dock)
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditingSlot(null)
    setActiveDockId(null)
  }

  const handleSubmitSlot = async (formData) => {
    const payload = { ...formData, dock: activeDockId, status: 'free' }
    try {
      if (editingSlot) {
        await dispatch(updateBerthSlot({ id: editingSlot.id, ...payload })).unwrap()
      } else {
        await dispatch(createBerthSlot(payload)).unwrap()
      }
      handleCloseModal()
      loadInfrastructure()
    } catch { /* Requête facultative; aucun état à modifier. */ }
  }

  const handleDeleteSlot = (slot) => {
    if (slot.status !== 'free') return
    if (!window.confirm(`Supprimer le créneau "${slot.label}" ?`)) return
    dispatch(deleteBerthSlot(slot.id)).unwrap().then(() => loadInfrastructure()).catch(() => {})
  }

  /* Reservation Handlers */
  const openReservationModal = (slot) => {
    setSelectedSlot(slot)
    setResModalOpen(true)
  }

  const handleCloseResModal = () => {
    setResModalOpen(false)
    setSelectedSlot(null)
  }

  const handleSubmitReservation = async (formData) => {
    try {
      await dispatch(createReservation(formData)).unwrap()
      handleCloseResModal()
      loadInfrastructure()
    } catch { /* Requête facultative; aucun état à modifier. */ }
  }

  /* Derived Stats */
  const totalDocks = infrastructure?.docks?.length || 0
  const allSlots = infrastructure?.docks?.flatMap((d) => d.berth_slots || []) || []

  const freeCount = allSlots.filter((s) => s.status === 'free').length
  const reservedCount = allSlots.filter((s) => s.status === 'reserved').length
  const occupiedCount = allSlots.filter((s) => s.status === 'occupied').length
  const maintenanceCount = allSlots.filter((s) => s.status === 'maintenance').length

  /* Filter Docks */
  const filteredDocks = infrastructure?.docks?.filter((dock) => {
    const matchesSearch = dock.number?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || dock.status === filterStatus
    return matchesSearch && matchesStatus
  }) || []

  if (loading && !infrastructure) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <p className="text-muted mt-2 mb-0">Chargement du port…</p>
      </div>
    )
  }

  if (error && !infrastructure) {
    return (
      <div className="alert alert-danger d-flex align-items-center gap-2">
        <i className="bi bi-exclamation-triangle-fill"></i>
        <span>Erreur : {typeof error === 'string' ? error : 'Impossible de charger le port.'}</span>
        <button className="btn btn-outline-danger btn-sm ms-auto" onClick={loadInfrastructure}>
          <i className="bi bi-arrow-clockwise me-1"></i>Réessayer
        </button>
      </div>
    )
  }

  if (!infrastructure) return null

  return (
    <div className="container-fluid py-4 px-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      
      {/* ── 2. EN-TÊTE DE LA PAGE ────────────────────────────────────────── */}
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-3">
        <div>
          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-light btn-sm border px-2 py-1 me-1 rounded-3"
              onClick={() => navigate('/employee/ports')}
              title="Retour"
            >
              <i className="bi bi-arrow-left"></i>
            </button>
            <h2 className="fw-bold mb-1 text-dark d-flex align-items-center gap-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.02em' }}>
              <i className="bi bi-geo-alt text-primary"></i>
              {infrastructure.name || 'Détails du Port'}
            </h2>
          </div>
          <p className="text-muted mb-0 small" style={{ fontSize: '0.875rem' }}>
            {infrastructure.country || 'Tunisie'} • {totalDocks} quai{totalDocks > 1 ? 's' : ''} opérationnel{totalDocks > 1 ? 's' : ''} • {allSlots.length} créneau{allSlots.length > 1 ? 'x' : ''} ({freeCount} libre{freeCount > 1 ? 's' : ''})
            {' '}• Postes à quai (référence) : {infrastructure.reference_berth_count ?? 'À vérifier'}
            {infrastructure.reference_berth_source && <a href={infrastructure.reference_berth_source} target="_blank" rel="noopener noreferrer" className="ms-1">Source officielle</a>}
          </p>
        </div>

        <button className="btn btn-primary btn-sm rounded-3 px-3 fw-medium" onClick={openAddDockModal}>
          <i className="bi bi-plus-lg me-1"></i>Ajouter Quai
        </button>
      </div>

      {/* ── 3. TABLEAU DE BORD / CARTES KPI ─────────────────────────────── */}
      <div className="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white">
        <div className="row g-3 align-items-center">
          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-success bg-opacity-10 text-success"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-water fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Libres
                </span>
                <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {freeCount}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-warning bg-opacity-10 text-warning"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-calendar-event fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Réservés
                </span>
                <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {reservedCount}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 border-end">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-danger bg-opacity-10 text-danger"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-file-earmark-diff fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Occupés
                </span>
                <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {occupiedCount}
                </h4>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-6">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 bg-secondary bg-opacity-10 text-secondary"
                style={{ width: 48, height: 48 }}
              >
                <i className="bi bi-wrench-adjustable fs-5"></i>
              </div>
              <div>
                <span className="text-muted fw-medium d-block" style={{ fontSize: '0.8125rem' }}>
                  Maintenance
                </span>
                <h4 className="fw-bold text-dark mb-0 tabular-nums" style={{ fontSize: '1.5rem' }}>
                  {maintenanceCount}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 4. BARRE DE FILTRES ET RECHERCHE ────────────────────────────── */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterStatus === 'all' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterStatus('all')}
          >
            Tous
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterStatus === 'available' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterStatus('available')}
          >
            Disponibles
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterStatus === 'occupied' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterStatus('occupied')}
          >
            Occupés
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-3 px-3 fw-medium ${filterStatus === 'maintenance' ? 'btn-primary' : 'btn-white bg-white border text-secondary'}`}
            style={{ fontSize: '0.875rem' }}
            onClick={() => setFilterStatus('maintenance')}
          >
            Maintenance
          </button>
        </div>

        <div className="input-group input-group-sm bg-white rounded-3 border shadow-sm" style={{ width: 280, height: 38 }}>
          <span className="input-group-text bg-transparent border-0 text-muted ps-3">
            <i className="bi bi-search"></i>
          </span>
          <input
            type="text"
            className="form-control border-0 bg-transparent shadow-none"
            style={{ fontSize: '0.875rem' }}
            placeholder="Rechercher un quai..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* ── LISTE DES QUAIS / DONNÉES ───────────────────────────────────── */}
      {filteredDocks.length === 0 ? (
        <div className="text-center py-5 text-muted bg-white rounded-4 border">
          <i className="bi bi-inbox fs-1 d-block mb-2"></i>
          <p className="mb-0">Aucun quai ne correspond à vos critères.</p>
        </div>
      ) : (
        filteredDocks.map((dock, idx) => (
          <DockSection
            key={dock.id}
            index={idx}
            dock={dock}
            onAddSlot={openAddModal}
            onEditSlot={openEditModal}
            onDeleteSlot={handleDeleteSlot}
            onDeleteDock={handleDeleteDock}
            onReserveSlot={openReservationModal}
          />
        ))
      )}

      {/* Modals */}
      <BerthSlotModal
        show={modalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitSlot}
        editingSlot={editingSlot}
        loading={slotLoading}
      />

      <DockModal
        show={dockModalOpen}
        onClose={handleCloseDockModal}
        onSubmit={handleSubmitDock}
        editingDock={editingDock}
        loading={dockLoading}
      />

      <ReservationModal
        show={resModalOpen}
        onClose={handleCloseResModal}
        onSubmit={handleSubmitReservation}
        slot={selectedSlot}
        loading={resLoading}
      />
    </div>
  )
}