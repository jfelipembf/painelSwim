// src/pages/Clients/Profile/AvaliacoesTab.js
import React, { Fragment, useEffect, useMemo, useState } from "react"
import {
  CardTitle,
  Button,
  Badge,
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

const colorByScore = {
  0: "secondary",
  1: "warning",
  2: "info",
  3: "primary",
  4: "success",
}

const AvaliacoesTab = ({ clienteId }) => {
  const [expandedActivities, setExpandedActivities] = useState({})
  const [chartOpen, setChartOpen] = useState(false)
  const [chartTopic, setChartTopic] = useState(null)

  const { summary: activitiesSummary, loading } = useEvaluationsSummary({ clientId: clienteId })

  const levelsMap = useMemo(() => buildEvaluationLevelsMap(DEFAULT_EVALUATION_LEVELS), [])

  useEffect(() => {
    setExpandedActivities((prev) => {
      const next = { ...prev }
      activitiesSummary.forEach((activity) => {
        const key = activity.activityId || "sem-atividade"
        if (next[key] === undefined) next[key] = true
      })
      return next
    })
  }, [activitiesSummary])

  const resolveLevelMeta = (entry) => {
    if (!entry) return { label: "Não avaliado", color: colorByScore[0], score: 0 }
    const level = levelsMap[String(entry.levelId)]
    const score = typeof entry.levelScore === "number"
      ? entry.levelScore
      : (level?.score ?? 0)
    return {
      label: entry.levelLabel || level?.label || "Não avaliado",
      color: colorByScore[score] || "secondary",
      score,
    }
  }

  const renderEvaluationCell = (entry) => {
    if (!entry) return <span className="text-muted">—</span>
    const meta = resolveLevelMeta(entry)
    return (
      <div className="d-flex flex-column align-items-start">
        <Badge color={meta.color} className="px-2 py-1 mb-1">{meta.label}</Badge>
        <small className="text-muted">
          {entry.evaluatedAt ? new Date(entry.evaluatedAt).toLocaleString("pt-BR") : "Sem data"}
        </small>
        {entry.evaluatorName ? (
          <small className="text-muted">{entry.evaluatorName}</small>
        ) : null}
      </div>
    )
  }

  const renderDelta = (latest, previous) => {
    if (!latest || !previous) return <span className="text-muted">—</span>
    const current = resolveLevelMeta(latest)
    const before = resolveLevelMeta(previous)
    const diff = (current.score ?? 0) - (before.score ?? 0)
    if (diff === 0) {
      return <span className="text-muted">0</span>
    }
    return (
      <span className={`fw-semibold ${diff > 0 ? "text-success" : "text-danger"}`}>
        <i className={`mdi ${diff > 0 ? "mdi-arrow-up-bold" : "mdi-arrow-down-bold"} me-1`} />
        {diff > 0 ? `+${diff}` : diff}
      </span>
    )
  }

  const handleToggleActivity = (activityId) => {
    const key = activityId || "sem-atividade"
    setExpandedActivities((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleOpenChart = (topic) => {
    setChartTopic(topic)
    setChartOpen(true)
  }

  const handleCloseChart = () => {
    setChartOpen(false)
    setChartTopic(null)
  }

  return (
    <>
      <div className="bg-transparent border-0">
        <div className="p-0">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <CardTitle tag="h5" className="mb-0">
              Acompanhamento de Avaliações do Cliente #{clienteId}
            </CardTitle>
          </div>

          {loading ? (
            <div className="text-center text-muted py-4">Carregando avaliações...</div>
          ) : activitiesSummary.length === 0 ? (
            <div className="text-center text-muted py-4">Nenhuma avaliação registrada até o momento.</div>
          ) : (
            activitiesSummary.map((activity) => {
              const activityKey = activity.activityId || "sem-atividade"
              const isExpanded = expandedActivities[activityKey]

              return (
                <div key={activityKey} className="mb-4">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <Button
                        color="link"
                        size="sm"
                        className="p-0"
                        onClick={() => handleToggleActivity(activityKey)}
                      >
                        <i className={`mdi ${isExpanded ? "mdi-chevron-down" : "mdi-chevron-right"}`} />
                      </Button>
                      <h5 className="mb-0">{activity.activityName || "Atividade"}</h5>
                    </div>
                  </div>

                  {isExpanded && activity.objectives.map((objective) => (
                    <div key={objective.objectiveId} className="mb-3">
                      <h6 className="ps-4 mb-2 text-primary">{objective.objectiveName || "Objetivo"}</h6>
                      <Table responsive bordered hover size="sm" className="mb-3">
                        <thead className="table-light">
                          <tr>
                            <th style={{ width: "30%" }}>Tópico</th>
                            <th style={{ width: "25%" }}>Última avaliação</th>
                            <th style={{ width: "25%" }}>Anterior</th>
                            <th style={{ width: "10%" }} className="text-center">Variação</th>
                            <th style={{ width: "10%" }} className="text-center">Histórico</th>
                          </tr>
                        </thead>
                        <tbody>
                          {objective.topics.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="text-center text-muted py-3">
                                Nenhuma avaliação para este objetivo.
                              </td>
                            </tr>
                          ) : (
                            objective.topics.map((topic) => {
                              const history = Array.isArray(topic.history) ? topic.history : []
                              const [latest, previous] = history
                              return (
                                <tr key={topic.topicKey}>
                                  <td className="ps-5 align-middle text-muted">• {topic.topicName || "Tópico"}</td>
                                  <td className="align-middle">{renderEvaluationCell(latest)}</td>
                                  <td className="align-middle">{renderEvaluationCell(previous)}</td>
                                  <td className="align-middle text-center">{renderDelta(latest, previous)}</td>
                                  <td className="align-middle text-center">
                                    <Button
                                      color="link"
                                      size="sm"
                                      onClick={() => handleOpenChart({
                                        topicName: topic.topicName,
                                        history,
                                      })}
                                      title="Ver histórico"
                                    >
                                      <i className="mdi mdi-chart-line" />
                                    </Button>
                                  </td>
                                </tr>
                              )
                            })
                          )}
                        </tbody>
                      </Table>
                    </div>
                  ))}
                </div>
              )
            })
          )}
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
