import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import FullCalendar from '@fullcalendar/react'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import axiosInstance from '../../api/axiosInstance'
import {
  fetchReservations, createReservation, updateReservation, deleteReservation
} from '../../features/operations/operationsSlice'

const emptyForm = {
  boat: '', dock: '', voyage: '', stopover: '',
  reservation_date: '', start_time: '', end_time: '', status: 'pending',
}

export default function ReservationsPage() {
  const dispatch = useDispatch()
  const { reservations, loading } = useSelector((state) => state.operations)
  const [boats, setBoats] = useState([])
  const [docks, setDocks] = useState([])
  const [voyages, setVoyages] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    dispatch(fetchReservations())
    Promise.all([
      axiosInstance.get('/api/fleet/boats/'),
      axiosInstance.get('/api/operations/docks/'),
      axiosInstance.get('/api/operations/voyages/'),
    ]).then(([b, d, v]) => {
      setBoats(b.data.results ?? b.data)
      setDocks(d.data.results ?? d.data)
      setVoyages(v.data.results ?? v.data)
    })
  }, [dispatch])

  const openCreate = () => {
    setEditingId(null)
    const now = new Date()
    setForm({
      ...emptyForm,
      reservation_date: now.toISOString().slice(0, 10),
      start_time: new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16),
      end_time: new Date(now.getTime() - now.getTimezoneOffset() * 60000 + 7200000).toISOString().slice(0, 16),
    })
    setShowModal(true)
  }

  const handleEdit = (reservation) => {
    setEditingId(reservation.id)
    setForm({
      boat: reservation.boat || '',
      dock: reservation.dock || '',
      voyage: reservation.voyage || '',
      stopover: reservation.stopover || '',
      reservation_date: reservation.reservation_date || '',
      start_time: reservation.start_time ? reservation.start_time.slice(0, 16) : '',
      end_time: reservation.end_time ? reservation.end_time.slice(0, 16) : '',
      status: reservation.status || 'pending',
    })
    setShowModal(true)
  }

  const handleEventClick = (info) => {
    const r = reservations.find((res) => res.id === Number(info.event.id))
    if (r) handleEdit(r)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (editingId) {
      await dispatch(updateReservation({ id: editingId, ...form }))
    } else {
      await dispatch(createReservation(form))
    }
    setShowModal(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleDelete = () => {
    if (!editingId) return
    if (!window.confirm('Supprimer cette réservation ?')) return
    dispatch(deleteReservation(editingId))
    setShowModal(false)
    setForm(emptyForm)
    setEditingId(null)
  }

  const events = reservations.map((r) => ({
    id: String(r.id),
    title: `${r.boat_name} - Quai ${r.dock_number}`,
    start: r.start_time,
    end: r.end_time,
    color: r.status === 'confirmed' ? '#198754' : r.status === 'cancelled' ? '#dc3545' : '#0d6efd',
  }))

  if (loading && reservations.length === 0) return <div className="p-4 text-center">Chargement...</div>

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Réservations de quai</h2>
        <button className="btn btn-primary" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1"></i>Nouvelle réservation
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingId ? 'Modifier la réservation' : 'Nouvelle réservation'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Navire</label>
                      <select className="form-select" value={form.boat} onChange={(e) => setForm({ ...form, boat: e.target.value })} required>
                        <option value="">Sélectionner...</option>
                        {boats.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.imo})</option>)}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Quai</label>
                      <select className="form-select" value={form.dock} onChange={(e) => setForm({ ...form, dock: e.target.value })} required>
                        <option value="">Sélectionner...</option>
                        {docks.map((d) => <option key={d.id} value={d.id}>Quai {d.number} ({d.port_name})</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Voyage</label>
                      <select className="form-select" value={form.voyage} onChange={(e) => setForm({ ...form, voyage: e.target.value })} required>
                        <option value="">Sélectionner...</option>
                        {voyages.map((v) => <option key={v.id} value={v.id}>{v.voyage_number} - {v.boat_name}</option>)}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Date de réservation</label>
                      <input type="date" className="form-control" value={form.reservation_date} onChange={(e) => setForm({ ...form, reservation_date: e.target.value })} required />
                    </div>
                  </div>
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Début</label>
                      <input type="datetime-local" className="form-control" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Fin</label>
                      <input type="datetime-local" className="form-control" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Statut</label>
                    <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      <option value="pending">En attente</option>
                      <option value="confirmed">Confirmée</option>
                      <option value="cancelled">Annulée</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                  {editingId && (
                    <button type="button" className="btn btn-danger me-auto" onClick={handleDelete}>
                      <i className="bi bi-trash me-1"></i>Supprimer
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary">{editingId ? 'Enregistrer' : 'Créer'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Calendrier */}
      <FullCalendar
        plugins={[timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        events={events}
        height="auto"
        slotMinTime="06:00:00"
        slotMaxTime="22:00:00"
        locale="fr"
        eventClick={handleEventClick}
        dateClick={(info) => {
          setEditingId(null)
          setForm({
            ...emptyForm,
            reservation_date: info.dateStr.slice(0, 10),
            start_time: info.dateStr.slice(0, 16),
            end_time: new Date(new Date(info.dateStr).getTime() + 7200000).toISOString().slice(0, 16),
          })
          setShowModal(true)
        }}
      />
    </div>
  )
}
