import React from "react"
import {
  Card,
  CardBody,
  DropdownMenu,
  DropdownItem,
  DropdownToggle,
  UncontrolledDropdown,
  Badge
} from "reactstrap"
import moment from "moment"
import {
  TICKET_TYPE_LABELS,
  TICKET_PRIORITY_COLORS
} from "../../modules/tickets/tickets.types"
import { 
  formatRelativeDate, 
  formatSLARemaining, 
  getSLAColor,
  isTicketOverdue,
  getOverdueTime
} from "../../modules/tickets/tickets.domain"

const TicketCard = React.memo(({ 
  ticket, 
  columnColor, 
  isDragging,
  onEdit, 
  onDelete 
}) => {
  return (
    <Card 
      className={`mb-0 ${isDragging ? 'shadow-lg' : ''}`}
      style={{
        borderLeft: `4px solid ${columnColor}`,
        cursor: "grab"
      }}
    >
      <CardBody className="p-3">
        {/* Menu de Ações */}
        <UncontrolledDropdown className="float-end">
          <DropdownToggle
            className="arrow-none p-0"
            tag="a"
            color="white"
          >
            <i className="mdi mdi-dots-vertical text-muted"></i>
          </DropdownToggle>
          <DropdownMenu className="dropdown-menu-end">
            <DropdownItem onClick={() => onEdit(ticket)}>
              <i className="mdi mdi-pencil me-2"></i>Editar
            </DropdownItem>
            <DropdownItem onClick={() => onDelete(ticket)}>
              <i className="mdi mdi-delete me-2 text-danger"></i>Deletar
            </DropdownItem>
          </DropdownMenu>
        </UncontrolledDropdown>

        {/* Badges de Prioridade e Tipo */}
        <div className="mb-2">
          <Badge 
            color={TICKET_PRIORITY_COLORS[ticket.priority]} 
            className="me-2"
          >
            {ticket.priority}
          </Badge>
          <Badge color="info">
            {TICKET_TYPE_LABELS[ticket.ticketType]}
          </Badge>
        </div>

        {/* Título e Descrição */}
        <h6 className="mb-1">{ticket.title}</h6>
        <p className="text-muted small mb-2">{ticket.description}</p>

        {/* Informações do Aluno */}
        {ticket.studentName && (
          <p className="text-muted small mb-2">
            <i className="mdi mdi-account me-1"></i>
            {ticket.studentName}
          </p>
        )}

        {/* Colaborador Responsável */}
        {(ticket.collaboratorName || ticket.assignedToName) && (
          <div className="d-flex align-items-center mb-2">
            {ticket.collaboratorPhoto ? (
              <img
                src={ticket.collaboratorPhoto}
                alt={ticket.collaboratorName || ticket.assignedToName}
                className="rounded-circle me-2"
                style={{ width: "24px", height: "24px", objectFit: "cover" }}
              />
            ) : (
              <div 
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-2"
                style={{ width: "24px", height: "24px", fontSize: "11px" }}
              >
                {(ticket.collaboratorName || ticket.assignedToName).charAt(0).toUpperCase()}
              </div>
            )}
            <small className="text-muted">
              <i className="mdi mdi-account-check me-1"></i>
              {ticket.collaboratorName || ticket.assignedToName}
            </small>
          </div>
        )}

        {/* Professor - exibe somente se diferente do colaborador */}
        {ticket.teacherName && ticket.teacherName !== (ticket.collaboratorName || ticket.assignedToName) && (
          <div className="d-flex align-items-center mb-2">
            {ticket.teacherPhoto ? (
              <img
                src={ticket.teacherPhoto}
                alt={ticket.teacherName}
                className="rounded-circle me-2"
                style={{ width: "24px", height: "24px", objectFit: "cover" }}
              />
            ) : (
              <div 
                className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center me-2"
                style={{ width: "24px", height: "24px", fontSize: "11px" }}
              >
                {ticket.teacherName.charAt(0).toUpperCase()}
              </div>
            )}
            <small className="text-muted">
              <i className="mdi mdi-school me-1"></i>
              {ticket.teacherName}
            </small>
          </div>
        )}

        {/* SLA */}
        {ticket.sla && (
          <div className="mb-2">
            <Badge color={getSLAColor(ticket.sla)}>
              <i className="mdi mdi-clock-outline me-1"></i>
              SLA: {formatSLARemaining(ticket.sla)}
            </Badge>
          </div>
        )}

        {/* Data de Entrega */}
        {ticket.deliveryDate && (
          <>
            {isTicketOverdue(ticket.deliveryDate, ticket.deliveryTime) ? (
              <div className="mt-2 p-2 bg-danger bg-opacity-10 rounded border border-danger">
                <small className="text-danger d-block fw-bold">
                  <i className="mdi mdi-alert-circle me-1"></i>
                  ATRASADO: {getOverdueTime(ticket.deliveryDate, ticket.deliveryTime)}
                </small>
                <small className="text-muted d-block mt-1">
                  <i className="mdi mdi-calendar-check me-1"></i>
                  Prazo era: {moment(ticket.deliveryDate).format('DD/MM/YYYY')}
                  {ticket.deliveryTime && ` às ${ticket.deliveryTime}`}
                </small>
              </div>
            ) : (
              <div className="mt-2 p-2 bg-warning bg-opacity-10 rounded border border-warning">
                <small className="text-dark d-block fw-semibold">
                  <i className="mdi mdi-calendar-check me-1 text-warning"></i>
                  Entrega: {moment(ticket.deliveryDate).format('DD/MM/YYYY')}
                  {ticket.deliveryTime && ` às ${ticket.deliveryTime}`}
                </small>
              </div>
            )}
          </>
        )}

        {/* Valor */}
        {ticket.value && (
          <div className="mt-2 p-2 bg-success bg-opacity-10 rounded border border-success">
            <small className="text-success d-block fw-semibold">
              <i className="mdi mdi-currency-usd me-1"></i>
              Valor: R$ {parseFloat(ticket.value).toFixed(2)}
            </small>
          </div>
        )}

        {/* Footer - Data de Criação e Criador */}
        <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
          <small className="text-muted">
            {formatRelativeDate(ticket.createdAt)}
          </small>
          {ticket.createdByName && (
            <div className="d-flex align-items-center">
              {ticket.createdByPhoto ? (
                <img
                  src={ticket.createdByPhoto}
                  alt={ticket.createdByName}
                  className="rounded-circle me-1"
                  style={{ width: "20px", height: "20px", objectFit: "cover" }}
                />
              ) : (
                <div 
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-1"
                  style={{ width: "20px", height: "20px", fontSize: "10px" }}
                >
                  {ticket.createdByName.charAt(0).toUpperCase()}
                </div>
              )}
              <small className="text-muted">{ticket.createdByName}</small>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  )
})

TicketCard.displayName = 'TicketCard'

export default TicketCard
