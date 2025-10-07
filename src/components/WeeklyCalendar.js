import React, { useMemo } from "react"
import { Row, Col, Card, CardBody, Button } from "reactstrap"

// Importar componentes e constantes da pasta Grade
import GradeEvent from "../pages/Grade/components/GradeEvent"
import { filters, WEEK_DAYS, timeSlots } from "../constants/weekdays"
import { useSchedule, useEnrollments } from "../contexts"
import { useEnrollmentsData } from "../modules/enrollments"

// Alias para manter consistência
const TIME_SLOTS = timeSlots

const WeeklyCalendar = ({ onEventSelect, showToolbar = true, selectedEventId = null, selectedEventIds = [] }) => {
  const {
    weekDates,
    activeFilter,
    setActiveFilter,
    goToPreviousWeek,
    goToNextWeek,
    openEventModal,
    formatDate,
    isToday,
    getEventsForSlot,
    getWeekRangeText,
    scheduleLoading,
    filteredEvents,
  } = useSchedule()
  const { academyId } = useEnrollments()
  const scheduleIds = useMemo(() => {
    const ids = new Set()
    filteredEvents.forEach((event) => {
      const key = event?.scheduleId || event?.id
      if (key !== undefined && key !== null) {
        ids.add(String(key))
      }
    })
    if (selectedEventId) ids.add(String(selectedEventId))
    if (Array.isArray(selectedEventIds)) {
      selectedEventIds.forEach((id) => {
        if (id !== undefined && id !== null) {
          ids.add(String(id))
        }
      })
    }
    return Array.from(ids)
  }, [filteredEvents, selectedEventId, selectedEventIds])
  const { enrollments } = useEnrollmentsData({ academyId, scheduleIds, onlyActive: true })
  const selectionSet = useMemo(() => {
    const set = new Set()
    if (selectedEventId) set.add(String(selectedEventId))
    if (Array.isArray(selectedEventIds)) {
      selectedEventIds.forEach((id) => {
        if (id !== undefined && id !== null) {
          set.add(String(id))
        }
      })
    }
    return set
  }, [selectedEventId, selectedEventIds])

  const enrollmentDetails = useMemo(() => {
    if (!Array.isArray(enrollments)) return { countMap: new Map(), detailMap: new Map() }
    const countMap = new Map()
    const detailMap = new Map()

    enrollments.forEach((enrollment) => {
      const key = enrollment.scheduleId ? String(enrollment.scheduleId) : null
      if (!key) return

      countMap.set(key, (countMap.get(key) || 0) + 1)

      const clientSnapshot = enrollment.clientSnapshot || {}
      const displayName = clientSnapshot.fullName
        || `${clientSnapshot.firstName || ""} ${clientSnapshot.lastName || ""}`.trim()
        || clientSnapshot.email
        || "Aluno"

      const entry = {
        id: String(clientSnapshot.id || enrollment.clientId || key),
        enrollmentId: enrollment.id,
        clientId: enrollment.clientId,
        fullName: displayName,
        firstName: clientSnapshot.firstName || displayName,
        lastName: clientSnapshot.lastName || "",
        photoUrl: clientSnapshot.photoUrl || "",
        name: displayName,
        stage: enrollment.stage || enrollment.plan || enrollment.scheduleSnapshot?.plan || "",
        enrollment,
        lastEvaluations: enrollment.lastEvaluations || {},
      }

      if (!detailMap.has(key)) {
        detailMap.set(key, [entry])
      } else {
        detailMap.get(key).push(entry)
      }
    })

    return { countMap, detailMap }
  }, [enrollments])

  const handleSelect = (event) => {
    if (typeof onEventSelect === "function") {
      onEventSelect(event)
    } else if (typeof openEventModal === "function") {
      openEventModal(event)
    }
  }

  return (
    <Row>
      <Col>
        <Card>
          <CardBody>
            <div className="grade-board">
              {/* Toolbar */}
              {showToolbar ? (
                <div className="grade-toolbar">
                  <div className="grade-filters">
                    {filters.map(filter => (
                      <button
                        key={filter.id}
                        className={`filter-chip ${activeFilter === filter.id ? 'is-active' : ''}`}
                        onClick={() => setActiveFilter(filter.id)}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                  <div className="grade-calendar-range">
                    <span className="range-display">
                      {getWeekRangeText()}
                    </span>
                    <div className="range-actions">
                      <Button size="sm" onClick={goToPreviousWeek}>
                        <i className="mdi mdi-chevron-left"></i>
                      </Button>
                      <Button size="sm" onClick={goToNextWeek}>
                        <i className="mdi mdi-chevron-right"></i>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Grade */}
              <div className="grade-grid">
                {/* Cabeçalho */}
                <div className="grade-grid-header">
                  <div className="header-cell is-label">
                    <span>Horário</span>
                  </div>
                  {weekDates.map((date, index) => (
                    <div key={index} className={`header-cell ${isToday(date) ? 'is-today' : ''}`}>
                      <div className="day-name">{WEEK_DAYS[index].short}</div>
                      <div className="day-date">{formatDate(date)}</div>
                    </div>
                  ))}
                </div>

                {/* Corpo da grade */}
                <div className={`grade-grid-body ${scheduleLoading ? "is-loading" : ""}`}>
                  {TIME_SLOTS.map(timeSlot => (
                    <React.Fragment key={timeSlot}>
                      {/* Célula de horário */}
                      <div className="time-cell">
                        {timeSlot}
                      </div>

                      {/* Células dos dias */}
                      {weekDates.map((date, dayIndex) => {
                        const dayEvents = getEventsForSlot(dayIndex + 1, timeSlot)

                        return (
                          <div key={`${dayIndex}-${timeSlot}`} className={`day-slot ${isToday(date) ? 'is-current' : ''}`}>
                            {dayEvents.length === 0 ? (
                              <div className="empty-placeholder"></div>
                            ) : (
                              dayEvents.map(event => {
                                const identifiers = [event.scheduleId, event.id]
                                  .filter(Boolean)
                                  .map((value) => String(value))
                                const isSelected = identifiers.some((value) => selectionSet.has(value))
                                  || Boolean(event.isSelected)
                                const filledFromEnrollments = identifiers.reduce((acc, value) => (
                                  acc ?? enrollmentDetails.countMap.get(value)
                                ), null)

                                const studentsFromEnrollments = identifiers.reduce((acc, value) => (
                                  acc ?? enrollmentDetails.detailMap.get(value)
                                ), null)

                                const capacity = {
                                  ...(event.capacity || {}),
                                  filled: filledFromEnrollments ?? (event.capacity?.filled ?? 0),
                                }

                                const students = Array.isArray(studentsFromEnrollments)
                                  ? studentsFromEnrollments
                                  : (event.students || [])

                                const eventWithEnrollments = {
                                  ...event,
                                  isSelected,
                                  capacity,
                                  students,
                                }

                                return (
                                  <GradeEvent
                                    key={event.id}
                                    event={eventWithEnrollments}
                                    onSelect={() => handleSelect(eventWithEnrollments)}
                                  />
                                )
                              })
                            )}
                          </div>
                        )
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Legenda */}
              <div className="grade-legend">
                <div className="legend-item">
                  <div className="dot"></div>
                  <span>Disponível</span>
                </div>
                <div className="legend-item success">
                  <div className="dot"></div>
                  <span>Hidroginástica</span>
                </div>
                <div className="legend-item warning">
                  <div className="dot"></div>
                  <span>Aquático</span>
                </div>
                <div className="legend-item danger">
                  <div className="dot"></div>
                  <span>Cheio</span>
                </div>
              </div>
              {scheduleLoading ? (
                <div className="grade-loading" aria-live="polite">
                  <span className="spinner-border spinner-border-sm me-2" role="status" />
                  Carregando agenda...
                </div>
              ) : null}
            </div>
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

export default WeeklyCalendar
