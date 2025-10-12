import React, { useEffect, useMemo, useState } from "react"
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
} from "reactstrap"

// Helpers ---------------------------------------------------------------
const toStr = v => (v === undefined || v === null ? "" : String(v))

const normalizeObjectives = (rawList) => {
  const list = Array.isArray(rawList) ? rawList : []
  return list
    .filter(Boolean)
    .map((obj) => ({
      id: toStr(obj.id),
      name: obj.name || obj.title || "Objetivo",
      topics: (obj.topics || obj.activityTopics || [])
        .filter(Boolean)
        .map((t) => ({ id: toStr(t.id), name: t.name || t.title || "Tópico" })),
    }))
}

// Dados mock de níveis de avaliação (sem conexão com banco)
const mockEvaluationLevels = [
  { id: "level-1", name: "Não Satisfatório" },
  { id: "level-2", name: "Precisa Melhorar" },
  { id: "level-3", name: "Satisfatório" },
  { id: "level-4", name: "Excelente" }
]

const GradeEventModal = ({ isOpen, toggle, event, onSave, isSaving }) => {
  // Removido: const { academyId } = useAcademyContext()
  // Removido: const { levels, loading: levelsLoading } = useLevels({ autoFetch: true })

  // Usar níveis mock em vez de buscar do banco
  const dynamicEvaluationLevels = mockEvaluationLevels
  const levelsLoading = false

  // Get default level for fallback
  const defaultLevelId = "level-3" // "Satisfatório" como padrão

  // Derive accent / color (activity color has priority)
  const accentColor = event?.activityColor || event?.accentColor || null
  const accentVariant = event?.accent || "primary"
  const accentClass = `bg-${accentVariant}`
  // Usar accentColor se disponível, senão usar cores padrão baseadas no variant
  const accentStyle = accentColor ? { backgroundColor: accentColor } : {}

  // Normalize objectives from either `event.objectives` or `event.activityObjectives`
  const objectives = useMemo(() => {
    const raw = event?.objectives ?? event?.activityObjectives ?? []
    return normalizeObjectives(raw)
  }, [event])

  // Normalize students shape
  const students = useMemo(
    () =>
      (event?.students || []).map((student, idx) => ({
        id:
          toStr(student.id || student.studentId || student.enrollmentId || idx),
        name: student.name || student.studentName || student.fullName || "Aluno",
        stage: student.stage || student.level || "",
        avatar: student.avatar || student.photoUrl || "",
        lastEvaluations: student.lastEvaluations || {},
      })),
    [event]
  )

  // Times and capacity
  const capacityLabel = useMemo(() => {
    const c = event?.capacity
    if (!c || typeof c.filled !== "number" || typeof c.total !== "number") return null
    return `${c.filled}/${c.total}`
  }, [event])

  // UI selections
  const [selectedObjective, setSelectedObjective] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("")
  const [evaluations, setEvaluations] = useState({})

  // Initialize selections when event or objectives change
  useEffect(() => {
    if (!event || objectives.length === 0) {
      setSelectedObjective("")
      setSelectedTopic("")
      setEvaluations({})
      return
    }

    const defaultObjectiveId = objectives[0]?.id || ""
    const defaultTopicId = objectives[0]?.topics?.[0]?.id || ""

    setSelectedObjective(defaultObjectiveId)
    setSelectedTopic(defaultTopicId)
    setEvaluations({})
  }, [event, objectives])

  // Reset evaluations based on selected objective/topic and lastEvaluations
  useEffect(() => {
    if (!selectedObjective) return

    const topicKey = selectedTopic || "__default__"
    const mapped = {}

    students.forEach((student) => {
      if (!student?.id) return
      // Support structures like lastEvaluations[objectiveId][topicId]
      const last =
        student.lastEvaluations?.[selectedObjective]?.[topicKey] ||
        student.lastEvaluations?.[selectedObjective]?.__default__
      mapped[student.id] = last?.levelId || defaultLevelId
    })

    setEvaluations(mapped)
  }, [selectedObjective, selectedTopic, students, defaultLevelId])

  const handleObjectiveChange = (value) => {
    setSelectedObjective(toStr(value))
    const firstTopic = objectives.find((o) => o.id === toStr(value))?.topics?.[0]
    setSelectedTopic(firstTopic ? firstTopic.id : "")
  }

  const handleTopicChange = (value) => setSelectedTopic(toStr(value))

  const handleEvaluationChange = (studentId, value) => {
    setEvaluations((prev) => ({ ...prev, [studentId]: toStr(value) }))
  }

  const handleSaveClick = () => {
    if (typeof onSave === "function") {
      onSave({
        objectiveId: selectedObjective,
        topicId: selectedTopic,
        evaluations,
        students,
      })
    } else {
      toggle()
    }
  }

  const topicsForObjective = useMemo(() => {
    return objectives.find((o) => o.id === selectedObjective)?.topics || []
  }, [objectives, selectedObjective])

  // Titles — show activity name only once
  const displayTitle = useMemo(() => {
    const activityName = (event?.activityName || "").trim()
    const title = (event?.title || "").trim()
    return activityName || title || "Turma"
  }, [event])

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg" centered contentClassName="grade-event-modal">
      <ModalHeader toggle={toggle} className="border-0 pb-0">
        <div className="grade-event-modal__head">
          <div className={`grade-event-modal__accent ${accentClass}`} style={accentStyle} />
          <div className="grade-event-modal__head-content">
            <h4 className="grade-event-modal__title mb-1">
              {displayTitle}
            </h4>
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
            {/* Informações da aula */}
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
                  <p className="mb-0">
                    {capacityLabel || "Não informado"}
                  </p>
                </div>
              </Col>
            </Row>

            {/* Seletor de objetivos e tópicos */}
            <Row className="g-3 mb-4 align-items-end">
              <Col md={6}>
                <FormGroup>
                  <Label htmlFor="eventObjective">Objetivo</Label>
                  <Input
                    id="eventObjective"
                    type="select"
                    value={selectedObjective}
                    onChange={(ev) => handleObjectiveChange(ev.target.value)}
                  >
                    {objectives.length === 0 && (
                      <option value="">Sem objetivos cadastrados</option>
                    )}
                    {objectives.map((objective) => (
                      <option key={objective.id} value={objective.id}>
                        {objective.name}
                      </option>
                    ))}
                  </Input>
                </FormGroup>
              </Col>
              <Col md={6}>
                <FormGroup>
                  <Label htmlFor="eventTopic">Tópico</Label>
                  <Input
                    id="eventTopic"
                    type="select"
                    value={selectedTopic}
                    onChange={(ev) => handleTopicChange(ev.target.value)}
                    disabled={!topicsForObjective.length}
                  >
                    {topicsForObjective.length === 0 && (
                      <option value="">Sem tópicos disponíveis</option>
                    )}
                    {topicsForObjective.map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.name}
                      </option>
                    ))}
                  </Input>
                </FormGroup>
              </Col>
            </Row>

            <Table responsive className="align-middle">
              <thead className="table-light">
                <tr>
                  <th>Aluno</th>
                  <th className="text-end">Avaliação</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 && (
                  <tr>
                    <td colSpan={2} className="text-center text-muted py-4">
                      Nenhum aluno matriculado nesta turma.
                    </td>
                  </tr>
                )}
                {students.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div className="grade-event-modal__student-avatar">
                          {student.avatar ? (
                            <img src={student.avatar} alt={student.name} />
                          ) : (
                            <img
                              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random&color=fff&size=42`}
                              alt={student.name}
                              onError={(e) => {
                                e.target.src = `https://ui-avatars.com/api/?name=${student.name.charAt(0)}&background=6c757d&color=fff&size=42`
                              }}
                            />
                          )}
                        </div>
                        <div className="d-flex flex-column">
                          <span className="fw-semibold">{student.name}</span>
                          {student.stage && (
                            <small className="text-muted">{student.stage}</small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-end" style={{ minWidth: "200px" }}>
                      <Input
                        type="select"
                        value={evaluations[student.id] || defaultLevelId}
                        onChange={(ev) => handleEvaluationChange(student.id, ev.target.value)}
                        disabled={levelsLoading || dynamicEvaluationLevels.length === 0}
                      >
                        {dynamicEvaluationLevels.map((level) => (
                          <option key={level.value} value={level.value}>
                            {level.label}
                          </option>
                        ))}
                      </Input>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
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
          disabled={isSaving || !students.length}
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
  event: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    activityName: PropTypes.string,
    time: PropTypes.string,
    teacher: PropTypes.string,
    areaName: PropTypes.string,
    accent: PropTypes.string,
    accentColor: PropTypes.string,
    activityColor: PropTypes.string,
    capacity: PropTypes.shape({ filled: PropTypes.number, total: PropTypes.number }),
    objectives: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        name: PropTypes.string.isRequired,
        topics: PropTypes.arrayOf(
          PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
            name: PropTypes.string.isRequired,
          })
        ),
      })
    ),
    activityObjectives: PropTypes.array,
    students: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        studentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        enrollmentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
        studentName: PropTypes.string,
        fullName: PropTypes.string,
        stage: PropTypes.string,
        level: PropTypes.string,
        avatar: PropTypes.string,
        photoUrl: PropTypes.string,
        lastEvaluations: PropTypes.object,
      })
    ),
  }),
  onSave: PropTypes.func,
  isSaving: PropTypes.bool,
}

GradeEventModal.defaultProps = {
  event: null,
  onSave: undefined,
  isSaving: false,
}

export default GradeEventModal
