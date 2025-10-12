import React, { useState } from "react"
import {
  Card,
  CardBody,
  DropdownMenu,
  DropdownItem,
  DropdownToggle,
  UncontrolledDropdown,
  Badge,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Label,
  Input,
  Row,
  Col
} from "reactstrap"
import moment from "moment"
import {
  LEAD_SOURCE_LABELS,
  MODALITY_LABELS,
  LEAD_TEMPERATURE_LABELS,
  LEAD_TEMPERATURE_COLORS
} from "../../modules/leads/leads.types"
import { 
  formatPhone, 
  formatRelativeDate,
  isLeadOverdue,
  getOverdueTime,
  getLeadStatusBadge
} from "../../modules/leads/leads.domain"

const LeadCard = React.memo(({ 
  lead, 
  column,
  isDragging,
  onEdit, 
  onDelete,
  onToggleSubstatus,
  onMarkConfirmed,
  onMarkAttended,
  onMarkGhosted,
  onScheduleExperimental,
  teachers = [],
  teachersLoading = false
}) => {
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [scheduleData, setScheduleData] = useState({
    date: '',
    time: '',
    teacherId: '',
    teacherName: '',
    teacherPhone: ''
  })
  const getTemperatureColor = (temperature) => {
    return LEAD_TEMPERATURE_COLORS[temperature] || "secondary"
  }

  // Calcular badge de status do fluxo
  const statusBadge = getLeadStatusBadge(lead)

  return (
    <Card 
      className={`mb-0 ${isDragging ? 'shadow-lg' : ''}`}
      style={{
        borderLeft: `4px solid ${column.color}`,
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
            <DropdownItem onClick={() => onEdit(lead)}>
              <i className="mdi mdi-pencil me-2"></i>Editar
            </DropdownItem>
            <DropdownItem onClick={() => onDelete(lead)}>
              <i className="mdi mdi-delete me-2 text-danger"></i>Deletar
            </DropdownItem>
            
            {/* Ações Rápidas de Status */}
            {lead.experimental?.scheduled && (
              <>
                <DropdownItem divider />
                <DropdownItem header className="text-muted small">
                  Ações Rápidas
                </DropdownItem>
                
                {!lead.experimental.confirmedD1 && onMarkConfirmed && (
                  <DropdownItem onClick={() => onMarkConfirmed(lead.id)}>
                    <i className="mdi mdi-check me-2 text-success"></i>Confirmou D-1
                  </DropdownItem>
                )}
                
                {onMarkAttended && (
                  <>
                    <DropdownItem onClick={() => onMarkAttended(lead.id, true)}>
                      <i className="mdi mdi-account-check me-2 text-success"></i>Compareceu
                    </DropdownItem>
                    <DropdownItem onClick={() => onMarkAttended(lead.id, false)}>
                      <i className="mdi mdi-close-circle me-2 text-danger"></i>Não compareceu
                    </DropdownItem>
                  </>
                )}
              </>
            )}
            
            {onMarkGhosted && (
              <DropdownItem onClick={() => onMarkGhosted(lead.id)}>
                <i className="mdi mdi-ghost me-2 text-muted"></i>Não responde
              </DropdownItem>
            )}
          </DropdownMenu>
        </UncontrolledDropdown>

        {/* Badges de Temperatura, Fonte e Status do Fluxo */}
        <div className="mb-2">
          <Badge 
            color={getTemperatureColor(lead.temperature)} 
            className="me-2"
          >
            {LEAD_TEMPERATURE_LABELS[lead.temperature]}
          </Badge>
          <Badge color="info" className="me-2">
            {LEAD_SOURCE_LABELS[lead.source]}
          </Badge>
          
          {/* Badge de Status do Fluxo */}
          {statusBadge && (
            <Badge 
              color={statusBadge.color} 
              className="me-2"
              title={statusBadge.tooltip}
            >
              <i className={`${statusBadge.icon} me-1`}></i>
              {statusBadge.text}
            </Badge>
          )}
        </div>

        {/* Nome */}
        <h6 className="mb-2 fw-bold">{lead.name}</h6>
        
        {/* Telefone */}
        <p className="text-muted small mb-2">
          <i className="mdi mdi-phone me-1"></i>
          {formatPhone(lead.phone)}
        </p>

        {/* Modalidade */}
        {lead.modality && (
          <p className="text-muted small mb-2">
            <i className="mdi mdi-swim me-1"></i>
            {MODALITY_LABELS[lead.modality]}
          </p>
        )}

        {/* Professor - Apenas se NÃO houver experimental agendada */}
        {lead.teacherName && !lead.experimental?.teacherName && (
          <div className="d-flex align-items-center mb-2">
            {lead.teacherPhoto ? (
              <img
                src={lead.teacherPhoto}
                alt={lead.teacherName}
                className="rounded-circle me-2"
                style={{ width: "24px", height: "24px", objectFit: "cover" }}
              />
            ) : (
              <div 
                className="rounded-circle bg-info text-white d-flex align-items-center justify-content-center me-2"
                style={{ width: "24px", height: "24px", fontSize: "11px" }}
              >
                {lead.teacherName.charAt(0).toUpperCase()}
              </div>
            )}
            <small className="text-muted">
              <i className="mdi mdi-school me-1"></i>
              {lead.teacherName}
            </small>
          </div>
        )}

        {/* Checklist de Progresso */}
        {column.substeps && column.substeps.length > 0 && (
          <div className="mt-3 mb-2">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <small className="text-muted fw-bold">Progresso</small>
              <Badge color="primary" pill className="font-size-10">
                {(lead.substatus || []).length}/{column.substeps.length}
              </Badge>
            </div>
            {column.substeps.map((step) => {
              const isCompleted = (lead.substatus || []).includes(step.id)
              const isScheduledStep = step.id === 'scheduled'
              
              return (
                <div key={step.id} className="d-flex align-items-center mb-2" style={{ gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={isCompleted}
                    onChange={(e) => {
                      e.stopPropagation()
                      if (isScheduledStep && !isCompleted) {
                        // Abrir modal de agendamento
                        setShowScheduleModal(true)
                      } else {
                        onToggleSubstatus(lead.id, step.id)
                      }
                    }}
                    style={{ 
                      cursor: 'pointer',
                      width: '16px',
                      height: '16px',
                      margin: '0',
                      flexShrink: 0
                    }}
                  />
                  <span 
                    className={`small flex-grow-1 ${isCompleted ? 'text-decoration-line-through text-muted' : ''}`}
                    style={{ cursor: 'pointer', userSelect: 'none' }}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (isScheduledStep && !isCompleted) {
                        setShowScheduleModal(true)
                      } else {
                        onToggleSubstatus(lead.id, step.id)
                      }
                    }}
                  >
                    <i className={`${step.icon} me-1`}></i>
                    {step.label}
                  </span>
                  {isScheduledStep && isCompleted && lead.experimental?.date && (
                    <i 
                      className="mdi mdi-calendar-edit text-primary" 
                      style={{ cursor: 'pointer', fontSize: '16px', flexShrink: 0 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        setScheduleData({
                          date: lead.experimental.date,
                          time: lead.experimental.time || '',
                          teacherId: lead.experimental.teacherId || '',
                          teacherName: lead.experimental.teacherName || ''
                        })
                        setShowScheduleModal(true)
                      }}
                      title="Editar agendamento"
                    ></i>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Experimental Agendada */}
        {lead.experimental?.date && (
          <div className="mt-2 p-2 bg-light rounded">
            <small className="text-muted d-block">
              <i className="mdi mdi-calendar me-1"></i>
              Experimental: {moment(lead.experimental.date).format('DD/MM/YYYY')} às {lead.experimental.time}
            </small>
            {lead.experimental.teacherName && (
              <small className="text-muted d-block">
                <i className="mdi mdi-account me-1"></i>
                Professor: {lead.experimental.teacherName}
              </small>
            )}
          </div>
        )}

        {/* Proposta Enviada */}
        {lead.proposal?.sent && (
          <div className="mt-2 p-2 bg-light rounded">
            <small className="text-muted d-block">
              <i className="mdi mdi-currency-usd me-1"></i>
              Proposta: R$ {lead.proposal.price?.toFixed(2)}
            </small>
            <small className="text-muted d-block">
              <i className="mdi mdi-calendar-clock me-1"></i>
              Enviada {formatRelativeDate(lead.proposal.sentAt)}
            </small>
          </div>
        )}

        {/* Data de Entrega */}
        {lead.deliveryDate && (
          <>
            {isLeadOverdue(lead.deliveryDate, lead.deliveryTime) ? (
              <div className="mt-2 p-2 bg-danger bg-opacity-10 rounded border border-danger">
                <small className="text-danger d-block fw-bold">
                  <i className="mdi mdi-alert-circle me-1"></i>
                  ATRASADO: {getOverdueTime(lead.deliveryDate, lead.deliveryTime)}
                </small>
                <small className="text-muted d-block mt-1">
                  <i className="mdi mdi-calendar-check me-1"></i>
                  Prazo era: {moment(lead.deliveryDate).format('DD/MM/YYYY')}
                  {lead.deliveryTime && ` às ${lead.deliveryTime}`}
                </small>
              </div>
            ) : (
              <div className="mt-2 p-2 bg-warning bg-opacity-10 rounded border border-warning">
                <small className="text-dark d-block fw-semibold">
                  <i className="mdi mdi-calendar-check me-1 text-warning"></i>
                  Entrega: {moment(lead.deliveryDate).format('DD/MM/YYYY')}
                  {lead.deliveryTime && ` às ${lead.deliveryTime}`}
                </small>
              </div>
            )}
          </>
        )}

        {/* Valor */}
        {lead.value && (
          <div className="mt-2 p-2 bg-success bg-opacity-10 rounded border border-success">
            <small className="text-success d-block fw-semibold">
              <i className="mdi mdi-currency-usd me-1"></i>
              Valor: R$ {parseFloat(lead.value).toFixed(2)}
            </small>
          </div>
        )}

        {/* Footer - Data de Criação, Criador e Follow-up */}
        <div className="mt-2 pt-2 border-top">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <small className="text-muted">
              {formatRelativeDate(lead.createdAt)}
            </small>
            {lead.nextFollowUpAt && (
              <small className="text-warning">
                <i className="mdi mdi-clock-alert me-1"></i>
                Follow-up
              </small>
            )}
          </div>
          {lead.createdByName && (
            <div className="d-flex align-items-center">
              {lead.createdByPhoto ? (
                <img
                  src={lead.createdByPhoto}
                  alt={lead.createdByName}
                  className="rounded-circle me-1"
                  style={{ width: "20px", height: "20px", objectFit: "cover" }}
                />
              ) : (
                <div 
                  className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center me-1"
                  style={{ width: "20px", height: "20px", fontSize: "10px" }}
                >
                  {lead.createdByName.charAt(0).toUpperCase()}
                </div>
              )}
              <small className="text-muted">Criado por: {lead.createdByName}</small>
            </div>
          )}
        </div>
      </CardBody>

      {/* Modal de Agendamento de Experimental */}
      <Modal isOpen={showScheduleModal} toggle={() => setShowScheduleModal(false)} centered size="lg">
        <ModalHeader toggle={() => setShowScheduleModal(false)}>
          Agendar Aula Experimental - A2 Aquática
        </ModalHeader>
        <ModalBody>
          <div className="mb-3">
            <Label className="fw-bold">{lead.name}</Label>
            <p className="text-muted small mb-0">
              <i className="mdi mdi-phone me-1"></i>
              {formatPhone(lead.phone)}
            </p>
          </div>

          <Row>
            <Col md={4}>
              <div className="mb-3">
                <Label>Data da Experimental<span className="text-danger">*</span></Label>
                <Input
                  type="date"
                  value={scheduleData.date}
                  onChange={(e) => setScheduleData({...scheduleData, date: e.target.value})}
                  min={moment().format('YYYY-MM-DD')}
                />
              </div>
            </Col>
            <Col md={4}>
              <div className="mb-3">
                <Label>Horário<span className="text-danger">*</span></Label>
                <Input
                  type="time"
                  value={scheduleData.time}
                  onChange={(e) => setScheduleData({...scheduleData, time: e.target.value})}
                />
              </div>
            </Col>
            <Col md={4}>
              <div className="mb-3">
                <Label>Professor<span className="text-danger">*</span></Label>
                <Input
                  type="select"
                  value={scheduleData.teacherId}
                  onChange={(e) => {
                    const selectedTeacher = teachers.find(t => t.id === e.target.value)
                    setScheduleData({
                      ...scheduleData, 
                      teacherId: e.target.value,
                      teacherName: selectedTeacher?.fullName || '',
                      teacherPhone: selectedTeacher?.cellphone || ''
                    })
                  }}
                  disabled={teachersLoading}
                >
                  <option value="">
                    {teachersLoading ? "Carregando..." : "Selecione..."}
                  </option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.fullName}
                    </option>
                  ))}
                </Input>
              </div>
            </Col>
          </Row>

          <div className="alert alert-info small mb-0">
            <i className="mdi mdi-information me-1"></i>
            Ao confirmar, mensagens serão enviadas automaticamente via WhatsApp para o aluno e para o professor.
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowScheduleModal(false)}>
            Cancelar
          </Button>
          <Button 
            color="primary" 
            onClick={() => {
              if (scheduleData.date && scheduleData.time && scheduleData.teacherId) {
                onScheduleExperimental(lead.id, scheduleData)
                setShowScheduleModal(false)
                setScheduleData({ date: '', time: '', teacherId: '', teacherName: '', teacherPhone: '' })
              }
            }}
            disabled={!scheduleData.date || !scheduleData.time || !scheduleData.teacherId}
          >
            <i className="mdi mdi-check me-1"></i>
            Confirmar Agendamento
          </Button>
        </ModalFooter>
      </Modal>
    </Card>
  )
})

LeadCard.displayName = 'LeadCard'

export default LeadCard
