import React, { useEffect, useState } from "react"
import {
  Button,
  Card,
  CardBody,
  Col,
  Row,
} from "reactstrap"
import { Link } from "react-router-dom"
import "./ClassScheduleGrid.scss"

import { AdminProvider, useAdmin } from "../../modules/admin/admin.context"
import { ActivitiesProvider, useActivities } from "../../modules/activities/activities.context"
import { EmployeesProvider, useEmployees } from "../../modules/employees/employees.context"
import { ClassSessionsProvider, useClassSessions } from "../../modules/classSessions/classSessions.context"
import { ClassEnrollmentsProvider, useClassEnrollments } from "../../modules/classEnrollments/classEnrollments.context"
import { EvaluationsProvider } from "../../modules/evaluations/evaluations.context"
import { LevelsProvider } from "../../modules/levels/levels.context"
import { MembersProvider, useMembers } from "../../modules/members/members.context"
import { WEEKDAY_LABELS } from "../../modules/admin/admin.types"
import { WEEKDAYS, formatHour, isToday } from "../../constants/schedule"
import { useScheduleGrid } from "../../hooks/ui/useScheduleGrid"
import { useWeekNavigation } from "../../hooks/ui/useWeekNavigation"
import SessionEventCard from "./components/SessionEventCard"
import ClassEvaluationModal from "../../components/Evaluations/ClassEvaluationModal"

const ClassScheduleGridContent = () => {
  const { areas, classes, loadAreas, loadClasses } = useAdmin()
  const { activities, loadActivities } = useActivities()
  const { employees, loadEmployees } = useEmployees()
  const { sessions, loadSessions } = useClassSessions()
  const { enrollments, loadEnrollments } = useClassEnrollments()
  const { members, loadMembers } = useMembers()

  const [evaluationModal, setEvaluationModal] = useState(false)
  const [selectedClass, setSelectedClass] = useState(null)

  // Hooks customizados
  const { selectedWeek, weekDates, weekRange, handlePreviousWeek, handleNextWeek, handleToday } = useWeekNavigation()
  const { hours, sessionsByDay, timeRange } = useScheduleGrid(sessions, selectedWeek)

  useEffect(() => {
    loadSessions()
    loadAreas()
    loadClasses()
    loadActivities()
    loadEmployees()
    loadEnrollments()
    loadMembers()
  }, [loadSessions, loadAreas, loadClasses, loadActivities, loadEmployees, loadEnrollments, loadMembers])

  // Abrir modal de avaliação
  const handleOpenEvaluation = (session, activity, instructor, classConfig, area) => {
    // Buscar alunos matriculados na turma
    const classEnrollments = enrollments.filter(
      e => e.idConfiguration === session.idConfiguration && e.active && !e.removed
    )

    // Buscar dados completos dos alunos
    const studentsData = classEnrollments.map(enrollment => {
      const member = members.find(m => m.id === enrollment.idMember)
      
      return {
        id: enrollment.idMember,
        name: member?.fullName || member?.name || `Aluno (${enrollment.idMember})`,
        avatar: member?.photoUrl || member?.photo || null,
        email: member?.email || null,
        phone: member?.phone || member?.phoneNumber || null,
      }
    })

    setSelectedClass({
      session,
      activity,
      instructor,
      classConfig,
      area,
      students: studentsData,
    })
    setEvaluationModal(true)
  }

  const handleCloseEvaluation = () => {
    setEvaluationModal(false)
    setSelectedClass(null)
  }

  return (
    <>
    <Row>
      <Col lg={12}>
        <Card>
          <CardBody>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h4 className="mb-1">Grade de Horários</h4>
                  <p className="text-muted mb-0">
                    {weekRange}
                  </p>
                </div>
                <div className="d-flex gap-2">
                  <Button color="secondary" outline onClick={handlePreviousWeek}>
                    <i className="mdi mdi-chevron-left" />
                  </Button>
                  <Button color="primary" onClick={handleToday}>
                    Hoje
                  </Button>
                  <Button color="secondary" outline onClick={handleNextWeek}>
                    <i className="mdi mdi-chevron-right" />
                  </Button>
                  <Link to="/admin" className="btn btn-secondary ms-2">
                    <i className="mdi mdi-arrow-left me-1" />
                    Voltar
                  </Link>
                </div>
              </div>

              <div className="schedule-grid">
                {/* Header com dias da semana */}
                <div className="schedule-header">
                  <div className="time-column-header">Horário</div>
                  {WEEKDAYS.map((day, index) => {
                    const dayIsToday = isToday(weekDates[index])
                    return (
                      <div key={day} className={`day-column-header ${dayIsToday ? 'is-today' : ''}`}>
                        <div className="day-name">{WEEKDAY_LABELS[day]}</div>
                        <div className="day-date">
                          {weekDates[index].getDate()}/{weekDates[index].getMonth() + 1}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Grid de horários */}
                <div className="schedule-body">
                  {hours.map(hour => (
                    <React.Fragment key={hour}>
                      {/* Coluna de horário */}
                      <div className="time-cell">
                        {formatHour(hour)}
                      </div>

                      {/* Slots dos dias */}
                      {WEEKDAYS.map(day => (
                        <div key={day} className="day-slot">
                          {sessionsByDay[day]
                            .filter(session => {
                              const sessionHour = parseInt(session.startTime.split(":")[0])
                              return sessionHour === hour
                            })
                            .map(session => {
                              const activity = activities.find(a => a.id === session.idActivity)
                              const instructor = employees.find(e => e.id === session.idInstructor)
                              const classConfig = classes.find(c => c.id === session.idConfiguration)
                              const area = areas.find(a => a.id === session.idArea)

                              return (
                                <SessionEventCard
                                  key={session.id}
                                  session={session}
                                  activity={activity}
                                  instructor={instructor}
                                  classConfig={classConfig}
                                  area={area}
                                  timeRange={timeRange}
                                  onClick={() => handleOpenEvaluation(session, activity, instructor, classConfig, area)}
                                />
                              )
                            })}
                        </div>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>

    
      {selectedClass && (
        <ClassEvaluationModal
          isOpen={evaluationModal}
          toggle={handleCloseEvaluation}
          classConfig={selectedClass.classConfig}
          activity={selectedClass.activity}
          instructor={selectedClass.instructor}
          area={selectedClass.area}
          students={selectedClass.students}
          onSave={() => {
            // Recarregar sessões após salvar
            loadSessions()
          }}
        />
      )}
    </>
  )
}

const ClassScheduleGrid = () => (
  <AdminProvider>
    <ActivitiesProvider>
      <EmployeesProvider>
        <MembersProvider>
          <ClassSessionsProvider>
            <ClassEnrollmentsProvider>
              <LevelsProvider>
                <EvaluationsProvider>
                  <ClassScheduleGridContent />
                </EvaluationsProvider>
              </LevelsProvider>
            </ClassEnrollmentsProvider>
          </ClassSessionsProvider>
        </MembersProvider>
      </EmployeesProvider>
    </ActivitiesProvider>
  </AdminProvider>
)

export default ClassScheduleGrid
