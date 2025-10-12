import React from "react"
import PropTypes from "prop-types"
import { Row, Col, Card, CardBody, Button } from "reactstrap"

// Importar componentes e constantes da pasta Grade
import GradeEvent from "../pages/Grade/components/GradeEvent"
import { filters, WEEK_DAYS, timeSlots } from "../constants/weekdays"

// Alias para manter consistência
const TIME_SLOTS = timeSlots

/**
 * Componente WeeklyCalendar - Calendário semanal reutilizável
 *
 * Este componente exibe uma grade semanal com horários e eventos.
 * Pode ser usado em qualquer página que precise de visualização de calendário semanal.
 *
 * Props obrigatórias:
 * - weekDates: Array de datas da semana (Date[])
 * - events: Array de eventos (não usado diretamente, os eventos são passados via getEventsForSlot)
 * - activeFilter: Filtro ativo atual (string)
 * - onFilterChange: Função para alterar filtro
 * - onPreviousWeek: Função para navegar para semana anterior
 * - onNextWeek: Função para navegar para próxima semana
 * - onEventSelect: Função chamada quando um evento é selecionado
 * - formatDate: Função para formatar datas
 * - isToday: Função para verificar se uma data é hoje
 * - getEventsForSlot: Função para obter eventos de um slot específico
 * - getWeekRangeText: Função para obter texto do range da semana
 *
 * Exemplo de uso:
 * ```jsx
 * <WeeklyCalendar
 *   weekDates={weekDates}
 *   events={[]}
 *   activeFilter={activeFilter}
 *   onFilterChange={setActiveFilter}
 *   onPreviousWeek={goToPreviousWeek}
 *   onNextWeek={goToNextWeek}
 *   onEventSelect={openEventModal}
 *   formatDate={formatDate}
 *   isToday={isToday}
 *   getEventsForSlot={getEventsForSlot}
 *   getWeekRangeText={getWeekRangeText}
 * />
 * ```
 */

const WeeklyCalendar = ({
  weekDates,
  events,
  activeFilter,
  onFilterChange,
  onPreviousWeek,
  onNextWeek,
  onEventSelect,
  formatDate,
  isToday,
  getEventsForSlot,
  getWeekRangeText
}) => {
  // Renderizar evento
  const renderEvent = (event) => {
    return (
      <GradeEvent
        key={event.id}
        event={event}
        onSelect={() => onEventSelect(event)}
      />
    )
  }

  return (
    <Row>
      <Col>
        <Card>
          <CardBody>
            <div className="grade-board">
              {/* Toolbar */}
              <div className="grade-toolbar">
                <div className="grade-filters">
                  {filters.map(filter => (
                    <button
                      key={filter.id}
                      className={`filter-chip ${activeFilter === filter.id ? 'is-active' : ''}`}
                      onClick={() => onFilterChange(filter.id)}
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
                    <Button size="sm" onClick={onPreviousWeek}>
                      <i className="mdi mdi-chevron-left"></i>
                    </Button>
                    <Button size="sm" onClick={onNextWeek}>
                      <i className="mdi mdi-chevron-right"></i>
                    </Button>
                  </div>
                </div>
              </div>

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
                <div className="grade-grid-body">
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
                              dayEvents.map(event => renderEvent(event))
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
            </div>
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

WeeklyCalendar.propTypes = {
  weekDates: PropTypes.arrayOf(PropTypes.instanceOf(Date)).isRequired,
  events: PropTypes.array.isRequired,
  activeFilter: PropTypes.string.isRequired,
  onFilterChange: PropTypes.func.isRequired,
  onPreviousWeek: PropTypes.func.isRequired,
  onNextWeek: PropTypes.func.isRequired,
  onEventSelect: PropTypes.func.isRequired,
  formatDate: PropTypes.func.isRequired,
  isToday: PropTypes.func.isRequired,
  getEventsForSlot: PropTypes.func.isRequired,
  getWeekRangeText: PropTypes.func.isRequired
}

export default WeeklyCalendar
