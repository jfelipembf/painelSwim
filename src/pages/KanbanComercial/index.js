import React, { useEffect, useState, useCallback, useMemo } from "react"
import {
  Card,
  CardBody,
  Col,
  Row,
  Button,
  Badge,
  ButtonGroup,
  UncontrolledDropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem
} from "reactstrap"
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd"
import SimpleBar from "simplebar-react"
import { connect } from "react-redux"
import { setBreadcrumbItems } from "../../store/actions"
import { LeadsManagementProvider, useLeadsManagement } from "../../modules/leads/contexts"
import { EmployeesProvider, useEmployees } from "../../modules/employees/employees.context"
import { MembersProvider } from "../../modules/members/members.context"
import { ContractsProvider } from "../../modules/contracts/contracts.context"
import Spinners from "components/Common/Spinner"
import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"
import LeadModal from "./LeadModal"
import LeadCard from "./LeadCard"
import KanbanStats from "../../components/KanbanStats/KanbanStats"
import StatsModal from "../../components/StatsModal/StatsModal"
import moment from "moment"

const KanbanComercialBoard = (props) => {
  const {
    activeKanban,
    setActiveKanban,
    canViewOperational = false,
    canViewCommercial = false,
  } = props
  
  document.title = "Kanban Comercial | Painel Swim"

  const breadcrumbItems = [
    { title: "Painel Swim", link: "#" },
    { title: "Kanban Comercial", link: "#" },
  ]

  useEffect(() => {
    props.setBreadcrumbItems("Kanban Comercial", breadcrumbItems)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const {
    leads,
    columns,
    listLoading,
    saving,
    loadLeads,
    createNewLead,
    updateExistingLead,
    deleteLead,
    changeLeadStage,
    toggleSubstatus,
    addStepNote,
    editStepNote,
    deleteStepNote,
    markAsConfirmedD1,
    markAsAttended,
    markAsGhosted,
    scheduleExperimental
  } = useLeadsManagement()

  const {
    employees,
    loadEmployees,
    listLoading: employeesLoading,
    employeesLoaded,
  } = useEmployees()

  const [selectedMonth, setSelectedMonth] = useState(moment().format("YYYY-MM"))

  const monthOptions = useMemo(() => {
    const months = []
    for (let i = 0; i < 12; i++) {
      const date = moment().subtract(i, "months")
      months.push({
        value: date.format("YYYY-MM"),
        label: date.format("MMMM/YYYY")
      })
    }
    return months
  }, [])

  const selectedMonthLabel = useMemo(() => {
    const current = monthOptions.find(month => month.value === selectedMonth)
    return current?.label || moment(selectedMonth, "YYYY-MM").format("MMMM/YYYY")
  }, [monthOptions, selectedMonth])

  const handleMonthSelect = useCallback(value => {
    setSelectedMonth(value)
  }, [])

  // Filtrar apenas professores ativos
  const teachers = employees.filter(emp => {
    if (!emp.active) return false
    const roleName = typeof emp.role === 'string' ? emp.role : emp.role?.name || ''
    return roleName.toLowerCase().includes('professor')
  })

  const [modal, setModal] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentLead, setCurrentLead] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const [statsModal, setStatsModal] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState({
    isOpen: false,
    leadId: null,
    leadName: null
  })

  // Carregar dados ao montar
  useEffect(() => {
    let mounted = true

    const loadData = async () => {
      try {
        const tasks = [loadLeads()]
        if (!employeesLoaded) {
          tasks.push(loadEmployees())
        }
        await Promise.all(tasks)

        // Carregar usuário autenticado
        const authUser = localStorage.getItem("authUser")
        if (authUser && mounted) {
          const user = JSON.parse(authUser)
          setCurrentUser({
            uid: user.uid,
            name: user.displayName || user.email,
            email: user.email
          })
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error)
      }
    }

    loadData()

    return () => {
      mounted = false
    }
  }, [employeesLoaded]) // eslint-disable-line react-hooks/exhaustive-deps

  // Agrupar leads por estágio - useMemo para evitar recálculo
  const leadsByStage = useMemo(() => {
    const grouped = {}

    columns.forEach(column => {
      grouped[column.id] = leads.filter(lead => lead.stage === column.id)
    })

    return grouped
  }, [leads, columns])

  const toggle = useCallback(() => {
    setModal(prev => !prev)
    if (modal) {
      setCurrentLead(null)
      setIsEdit(false)
    }
  }, [modal])

  const handleModalSubmit = useCallback(
    async (leadData, isEdit, leadId) => {
      try {
        if (isEdit && leadId) {
          await updateExistingLead(leadId, leadData)
        } else {
          await createNewLead(leadData, currentUser?.uid, currentUser?.name)
        }
        toggle()
      } catch (error) {
        console.error("Erro ao salvar lead:", error)
      }
    },
    [updateExistingLead, createNewLead, currentUser, toggle]
  )

  const handleLeadEdit = useCallback(lead => {
    setCurrentLead(lead)
    setIsEdit(true)
    setModal(true)
  }, [])

  const handleAddNewLead = useCallback(() => {
    setCurrentLead(null)
    setIsEdit(false)
    setModal(true)
  }, [])

  const handleDeleteLead = useCallback(lead => {
    setConfirmDelete({ isOpen: true, leadId: lead.id, leadName: lead.name })
  }, [])

  const handleConfirmDelete = useCallback(async () => {
    if (confirmDelete.leadId) {
      await deleteLead(confirmDelete.leadId)
      setConfirmDelete({ isOpen: false, leadId: null, leadName: null })
    }
  }, [confirmDelete, deleteLead])

  const handleCancelDelete = useCallback(() => {
    setConfirmDelete({ isOpen: false, leadId: null, leadName: null })
  }, [])

  const handleDragEnd = useCallback(
    async result => {
      if (!result.destination) return

      const { source, destination, draggableId } = result

      // Se mudou de coluna
      if (source.droppableId !== destination.droppableId) {
        try {
          await changeLeadStage(draggableId, destination.droppableId)
        } catch (error) {
          console.error("Erro ao mover lead:", error)
        }
      }
    },
    [changeLeadStage]
  )

  return (
    <React.Fragment>
      <Card>
        <CardBody>
          <Row className="mb-3">
            <Col>
              <div className="d-flex justify-content-between align-items-center">
                {setActiveKanban && canViewCommercial && canViewOperational ? (
                  <ButtonGroup>
                    <Button
                      color={activeKanban === "comercial" ? "primary" : "outline-primary"}
                      onClick={() => setActiveKanban("comercial")}
                    >
                      <i className="mdi mdi-account-multiple me-1"></i>
                      Comercial
                    </Button>
                    <Button
                      color={activeKanban === "operacional" ? "primary" : "outline-primary"}
                      onClick={() => setActiveKanban("operacional")}
                    >
                      <i className="mdi mdi-clipboard-list me-1"></i>
                      Operacional
                    </Button>
                  </ButtonGroup>
                ) : (
                  <div></div>
                )}
                <div className="d-flex gap-2">
                  <UncontrolledDropdown>
                    <DropdownToggle
                      color="light"
                      className="d-inline-flex align-items-center"
                      caret={false}
                      title={`Filtrar por mês (${selectedMonthLabel})`}
                    >
                      <i className="mdi mdi-calendar-month-outline"></i>
                    </DropdownToggle>
                    <DropdownMenu className="dropdown-menu-end">
                      <h6 className="dropdown-header">Filtrar por mês</h6>
                      {monthOptions.map(month => (
                        <DropdownItem
                          key={month.value}
                          active={month.value === selectedMonth}
                          onClick={() => handleMonthSelect(month.value)}
                        >
                          {month.label}
                        </DropdownItem>
                      ))}
                    </DropdownMenu>
                  </UncontrolledDropdown>
                  <Button color="info" outline onClick={() => setStatsModal(true)}>
                    <i className="mdi mdi-chart-box me-1"></i> Estatísticas
                  </Button>
                  <Button color="primary" onClick={handleAddNewLead}>
                    <i className="mdi mdi-plus me-1"></i> Novo Lead
                  </Button>
                </div>
              </div>
            </Col>
          </Row>

          {/* Estatísticas */}
          <KanbanStats leads={leads} selectedMonth={selectedMonth} />

          {listLoading ? (
            <Spinners setLoading={() => {}} />
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <SimpleBar style={{ maxHeight: "calc(100vh - 250px)" }}>
                <Row className="flex-nowrap" style={{ minWidth: "max-content" }}>
                  {columns.map((column) => (
                    <Col key={column.id} style={{ minWidth: "350px", maxWidth: "350px" }}>
                      <Card className="mb-0">
                    <CardBody>
                      <div className="mb-3">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <div className="d-flex align-items-center">
                            <div 
                              className="avatar-xs me-2"
                              style={{
                                width: "32px",
                                height: "32px",
                                borderRadius: "8px",
                                backgroundColor: column.color + "20",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              <i 
                                className={`${column.icon} font-size-16`}
                                style={{ color: column.color }}
                              ></i>
                            </div>
                            <div>
                              <h5 className="mb-0 font-size-15 fw-bold">{column.name}</h5>
                              <small className="text-muted">{column.description}</small>
                            </div>
                          </div>
                          <Badge 
                            style={{ 
                              backgroundColor: column.color + "20",
                              color: column.color,
                              fontWeight: "600"
                            }}
                            pill
                          >
                            {leadsByStage[column.id]?.length || 0}
                          </Badge>
                        </div>
                      </div>

                      <Droppable droppableId={column.id}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            style={{
                              minHeight: "400px",
                              backgroundColor: snapshot.isDraggingOver ? "#f8f9fa" : "transparent",
                              borderRadius: "4px",
                              padding: "8px"
                            }}
                          >
                            {(leadsByStage[column.id] || []).map((lead, index) => (
                              <Draggable
                                key={lead.id}
                                draggableId={lead.id}
                                index={index}
                              >
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className="mb-2"
                                  >
                                    <LeadCard
                                      lead={lead}
                                      column={column}
                                      isDragging={snapshot.isDragging}
                                      onEdit={handleLeadEdit}
                                      onDelete={handleDeleteLead}
                                      onToggleSubstatus={toggleSubstatus}
                                      onMarkConfirmed={markAsConfirmedD1}
                                      onMarkAttended={markAsAttended}
                                      onMarkGhosted={markAsGhosted}
                                      onScheduleExperimental={scheduleExperimental}
                                      teachers={teachers}
                                      teachersLoading={employeesLoading}
                                    />
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </CardBody>
                  </Card>
                </Col>
              ))}
            </Row>
          </SimpleBar>
        </DragDropContext>
      )}

        </CardBody>
      </Card>

      {/* Modal de Criação/Edição */}
      <LeadModal
        isOpen={modal}
        toggle={toggle}
        isEdit={isEdit}
        currentLead={currentLead}
        currentUser={currentUser}
        columns={columns}
        saving={saving}
        onSubmit={handleModalSubmit}
        toggleSubstatus={toggleSubstatus}
        addStepNote={addStepNote}
        editStepNote={editStepNote}
        deleteStepNote={deleteStepNote}
        employees={employees}
        employeesLoading={employeesLoading}
      />

      {/* Modal de Confirmação - Deletar Lead */}
      <ConfirmDeleteModal
        isOpen={confirmDelete.isOpen}
        title="Excluir Lead"
        message={`Tem certeza que deseja excluir o lead "${confirmDelete.leadName}"? Esta ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        loading={saving}
      />

      {/* Modal de Estatísticas */}
      <StatsModal
        isOpen={statsModal}
        toggle={() => setStatsModal(!statsModal)}
        leads={leads}
        employees={employees}
      />
    </React.Fragment>
  )
}

const KanbanComercial = (props) => (
  <LeadsManagementProvider>
    <EmployeesProvider>
      <MembersProvider>
        <ContractsProvider>
          <KanbanComercialBoard {...props} />
        </ContractsProvider>
      </MembersProvider>
    </EmployeesProvider>
  </LeadsManagementProvider>
)

export default connect(null, { setBreadcrumbItems })(KanbanComercial)
