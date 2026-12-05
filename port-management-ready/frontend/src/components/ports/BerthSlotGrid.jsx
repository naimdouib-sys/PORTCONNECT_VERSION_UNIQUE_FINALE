import { useState, useRef } from 'react'
import { Popover, Overlay } from 'react-bootstrap'

/* ── Status configuration ──────────────────────────────────────── */
const STATUS_CONFIG = {
  free:        { color: '#10b981', label: 'Libre' },
  occupied:    { color: '#ef4444', label: 'Occupé' },
  reserved:    { color: '#f59e0b', label: 'Réservé' },
  maintenance: { color: '#6b7280', label: 'Maintenance' },
}

const STATUS_COLORS = Object.fromEntries(
  Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.color])
)

/* ── Popover content (per slot) ────────────────────────────────── */
function SlotPopover({ slot, statusCfg, isFree, onEdit, onDelete }) {
  return (
    <Popover id={`berth-slot-popover-${slot.id}`} style={{ minWidth: 220, zIndex: 1060 }}>
      <Popover.Header as="h6" className="fw-bold text-center py-2">
        <i className="bi bi-pin-map me-1"></i>
        {slot.label}
      </Popover.Header>
      <Popover.Body className="py-2 small">
        {/* Dimensions */}
        <div className="d-flex justify-content-between mb-1">
          <span className="text-muted">Longueur max</span>
          <span className="fw-medium">{slot.max_length ?? '—'} m</span>
        </div>
        <div className="d-flex justify-content-between mb-1">
          <span className="text-muted">Largeur max</span>
          <span className="fw-medium">{slot.max_width ?? '—'} m</span>
        </div>
        <div className="d-flex justify-content-between mb-1">
          <span className="text-muted">Tirant d'eau max</span>
          <span className="fw-medium">{slot.max_draft ?? '—'} m</span>
        </div>

        <hr className="my-1" />

        {/* Status badge */}
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span className="text-muted">Statut</span>
          <span
            className="badge text-white"
            style={{ backgroundColor: statusCfg.color }}
          >
            {statusCfg.label}
          </span>
        </div>

        {/* Boat name — if available from API */}
        {slot.boat_name && (
          <div className="d-flex justify-content-between mb-1">
            <span className="text-muted">Navire</span>
            <span className="fw-medium">{slot.boat_name}</span>
          </div>
        )}

        {/* Reservation dates — if available from API */}
        {slot.reservation_start && (
          <div className="d-flex justify-content-between mb-1">
            <span className="text-muted">Début réservation</span>
            <span className="fw-medium">
              {new Date(slot.reservation_start).toLocaleDateString('fr-FR')}
            </span>
          </div>
        )}
        {slot.reservation_end && (
          <div className="d-flex justify-content-between mb-1">
            <span className="text-muted">Fin réservation</span>
            <span className="fw-medium">
              {new Date(slot.reservation_end).toLocaleDateString('fr-FR')}
            </span>
          </div>
        )}

        {/* Free → click to reserve hint */}
        {isFree && (
          <div className="mt-1 text-success fw-semibold small">
            <i className="bi bi-hand-index-thumb me-1"></i>Cliquez pour réserver
          </div>
        )}

        {/* Not free → unavailable badge */}
        {!isFree && (
          <div className="mt-1 text-muted fst-italic small">
            <i className="bi bi-x-circle me-1"></i>Non disponible
          </div>
        )}

        {/* Action buttons for free slots */}
        {isFree && (onEdit || onDelete) && (
          <>
            <hr className="my-1" />
            <div className="d-flex justify-content-center gap-2 mt-1">
              {onEdit && (
                <button
                  className="btn btn-outline-primary btn-sm"
                  onClick={(e) => { e.stopPropagation(); onEdit(slot) }}
                  title="Modifier"
                >
                  <i className="bi bi-pencil me-1"></i>Modifier
                </button>
              )}
              {onDelete && (
                <button
                  className="btn btn-outline-danger btn-sm"
                  onClick={(e) => { e.stopPropagation(); onDelete(slot) }}
                  title="Supprimer"
                >
                  <i className="bi bi-trash me-1"></i>Supprimer
                </button>
              )}
            </div>
          </>
        )}
      </Popover.Body>
    </Popover>
  )
}

/* ── Single grid cell ──────────────────────────────────────────── */
function SlotCell({ slot, onSlotClick, onEdit, onDelete }) {
  const isFree = slot.status === 'free'
  const cfg = STATUS_CONFIG[slot.status] || STATUS_CONFIG.maintenance
  const targetRef = useRef(null)
  const [showPopover, setShowPopover] = useState(false)

  return (
    <>
      {/* The square cell */}
      <div
        ref={targetRef}
        className="berth-slot-cell user-select-none"
        style={{
          width: 72,
          height: 72,
          backgroundColor: cfg.color,
          borderRadius: 10,
          cursor: isFree ? 'pointer' : 'default',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.18s, box-shadow 0.18s, opacity 0.18s',
          position: 'relative',
          opacity: isFree ? 1 : 0.75,
          boxShadow: '0 2px 6px rgba(0,0,0,0.13)',
        }}
        onClick={() => {
          if (isFree && onSlotClick) onSlotClick(slot)
        }}
        onMouseEnter={() => setShowPopover(true)}
        onMouseLeave={() => setShowPopover(false)}
      >
        {/* Slot label */}
        <span
          className="fw-bold text-white text-center lh-1"
          style={{
            textShadow: '0 1px 3px rgba(0,0,0,0.35)',
            fontSize: '0.78rem',
            padding: '0 2px',
            wordBreak: 'break-all',
          }}
        >
          {slot.label}
        </span>
        {/* Tiny dimension hint */}
        <span
          className="text-white text-center lh-1"
          style={{ fontSize: '0.5rem', marginTop: 2, opacity: 0.7 }}
        >
          {slot.max_length}m
        </span>
      </div>

      {/* Popover triggered on hover */}
      <Overlay
        target={targetRef}
        show={showPopover}
        placement="auto"
        containerPadding={12}
        rootClose={false}
      >
        <div
          onMouseEnter={() => setShowPopover(true)}
          onMouseLeave={() => setShowPopover(false)}
        >
          <SlotPopover
            slot={slot}
            statusCfg={cfg}
            isFree={isFree}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        </div>
      </Overlay>
    </>
  )
}

/* ── Legend ─────────────────────────────────────────────────────── */
function Legend() {
  return (
    <div
      className="d-inline-flex align-items-center gap-3 small bg-body-tertiary rounded-3 px-3 py-2 flex-wrap"
      style={{ border: '1px solid #dee2e6' }}
    >
      {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
        <div key={key} className="d-flex align-items-center gap-1">
          <span
            className="d-inline-block rounded-2 flex-shrink-0"
            style={{ width: 14, height: 14, backgroundColor: cfg.color }}
          />
          <span className="text-muted">{cfg.label}</span>
        </div>
      ))}
    </div>
  )
}

/* ── Main grid component ────────────────────────────────────────── */
export default function BerthSlotGrid({
  slots = [],
  onSlotClick,
  onEdit,
  onDelete,
  showLegend = true,
}) {
  if (!slots.length) {
    return (
      <p className="text-muted small mb-0">
        <i className="bi bi-info-circle me-1"></i>Aucun créneau de stationnement.
      </p>
    )
  }

  return (
    <div>
      {/* Legend — top right */}
      {showLegend && (
        <div className="d-flex justify-content-start mb-3">
          <Legend />
        </div>
      )}

      {/* Grid of cells */}
      <div
        className="berth-slot-grid"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        {slots.map((slot) => (
          <SlotCell
            key={slot.id}
            slot={slot}
            onSlotClick={onSlotClick}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  )
}

/* ── Exports for reuse by parent components ─────────────────────── */
export { STATUS_CONFIG, STATUS_COLORS }
