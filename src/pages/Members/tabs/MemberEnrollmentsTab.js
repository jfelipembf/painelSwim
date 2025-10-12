import React, { useEffect, useState, useMemo } from "react"
import {
  Badge,
  Button,
  Card,
  CardBody,
  Col,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Row,
  Table,
  Input,
  Label,
} from "reactstrap"
import "./MemberEnrollmentsTab.scss"

import { ClassEnrollmentsProvider, useClassEnrollments } from "../../../modules/classEnrollments/classEnrollments.context"
import { AdminProvider, useAdmin } from "../../../modules/admin/admin.context"
import { ActivitiesProvider, useActivities } from "../../../modules/activities/activities.context"
import { EmployeesProvider, useEmployees } from "../../../modules/employees/employees.context"
import { ClassSessionsProvider, useClassSessions } from "../../../modules/classSessions/classSessions.context"
import { ENROLLMENT_STATUS_LABELS, ENROLLMENT_ORIGIN_LABELS } from "../../../constants/activityStatus"
import { useScheduleGrid } from "../../../hooks/ui/useScheduleGrid"
import { useWeekNavigation } from "../../../hooks/ui/useWeekNavigation"
import { WEEKDAYS, formatHour, isToday } from "../../../constants/schedule"
import { WEEKDAY_LABELS } from "../../../modules/admin/admin.types"

const MemberEnrollmentsContent = ({ memberId }) => {
  const { enrollments, loadEnrollments, enroll, cancelEnrollment, saving } = useClassEnrollments()
  const { classes, areas, loadClasses, loadAreas } = useAdmin()
  const { activities, loadActivities } = useActivities()
  const { employees, loadEmployees } = useEmployees()
  const { sessions, loadSessions } = useClassSessions()

  const [enrollModal, setEnrollModal] = useState(false)
  const [selectedSession, setSelectedSession] = useState(null)

  // Hooks de navegação de semana
  const { selectedWeek, weekDates, weekRange, handlePreviousWeek, handleNextWeek, handleToday } = useWeekNavigation()
  const { hours, sessionsByDay } = useScheduleGrid(sessions, selectedWeek)

  useEffect(() => {
    loadClasses()
    loadAreas()
    loadActivities()
    loadEmployees()
    loadSessions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (memberId) {
      loadEnrollments({ idMember: memberId })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId])

  // Matrículas ativas do aluno (por turma, não por sessão específica)
  const activeEnrollments = useMemo(() => {
    return enrollments.filter(e => e.active && !e.removed && e.status !== "cancelled")
  }, [enrollments])

  // IDs das turmas onde o aluno está matriculado
  const enrolledConfigurationIds = useMemo(() => {
    return new Set(activeEnrollments.map(e => e.idConfiguration).filter(Boolean))
  }, [activeEnrollments])

  const handleEnrollClick = (session) => {
    setSelectedSession(session)
    setEnrollModal(true)
  }

  const handleConfirmEnroll = async () => {
    if (!selectedSession) return

    try {
      // ✅ Matricular na TURMA (idConfiguration) e não apenas na sessão específica
      // Isso permite que o aluno apareça em todas as recorrências futuras
      await enroll({
        idSession: null, // Não vincular a sessão específica, mas à turma
        idConfiguration: selectedSession.idConfiguration,
        idMember: memberId,
        enrollmentDate: new Date().toISOString().split("T")[0],
        status: "active",
        origin: 0, // Recepção
        active: true,
        removed: false,
        suspended: false,
      }, selectedSession)

      setEnrollModal(false)
      setSelectedSession(null)
      
      // Recarregar matrículas do aluno
      if (memberId) {
        loadEnrollments({ idMember: memberId })
      }
    } catch (error) {
      console.error("Erro ao matricular:", error)
    }
  }

  const handleCancelEnrollment = async (enrollmentId, idConfiguration) => {
    if (window.confirm("Deseja realmente cancelar esta matrícula?")) {
      await cancelEnrollment(enrollmentId, idConfiguration)
      
      // Recarregar matrículas do aluno
      if (memberId) {
        loadEnrollments({ idMember: memberId })
      }
    }
  }

  return (
    <>
      <Row>
        <Col lg={12}>
          <Card>
            <CardBody>
              <h5 className="mb-3">Matrículas Ativas</h5>
              {activeEnrollments.length === 0 ? (
                <p className="text-muted">Nenhuma matrícula ativa.</p>
              ) : (
                <Table responsive className="table-bordered">
                  <thead className="table-light">
                    <tr>
                      <th>Data Matrícula</th>
                      <th>Atividade</th>
                      <th>Horário</th>
                      <th>Professor</th>
                      <th>Dias da Semana</th>
                      <th>Status</th>
                      <th className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeEnrollments.map(enrollment => {
                      const classConfig = classes.find(c => c.id === enrollment.idConfiguration)
                      const activity = activities.find(a => a.id === classConfig?.idService)
                      const instructor = employees.find(e => e.id === classConfig?.idInstructor)
                      const area = areas.find(a => a.id === classConfig?.idArea)

                      return (
                        <tr key={enrollment.id}>
                          <td>
                            <div className="fw-medium">
                              {new Date(enrollment.enrollmentDate).toLocaleDateString("pt-BR")}
                            </div>
                          </td>
                          <td>
                            <div className="fw-bold">{activity?.name || "—"}</div>
                            {area && <small className="text-muted d-block">{area.name}</small>}
                          </td>
                          <td>
                            <span className="badge bg-light text-dark">
                              {classConfig?.startTime} - {classConfig?.endTime}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex align-items-center">
                              <i className="mdi mdi-account-tie me-1 text-muted"></i>
                              {instructor?.name || "—"}
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-info">
                              {classConfig?.weekday !== null && classConfig?.weekday !== undefined
                                ? WEEKDAY_LABELS[classConfig.weekday]
                                : "—"}
                            </span>
                          </td>
                          <td>
                            <Badge color="success">
                              {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                            </Badge>
                          </td>
                          <td className="text-end">
                            <Button
                              size="sm"
                              color="danger"
                              outline
                              onClick={() => handleCancelEnrollment(enrollment.id, enrollment.idConfiguration)}
                              title="Remover matrícula da turma"
                            >
                              <i className="mdi mdi-delete me-1"></i>
                              Remover
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </Table>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col lg={12}>
          <Card>
            <CardBody>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <h5 className="mb-1">Matricular em Nova Turma</h5>
                  <p className="text-muted mb-0">{weekRange}</p>
                </div>
                <div className="d-flex gap-2">
                  <Button color="secondary" outline size="sm" onClick={handlePreviousWeek}>
                    <i className="mdi mdi-chevron-left" />
                  </Button>
                  <Button color="primary" size="sm" onClick={handleToday}>
                    Hoje
                  </Button>
                  <Button color="secondary" outline size="sm" onClick={handleNextWeek}>
                    <i className="mdi mdi-chevron-right" />
                  </Button>
                </div>
              </div>

              <div className="schedule-grid-compact">
                <Table responsive className="table-bordered">
                  <thead className="table-light">
                    <tr>
                      <th>Horário</th>
                      {WEEKDAYS.map((day, index) => {
                        const dayIsToday = isToday(weekDates[index])
                        return (
                          <th key={day} className={dayIsToday ? 'table-primary' : ''}>
                            <div>{WEEKDAY_LABELS[day]}</div>
                            <small className="text-muted">
                              {weekDates[index].getDate()}/{weekDates[index].getMonth() + 1}
                            </small>
                          </th>
                        )
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {hours.map(hour => (
                      <tr key={hour}>
                        <td className="text-center fw-bold">{formatHour(hour)}</td>
                        {WEEKDAYS.map(day => {
                          const daySessions = sessionsByDay[day]?.filter(session => {
                            const sessionHour = parseInt(session.startTime.split(":")[0])
                            return sessionHour === hour
                          }) || []

                          return (
                            <td key={day}>
                              {daySessions.map(session => {
                                const activity = activities.find(a => a.id === session.idActivity)
                                const isFull = session.ocupation >= session.capacity
                                // ✅ Verificar se está matriculado na TURMA, não na sessão específica
                                const isEnrolled = enrolledConfigurationIds.has(session.idConfiguration)

                                return (
                                  <div
                                    key={session.id}
                                    className={`session-compact ${isFull ? 'is-full' : ''} ${isEnrolled ? 'is-enrolled' : ''}`}
                                    style={{ borderLeft: `4px solid ${activity?.color || '#6c757d'}` }}
                                  >
                                    <div className="session-compact-title">{activity?.name || "—"}</div>
                                    <div className="session-compact-time">
                                      {session.startTime} - {session.endTime}
                                    </div>
                                    <div className="session-compact-capacity">
                                      {session.ocupation}/{session.capacity}
                                    </div>
                                    {isEnrolled ? (
                                      <Badge color="success" className="mt-1">Matriculado</Badge>
                                    ) : isFull ? (
                                      <Badge color="danger" className="mt-1">Lotada</Badge>
                                    ) : (
                                      <Button
                                        size="sm"
                                        color="primary"
                                        outline
                                        className="mt-1"
                                        onClick={() => handleEnrollClick(session)}
                                      >
                                        Matricular
                                      </Button>
                                    )}
                                  </div>
                                )
                              })}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </CardBody>
          </Card>
        </Col>
      </Row>

      {/* Modal de Confirmação */}
      <Modal isOpen={enrollModal} toggle={() => setEnrollModal(false)}>
        <ModalHeader toggle={() => setEnrollModal(false)}>
          Confirmar Matrícula
        </ModalHeader>
        <ModalBody>
          {selectedSession && (
            <>
              <p>Deseja matricular o aluno nesta turma?</p>
              <div className="alert alert-info">
                <strong>Atividade:</strong> {activities.find(a => a.id === selectedSession.idActivity)?.name}<br />
                <strong>Horário:</strong> {selectedSession.startTime} - {selectedSession.endTime}<br />
                <strong>Data:</strong> {new Date(selectedSession.activityDate).toLocaleDateString("pt-BR")}<br />
                <strong>Vagas:</strong> {selectedSession.ocupation}/{selectedSession.capacity}
              </div>
            </>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setEnrollModal(false)}>
            Cancelar
          </Button>
          <Button color="primary" onClick={handleConfirmEnroll} disabled={saving}>
            {saving ? "Matriculando..." : "Confirmar"}
          </Button>
        </ModalFooter>
      </Modal>

    </>
  )
}

const MemberEnrollmentsTab = ({ memberId }) => (
  <AdminProvider>
    <ActivitiesProvider>
      <EmployeesProvider>
        <ClassSessionsProvider>
          <ClassEnrollmentsProvider>
            <MemberEnrollmentsContent memberId={memberId} />
          </ClassEnrollmentsProvider>
        </ClassSessionsProvider>
      </EmployeesProvider>
    </ActivitiesProvider>
  </AdminProvider>
)

export default MemberEnrollmentsTab
