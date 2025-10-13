import React, { useMemo } from "react"
import { Badge, Card, CardBody, Progress } from "reactstrap"
import moment from "moment"
import "moment/locale/pt-br"

import styles from "../EvaluationsKiosk.module.scss"

moment.locale("pt-br")

const formatDate = date => {
  if (!date) return "Última avaliação recente"
  return moment(date).format("DD MMM YYYY")
}

const MemberEvaluationCard = ({ evaluation, previousEvaluation, isLatest = false }) => {
  const groupedTopics = useMemo(() => {
    if (!evaluation.objectives || evaluation.objectives.length === 0) {
      return []
    }

    return evaluation.objectives.map(objective => ({
      objectiveName: objective.name,
      topics: objective.topics.map(topic => {
        const evaluated = topic.lastEvaluation
        
        // Buscar avaliação anterior se existir
        let previousValue = null
        if (previousEvaluation?.objectives) {
          const prevObjective = previousEvaluation.objectives.find(o => o.id === objective.id)
          if (prevObjective) {
            const prevTopic = prevObjective.topics.find(t => t.id === topic.id)
            if (prevTopic?.lastEvaluation) {
              previousValue = prevTopic.lastEvaluation.levelValue
            }
          }
        }

        const currentValue = evaluated?.levelValue || 0
        const evolution = previousValue !== null ? currentValue - previousValue : null

        return evaluated
          ? {
              topicName: topic.name,
              levelLabel: evaluated.levelLabel,
              levelValue: currentValue,
              evaluationDate: evaluated.evaluatedAt,
              previousValue,
              evolution,
            }
          : {
              topicName: topic.name,
              levelLabel: "Não avaliado",
              levelValue: 0,
              evaluationDate: null,
              previousValue,
              evolution: null,
            }
      }),
    }))
  }, [evaluation.objectives, previousEvaluation])

  return (
    <Card className={`${styles.evaluationCard} ${isLatest ? styles.latestEvaluation : ''}`}>
      <CardBody>
        {/* Data e Badge no topo */}
        <div className={styles.cardHeader}>
          <div className={styles.dateSection}>
            <h5 className={styles.evaluationDate}>{formatDate(evaluation.date)}</h5>
            <div className={styles.badgesGroup}>
              {isLatest && <Badge color="success" className="me-2">Mais Recente</Badge>}
              <Badge color="info" pill>Nível médio {evaluation.averageLevel}</Badge>
            </div>
          </div>
        </div>

        {/* Atividade */}
        <h4 className={styles.activityTitle}>{evaluation.activityName || "Atividade"}</h4>

        {/* Progresso */}
        <div className={styles.progressSection}>
          <Progress value={evaluation.progress} color="success" className="mb-2" />
          <span className={styles.progressText}>{evaluation.progress}% dos tópicos avaliados</span>
        </div>

        {/* Objetivos e Tópicos com Resultados */}
        <div className={styles.topicsWrapper}>
          {groupedTopics.map(group => (
            <div key={group.objectiveName} className={styles.objectiveBlock}>
              <h6 className={styles.objectiveTitle}>{group.objectiveName}</h6>
              <div className={styles.topicList}>
                {group.topics.map(topic => (
                  <div key={`${topic.idTopic}-${topic.topicName}`} className={styles.topicRow}>
                    {/* Lado esquerdo: Nome do tópico */}
                    <div className={styles.topicName}>
                      <strong>{topic.topicName}</strong>
                    </div>
                    
                    {/* Lado direito: Resultado */}
                    <div className={styles.topicResult}>
                      <Badge 
                        color={topic.levelValue ? "primary" : "secondary"} 
                        pill
                        className={styles.levelBadge}
                      >
                        {topic.levelLabel || "Não avaliado"}
                      </Badge>
                      {topic.evolution !== null && (
                        <Badge 
                          color={topic.evolution > 0 ? "success" : topic.evolution < 0 ? "danger" : "secondary"} 
                          pill
                          className={styles.evolutionBadge}
                        >
                          {topic.evolution > 0 && <i className="mdi mdi-arrow-up" />}
                          {topic.evolution < 0 && <i className="mdi mdi-arrow-down" />}
                          {topic.evolution === 0 && <i className="mdi mdi-minus" />}
                          {Math.abs(topic.evolution)}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  )
}

export default MemberEvaluationCard

