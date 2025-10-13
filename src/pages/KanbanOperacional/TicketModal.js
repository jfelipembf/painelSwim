import React, { useEffect } from "react"
import {
  Modal,
  ModalHeader,
  ModalBody,
  Form,
  Label,
  Input,
  FormFeedback,
  Row,
  Col,
  Button
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"
import {
  TICKET_TYPE_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_ASSIGNEE_LABELS
} from "../../modules/tickets/tickets.types"
import { useEmployees } from "../../modules/employees/employees.context"

const TicketModal = ({
  isOpen,
  toggle,
  isEdit,
  currentTicket,
  saving,
  onSubmit
}) => {
  const { employees, loadEmployees, listLoading } = useEmployees()

  // Carregar professores ao abrir modal
  useEffect(() => {
    if (isOpen && employees.length === 0) {
      loadEmployees()
    }
  }, [isOpen, employees.length, loadEmployees])

  // Filtrar apenas professores ativos
  const teachers = employees.filter(emp => {
    if (!emp.active) return false
    const roleName = typeof emp.role === 'string' ? emp.role : emp.role?.name || ''
    return roleName.toLowerCase().includes('professor')
  })

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      title: (currentTicket && currentTicket.title) || "",
      description: (currentTicket && currentTicket.description) || "",
      ticketType: (currentTicket && currentTicket.ticketType) || "",
      priority: (currentTicket && currentTicket.priority) || "P3",
      assignedTo: (currentTicket && currentTicket.assignedTo) || "",
      deliveryDate: (currentTicket && currentTicket.deliveryDate) || "",
      deliveryTime: (currentTicket && currentTicket.deliveryTime) || "",
      value: (currentTicket && currentTicket.value) || "",
      teacherId: (currentTicket && currentTicket.teacherId) || "",
      teacherName: (currentTicket && currentTicket.teacherName) || "",
      teacherPhoto: (currentTicket && currentTicket.teacherPhoto) || ""
    },
    validationSchema: Yup.object({
      title: Yup.string().required("Digite o título"),
      description: Yup.string().required("Digite a descrição"),
      ticketType: Yup.string().required("Selecione o tipo")
    }),
    onSubmit: async values => {
      await onSubmit(values, isEdit, currentTicket?.id)
      validation.resetForm()
    }
  })

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg" centered>
      <ModalHeader toggle={toggle}>
        {isEdit ? "Editar Ticket" : "Novo Ticket"}
      </ModalHeader>
      <ModalBody>
        <Form
          onSubmit={e => {
            e.preventDefault()
            validation.handleSubmit()
            return false
          }}
        >
          <div className="mb-3">
            <Label>
              Título<span className="text-danger">*</span>
            </Label>
            <Input
              name="title"
              type="text"
              placeholder="Digite o título..."
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              value={validation.values.title || ""}
              invalid={validation.touched.title && validation.errors.title}
            />
            {validation.touched.title && validation.errors.title && (
              <FormFeedback type="invalid">
                {validation.errors.title}
              </FormFeedback>
            )}
          </div>

          <div className="mb-3">
            <Label>
              Descrição<span className="text-danger">*</span>
            </Label>
            <textarea
              name="description"
              className="form-control"
              rows="3"
              placeholder="Descreva o ticket..."
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              value={validation.values.description || ""}
            />
            {validation.touched.description && validation.errors.description && (
              <FormFeedback type="invalid" className="d-block">
                {validation.errors.description}
              </FormFeedback>
            )}
          </div>

          <Row>
            <Col md={6}>
              <div className="mb-3">
                <Label>
                  Tipo<span className="text-danger">*</span>
                </Label>
                <select
                  name="ticketType"
                  className="form-select"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.ticketType || ""}
                >
                  <option value="">Selecione...</option>
                  {Object.entries(TICKET_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                {validation.touched.ticketType &&
                  validation.errors.ticketType && (
                    <FormFeedback type="invalid" className="d-block">
                      {validation.errors.ticketType}
                    </FormFeedback>
                  )}
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <Label>Prioridade</Label>
                <select
                  name="priority"
                  className="form-select"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.priority || ""}
                >
                  {Object.entries(TICKET_PRIORITY_LABELS).map(
                    ([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    )
                  )}
                </select>
              </div>
            </Col>
          </Row>

          <div className="mb-3">
            <Label>Responsável</Label>
            <select
              name="assignedTo"
              className="form-select"
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              value={validation.values.assignedTo || ""}
            >
              <option value="">Selecione...</option>
              {Object.entries(TICKET_ASSIGNEE_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <Label>Professor</Label>
            <select
              name="teacherId"
              className="form-select"
              onChange={(e) => {
                const selectedTeacher = teachers.find(t => t.id === e.target.value)
                validation.setFieldValue('teacherId', e.target.value)
                validation.setFieldValue('teacherName', selectedTeacher?.fullName || '')
                validation.setFieldValue('teacherPhoto', selectedTeacher?.photoUrl || '')
              }}
              onBlur={validation.handleBlur}
              value={validation.values.teacherId || ""}
              disabled={listLoading}
            >
              <option value="">
                {listLoading ? "Carregando..." : "Selecione um professor..."}
              </option>
              {teachers.map(teacher => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.fullName}
                </option>
              ))}
            </select>
          </div>

          <Row>
            <Col md={6}>
              <div className="mb-3">
                <Label>Data de Entrega</Label>
                <Input
                  name="deliveryDate"
                  type="date"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.deliveryDate || ""}
                />
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <Label>Hora de Entrega</Label>
                <Input
                  name="deliveryTime"
                  type="time"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.deliveryTime || ""}
                />
              </div>
            </Col>
          </Row>

          <div className="mb-3">
            <Label>Valor (R$)</Label>
            <Input
              name="value"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              onChange={validation.handleChange}
              onBlur={validation.handleBlur}
              value={validation.values.value || ""}
            />
          </div>

          <div className="text-end">
            <Button
              type="button"
              color="secondary"
              onClick={toggle}
              className="me-2"
            >
              Cancelar
            </Button>
            <Button type="submit" color="primary" disabled={saving}>
              {saving ? "Salvando..." : isEdit ? "Atualizar" : "Criar Ticket"}
            </Button>
          </div>
        </Form>
      </ModalBody>
    </Modal>
  )
}

export default TicketModal
