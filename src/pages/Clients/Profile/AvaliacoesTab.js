// src/pages/Clients/Profile/AvaliacoesTab.js
import React, { Fragment, useMemo, useState, useEffect } from "react"
import {
  CardTitle,
  Button,
  Badge,
  Row,
  Col,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
} from "reactstrap"

import { useEvaluationsSummary } from "../../../modules/evaluations"
import {
  DEFAULT_EVALUATION_LEVELS,
  buildEvaluationLevelsMap,
} from "../../../constants/evaluationLevels"
import EvaluationChart from "./chart/EvaluationChart"

const WINDOW_SIZE = 3

const AvaliacoesTab = ({ clienteId }) => {
  const [expandedActivities, setExpandedActivities] = useState({})
  const [startIndex, setStartIndex] = useState(0)
  const [chartOpen, setChartOpen] = useState(false)
  const [chartTopic, setChartTopic] = useState(null)

  const { evaluations, summary: activitiesSummary, loading } = useEvaluationsSummary({ clientId: clienteId })

  const levelsMap = useMemo(() => buildEvaluationLevelsMap(DEFAULT_EVALUATION_LEVELS), [])

  const getLevelBadge = (levelId) => {
    const level = levelsMap[levelId]
    const score = level?.score ?? 0
    const colorByScore = {
      0: "secondary",
      1: "warning",
      2: "info",
      3: "primary",
      4: "success",
    }
    return {
      label: level?.label || "Não avaliado",
      color: colorByScore[score] || "secondary",
      score,
    }
  }

  const allDates = useMemo(() => {
    const dates = new Set()
    evaluations.forEach((evaluation) => {
      const date = evaluation?.evaluatedAt instanceof Date
        ? evaluation.evaluatedAt.toISOString()
        : (evaluation?.evaluatedAt || null)
      if (date) dates.add(date)
    })
    return Array.from(dates).sort((a, b) => new Date(a) - new Date(b))
  }, [evaluations])

  useEffect(() => {
    const initialIndex = Math.max(0, allDates.length - WINDOW_SIZE)
    setStartIndex(initialIndex)
  }, [allDates.length])

  const endIndex = Math.min(startIndex + WINDOW_SIZE, allDates.length)
  const visibleDates = allDates.slice(startIndex, endIndex)

  const canPrev = startIndex > 0
  const canNext = endIndex < allDates.length

  const handlePrevDates = () => setStartIndex((prev) => Math.max(0, prev - 1))
  const handleNextDates = () => setStartIndex((prev) => Math.min(allDates.length - WINDOW_SIZE, prev + 1))

  const formatDateMeta = (iso) => {
    const date = new Date(iso)
    return {
      day: date.getDate().toString().padStart(2, "0"),
      month: date.toLocaleDateString("pt-BR", { month: "short" }),
      year: date.getFullYear(),
      display: date.toLocaleDateString("pt-BR"),
    }
  }

  const toggleActivity = (activityId) => {
    setExpandedActivities((prev) => ({
      ...prev,
      [activityId]: !prev[activityId],
    }))
  }

  const handleOpenChart = (topic) => {
    setChartTopic(topic)
    setChartOpen(true)
  }

  const handleCloseChart = () => setChartOpen(false)

  const resolveHistoryMap = (topic) => {
    if (!topic || !Array.isArray(topic.history)) return {}
    return topic.history.reduce((acc, entry) => {
      if (!entry?.evaluatedAt) return acc
      const key = entry.evaluatedAt instanceof Date
        ? entry.evaluatedAt.toISOString()
        : new Date(entry.evaluatedAt).toISOString()
      acc[key] = entry
      return acc
    }, {})
  }

  return (
    <>
      <div className="bg-transparent border-0">
        <div className="p-0">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <CardTitle tag="h5" className="mb-0">
              Avaliações do Cliente #{clienteId}
            </CardTitle>
            <div className="d-flex align-items-center gap-2">
              <Button color="light" size="sm" onClick={handlePrevDates} disabled={!canPrev} title="Datas anteriores">
                <i className="mdi mdi-chevron-left" />
              </Button>
              <span className="text-muted small">
                {visibleDates.length} / {allDates.length} datas
              </span>
              <Button color="light" size="sm" onClick={handleNextDates} disabled={!canNext} title="Datas seguintes">
                <i className="mdi mdi-chevron-right" />
              </Button>
            </div>
          </div>

          <div className="table-responsive">
            <Table bordered hover responsive className="mb-0">
              <thead className="table-light">
                <tr>
                  <th style={{ width: "280px" }}>Atividade / Objetivo / Tópico</th>
                  {visibleDates.map((isoDate) => {
                    const meta = formatDateMeta(isoDate)
                    return (
                      <th key={isoDate} className="text-center" style={{ width: "120px", minWidth: "110px" }}>
                        <div className="d-flex flex-column align-items-center">
                          <div className="fw-semibold">{meta.day}/{meta.month}</div>
                          <small className="text-muted">{meta.year}</small>
                        </div>
                      </th>
                    )
                  })}
                  <th style={{ width: "80px" }} className="text-center">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={visibleDates.length + 2} className="text-center text-muted py-4">
                      Carregando avaliações...
                    </td>
                  </tr>
                ) : activitiesSummary.length === 0 ? (
                  <tr>
                    <td colSpan={visibleDates.length + 2} className="text-center text-muted py-4">
                      Nenhuma avaliação encontrada.
                    </td>
                  </tr>
                ) : (
                  activitiesSummary.map((activity) => (
                    <Fragment key={activity.activityId}>
                      <tr className="table-primary">
                        <td colSpan={visibleDates.length + 2} className="p-3">
                          <div className="d-flex align-items-center">
                            <Button
                              color="link"
                              size="sm"
                              className="p-0 me-2"
                              onClick={() => toggleActivity(activity.activityId)}
                              title={expandedActivities[activity.activityId] ? "Recolher" : "Expandir"}
                            >
                              <i className={`mdi ${expandedActivities[activity.activityId] ? "mdi-chevron-down" : "mdi-chevron-right"}`} />
                            </Button>
                            <strong>{activity.activityName || "Atividade"}</strong>
                          </div>
                        </td>
                      </tr>

                      {expandedActivities[activity.activityId] && activity.objectives.map((objective) => (
                        <Fragment key={objective.objectiveId}>
                          <tr className="table-light">
                            <td colSpan={visibleDates.length + 2} className="p-3">
                              <em className="ps-4">{objective.objectiveName || "Objetivo"}</em>
                            </td>
                          </tr>

                          {objective.topics.map((topic) => {
                            const historyMap = resolveHistoryMap(topic)
                            return (
                              <tr key={topic.topicKey}>
                                <td className="p-3 text-muted">
                                  <span className="ps-5">• {topic.topicName || "Tópico"}</span>
                                </td>
                                {visibleDates.map((isoDate) => {
                                  const history = historyMap[isoDate]
                                  const badge = history ? getLevelBadge(history.levelId) : getLevelBadge("level-na")
                                  return (
                                    <td key={isoDate} className="p-2 text-center align-middle">
                                      <Badge
                                        color={badge.color}
                                        className="px-2 py-1"
                                        style={{ fontSize: "0.75rem", minWidth: "80px" }}
                                      >
                                        {badge.label}
                                      </Badge>
                                      <small className="d-block text-muted">
                                        {history?.evaluatedAt
                                          ? new Date(history.evaluatedAt).toLocaleDateString("pt-BR")
                                          : "—"}
                                      </small>
                                    </td>
                                  )
                                })}
                                <td className="text-center align-middle">
                                  <Button
                                    color="link"
                                    size="sm"
                                    onClick={() => handleOpenChart({
                                      topicName: topic.topicName,
                                      history: topic.history,
                                    })}
                                  >
                                    <i className="mdi mdi-chart-line" />
                                  </Button>
                                </td>
                              </tr>
                            )
                          })}
                        </Fragment>
                      ))}
                    </Fragment>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        </div>
      </div>

      <Modal isOpen={chartOpen} toggle={handleCloseChart} size="lg" centered>
        <ModalHeader toggle={handleCloseChart}>Histórico do tópico</ModalHeader>
        <ModalBody className="pt-0">
          <EvaluationChart chartTopico={chartTopic} levels={DEFAULT_EVALUATION_LEVELS} />
        </ModalBody>
      </Modal>
    </>
  )
}

export default AvaliacoesTab
