// ==========================
// GradeEvent.jsx (rewritten)
// ==========================
import React from "react"
import PropTypes from "prop-types"
import { Spinner } from "reactstrap"


export const GradeEvent = ({ event, onSelect, onRemove, isRemoving }) => {
  const handleKeyDown = (e) => {
    if (!onSelect) return
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onSelect()
    }
  }


  // Priorize a cor da atividade (activityColor), depois accentColor, depois variant
  const accentColor = event.activityColor || event.accentColor || null
  const accentVariant = event.accent || "primary"


  const className = [
    "grade-event",
    `accent-${accentVariant}`,
    event.isSelected ? "is-selected" : "",
    event.isEnrolled ? "is-enrolled" : "",
    event.isDisabled ? "is-disabled" : "",
  ]
    .filter(Boolean)
    .join(" ")


  const style = {
    ...accentColor ? { "--event-accent": accentColor } : {},
    borderLeft: `4px solid ${accentColor || (accentVariant === 'success' ? '#28a745' : accentVariant === 'warning' ? '#ffc107' : accentVariant === 'info' ? '#17a2b8' : accentVariant === 'danger' ? '#dc3545' : '#007bff')}`
  }


  const handleClick = () => {
    if (!onSelect || event.isDisabled) return
    onSelect()
  }


  const handleKey = (e) => {
    if (!onSelect || event.isDisabled) return
    handleKeyDown(e)
  }


  // Mostrar o nome da atividade apenas uma vez
  const displayTitle = event.activityName || event.title || "Turma"


  return (
    <div
      className={className}
      style={style}
      role={onSelect && !event.isDisabled ? "button" : undefined}
      tabIndex={onSelect && !event.isDisabled ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={handleKey}
      aria-disabled={event.isDisabled ? "true" : undefined}
      data-accent={accentVariant}
    >
      <div className="event-header">
        <span className="event-time">{event.time}</span>
        {event.capacity && (
          <span className="event-capacity">
            <span className="value">{event.capacity.filled}</span>
            <span className="divider">/</span>
            <span className="value total">{event.capacity.total}</span>
          </span>
        )}
      </div>
      {/* Dot/faixa de cor controlada por --event-accent (CSS) */}
      <div className="event-title">
        <span className="event-accent-dot" aria-hidden="true" />
        <span className="event-title-text">{displayTitle}</span>
      </div>
      <div className="event-meta">
        {event.teacher && <span>{event.teacher}</span>}
        {event.location && <span>{event.location}</span>}
        {event.isDisabled ? <span className="event-full">Turma lotada</span> : null}
      </div>
      {event.isEnrolled && onRemove ? (
        <button
          type="button"
          className="event-remove"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          disabled={isRemoving}
          aria-label="Cancelar matrícula"
        >
          {isRemoving ? <Spinner size="sm" /> : <i className="mdi mdi-delete" />}
        </button>
      ) : null}
    </div>
  )
}


GradeEvent.propTypes = {
  event: PropTypes.shape({
    accent: PropTypes.string,
    accentColor: PropTypes.string,
    activityColor: PropTypes.string,
    activityName: PropTypes.string,
    time: PropTypes.string.isRequired,
    title: PropTypes.string,
    teacher: PropTypes.string,
    location: PropTypes.string,
    capacity: PropTypes.shape({ filled: PropTypes.number, total: PropTypes.number }),
    isSelected: PropTypes.bool,
    isEnrolled: PropTypes.bool,
    isDisabled: PropTypes.bool,
  }).isRequired,
  onSelect: PropTypes.func,
  onRemove: PropTypes.func,
  isRemoving: PropTypes.bool,
}


GradeEvent.defaultProps = {
  onSelect: undefined,
  onRemove: undefined,
  isRemoving: false,
}


export default GradeEvent
