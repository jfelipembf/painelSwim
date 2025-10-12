import React, { useEffect, useState } from "react"
import {
  Card,
  CardBody,
  Spinner,
  Badge,
} from "reactstrap"
import { collection, query, where, orderBy, limit, getDocs } from "firebase/firestore"
import { getFirebaseBackend } from "../../../helpers/firebase_helper"
import { useLevels } from "../../../modules/levels/levels.context"

const MemberEvaluationsComparisonTab = ({ memberId }) => {
  const [evaluations, setEvaluations] = useState([])
  const [loading, setLoading] = useState(true)
  const [evaluationsCache, setEvaluationsCache] = useState({})
  const ITEMS_TO_COMPARE = 5
  
  const { levels, loadLevels } = useLevels()

  useEffect(() => {
    loadLevels()
  }, [loadLevels])

  useEffect(() => {
    // Verificar cache primeiro
    if (evaluationsCache[memberId]) {
      setEvaluations(evaluationsCache[memberId])
      setLoading(false)
    } else {
      loadEvaluations()
    }
  }, [memberId])

  const loadEvaluations = async () => {
    try {
      setLoading(true)
      const firebaseBackend = getFirebaseBackend()
      const db = firebaseBackend.firestore

      const q = query(
        collection(db, "evaluationHistory"),
        where("idMember", "==", memberId),
        orderBy("updatedAt", "desc"),
        limit(ITEMS_TO_COMPARE)
      )

      const snapshot = await getDocs(q)

      const evaluationsData = snapshot.docs.map(doc => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : data.createdAt,
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate() : data.updatedAt,
          reportStartDate: data.reportStartDate?.toDate ? data.reportStartDate.toDate() : data.reportStartDate,
          reportEndDate: data.reportEndDate?.toDate ? data.reportEndDate.toDate() : data.reportEndDate,
        }
      })

      setEvaluations(evaluationsData)
      
      // Salvar no cache
      setEvaluationsCache(prev => ({
        ...prev,
        [memberId]: evaluationsData
      }))
    } catch (error) {
      console.error("Erro ao carregar avaliações:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = date => {
    if (!date) return "—"
    
    if (typeof date === 'string') {
      const [year, month, day] = date.split('-')
      if (year && month && day) {
        return `${day}/${month}/${year}`
      }
    }
    
    const dateObj = date instanceof Date ? date : new Date(date)
    return dateObj.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const getLevelBadgeColor = levelLabel => {
    // Buscar o nível correspondente nos níveis carregados
    const level = levels.find(l => l.label === levelLabel)
    
    if (!level) {
      return "secondary"
    }
    
    // Criar cores dinâmicas baseadas no valor do nível
    // Quanto maior o valor, melhor a cor (verde)
    // Quanto menor o valor, pior a cor (vermelho)
    const totalLevels = levels.length
    const levelIndex = levels
      .sort((a, b) => (a.value || 0) - (b.value || 0))
      .findIndex(l => l.id === level.id)
    
    if (totalLevels === 1) return "primary"
    
    // Distribuir cores de forma proporcional
    const percentage = levelIndex / (totalLevels - 1)
    
    if (percentage <= 0.25) return "danger"      // Vermelho - 25% piores
    if (percentage <= 0.5) return "warning"      // Amarelo - 25-50%
    if (percentage <= 0.75) return "info"        // Azul - 50-75%
    return "success"                              // Verde - 25% melhores
  }

  // Agrupar todos os tópicos únicos de todas as avaliações
  const getAllUniqueTopics = () => {
    const topicsMap = new Map()

    evaluations.forEach(evaluation => {
      if (evaluation.topicEvaluations) {
        evaluation.topicEvaluations.forEach(topic => {
          const key = `${topic.idObjective}-${topic.idTopic}`
          if (!topicsMap.has(key)) {
            topicsMap.set(key, {
              idObjective: topic.idObjective,
              objectiveName: topic.objectiveName,
              idTopic: topic.idTopic,
              topicName: topic.topicName,
            })
          }
        })
      }
    })

    // Agrupar por objetivo
    const groupedByObjective = {}
    topicsMap.forEach(topic => {
      if (!groupedByObjective[topic.idObjective]) {
        groupedByObjective[topic.idObjective] = {
          name: topic.objectiveName,
          topics: []
        }
      }
      groupedByObjective[topic.idObjective].topics.push(topic)
    })

    return groupedByObjective
  }

  // Buscar avaliação de um tópico específico em uma avaliação
  const getTopicEvaluation = (evaluation, idObjective, idTopic) => {
    if (!evaluation.topicEvaluations) return null
    return evaluation.topicEvaluations.find(
      t => t.idObjective === idObjective && t.idTopic === idTopic
    )
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner color="primary" />
        <p className="mt-3">Carregando avaliações...</p>
      </div>
    )
  }

  if (evaluations.length === 0) {
    return (
      <Card>
        <CardBody className="text-center py-5">
          <i className="mdi mdi-clipboard-text-outline display-4 text-muted"></i>
          <h5 className="mt-3">Nenhuma avaliação encontrada</h5>
          <p className="text-muted">Este aluno ainda não possui avaliações registradas.</p>
        </CardBody>
      </Card>
    )
  }

  const uniqueTopics = getAllUniqueTopics()

  return (
    <div>
      <div className="mb-3">
        <h5>Comparação de Avaliações</h5>
        <p className="text-muted mb-0">
          Últimas {evaluations.length} avaliação(ões) do aluno
        </p>
      </div>

      <div>
        <Card>
          <CardBody>
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="table-light">
                  <tr>
                    <th style={{ minWidth: "200px" }}>Objetivo / Tópico</th>
                    {evaluations.map((evaluation, index) => (
                      <th key={evaluation.id} className="text-center" style={{ minWidth: "150px" }}>
                        <div className="fw-bold">Avaliação {evaluations.length - index}</div>
                        <small className="text-muted d-block">
                          {formatDate(evaluation.updatedAt || evaluation.createdAt)}
                        </small>
                        {evaluation.reportStartDate && evaluation.reportEndDate && (
                          <small className="text-muted d-block">
                            {formatDate(evaluation.reportStartDate)} - {formatDate(evaluation.reportEndDate)}
                          </small>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.values(uniqueTopics).map((objective, objIndex) => (
                    <React.Fragment key={objIndex}>
                      <tr className="table-secondary">
                        <td colSpan={evaluations.length + 1}>
                          <strong>{objective.name}</strong>
                        </td>
                      </tr>
                      {objective.topics.map((topic, topicIndex) => (
                        <tr key={topicIndex}>
                          <td className="ps-4">{topic.topicName}</td>
                          {evaluations.map(evaluation => {
                            const topicEval = getTopicEvaluation(
                              evaluation,
                              topic.idObjective,
                              topic.idTopic
                            )
                            return (
                              <td key={evaluation.id} className="text-center">
                                {topicEval ? (
                                  <div>
                                    <Badge color={getLevelBadgeColor(topicEval.levelLabel)}>
                                      {topicEval.levelLabel}
                                    </Badge>
                                    {topicEval.notes && (
                                      <div className="small text-muted mt-1">
                                        {topicEval.notes}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-muted">—</span>
                                )}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legenda Dinâmica */}
            {levels && levels.length > 0 && (
              <div className="mt-3 p-3 bg-light rounded">
                <h6 className="mb-2">Legenda de Níveis:</h6>
                <div className="d-flex flex-wrap gap-2">
                  {levels
                    .sort((a, b) => (a.value || 0) - (b.value || 0))
                    .map(level => (
                      <Badge 
                        key={level.id} 
                        color={getLevelBadgeColor(level.label)}
                        className="px-3 py-2"
                        style={{ fontSize: '0.875rem' }}
                      >
                        {level.label}
                      </Badge>
                    ))}
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}

export default MemberEvaluationsComparisonTab
