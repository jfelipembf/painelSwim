import React from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { setBreadcrumbItems } from "../../store/actions"
import { useBreadcrumbs, useGrade } from "../../hooks"
import WeeklyCalendar from "../../components/WeeklyCalendar"
import GradeEventModal from "./components/EventModal"

const Grade = ({ setBreadcrumbItems }) => {
  document.title = "Grade Horária | Painel Swim"

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, "Grade Horária")

  // Hook para gerenciar toda a lógica da grade
  const {
    selectedEvent,
    isModalOpen,
    activeFilter,
    weekDates,
    setActiveFilter,
    goToPreviousWeek,
    goToNextWeek,
    openEventModal,
    closeModal,
    handleSaveEvaluations,
    getEventsForSlot,
    formatDate,
    isToday,
    getWeekRangeText
  } = useGrade()

  return (
    <React.Fragment>
      <WeeklyCalendar
        weekDates={weekDates}
        events={[]}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onPreviousWeek={goToPreviousWeek}
        onNextWeek={goToNextWeek}
        onEventSelect={openEventModal}
        formatDate={formatDate}
        isToday={isToday}
        getEventsForSlot={getEventsForSlot}
        getWeekRangeText={getWeekRangeText}
      />

      {/* Modal do Evento */}
      <GradeEventModal
        isOpen={isModalOpen}
        toggle={closeModal}
        event={selectedEvent}
        onSave={handleSaveEvaluations}
        isSaving={false}
      />
    </React.Fragment>
  )
}

Grade.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(Grade)
