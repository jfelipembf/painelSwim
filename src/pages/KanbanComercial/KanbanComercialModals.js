import React from "react"
import {
  Modal,
  ModalHeader,
  ModalBody,
  Form,
  Row,
  Col,
  Label,
  Input,
  FormFeedback,
  Button,
  Badge
} from "reactstrap"
import ConfirmDeleteModal from "../../components/Common/ConfirmDeleteModal"
import {
  LEAD_SOURCE_LABELS,
  MODALITY_LABELS,
  LEAD_TEMPERATURE_LABELS
} from "../../modules/leads/leads.types"

const KanbanComercialModals = ({
  modal,
  toggle,
  isEdit,
  saving,
  validation,
  columns,
  currentLead,
  noteStep,
  setNoteStep,
  noteText,
  setNoteText,
  editingNote,
  setEditingNote,
  handleSaveNote,
  handleEditNote,
  handleRequestDeleteNote,
  formatRelativeDate,
  confirmDelete,
  onConfirmDeleteLead,
  onCancelDeleteLead,
  confirmDeleteNote,
  onConfirmDeleteNote,
  onCancelDeleteNote
}) => (
  <>
    <Modal isOpen={modal} toggle={toggle} size="lg" centered>
      <ModalHeader toggle={toggle}>
        {isEdit ? "Editar Lead" : "Novo Lead"}
      </ModalHeader>
      <ModalBody>
        <Form onSubmit={(e) => {
          e.preventDefault()
          validation.handleSubmit()
          return false
        }}>
          <Row>
            <Col md={6}>
              <div className="mb-3">
                <Label>Nome Completo<span className="text-danger">*</span></Label>
                <Input
                  name="name"
                  type="text"
                  placeholder="Digite o nome..."
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.name || ""}
                  invalid={validation.touched.name && !!validation.errors.name}
                />
                {validation.touched.name && validation.errors.name && (
                  <FormFeedback type="invalid">{validation.errors.name}</FormFeedback>
                )}
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <Label>Telefone<span className="text-danger">*</span></Label>
                <Input
                  name="phone"
                  type="tel"
                  placeholder="(00) 00000-0000"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.phone || ""}
                  invalid={validation.touched.phone && !!validation.errors.phone}
                />
                {validation.touched.phone && validation.errors.phone && (
                  <FormFeedback type="invalid">{validation.errors.phone}</FormFeedback>
                )}
              </div>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <div className="mb-3">
                <Label>E-mail</Label>
                <Input
                  name="email"
                  type="email"
                  placeholder="email@exemplo.com"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.email || ""}
                  invalid={validation.touched.email && !!validation.errors.email}
                />
                {validation.touched.email && validation.errors.email && (
                  <FormFeedback type="invalid">{validation.errors.email}</FormFeedback>
                )}
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <Label>Fonte<span className="text-danger">*</span></Label>
                <select
                  name="source"
                  className="form-select"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.source || ""}
                >
                  <option value="">Selecione...</option>
                  {Object.entries(LEAD_SOURCE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
                {validation.touched.source && validation.errors.source && (
                  <FormFeedback type="invalid" className="d-block">
                    {validation.errors.source}
                  </FormFeedback>
                )}
              </div>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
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
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <Label>Temperatura</Label>
                <select
                  name="temperature"
                  className="form-select"
                  onChange={validation.handleChange}
                  onBlur={validation.handleBlur}
                  value={validation.values.temperature || ""}
                >
                  {Object.entries(LEAD_TEMPERATURE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </Col>
          </Row>

          {isEdit && currentLead && (
            <div className="mb-4">
              <h6 className="mb-3 fw-bold">Timeline de Progresso</h6>
              <div className="cd-timeline-container" style={{ maxHeight: "400px", overflowY: "auto" }}>
                {columns.map((column) => {
                  const isCurrentStage = column.id === currentLead.stage
                  const columnColor = column.color

                  return (
                    <div key={column.id}>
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
                          <h6 className="mb-0 fw-bold" style={{ color: columnColor }}>
                            {column.name}
                            {isCurrentStage && (
                              <Badge color="primary" className="ms-2" pill>
                                Atual
                              </Badge>
                            )}
                          </h6>
                        </div>
                      </div>

                      {column.substeps && column.substeps.length > 0 && (
                        <div className="ms-3 mb-4" style={{ borderLeft: `2px solid ${columnColor}20`, paddingLeft: "20px" }}>
                          {column.substeps.map((step) => {
                            const isCompleted = (currentLead.substatus || []).includes(step.id)

                            return (
                              <div key={step.id} className="position-relative mb-3">
                                <div
                                  style={{
                                    position: "absolute",
                                    left: "-31px",
                                    top: "0",
                                    width: "20px",
                                    height: "20px",
                                    borderRadius: "50%",
                                    backgroundColor: isCompleted ? columnColor : "#e0e0e0",
                                    border: "3px solid white",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    zIndex: 1
                                  }}
                                >
                                  {isCompleted && (
                                    <i className="mdi mdi-check" style={{ color: "white", fontSize: "10px" }}></i>
                                  )}
                                </div>

                                <div className="card border-0 shadow-sm">
                                  <div className="card-body p-3">
                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                      <div className="flex-grow-1">
                                        <h6 className="mb-1 font-size-13">
                                          <i className={`${step.icon} me-2`} style={{ color: columnColor }}></i>
                                          {step.label}
                                        </h6>
                                        {isCompleted && (
                                          <small className="text-muted d-block">
                                            <i className="mdi mdi-clock-outline me-1"></i>
                                            {formatRelativeDate(currentLead.updatedAt)}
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
                                          onClick={(e) => {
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

                                    {noteStep === step.id && (
                                      <div className="mt-2">
                                        <textarea
                                          className="form-control form-control-sm"
                                          rows="2"
                                          placeholder="Digite sua observação..."
                                          value={noteText}
                                          onChange={(e) => setNoteText(e.target.value)}
                                          autoFocus
                                        />
                                        <div className="mt-2 d-flex gap-2">
                                          <button
                                            type="button"
                                            className="btn btn-sm btn-primary"
                                            onClick={(e) => {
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
                                            onClick={(e) => {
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

                                    {currentLead.stepNotes && currentLead.stepNotes[step.id] && currentLead.stepNotes[step.id].length > 0 && (
                                      <div className="mt-3 pt-3 border-top">
                                        <small className="text-muted fw-bold d-block mb-2">Observações:</small>
                                        {currentLead.stepNotes[step.id].map((note) => (
                                          <div key={note.id} className="mb-2">
                                            {editingNote?.noteId === note.id ? (
                                              <div className="p-2 border rounded">
                                                <textarea
                                                  className="form-control form-control-sm mb-2"
                                                  rows="2"
                                                  value={noteText}
                                                  onChange={(e) => setNoteText(e.target.value)}
                                                  autoFocus
                                                />
                                                <div className="d-flex gap-2">
                                                  <button
                                                    type="button"
                                                    className="btn btn-sm btn-primary"
                                                    onClick={(e) => {
                                                      e.preventDefault()
                                                      e.stopPropagation()
                                                      handleEditNote(step.id, note.id, noteText)
                                                    }}
                                                  >
                                                    <i className="mdi mdi-check me-1"></i>
                                                    Salvar
                                                  </button>
                                                  <button
                                                    type="button"
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={(e) => {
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
                                              <div className="p-2 bg-light rounded position-relative">
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                  <p className="mb-0 small flex-grow-1 pe-2">{note.text}</p>
                                                  <div className="d-flex gap-1 flex-shrink-0">
                                                    <button
                                                      type="button"
                                                      className="btn btn-sm btn-outline-primary"
                                                      style={{ padding: "2px 6px" }}
                                                      onClick={(e) => {
                                                        e.preventDefault()
                                                        e.stopPropagation()
                                                        setEditingNote({ stepId: step.id, noteId: note.id })
                                                        setNoteText(note.text)
                                                      }}
                                                      title="Editar observação"
                                                    >
                                                      <i className="mdi mdi-pencil font-size-14"></i>
                                                    </button>
                                                    <button
                                                      type="button"
                                                      className="btn btn-sm btn-outline-danger"
                                                      style={{ padding: "2px 6px" }}
                                                      onClick={(e) => {
                                                        e.preventDefault()
                                                        e.stopPropagation()
                                                        handleRequestDeleteNote(step.id, note.id)
                                                      }}
                                                      title="Excluir observação"
                                                    >
                                                      <i className="mdi mdi-delete font-size-14"></i>
                                                    </button>
                                                  </div>
                                                </div>
                                                <small className="text-muted">
                                                  <i className="mdi mdi-account-circle me-1"></i>
                                                  {note.userName} • {formatRelativeDate(note.date)}
                                                  {note.editedAt && " • editado"}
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
            <Button type="button" color="secondary" onClick={toggle} className="me-2">
              Cancelar
            </Button>
            <Button type="submit" color="primary" disabled={saving}>
              {saving ? "Salvando..." : (isEdit ? "Atualizar" : "Criar Lead")}
            </Button>
          </div>
        </Form>
      </ModalBody>
    </Modal>

    <ConfirmDeleteModal
      isOpen={confirmDelete.isOpen}
      title="Excluir Lead"
      message={`Tem certeza que deseja excluir o lead "${confirmDelete.leadName}"? Esta ação não pode ser desfeita.`}
      confirmText="Excluir"
      onConfirm={onConfirmDeleteLead}
      onCancel={onCancelDeleteLead}
      loading={saving}
    />

    <ConfirmDeleteModal
      isOpen={confirmDeleteNote.isOpen}
      title="Excluir Observação"
      message="Tem certeza que deseja excluir esta observação? Esta ação não pode ser desfeita."
      confirmText="Excluir"
      onConfirm={onConfirmDeleteNote}
      onCancel={onCancelDeleteNote}
    />
  </>
)

export default KanbanComercialModals
