import React from "react"

const SessionEventCard = ({ session, activity, instructor, classConfig, area, timeRange, onClick }) => {
  // Cor baseada na atividade ou status
  const backgroundColor = activity?.color || "#6c757d"

  const occupancyPercentage = session.capacity > 0 
    ? Math.round((session.ocupation / session.capacity) * 100)
    : 0

  // Verificar se está lotada
  const isFull = session.ocupation >= session.capacity
  const isDisabled = session.cancelled || isFull

  // Classes CSS adicionais
  const eventClasses = [
    "session-event",
    session.cancelled ? "status-cancelled" : "",
    isFull ? "status-full" : "",
    isDisabled ? "is-disabled" : "",
    onClick ? "clickable" : "",
  ].filter(Boolean).join(" ")

  return (
    <div
      className={eventClasses}
      style={{ "--event-accent": backgroundColor }}
      onClick={onClick}
      title={
        isDisabled 
          ? (session.cancelled ? "Sessão cancelada" : "Turma lotada")
          : `${activity?.name || "—"} - ${instructor?.name || "—"} - Clique para avaliar`
      }
    >
      <div className="event-content">
        <div className="event-header">
          <div className="event-time">
            {session.startTime} - {session.endTime}
          </div>
          <div className="event-capacity-badge">
            {session.ocupation}/{session.capacity}
          </div>
        </div>
        <div className="event-title">
          {activity?.name || "—"}
        </div>
        <div className="event-instructor">
          {instructor?.name || "—"}
        </div>
        <div className="event-area">
          {area?.name || "—"}
        </div>
      </div>
    </div>
  )
}

export default SessionEventCard
