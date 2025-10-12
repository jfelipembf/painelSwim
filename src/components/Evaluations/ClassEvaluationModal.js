import React, { useState } from "react"
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Row,
  Col,
  Input,
  Label,
  Table,
  Spinner,
} from "reactstrap"

import { useClassEvaluation } from "../../hooks/evaluations/useClassEvaluation"
import { useToast } from "../../hooks/ui/useToast"
import "./ClassEvaluationModal.scss"

const ClassEvaluationModal = ({
  isOpen,
  toggle,
  classConfig,
  activity,
  instructor,
  area,
  students,
  onSave,
}) => {
  const [sendingWhatsApp, setSendingWhatsApp] = useState({})
  const [whatsAppQueue, setWhatsAppQueue] = useState({})
  const { showSuccess, showError } = useToast()

  // Hook ÚNICO que gerencia TUDO
  const {
    // Navegação
    currentObjective,
    currentTopic,
    currentObjectiveIndex,
    currentTopicIndex,
    objectives,
    topics,
    goToObjective,
    goToTopic,
    handleNextTopic,
    handleNextObjective,
    canGoNextTopic,
    canGoNextObjective,
    
    // Períodos
    isWithinPeriod,
    getPeriodInfo,
    
    // Histórico e Níveis
    studentHistories,
    getStudentLevel,
    setStudentLevel,
    
    // Ações
    saveCurrentTopicEvaluations,
    reset,
    
    // Estados
    loading,
    saving,
    levels,
  } = useClassEvaluation(classConfig, activity, instructor, students, isOpen)

  // Salvar avaliações (sem avançar)
  const handleSave = async () => {
    if (!isWithinPeriod) {
      return // Toast já é exibido pelo hook
    }

    try {
      await saveCurrentTopicEvaluations()

      // Criar queue de WhatsApp para alunos avaliados
      const newQueue = { ...whatsAppQueue }
      students.forEach(student => {
        const selectedLevel = getStudentLevel(student.id, currentTopic.id)
        
        if (selectedLevel) {
          const level = levels.find(l => l.id === selectedLevel)
          newQueue[student.id] = {
            status: "pending",
            level: level,
            topic: currentTopic,
            objective: currentObjective,
          }
        }
      })
      setWhatsAppQueue(newQueue)
    } catch (error) {
      // Toast de erro já é exibido pelo hook
      console.error("❌ Erro ao salvar avaliações:", error)
    }
  }

  // Avançar para próximo (tópico ou objetivo) - SEM salvar
  const handleAdvance = () => {
    // Avançar automaticamente para próximo tópico ou objetivo
    if (canGoNextTopic) {
      handleNextTopic()
    } else if (canGoNextObjective) {
      handleNextObjective()
    }
  }

  // Fechar e resetar
  const handleClose = () => {
    reset()
    setWhatsAppQueue({})
    toggle()
  }

  // Enviar avaliação por WhatsApp via Evolution API
  const handleSendWhatsApp = async (studentId) => {
    setSendingWhatsApp(prev => ({ ...prev, [studentId]: true }))
    
    try {
      const student = students.find(s => s.id === studentId)
      
      if (!student) {
        throw new Error("Aluno não encontrado")
      }

      // Buscar TODAS as avaliações do aluno
      const studentLevelId = getStudentLevel(studentId, currentTopic.id)
      
      // Montar mensagem com TODOS os objetivos e tópicos
      let message = `📊 *Avaliação - ${activity.name}*\n\n`
      message += `Olá! Segue a avaliação de *${student.name}*:\n\n`
      message += `👨‍🏫 *Professor:* ${instructor?.name}\n`
      message += `🕐 *Horário:* ${classConfig.startTime} - ${classConfig.endTime}\n`
      message += `📅 *Data:* ${new Date().toLocaleDateString('pt-BR')}\n\n`
      message += `━━━━━━━━━━━━━━━━━━━━\n\n`

      // Buscar histórico do aluno
      const studentHistory = studentHistories.get(studentId)
      
      // Percorrer TODOS os objetivos
      objectives.forEach((objective, objIndex) => {
        message += `📌 *Objetivo ${objIndex + 1}:* ${objective.name}\n\n`
        
        // Buscar tópicos deste objetivo
        const objectiveTopics = objective.topics || []
        
        objectiveTopics.forEach((topic, topIndex) => {
          // Buscar avaliação do tópico no histórico
          const topicEval = studentHistory?.topicEvaluations?.find(
            ev => ev.idTopic === topic.id
          )
          
          if (topicEval && topicEval.levelLabel) {
            message += `   ${topIndex + 1}. ${topic.name}\n`
            message += `      ⭐ ${topicEval.levelLabel}\n\n`
          } else {
            message += `   ${topIndex + 1}. ${topic.name}\n`
            message += `      ⚪ Não avaliado\n\n`
          }
        })
        
        message += `\n`
      })

      message += `━━━━━━━━━━━━━━━━━━━━\n\n`
      message += `Continue assim! 💪🏊‍♂️`

      // Integração com Evolution API
      const evolutionApiUrl = process.env.REACT_APP_EVOLUTION_API_URL
      const evolutionToken = process.env.REACT_APP_EVOLUTION_TOKEN
      const instanceName = process.env.REACT_APP_EVOLUTION_INSTANCE

      if (!evolutionApiUrl || !evolutionToken || !instanceName) {
        throw new Error('Configuração da Evolution API incompleta')
      }

      // Formatar número de telefone (remover caracteres especiais)
      const rawPhone = student.phone || ''
      const phoneNumber = rawPhone.replace(/\D/g, '')
      
      if (!phoneNumber) {
        throw new Error('Número de telefone não encontrado para ' + student.name)
      }

      if (phoneNumber.length < 10 || phoneNumber.length > 11) {
        throw new Error(`Número de telefone inválido: ${phoneNumber} (deve ter 10 ou 11 dígitos)`)
      }

      // Adicionar código do país (55 para Brasil)
      const fullPhoneNumber = `55${phoneNumber}`

      const payload = {
        number: fullPhoneNumber,
        text: message,
      }

      const response = await fetch(`${evolutionApiUrl}/message/sendText/${instanceName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': evolutionToken,
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorData = await response.text()
        console.error("❌ Erro da API:", errorData)
        throw new Error(`Erro ao enviar mensagem: ${response.status} - ${errorData}`)
      }

      const responseData = await response.json()

      // Marcar como enviado
      setWhatsAppQueue(prev => ({
        ...prev,
        [studentId]: { ...prev[studentId], status: "sent" }
      }))

      showSuccess(`Avaliação enviada para ${student.name} via WhatsApp!`)
    } catch (error) {
      console.error("Erro ao enviar WhatsApp:", error)
      showError(error.message || "Erro ao enviar mensagem via WhatsApp")
    } finally {
      setSendingWhatsApp(prev => ({ ...prev, [studentId]: false }))
    }
  }

  if (!classConfig || !activity || !currentObjective || !currentTopic) {
    return null
  }

  const accentDotStyle = {
    backgroundColor: activity.color || "#6c757d",
  }

  const capacityLabel = `${classConfig.ocupation || 0}/${classConfig.maxCapacity || 0}`

  return (
    <Modal isOpen={isOpen} toggle={handleClose} size="lg" centered contentClassName="evaluation-modal">
      <ModalHeader toggle={handleClose} className="border-0 pb-0" tag="div">
        <h4 className="mb-0">Avaliação dos Alunos</h4>
      </ModalHeader>

      <ModalBody>
        {/* Alerta de Período - Só exibe após carregar */}
        {!loading && !isWithinPeriod && (
          <div className="alert alert-warning mb-3" role="alert">
            <i className="mdi mdi-alert-circle-outline me-2"></i>
            <strong>Atenção:</strong> {getPeriodInfo().message}
          </div>
        )}

        {/* Informações da Turma */}
        <Row className="g-2 mb-3 align-items-center">
          <Col md={4} sm={6} xs={12}>
            <div className="d-flex align-items-center gap-3 mb-2">
              <span
                className="rounded-circle flex-shrink-0"
                style={{ width: 36, height: 36, ...accentDotStyle }}
              />
              <div className="d-flex flex-column">
                <span className="fw-semibold text-dark">{activity.name}</span>
                <span className="small text-muted">
                  {classConfig.startTime} - {classConfig.endTime}
                  {capacityLabel ? ` · ${capacityLabel}` : ""}
                </span>
              </div>
            </div>
          </Col>
          <Col md={4} sm={6} xs={12}>
            <div className="d-flex flex-column small text-uppercase text-muted mb-2">
              <span>Professor</span>
              <span className="fs-6 text-dark text-uppercase fw-semibold mt-1">
                {instructor?.name || "Não informado"}
              </span>
            </div>
          </Col>
          <Col md={4} sm={6} xs={12}>
            <div className="d-flex flex-column small text-uppercase text-muted mb-2">
              <span>Área/Local</span>
              <span className="fs-6 text-dark fw-semibold mt-1">
                {area?.name || "Não informado"}
              </span>
            </div>
          </Col>
        </Row>

        {/* Navegação Objetivo/Tópico */}
        <Row className="g-3 mb-3 align-items-end">
          <Col md={5}>
            <Label htmlFor="objectiveSelect" className="form-label">Objetivo</Label>
            <Input
              id="objectiveSelect"
              type="select"
              value={currentObjective?.id || ""}
              onChange={(e) => {
                const selectedId = e.target.value
                // Converter para número se necessário
                const selectedIdParsed = isNaN(selectedId) ? selectedId : Number(selectedId)
                const newIndex = objectives.findIndex(obj => obj.id == selectedIdParsed)
                if (newIndex !== -1) {
                  goToObjective(newIndex)
                }
              }}
            >
              {objectives.map((obj) => (
                <option key={obj.id} value={obj.id}>{obj.name}</option>
              ))}
            </Input>
          </Col>
          <Col md={4}>
            <Label htmlFor="topicSelect" className="form-label">Tópico</Label>
            <Input
              id="topicSelect"
              type="select"
              value={currentTopic?.id || ""}
              onChange={(e) => {
                const selectedId = e.target.value
                // Converter para número se necessário
                const selectedIdParsed = isNaN(selectedId) ? selectedId : Number(selectedId)
                const newIndex = topics.findIndex(topic => topic.id == selectedIdParsed)
                if (newIndex !== -1) {
                  goToTopic(newIndex)
                }
              }}
              disabled={!topics.length}
            >
              {topics.length === 0 && <option value="">Sem tópicos disponíveis</option>}
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>{topic.name}</option>
              ))}
            </Input>
          </Col>
          <Col md={3}>
            <Button
              color={(canGoNextTopic || canGoNextObjective) ? "primary" : "secondary"}
              onClick={handleAdvance}
              disabled={!(canGoNextTopic || canGoNextObjective)}
              className="w-100"
            >
              {canGoNextTopic ? "Próximo" : canGoNextObjective ? "Próximo objetivo" : "Último"}
            </Button>
          </Col>
        </Row>

        {/* Badge de Progresso */}
        <div className="d-flex justify-content-between align-items-center bg-light rounded px-3 py-2 mb-3">
          <div>
            <span className="badge bg-primary me-2">
              Objetivo {currentObjectiveIndex + 1}/{objectives.length}
            </span>
            <span className="fw-semibold">{currentObjective.name}</span>
          </div>
          <div className="text-muted small">
            {topics.length > 0
              ? `Tópico ${currentTopicIndex + 1}/${topics.length}`
              : "Objetivo sem tópicos"}
          </div>
        </div>

        {/* Lista de Alunos */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner color="primary" />
            <p className="mt-3">Carregando avaliações...</p>
          </div>
        ) : (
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
                students.map(student => {
                  const selectedLevel = getStudentLevel(student.id, currentTopic.id)
                  const queueEntry = whatsAppQueue[student.id]
                  const isSent = queueEntry?.status === "sent"
                  const buttonColor = isSent ? "success" : queueEntry ? "primary" : "light"
                  const buttonDisabled = !queueEntry || Boolean(sendingWhatsApp[student.id])

                  return (
                    <tr key={student.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="rounded-circle flex-shrink-0"
                            style={{
                              width: "42px",
                              height: "42px",
                              overflow: "hidden",
                            }}
                          >
                            {student.avatar ? (
                              <img
                                src={student.avatar}
                                alt={student.name || "Aluno"}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                              />
                            ) : (
                              <img
                                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(student.name || "Aluno")}&background=random&color=fff&size=42`}
                                alt={student.name || "Aluno"}
                                style={{ width: "100%", height: "100%" }}
                              />
                            )}
                          </div>
                          <div className="d-flex flex-column">
                            <span className="fw-semibold">{student.name || "Aluno"}</span>
                          </div>
                        </div>
                      </td>
                      <td className="text-end" style={{ minWidth: "260px" }}>
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          <Input
                            type="select"
                            value={selectedLevel || ""}
                            onChange={e => {
                              setStudentLevel(student.id, currentTopic.id, e.target.value)
                            }}
                            disabled={!isWithinPeriod}
                          >
                            <option value="">Selecione o nível</option>
                            {levels
                              .filter(l => l.active)
                              .sort((a, b) => a.value - b.value)
                              .map(level => (
                                <option key={level.id} value={level.id}>
                                  {level.label} ({level.value})
                                </option>
                              ))}
                          </Input>

                          <Button
                            color={buttonColor}
                            size="sm"
                            className="d-flex align-items-center"
                            disabled={buttonDisabled}
                            onClick={() => handleSendWhatsApp(student.id)}
                            title={
                              isSent
                                ? "Mensagem enviada"
                                : queueEntry
                                  ? "Enviar resultado pelo WhatsApp"
                                  : "Salve as avaliações primeiro"
                            }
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
        )}
      </ModalBody>

      <ModalFooter>
        <Button color="light" onClick={handleClose}>
          Fechar
        </Button>
        <Button
          color="primary"
          onClick={handleSave}
          disabled={saving || students.length === 0 || !isWithinPeriod}
        >
          {saving ? (
            <>
              <Spinner size="sm" className="me-2" />
              Salvando...
            </>
          ) : (
            "Salvar Avaliações"
          )}
        </Button>
      </ModalFooter>
    </Modal>
  )
}

export default ClassEvaluationModal
