import React, { useEffect, useState, useCallback, useMemo } from "react"
import {
  Card,
  CardBody,
  Col,
  Row,
  Button,
  Badge,
  ButtonGroup
} from "reactstrap"
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd"
import SimpleBar from "simplebar-react"
import { connect } from "react-redux"
import { setBreadcrumbItems } from "../../store/actions"
import { TicketsProvider, useTickets } from "../../modules/tickets/tickets.context"
import { EmployeesProvider } from "../../modules/employees/employees.context"
import Spinners from "components/Common/Spinner"
import TicketModal from "./TicketModal"
import TicketCard from "./TicketCard"

const KanbanOperacionalBoard = (props) => {
  const {
    activeKanban,
    setActiveKanban,
    canViewOperational = false,
    canViewCommercial = false,
  } = props
  
  document.title = "Kanban Operacional | Painel Swim"

  const breadcrumbItems = [
    { title: "Painel Swim", link: "#" },
    { title: "Kanban Operacional", link: "#" },
  ]

  useEffect(() => {
    props.setBreadcrumbItems("Kanban Operacional", breadcrumbItems)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const {
    tickets,
    columns,
    listLoading,
    saving,
    loadTickets,
    createNewTicket,
    updateExistingTicket,
    deleteTicket,
    changeStage
  } = useTickets()

  const [modal, setModal] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [currentTicket, setCurrentTicket] = useState(null)

  useEffect(() => {
    loadTickets()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const ticketsByStage = useMemo(() => {
    const grouped = {}
    columns.forEach(column => {
      grouped[column.id] = tickets.filter(ticket => ticket.stage === column.id)
    })
    return grouped
  }, [tickets, columns])

  const toggle = useCallback(() => {
    setModal(prev => !prev)
    if (modal) {
      setCurrentTicket(null)
      setIsEdit(false)
    }
  }, [modal])

  const handleModalSubmit = useCallback(
    async (ticketData, isEdit, ticketId) => {
      try {
        if (isEdit && ticketId) {
          await updateExistingTicket(ticketId, ticketData)
        } else {
          const collaborators = ticketData.collaborators || []

          if (collaborators.length > 0) {
            const baseData = { ...ticketData }
            delete baseData.collaborators

            for (let index = 0; index < collaborators.length; index += 1) {
              const collaborator = collaborators[index]

              const collaboratorPayload = {
                ...baseData,
                collaborators: [collaborator],
                assignedTo: collaborator.role ? collaborator.role.toLowerCase() : null,
                assignedToId: collaborator.id,
                assignedToName: collaborator.name,
                collaboratorId: collaborator.id,
                collaboratorName: collaborator.name,
                collaboratorPhone: collaborator.phone,
                collaboratorPhoto: collaborator.photo,
                teacherId: collaborator.id,
                teacherName: collaborator.name,
                teacherPhoto: collaborator.photo,
                teacherPhone: collaborator.phone
              }

              await createNewTicket(collaboratorPayload, {
                notificationDelayMs: index * 2000
              })
            }
          } else {
            await createNewTicket(ticketData)
          }
        }
        toggle()
      } catch (error) {
        console.error("Erro ao salvar ticket:", error)
      }
    },
    [updateExistingTicket, createNewTicket, toggle]
  )

  const handleTicketEdit = useCallback(ticket => {
    setCurrentTicket(ticket)
    setIsEdit(true)
    setModal(true)
  }, [])

  const handleAddNewTicket = useCallback(() => {
    setCurrentTicket(null)
    setIsEdit(false)
    setModal(true)
  }, [])

  const handleDeleteTicket = useCallback(
    async ticket => {
      if (
        window.confirm(
          `Tem certeza que deseja deletar o ticket "${ticket.title}"?`
        )
      ) {
        await deleteTicket(ticket.id)
      }
    },
    [deleteTicket]
  )

  const handleDragEnd = useCallback(
    async result => {
      if (!result.destination) return
      const { source, destination, draggableId } = result

      if (source.droppableId !== destination.droppableId) {
        try {
          await changeStage(draggableId, destination.droppableId)
        } catch (error) {
          console.error("Erro ao mover ticket:", error)
        }
      }
    },
    [changeStage]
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
                <Button color="primary" onClick={handleAddNewTicket}>
                  <i className="mdi mdi-plus me-1"></i> Novo Ticket
                </Button>
              </div>
            </Col>
          </Row>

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
                            {ticketsByStage[column.id]?.length || 0}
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
                            {(ticketsByStage[column.id] || []).map((ticket, index) => (
                              <Draggable
                                key={ticket.id}
                                draggableId={ticket.id}
                                index={index}
                              >
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className="mb-2"
                                  >
                                    <TicketCard
                                      ticket={ticket}
                                      columnColor={column.color}
                                      isDragging={snapshot.isDragging}
                                      onEdit={handleTicketEdit}
                                      onDelete={handleDeleteTicket}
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
      <TicketModal
        isOpen={modal}
        toggle={toggle}
        isEdit={isEdit}
        currentTicket={currentTicket}
        saving={saving}
        onSubmit={handleModalSubmit}
      />
    </React.Fragment>
  )
}

const KanbanOperacional = (props) => (
  <TicketsProvider>
    <EmployeesProvider>
      <KanbanOperacionalBoard {...props} />
    </EmployeesProvider>
  </TicketsProvider>
)

export default connect(null, { setBreadcrumbItems })(KanbanOperacional)
