import React, { useState, useEffect, useCallback } from "react"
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
  Badge
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"
import {
  LEAD_SOURCE_LABELS,
  MODALITY_LABELS,
  LEAD_TEMPERATURE_LABELS,
  LEAD_STAGES
} from "../../modules/leads/leads.types"
import { formatRelativeDate } from "../../modules/leads/leads.domain"
import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"
import MemberSelect from "../../components/Common/MemberSelect"
import { useContracts } from "../../modules/contracts/contracts.context"
import { formatCurrency } from "../../modules/contracts/contracts.domain"

const LeadModal = ({
  isOpen,
  toggle,
  isEdit,
  currentLead,
  currentUser,
  columns,
  saving,
  onSubmit,
  toggleSubstatus,
  addStepNote,
  editStepNote,
  deleteStepNote,
  employees = [],
  employeesLoading = false
}) => {
  const [selectedSubstatus, setSelectedSubstatus] = useState([])
  const [noteStep, setNoteStep] = useState(null)
  const [noteText, setNoteText] = useState("")
  const [editingNote, setEditingNote] = useState(null)
  const [confirmDeleteNote, setConfirmDeleteNote] = useState({
    isOpen: false,
    leadId: null,
    stepId: null,
    noteId: null
  })

  // Carregar contratos
  const { contracts, loadContracts } = useContracts()
  
  useEffect(() => {
    loadContracts()
  }, [loadContracts])

  // Filtrar apenas professores ativos e contratos ativos
  const teachers = employees.filter(emp => {
    if (!emp.active) return false
    const roleName = typeof emp.role === 'string' ? emp.role : emp.role?.name || ''
    return roleName.toLowerCase().includes('professor')
  })
  
  const activeContracts = contracts.filter(contract => contract.active)

  // Atualizar substatus quando editar lead
  useEffect(() => {
    if (currentLead && currentLead.substatus) {
      setSelectedSubstatus(currentLead.substatus || [])
    } else {
      setSelectedSubstatus([])
    }
  }, [currentLead])

  const handleSaveNote = useCallback(
    async stepId => {
      if (noteText.trim() && currentLead) {
        await addStepNote(
          currentLead.id,
          stepId,
          noteText,
          currentUser?.uid,
          currentUser?.name || "Usuário"
        )
      }
      setNoteStep(null)
      setNoteText("")
    },
    [noteText, currentLead, currentUser, addStepNote]
  )

  const validation = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: (currentLead && currentLead.name) || "",
      phone: (currentLead && currentLead.phone) || "",
      email: (currentLead && currentLead.email) || "",
      source: (currentLead && currentLead.source) || "",
      modality: (currentLead && currentLead.modality) || "",
      temperature: (currentLead && currentLead.temperature) || "morno",
      deliveryDate: (currentLead && currentLead.deliveryDate) || "",
      deliveryTime: (currentLead && currentLead.deliveryTime) || "",
      contractId: (currentLead && currentLead.contractId) || "",
      contractName: (currentLead && currentLead.contractName) || "",
      value: (currentLead && currentLead.value) || "",
      teacherId: (currentLead && currentLead.teacherId) || "",
      teacherName: (currentLead && currentLead.teacherName) || "",
      teacherPhoto: (currentLead && currentLead.teacherPhoto) || "",
      memberId: (currentLead && currentLead.memberId) || "",
      memberPhoto: (currentLead && currentLead.memberPhoto) || ""
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Digite o nome do lead"),
      phone: Yup.string().required("Digite o telefone"),
      email: Yup.string().email("E-mail inválido"),
      source: Yup.string().required("Selecione a fonte")
    }),
    onSubmit: async values => {
      const leadData = {
        name: values.name,
        phone: values.phone,
        email: values.email,
        source: values.source,
        modality: values.modality,
        temperature: values.temperature,
        stage: currentLead?.stage || LEAD_STAGES.NEW_LEADS,
        substatus: selectedSubstatus,
        deliveryDate: values.deliveryDate,
        deliveryTime: values.deliveryTime,
        contractId: values.contractId,
        contractName: values.contractName,
        value: values.value ? parseFloat(values.value) : null,
        teacherId: values.teacherId,
        teacherName: values.teacherName,
        teacherPhoto: values.teacherPhoto,
        memberId: values.memberId,
        memberPhoto: values.memberPhoto
      }

      await onSubmit(leadData, isEdit, currentLead?.id)
      validation.resetForm()
    }
  })

  const handleMemberSelect = useCallback((memberData) => {
    console.log('Member selecionado:', memberData)
    validation.setFieldValue('name', memberData.name)
    validation.setFieldValue('phone', memberData.phone)
    validation.setFieldValue('email', memberData.email)
    validation.setFieldValue('memberId', memberData.memberId)
    validation.setFieldValue('memberPhoto', memberData.memberPhoto)
  }, [validation])

  return (
    <>
      <Modal isOpen={isOpen} toggle={toggle} size="xl" centered>
        <ModalHeader toggle={toggle}>
          {isEdit ? "Editar Lead" : "Novo Lead"}
        </ModalHeader>
        <ModalBody>
          <Form
            onSubmit={e => {
              e.preventDefault()
              validation.handleSubmit()
              return false
            }}
          >
            <Row>
              <Col md={4}>
                <MemberSelect
                  value={validation.values.name}
                  onChange={(value) => validation.setFieldValue('name', value)}
                  onMemberSelect={handleMemberSelect}
                  invalid={validation.touched.name && validation.errors.name}
                  error={validation.errors.name}
                  label="Nome Completo"
                  required={true}
                />
              </Col>
              <Col md={4}>
                <div className="mb-3">
                  <Label>
                    Telefone<span className="text-danger">*</span>
                  </Label>
                  <Input
                    name="phone"
                    type="tel"
                    placeholder="(00) 00000-0000"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.phone || ""}
                    invalid={
                      validation.touched.phone && validation.errors.phone
                    }
                  />
                  {validation.touched.phone && validation.errors.phone && (
                    <FormFeedback type="invalid">
                      {validation.errors.phone}
                    </FormFeedback>
                  )}
                </div>
              </Col>
              <Col md={4}>
                <div className="mb-3">
                  <Label>E-mail</Label>
                  <Input
                    name="email"
                    type="email"
                    placeholder="email@exemplo.com"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.email || ""}
                    invalid={
                      validation.touched.email && validation.errors.email
                    }
                  />
                  {validation.touched.email && validation.errors.email && (
                    <FormFeedback type="invalid">
                      {validation.errors.email}
                    </FormFeedback>
                  )}
                </div>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <div className="mb-3">
                  <Label>
                    Fonte<span className="text-danger">*</span>
                  </Label>
                  <select
                    name="source"
                    className="form-select"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.source || ""}
                  >
                    <option value="">Selecione...</option>
                    {Object.entries(LEAD_SOURCE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                  {validation.touched.source && validation.errors.source && (
                    <FormFeedback type="invalid" className="d-block">
                      {validation.errors.source}
                    </FormFeedback>
                  )}
                </div>
              </Col>
              <Col md={4}>
                <div className="mb-3">
                  <Label>Modalidade</Label>
                  <select
                    name="modality"
                    className="form-select"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.modality || ""}
                  >
                    <option value="">Selecione...</option>
                    {Object.entries(MODALITY_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </Col>
              <Col md={4}>
                <div className="mb-3">
                  <Label>Temperatura</Label>
                  <select
                    name="temperature"
                    className="form-select"
                    onChange={validation.handleChange}
                    onBlur={validation.handleBlur}
                    value={validation.values.temperature || ""}
                  >
                    {Object.entries(LEAD_TEMPERATURE_LABELS).map(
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

            <Row>
              <Col md={4}>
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
                    disabled={employeesLoading}
                  >
                    <option value="">
                      {employeesLoading ? "Carregando..." : "Selecione um professor..."}
                    </option>
                    {teachers.map(teacher => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.fullName}
                      </option>
                    ))}
                  </select>
                </div>
              </Col>
              <Col md={4}>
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
              <Col md={4}>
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

            <Row>
              <Col md={4}>
                <div className="mb-3">
                  <Label>Contrato</Label>
                  <Input
                    name="contractId"
                    type="select"
                    onChange={(e) => {
                      const selectedContract = activeContracts.find(c => c.id === e.target.value)
                      validation.setFieldValue('contractId', e.target.value)
                      if (selectedContract) {
                        validation.setFieldValue('contractName', selectedContract.name)
                        validation.setFieldValue('value', selectedContract.value)
                      } else {
                        validation.setFieldValue('contractName', '')
                        validation.setFieldValue('value', '')
                      }
                    }}
                    value={validation.values.contractId || ""}
                  >
                    <option value="">Selecione um contrato</option>
                    {activeContracts.map(contract => (
                      <option key={contract.id} value={contract.id}>
                        {contract.name} - {formatCurrency(contract.value)}
                      </option>
                    ))}
                  </Input>
                </div>
              </Col>
              {validation.values.value && (
                <Col md={4}>
                  <div className="mb-3">
                    <Label>Valor</Label>
                    <Input
                      type="text"
                      value={formatCurrency(validation.values.value)}
                      disabled
                      style={{ backgroundColor: '#f8f9fa' }}
                    />
                  </div>
                </Col>
              )}
            </Row>

            {/* Timeline Completa de Progresso */}
            {isEdit && currentLead && (
              <div className="mb-4">
                <h6 className="mb-3 fw-bold">Timeline de Progresso</h6>
                <div
                  className="cd-timeline-container"
                  style={{ maxHeight: "400px", overflowY: "auto" }}
                >
                  {columns.map(column => {
                    const isCurrentStage = column.id === currentLead.stage
                    const columnColor = column.color

                    return (
                      <div key={column.id}>
                        {/* Cabeçalho da Coluna */}
                        <div className="mb-3">
                          <div className="d-flex align-items-center">
                            <div
                              style={{
                                width: "8px",
                                height: "8px",
                                borderRadius: "50%",
                                backgroundColor: columnColor,
                                marginRight: "8px"
                              }}
                            />
                            <h6
                              className="mb-0 fw-bold"
                              style={{ color: columnColor }}
                            >
                              {column.name}
                              {isCurrentStage && (
                                <Badge color="primary" className="ms-2" pill>
                                  Atual
                                </Badge>
                              )}
                            </h6>
                          </div>
                        </div>

                        {/* Substeps da Coluna */}
                        {column.substeps && column.substeps.length > 0 && (
                          <div
                            className="ms-3 mb-4"
                            style={{
                              borderLeft: `2px solid ${columnColor}20`,
                              paddingLeft: "20px"
                            }}
                          >
                            {column.substeps.map(step => {
                              const isCompleted = (
                                currentLead.substatus || []
                              ).includes(step.id)

                              return (
                                <div
                                  key={step.id}
                                  className="position-relative mb-3"
                                >
                                  {/* Bolinha da timeline */}
                                  <div
                                    style={{
                                      position: "absolute",
                                      left: "-31px",
                                      top: "0",
                                      width: "20px",
                                      height: "20px",
                                      borderRadius: "50%",
                                      backgroundColor: isCompleted
                                        ? columnColor
                                        : "#e0e0e0",
                                      border: "3px solid white",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      zIndex: 1
                                    }}
                                  >
                                    {isCompleted && (
                                      <i
                                        className="mdi mdi-check"
                                        style={{
                                          color: "white",
                                          fontSize: "10px"
                                        }}
                                      ></i>
                                    )}
                                  </div>

                                  {/* Conteúdo */}
                                  <div className="card border-0 shadow-sm">
                                    <div className="card-body p-3">
                                      <div className="d-flex justify-content-between align-items-center mb-2">
                                        <div className="flex-grow-1">
                                          <h6 className="mb-1 font-size-13">
                                            <i
                                              className={`${step.icon} me-2`}
                                              style={{ color: columnColor }}
                                            ></i>
                                            {step.label}
                                          </h6>
                                          {isCompleted && (
                                            <small className="text-muted d-block">
                                              <i className="mdi mdi-clock-outline me-1"></i>
                                              {formatRelativeDate(
                                                currentLead.updatedAt
                                              )}
                                            </small>
                                          )}
                                        </div>
                                        <div className="d-flex align-items-center gap-2">
                                          {isCompleted && (
                                            <Badge color="success" pill>
                                              <i className="mdi mdi-check-circle"></i>
                                            </Badge>
                                          )}
                                          <button
                                            type="button"
                                            className="btn btn-sm btn-light"
                                            onClick={e => {
                                              e.preventDefault()
                                              e.stopPropagation()
                                              setNoteStep(step.id)
                                              setNoteText("")
                                            }}
                                            title="Adicionar observação"
                                          >
                                            <i className="mdi mdi-note-text-outline"></i>
                                          </button>
                                        </div>
                                      </div>

                                      {/* Campo de observação */}
                                      {noteStep === step.id && (
                                        <div className="mt-2">
                                          <textarea
                                            className="form-control form-control-sm"
                                            rows="2"
                                            placeholder="Digite sua observação..."
                                            value={noteText}
                                            onChange={e =>
                                              setNoteText(e.target.value)
                                            }
                                            autoFocus
                                          />
                                          <div className="mt-2 d-flex gap-2">
                                            <button
                                              type="button"
                                              className="btn btn-sm btn-primary"
                                              onClick={e => {
                                                e.preventDefault()
                                                e.stopPropagation()
                                                handleSaveNote(step.id)
                                              }}
                                            >
                                              <i className="mdi mdi-check me-1"></i>
                                              Salvar
                                            </button>
                                            <button
                                              type="button"
                                              className="btn btn-sm btn-secondary"
                                              onClick={e => {
                                                e.preventDefault()
                                                e.stopPropagation()
                                                setNoteStep(null)
                                                setNoteText("")
                                              }}
                                            >
                                              Cancelar
                                            </button>
                                          </div>
                                        </div>
                                      )}

                                      {/* Exibir observações existentes */}
                                      {currentLead.stepNotes &&
                                        currentLead.stepNotes[step.id] &&
                                        currentLead.stepNotes[step.id].length >
                                          0 && (
                                          <div className="mt-3 pt-3 border-top">
                                            <small className="text-muted fw-bold d-block mb-2">
                                              Observações:
                                            </small>
                                            {currentLead.stepNotes[
                                              step.id
                                            ].map(note => (
                                              <div key={note.id} className="mb-2">
                                                {editingNote?.noteId ===
                                                note.id ? (
                                                  // Modo de edição
                                                  <div className="p-2 border rounded">
                                                    <textarea
                                                      className="form-control form-control-sm mb-2"
                                                      rows="2"
                                                      value={noteText}
                                                      onChange={e =>
                                                        setNoteText(
                                                          e.target.value
                                                        )
                                                      }
                                                      autoFocus
                                                    />
                                                    <div className="d-flex gap-2">
                                                      <button
                                                        type="button"
                                                        className="btn btn-sm btn-primary"
                                                        onClick={e => {
                                                          e.preventDefault()
                                                          e.stopPropagation()
                                                          editStepNote(
                                                            currentLead.id,
                                                            step.id,
                                                            note.id,
                                                            noteText
                                                          )
                                                          setEditingNote(null)
                                                          setNoteText("")
                                                        }}
                                                      >
                                                        <i className="mdi mdi-check me-1"></i>
                                                        Salvar
                                                      </button>
                                                      <button
                                                        type="button"
                                                        className="btn btn-sm btn-secondary"
                                                        onClick={e => {
                                                          e.preventDefault()
                                                          e.stopPropagation()
                                                          setEditingNote(null)
                                                          setNoteText("")
                                                        }}
                                                      >
                                                        Cancelar
                                                      </button>
                                                    </div>
                                                  </div>
                                                ) : (
                                                  // Modo de visualização
                                                  <div className="p-2 bg-light rounded position-relative">
                                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                                      <p className="mb-0 small flex-grow-1 pe-2">
                                                        {note.text}
                                                      </p>
                                                      <div className="d-flex gap-1 flex-shrink-0">
                                                        <button
                                                          type="button"
                                                          className="btn btn-sm btn-outline-primary"
                                                          style={{
                                                            padding: "2px 6px"
                                                          }}
                                                          onClick={e => {
                                                            e.preventDefault()
                                                            e.stopPropagation()
                                                            setEditingNote({
                                                              stepId: step.id,
                                                              noteId: note.id
                                                            })
                                                            setNoteText(
                                                              note.text
                                                            )
                                                          }}
                                                          title="Editar observação"
                                                        >
                                                          <i className="mdi mdi-pencil font-size-14"></i>
                                                        </button>
                                                        <button
                                                          type="button"
                                                          className="btn btn-sm btn-outline-danger"
                                                          style={{
                                                            padding: "2px 6px"
                                                          }}
                                                          onClick={e => {
                                                            e.preventDefault()
                                                            e.stopPropagation()
                                                            setConfirmDeleteNote(
                                                              {
                                                                isOpen: true,
                                                                leadId:
                                                                  currentLead.id,
                                                                stepId: step.id,
                                                                noteId: note.id
                                                              }
                                                            )
                                                          }}
                                                          title="Excluir observação"
                                                        >
                                                          <i className="mdi mdi-delete font-size-14"></i>
                                                        </button>
                                                      </div>
                                                    </div>
                                                    <small className="text-muted">
                                                      <i className="mdi mdi-account-circle me-1"></i>
                                                      {note.userName} •{" "}
                                                      {formatRelativeDate(
                                                        note.date
                                                      )}
                                                      {note.editedAt &&
                                                        " • editado"}
                                                    </small>
                                                  </div>
                                                )}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                    </div>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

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
                {saving
                  ? "Salvando..."
                  : isEdit
                  ? "Atualizar"
                  : "Criar Lead"}
              </Button>
            </div>
          </Form>
        </ModalBody>
      </Modal>

      {/* Modal de Confirmação - Deletar Observação */}
      <ConfirmDeleteModal
        isOpen={confirmDeleteNote.isOpen}
        title="Excluir Observação"
        message="Tem certeza que deseja excluir esta observação? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        onConfirm={() => {
          if (
            confirmDeleteNote.leadId &&
            confirmDeleteNote.stepId &&
            confirmDeleteNote.noteId
          ) {
            deleteStepNote(
              confirmDeleteNote.leadId,
              confirmDeleteNote.stepId,
              confirmDeleteNote.noteId
            )
            setConfirmDeleteNote({
              isOpen: false,
              leadId: null,
              stepId: null,
              noteId: null
            })
          }
        }}
        onCancel={() =>
          setConfirmDeleteNote({
            isOpen: false,
            leadId: null,
            stepId: null,
            noteId: null
          })
        }
      />
    </>
  )
}

export default LeadModal
