import React, { useEffect, useMemo, useState } from "react"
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
  Button,
  Badge,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"
import {
  TICKET_TYPE_LABELS,
  TICKET_PRIORITY_LABELS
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
  const { employees, loadEmployees, listLoading, employeesLoaded } = useEmployees()

  // Carregar colaboradores ao abrir modal
  useEffect(() => {
    if (isOpen && !employeesLoaded) {
      loadEmployees()
    }
  }, [isOpen, employeesLoaded, loadEmployees])

  const activeCollaborators = useMemo(() => {
    return employees.filter(emp => emp.active)
  }, [employees])

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      title: (currentTicket && currentTicket.title) || "",
      description: (currentTicket && currentTicket.description) || "",
      ticketType: (currentTicket && currentTicket.ticketType) || "",
      priority: (currentTicket && currentTicket.priority) || "P3",
      deliveryDate: (currentTicket && currentTicket.deliveryDate) || "",
      deliveryTime: (currentTicket && currentTicket.deliveryTime) || "",
      collaboratorIds: (() => {
        if (!currentTicket) return []
        const ids = []
        if (currentTicket.collaboratorId) ids.push(currentTicket.collaboratorId)
        else if (currentTicket.assignedToId) ids.push(currentTicket.assignedToId)
        return ids
      })()
    },
    validationSchema: Yup.object({
      title: Yup.string().required("Digite o título"),
      description: Yup.string().required("Digite a descrição"),
      ticketType: Yup.string().required("Selecione o tipo"),
      collaboratorIds: Yup.array()
        .of(Yup.string().required())
        .min(1, "Selecione pelo menos um colaborador")
    }),
    onSubmit: async values => {
      const { collaboratorIds, ...rest } = values
      const selectedCollaborators = collaboratorOptions.filter(collab =>
        collaboratorIds.includes(collab.id)
      )

      await onSubmit(
        {
          ...rest,
          collaborators: selectedCollaborators
        },
        isEdit,
        currentTicket?.id
      )
      validation.resetForm()
    }
  })

  const collaboratorOptions = useMemo(() => {
    return activeCollaborators
      .map(emp => ({
        id: emp.id,
        name: emp.fullName || emp.name,
        role: typeof emp.role === 'string' ? emp.role : emp.role?.name || '',
        phone: emp.cellphone,
        photo: emp.photoUrl
      }))
      .sort((a, b) => (a.name || "").localeCompare(b.name || "", "pt-BR", { sensitivity: "base" }))
  }, [activeCollaborators])

  const [collaboratorDropdownOpen, setCollaboratorDropdownOpen] = useState(false)
  const toggleCollaboratorDropdown = () => {
    setCollaboratorDropdownOpen(prev => {
      const next = !prev
      if (!next) {
        validation.setFieldTouched('collaboratorIds', true, false)
      }
      return next
    })
  }

  const selectedCollaborators = useMemo(() => {
    const ids = validation.values.collaboratorIds || []
    return collaboratorOptions.filter(collab => ids.includes(collab.id))
  }, [collaboratorOptions, validation.values.collaboratorIds])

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
            <Label>Colaboradores</Label>
            <Dropdown isOpen={collaboratorDropdownOpen} toggle={toggleCollaboratorDropdown} className="w-100">
              <DropdownToggle
                caret
                color="light"
                className={`w-100 text-start d-flex justify-content-between align-items-center ${
                  validation.touched.collaboratorIds && validation.errors.collaboratorIds ? "border border-danger" : ""
                }`}
              >
                <div className="d-flex flex-wrap align-items-center gap-2">
                  {selectedCollaborators.length > 0 ? (
                    selectedCollaborators.map(collaborator => (
                      <Badge color="primary" pill key={collaborator.id} className="fw-semibold">
                        {collaborator.name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted">Selecione colaboradores...</span>
                  )}
                </div>
                <i className="mdi mdi-menu-down ms-2"></i>
              </DropdownToggle>
              <DropdownMenu className="w-100 p-2" style={{ maxHeight: "260px", overflowY: "auto" }}>
                {listLoading ? (
                  <div className="text-muted small px-2 py-1">Carregando colaboradores...</div>
                ) : collaboratorOptions.length === 0 ? (
                  <div className="text-muted small px-2 py-1">Nenhum colaborador ativo disponível.</div>
                ) : (
                  collaboratorOptions.map(collaborator => {
                    const checked = validation.values.collaboratorIds?.includes(collaborator.id)
                    return (
                      <DropdownItem key={collaborator.id} toggle={false} className="px-2 py-1">
                        <div className="form-check mb-0" onClick={e => e.stopPropagation()}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`collaborator-${collaborator.id}`}
                            checked={checked}
                            onChange={(event) => {
                              const { checked: isChecked } = event.target
                              const current = validation.values.collaboratorIds || []
                              const next = isChecked
                                ? [...current, collaborator.id]
                                : current.filter(id => id !== collaborator.id)
                              validation.setFieldValue('collaboratorIds', next)
                            }}
                          />
                          <label className="form-check-label ms-2" htmlFor={`collaborator-${collaborator.id}`}>
                            <span className="fw-semibold">{collaborator.name}</span>
                            {collaborator.role ? <span className="text-muted"> ({collaborator.role})</span> : null}
                          </label>
                        </div>
                      </DropdownItem>
                    )
                  })
                )}
              </DropdownMenu>
            </Dropdown>
            {validation.touched.collaboratorIds && validation.errors.collaboratorIds && (
              <div className="invalid-feedback d-block">{validation.errors.collaboratorIds}</div>
            )}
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
