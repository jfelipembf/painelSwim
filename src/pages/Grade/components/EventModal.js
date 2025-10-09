import React, { useState } from "react"
import PropTypes from "prop-types"
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Spinner,
  Table,
  Input,
  Row,
  Col,
  FormGroup,
  Label,
  Alert,
} from "reactstrap"

import { useGradeEventModalLogic } from "../../../hooks/grade/useGradeEventModalLogic"
import WhatsAppMessageCard from "../../../components/Grade/WhatsAppMessageCard"

const GradeEventModal = ({
  isOpen,
  toggle,
  event = null,
  onSave,
  isSaving = false,
}) => {
  const [previewStudentId, setPreviewStudentId] = useState(null)
  const {
    accentClass,
    accentStyle,
    capacityLabel,
    displayTitle,
    objectives,
    selectedObjective,
    handleObjectiveChange,
    topicsForObjective,
    selectedTopic,
    handleTopicChange,
    nextStep,
    handleNextStep,
    totalObjectives,
    activeObjectiveNumber,
    activeTopicNumber,
    selectedObjectiveData,
    displayStudents,
    evaluations,
    handleEvaluationChange,
    dynamicEvaluationLevels,
    defaultLevelId,
    levelsLoading,
    handleSaveClick,
    getStudentLastEvaluationLabel,
    evaluationAccess,
    nextEvaluationPeriod,
    whatsAppQueue,
    sendingWhatsApp,
    handleSendEvaluationWhatsApp,
  } = useGradeEventModalLogic({ event, isOpen, onSave, toggle })

  const previewEntry = previewStudentId ? whatsAppQueue[previewStudentId] : null
  const previewStudentName = previewStudentId
    ? displayStudents.find((student) => student.id === previewStudentId)?.name || "Aluno"
    : null

  const evaluationBlocked = !evaluationAccess?.allowed
  const nextPeriodMessage = nextEvaluationPeriod
    ? `Próximo período: ${new Date(nextEvaluationPeriod.startDate).toLocaleDateString("pt-BR")} a ${new Date(nextEvaluationPeriod.endDate).toLocaleDateString("pt-BR")}.`
    : "Nenhum próximo período configurado."

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg" centered contentClassName="grade-event-modal">
      <ModalHeader toggle={toggle} className="border-0 pb-0">
        <div className="grade-event-modal__head">
          <div className={`grade-event-modal__accent ${accentClass}`} style={accentStyle} />
          <div className="grade-event-modal__head-content">
            <h4 className="grade-event-modal__title mb-1">{displayTitle}</h4>
            <div className="grade-event-modal__meta">
              {event?.time && (
                <span className="meta-item">
                  <i className="mdi mdi-clock-outline" />
                  {event.time}
                </span>
              )}
              {capacityLabel && (
                <span className="meta-item">
                  <i className="mdi mdi-account-group-outline" />
                  {capacityLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </ModalHeader>
      <ModalBody>
        {event && (
          <>
            {evaluationBlocked ? (
              <Alert color="warning" fade={false} className="mb-3">
                <div className="fw-semibold">Avaliação indisponível</div>
                <div>{evaluationAccess?.reason || "Esta turma está fora do período de avaliação configurado."}</div>
                <div className="mt-2 text-muted small">{nextPeriodMessage}</div>
              </Alert>
            ) : null}
            <Row className="g-3 mb-4">
              <Col md={6}>
                <div className="mb-3">
                  <Label className="form-label fw-semibold">Professor</Label>
                  <p className="mb-0">{event.teacher || "Não informado"}</p>
                </div>
              </Col>
              <Col md={6}>
                <div className="mb-3">
                  <Label className="form-label fw-semibold">Área/Local</Label>
                  <p className="mb-0">{event.areaName || event.location || "Não informado"}</p>
                </div>
              </Col>
              <Col md={6}>
                <div className="mb-3">
                  <Label className="form-label fw-semibold">Horário</Label>
                  <p className="mb-0">{event.time || "Não informado"}</p>
                </div>
              </Col>
              <Col md={6}>
                <div className="mb-3">
                  <Label className="form-label fw-semibold">Capacidade</Label>
                  <p className="mb-0">{capacityLabel || "Não informado"}</p>
                </div>
              </Col>
            </Row>

            <Row className="g-3 mb-3 align-items-center">
              <Col md={5}>
                <FormGroup>
                  <Label htmlFor="eventObjective">Objetivo</Label>
                  <Input
                    id="eventObjective"
                    type="select"
                    value={selectedObjective}
                    onChange={(ev) => handleObjectiveChange(ev.target.value)}
                    disabled={evaluationBlocked}
                  >
                    {objectives.length === 0 && <option value="">Sem objetivos cadastrados</option>}
                    {objectives.map((objective) => (
                      <option key={objective.id} value={objective.id}>{objective.name}</option>
                    ))}
                  </Input>
                </FormGroup>
              </Col>
              <Col md={4}>
                <FormGroup>
                  <Label htmlFor="eventTopic">Tópico</Label>
                  <Input
                    id="eventTopic"
                    type="select"
                    value={selectedTopic}
                    onChange={(ev) => handleTopicChange(ev.target.value)}
                    disabled={!topicsForObjective.length || evaluationBlocked}
                  >
                    {topicsForObjective.length === 0 && <option value="">Sem tópicos disponíveis</option>}
                    {topicsForObjective.map((topic) => (
                      <option key={topic.id} value={topic.id}>{topic.name}</option>
                    ))}
                  </Input>
                </FormGroup>
              </Col>
              <Col md={3}>
                <FormGroup className="mb-0">
                  <Label className="form-label fw-semibold opacity-0">Avançar</Label>
                  <Button
                    color={nextStep ? "primary" : "secondary"}
                    onClick={handleNextStep}
                    disabled={!nextStep || evaluationBlocked}
                    className="w-100"
                  >
                    {nextStep ? "Próximo tópico" : "Sem próximos tópicos"}
                  </Button>
                </FormGroup>
              </Col>
            </Row>

            <div className="d-flex justify-content-between align-items-center bg-light rounded px-3 py-2 mb-3">
              <div>
                <span className="badge bg-primary me-2">
                  Objetivo {activeObjectiveNumber || 0}/{totalObjectives || 0}
                </span>
                <span className="fw-semibold">{selectedObjectiveData?.name || "Selecione um objetivo"}</span>
              </div>
              <div className="text-muted small">
                {topicsForObjective.length > 0
                  ? `Tópico ${activeTopicNumber || 0}/${topicsForObjective.length}`
                  : "Objetivo sem tópicos"}
              </div>
            </div>

            <Table responsive className="align-middle">
              <thead className="table-light">
                <tr>
                  <th style={{ width: "55%" }}>Aluno</th>
                  <th className="text-end" style={{ width: "45%" }}>Avaliação</th>
                </tr>
              </thead>
              <tbody>
                {displayStudents.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="text-center text-muted py-4">
                      Nenhum aluno matriculado nesta turma.
                    </td>
                  </tr>
                ) : (
                  displayStudents.map((student) => {
                    const queueEntry = whatsAppQueue[student.id]
                    const isSent = queueEntry?.status === "sent"
                    const buttonColor = isSent ? "success" : queueEntry ? "primary" : "light"
                    const buttonDisabled = !queueEntry || Boolean(sendingWhatsApp[student.id])
                    const buttonTitle = isSent
                      ? "Mensagem enviada"
                      : queueEntry
                        ? "Enviar resultado pelo WhatsApp"
                        : "Salve as avaliações para liberar o envio pelo WhatsApp"

                    return (
                      <tr key={student.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <div className="grade-event-modal__student-avatar">
                            {student.avatar ? (
                              <img src={student.avatar} alt={student.name || "Aluno"} />
                            ) : (
                              <img
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(student.name || "Aluno")}&background=random&color=fff&size=42`}
                                alt={student.name || "Aluno"}
                              />
                            )}
                          </div>
                          <div className="d-flex flex-column">
                            <span className="fw-semibold">{student.name || "Aluno"}</span>
                            {student.stage && <small className="text-muted">{student.stage}</small>}
                            {(() => {
                              const lastLabel = getStudentLastEvaluationLabel(student)
                              return lastLabel ? (
                                <small className="text-muted">Última avaliação: {lastLabel}</small>
                              ) : null
                            })()}
                          </div>
                        </div>
                      </td>
                      <td className="text-end" style={{ minWidth: "260px" }}>
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          <Input
                            type="select"
                            value={evaluations[student.id] || defaultLevelId}
                            onChange={(ev) => handleEvaluationChange(student.id, ev.target.value)}
                            disabled={levelsLoading || dynamicEvaluationLevels.length === 0 || evaluationBlocked}
                          >
                            {dynamicEvaluationLevels.map((level) => (
                              <option key={level.value || level.id} value={level.value || level.id}>
                                {level.label}
                              </option>
                            ))}
                          </Input>

                          <Button
                            color="light"
                            size="sm"
                            className="d-flex align-items-center"
                            disabled={!queueEntry}
                            onClick={() =>
                              setPreviewStudentId((current) =>
                                current === student.id ? null : student.id
                              )
                            }
                            title={queueEntry ? "Pré-visualizar mensagem" : "Salve as avaliações"}
                          >
                            <i className="mdi mdi-eye-outline" style={{ fontSize: "16px" }} />
                          </Button>

                          <Button
                            color={buttonColor}
                            size="sm"
                            className="d-flex align-items-center"
                            disabled={buttonDisabled}
                            onClick={() => handleSendEvaluationWhatsApp(student.id)}
                            title={buttonTitle}
                          >
                            {sendingWhatsApp[student.id] ? (
                              <Spinner size="sm" />
                            ) : (
                              <i
                                className={`mdi mdi-whatsapp${buttonDisabled ? " text-muted" : ""}`}
                                style={{ fontSize: "16px" }}
                              />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                    )
                  })
                )}
              </tbody>
            </Table>

          {previewEntry ? (
            <div className="mt-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="mb-0">Prévia da mensagem de WhatsApp</h6>
                <div>
                  <small className="text-muted me-3">Aluno: {previewStudentName}</small>
                  <Button color="link" size="sm" className="p-0" onClick={() => setPreviewStudentId(null)}>
                    Fechar prévia
                  </Button>
                </div>
              </div>
              <WhatsAppMessageCard structure={previewEntry.structure} message={previewEntry.message} />
            </div>
          ) : null}
        </>
      )}
    </ModalBody>
      <ModalFooter>
        <Button color="light" onClick={toggle}>
          Fechar
        </Button>
        <Button
          color="primary"
          onClick={handleSaveClick}
          disabled={isSaving || !displayStudents.length || evaluationBlocked}
        >
          {isSaving ? <Spinner size="sm" className="me-2" /> : null}
          Salvar avaliações
        </Button>
      </ModalFooter>
    </Modal>
  )
}

GradeEventModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  toggle: PropTypes.func.isRequired,
  event: PropTypes.object,
  onSave: PropTypes.func,
  isSaving: PropTypes.bool,
}

export default GradeEventModal
