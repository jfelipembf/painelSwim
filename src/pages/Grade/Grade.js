import React from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { setBreadcrumbItems } from "../../store/actions"
import { useBreadcrumbs } from "../../hooks"
import { useSchedule } from "../../contexts"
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
    closeModal,
    handleSaveEvaluations,
    isSavingEvaluations,
  } = useSchedule()

  return (
    <React.Fragment>
      <WeeklyCalendar />

      {/* Modal do Evento */}
      <GradeEventModal
        isOpen={isModalOpen}
        toggle={closeModal}
        event={selectedEvent}
        onSave={handleSaveEvaluations}
        isSaving={isSavingEvaluations}
      />
    </React.Fragment>
  )
}

Grade.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(Grade)
