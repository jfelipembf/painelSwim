import React, { useCallback, useEffect, useMemo, useState } from "react"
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
import { toast } from "react-toastify"

import { useActivities } from "../../../contexts"
import { DEFAULT_EVALUATION_LEVELS } from "../../../constants/evaluationLevels"

const toStr = (value) => (value === undefined || value === null ? "" : String(value))

const normalizeObjectives = (rawList) => {
  const list = Array.isArray(rawList) ? rawList : []
  return list
    .filter(Boolean)
    .map((objective) => {
      const objectiveId = toStr(
        objective.id
        ?? objective.uid
        ?? objective.key
        ?? objective.slug
        ?? objective.identifier
        ?? objective.name
      )

      const topics = (objective.topics || objective.activityTopics || [])
        .filter(Boolean)
        .map((topic) => ({
          id: toStr(
            topic.id
            ?? topic.uid
            ?? topic.key
            ?? topic.slug
            ?? topic.identifier
            ?? `${objectiveId}-${topic.name || topic.title}`
          ),
          name: topic.name || topic.title || "Tópico",
        }))

      return {
        id: objectiveId,
        name: objective.name || objective.title || "Objetivo",
        topics,
      }
    })
}

const mergeObjectiveBuckets = (...buckets) => {
  const objectiveMap = new Map()

  buckets.forEach((bucket) => {
    bucket.forEach((objective) => {
      if (!objective?.id) return
      const existing = objectiveMap.get(objective.id)
      if (!existing) {
        objectiveMap.set(objective.id, { ...objective, topics: [...objective.topics] })
        return
      }
      const topicMap = new Map(existing.topics.map((topic) => [topic.id, topic]))
      objective.topics.forEach((topic) => {
        if (!topic?.id || topicMap.has(topic.id)) return
        topicMap.set(topic.id, topic)
      })
      existing.topics = Array.from(topicMap.values())
    })
  })

  return Array.from(objectiveMap.values())
}

const GradeEventModal = ({
  isOpen,
  toggle,
  event = null,
  onSave,
  isSaving = false,
}) => {
  const { activities } = useActivities()

  const dynamicEvaluationLevels = DEFAULT_EVALUATION_LEVELS
  const levelsLoading = false
  const defaultLevelId = "level-na"

  const activityId = useMemo(() => (
    event?.activityId
    || event?.activitySnapshot?.id
    || event?.scheduleSnapshot?.activityId
  ), [event])

  const activityFromContext = useMemo(() => {
    if (!activityId || !Array.isArray(activities)) return null
    return activities.find((item) => String(item.id) === String(activityId)) || null
  }, [activities, activityId])

  const activityColor = event?.activityColor
    || event?.activitySnapshot?.color
    || event?.scheduleSnapshot?.color
    || activityFromContext?.color
    || activityFromContext?.accentColor
    || null

  const accentColor = activityColor || event?.accentColor || null
  const accentVariant = event?.accent || "primary"
  const accentClass = `bg-${accentVariant}`
  const accentStyle = accentColor
    ? { background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}CC 100%)` }
    : {}

  const objectives = useMemo(() => {
    const fromEvent = normalizeObjectives(event?.objectives ?? event?.activityObjectives ?? [])
    const fromSnapshot = normalizeObjectives(event?.activitySnapshot?.objectives ?? event?.scheduleSnapshot?.activityObjectives ?? [])
    const fromContext = normalizeObjectives(activityFromContext?.objectives ?? [])
    return mergeObjectiveBuckets(fromEvent, fromSnapshot, fromContext)
  }, [activityFromContext, event])

  const students = useMemo(
    () => (event?.students || []).map((student, idx) => ({
      id: toStr(student.id || student.studentId || student.enrollmentId || idx),
      enrollmentId: toStr(student.enrollmentId || student.enrollment?.id || student.id || idx),
      name: student.name || student.studentName || student.fullName || "Aluno",
      stage: student.stage || student.level || "",
      avatar: student.avatar || student.photoUrl || "",
      lastEvaluations: student.lastEvaluations || {},
      enrollment: student.enrollment || null,
    })),
    [event]
  )

  const capacityLabel = useMemo(() => {
    const c = event?.capacity
    if (!c || typeof c.filled !== "number" || typeof c.total !== "number") return null
    return `${c.filled}/${c.total}`
  }, [event])

  const [selectedObjective, setSelectedObjective] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("")
  const [evaluations, setEvaluations] = useState({})
  const [draftEvaluations, setDraftEvaluations] = useState({})

  const currentTopicKey = useMemo(() => (selectedTopic ? selectedTopic : "__default__"), [selectedTopic])

  useEffect(() => {
    if (!event || objectives.length === 0) {
      setSelectedObjective("")
      setSelectedTopic("")
      setEvaluations({})
      setDraftEvaluations({})
      return
    }

    const defaultObjectiveId = objectives[0]?.id || ""
    const defaultTopicId = objectives[0]?.topics?.[0]?.id || ""

    setSelectedObjective(defaultObjectiveId)
    setSelectedTopic(defaultTopicId)
    setEvaluations({})
    setDraftEvaluations({})
  }, [event, objectives])

  useEffect(() => {
    if (!selectedObjective) return
    const topicKey = currentTopicKey
    const stored = draftEvaluations[selectedObjective]?.[topicKey]
    if (stored) {
      setEvaluations({ ...stored })
      return
    }

    const mapped = {}
    students.forEach((student) => {
      if (!student?.id) return
      const last = student.lastEvaluations?.[selectedObjective]?.[topicKey]
        || student.lastEvaluations?.[selectedObjective]?.__default__
      mapped[student.id] = last?.levelId || defaultLevelId
    })

    setEvaluations(mapped)
    setDraftEvaluations((prev) => {
      const objectiveDraft = prev[selectedObjective] || {}
      if (objectiveDraft[topicKey]) return prev
      return {
        ...prev,
        [selectedObjective]: {
          ...objectiveDraft,
          [topicKey]: mapped,
        },
      }
    })
  }, [currentTopicKey, selectedObjective, students, defaultLevelId, draftEvaluations])

  const handleObjectiveChange = (value) => {
    const newObjectiveId = toStr(value)
    setSelectedObjective(newObjectiveId)
    const firstTopic = objectives.find((objective) => objective.id === newObjectiveId)?.topics?.[0]
    setSelectedTopic(firstTopic ? firstTopic.id : "")
  }

  const handleTopicChange = (value) => setSelectedTopic(toStr(value))

  const handleEvaluationChange = (studentId, value) => {
    if (!selectedObjective) return
    const topicKey = currentTopicKey
    setEvaluations((prev) => {
      const next = { ...prev, [studentId]: toStr(value) }
      setDraftEvaluations((draft) => ({
        ...draft,
        [selectedObjective]: {
          ...(draft[selectedObjective] || {}),
          [topicKey]: next,
        },
      }))
      return next
    })
  }

  const topicsForObjective = useMemo(() => (
    objectives.find((objective) => objective.id === selectedObjective)?.topics || []
  ), [objectives, selectedObjective])

  const selectedObjectiveData = useMemo(
    () => objectives.find((objective) => objective.id === selectedObjective) || null,
    [objectives, selectedObjective]
  )

  const selectedTopicData = useMemo(
    () => topicsForObjective.find((topic) => topic.id === selectedTopic) || null,
    [topicsForObjective, selectedTopic]
  )

  const activeObjectiveIndex = useMemo(
    () => objectives.findIndex((objective) => objective.id === selectedObjective),
    [objectives, selectedObjective]
  )

  const totalObjectives = objectives.length
  const activeObjectiveNumber = activeObjectiveIndex >= 0 ? activeObjectiveIndex + 1 : 0

  const activeTopicIndex = useMemo(
    () => topicsForObjective.findIndex((topic) => topic.id === selectedTopic),
    [topicsForObjective, selectedTopic]
  )
  const activeTopicNumber = activeTopicIndex >= 0 ? activeTopicIndex + 1 : 0

  const nextStep = useMemo(() => {
    if (activeObjectiveIndex === -1 || objectives.length === 0) return null
    const currentObjective = objectives[activeObjectiveIndex]
    const currentTopics = currentObjective?.topics || []
    const currentTopicIndex = currentTopics.findIndex((topic) => topic.id === selectedTopic)

    if (currentTopics.length > 0 && currentTopicIndex >= 0 && currentTopicIndex < currentTopics.length - 1) {
      const nextTopic = currentTopics[currentTopicIndex + 1]
      return {
        objectiveId: currentObjective.id,
        topicId: nextTopic.id,
      }
    }

    for (let i = activeObjectiveIndex + 1; i < objectives.length; i += 1) {
      const candidate = objectives[i]
      if (!candidate) continue
      const firstTopic = candidate.topics?.[0]
      if (firstTopic) {
        return {
          objectiveId: candidate.id,
          topicId: firstTopic.id,
        }
      }
      // Objetivo sem tópicos explícitos
      if (!candidate.topics || candidate.topics.length === 0) {
        return {
          objectiveId: candidate.id,
          topicId: "",
        }
      }
    }

    return null
  }, [activeObjectiveIndex, objectives, selectedTopic])

  const handleNextStep = useCallback(() => {
    if (!selectedObjective) return
    if (!nextStep) {
      toast.info("Não há mais tópicos para avaliar. Clique em Salvar para concluir.")
      return
    }
    setSelectedObjective(nextStep.objectiveId)
    setSelectedTopic(nextStep.topicId || "")
  }, [nextStep, selectedObjective])

  const buildEntriesFromDraft = useCallback((draft) => {
    const entries = []
    Object.entries(draft || {}).forEach(([objectiveId, topicsMap]) => {
      Object.entries(topicsMap || {}).forEach(([topicKey, studentMap]) => {
        if (!studentMap || typeof studentMap !== "object") return
        const objective = objectives.find((item) => item.id === objectiveId) || null
        const topic = objective?.topics?.find((item) => item.id === topicKey) || null
        entries.push({
          objectiveId,
          topicKey,
          topicId: topic?.id || (topicKey !== "__default__" ? topicKey : null),
          objective: objective ? { id: objective.id, name: objective.name } : null,
          topic: topic ? { id: topic.id, key: topic.id, name: topic.name } : null,
          evaluations: studentMap,
        })
      })
    })
    return entries
  }, [objectives])

  const handleSaveClick = () => {
    if (typeof onSave !== "function") {
      toggle()
      return
    }

    const mergedDraft = selectedObjective
      ? {
        ...draftEvaluations,
        [selectedObjective]: {
          ...(draftEvaluations[selectedObjective] || {}),
          [currentTopicKey]: { ...evaluations },
        },
      }
      : draftEvaluations

    setDraftEvaluations(mergedDraft)

    const entries = buildEntriesFromDraft(mergedDraft)
    if (!entries.length) {
      toast.info("Nenhuma avaliação para salvar.")
      return
    }

    onSave({
      entries,
      levels: dynamicEvaluationLevels,
      students,
      event,
    })
  }

  const displayTitle = useMemo(() => {
    const activityName = (event?.activityName
      || event?.activitySnapshot?.name
      || activityFromContext?.name
      || "").trim()
    const title = (event?.title || "").trim()
    return activityName || title || "Turma"
  }, [activityFromContext, event])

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
                    disabled={!topicsForObjective.length}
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
                    disabled={!nextStep}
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
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="text-center text-muted py-4">
                      Nenhum aluno matriculado nesta turma.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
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
                          </div>
                        </div>
                      </td>
                      <td className="text-end" style={{ minWidth: "220px" }}>
                        <Input
                          type="select"
                          value={evaluations[student.id] || defaultLevelId}
                          onChange={(ev) => handleEvaluationChange(student.id, ev.target.value)}
                          disabled={levelsLoading || dynamicEvaluationLevels.length === 0}
                        >
                          {dynamicEvaluationLevels.map((level) => (
                            <option key={level.value || level.id} value={level.value || level.id}>
                              {level.label}
                            </option>
                          ))}
                        </Input>
                      </td>
                    </tr>
                  ))
                )}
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
  event: PropTypes.object,
  onSave: PropTypes.func,
  isSaving: PropTypes.bool,
}

export default GradeEventModal
