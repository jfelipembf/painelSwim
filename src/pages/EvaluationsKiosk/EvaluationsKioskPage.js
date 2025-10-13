import React, { useEffect, useMemo, useState, useCallback } from "react"
import {
  Badge,
  Button,
  Card,
  CardBody,
  Col,
  Container,
  Row,
  Spinner,
} from "reactstrap"

import { useMembers } from "../../modules/members/members.context"
import DigitalKeyboard from "./components/DigitalKeyboard"

import styles from "./EvaluationsKiosk.module.scss"
import logoSwim from "../../assets/images/logoSwim.png"

const EvaluationsKioskPage = () => {
  const {
    members,
    membersLoading,
    loadMembers,
    loadMemberProfile,
  } = useMembers()

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedMember, setSelectedMember] = useState(null)
  const [loadingMember, setLoadingMember] = useState(false)
  const [evaluations, setEvaluations] = useState([])
  const [evaluationsLoading, setEvaluationsLoading] = useState(false)
  const [showKeyboard, setShowKeyboard] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showSearchModal, setShowSearchModal] = useState(false)

  // Função para formatar data corretamente
  const formatDate = (date) => {
    if (!date) return 'Data não disponível'
    
    let dateObj
    
    // Se é Timestamp do Firebase
    if (date?.toDate) {
      dateObj = date.toDate()
    } 
    // Se já é Date
    else if (date instanceof Date) {
      dateObj = date
    }
    // Se é string
    else if (typeof date === 'string') {
      dateObj = new Date(date)
    }
    // Se é número (timestamp)
    else if (typeof date === 'number') {
      dateObj = new Date(date)
    }
    else {
      return 'Data inválida'
    }
    
    // Verifica se a data é válida
    if (isNaN(dateObj.getTime())) {
      return 'Data inválida'
    }
    
    return dateObj.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  useEffect(() => {
    loadMembers(200)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleKeyboardInput = useCallback((key) => {
    setSearchTerm(prev => prev + key.toLowerCase())
  }, [])

  const handleBackspace = useCallback(() => {
    setSearchTerm(prev => prev.slice(0, -1))
  }, [])

  const handleClear = useCallback(() => {
    setSearchTerm("")
    setSelectedMember(null)
    setEvaluations([])
    setShowKeyboard(true)
    setIsFullscreen(false)
  }, [])

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen(prev => !prev)
  }, [])

  const toggleSearchModal = useCallback(() => {
    setShowSearchModal(prev => !prev)
    if (!showSearchModal) {
      setSearchTerm("")
    }
  }, [showSearchModal])

  const handleSelectMemberFromModal = useCallback(async (member) => {
    setShowSearchModal(false)
    setSearchTerm("")
    setLoadingMember(true)
    setEvaluationsLoading(true)
    try {
      const profile = await loadMemberProfile(member.id, { forceRefresh: true })
      
      const { collection, query, where, getDocs } = await import('firebase/firestore')
      const { getFirebaseBackend } = await import('../../helpers/firebase_helper')
      
      const backend = getFirebaseBackend()
      const firestore = backend.firestore
      const colRef = collection(firestore, 'evaluationHistory')
      const q = query(colRef, where('idMember', '==', member.id))
      const snapshot = await getDocs(q)
      
      const allHistory = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data(),
      }))
      
      setEvaluations(allHistory)
      setSelectedMember(profile)
    } catch (error) {
      setEvaluations([])
    } finally {
      setLoadingMember(false)
      setEvaluationsLoading(false)
    }
  }, [loadMemberProfile])

  const filteredMembers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return []

    return members
      .filter(member =>
        [member.fullName, member.email, member.phone]
          .filter(Boolean)
          .some(value => value.toLowerCase().includes(term))
      )
      .slice(0, 10)
  }, [members, searchTerm])

  const handleSelectMember = useCallback(async member => {
    setLoadingMember(true)
    setEvaluationsLoading(true)
    setShowKeyboard(false)
    try {
      const profile = await loadMemberProfile(member.id, { forceRefresh: true })
      
      // Buscar TODAS as avaliações do aluno (sem filtrar por turma)
      const { collection, query, where, getDocs } = await import('firebase/firestore')
      const { getFirebaseBackend } = await import('../../helpers/firebase_helper')
      
      const backend = getFirebaseBackend()
      const firestore = backend.firestore
      const colRef = collection(firestore, 'evaluationHistory')
      const q = query(colRef, where('idMember', '==', member.id))
      const snapshot = await getDocs(q)
      
      const allHistory = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data(),
      }))
      
      setEvaluations(allHistory)
      setSelectedMember(profile)
      setIsFullscreen(true) // Abre automaticamente em fullscreen
    } catch (error) {
      setEvaluations([])
    } finally {
      setLoadingMember(false)
      setEvaluationsLoading(false)
    }
  }, [loadMemberProfile])

  // Função para buscar todos os objetivos e tópicos únicos
  const getAllUniqueTopics = useMemo(() => {
    if (!evaluations || evaluations.length === 0) return {}

    const topicsMap = {}

    evaluations.forEach(evaluation => {
      if (!evaluation.topicEvaluations) return

      evaluation.topicEvaluations.forEach(topicEval => {
        const objId = topicEval.idObjective
        const topicId = topicEval.idTopic

        if (!topicsMap[objId]) {
          topicsMap[objId] = {
            name: topicEval.objectiveName || 'Objetivo',
            topics: {}
          }
        }

        if (!topicsMap[objId].topics[topicId]) {
          topicsMap[objId].topics[topicId] = {
            idObjective: objId,
            idTopic: topicId,
            topicName: topicEval.topicName || 'Tópico'
          }
        }
      })
    })

    return topicsMap
  }, [evaluations])

  // Preparar avaliações ordenadas por data
  const evaluationsSummary = useMemo(() => {
    if (!evaluations || evaluations.length === 0) return []

    return evaluations
      .map(evaluation => ({
        id: evaluation.id,
        date: evaluation.updatedAt || evaluation.createdAt,
        reportStartDate: evaluation.reportStartDate,
        reportEndDate: evaluation.reportEndDate,
        topicEvaluations: evaluation.topicEvaluations || []
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [evaluations])

  // Função para buscar avaliação de um tópico específico
  const getTopicEvaluation = (evaluation, idObjective, idTopic) => {
    if (!evaluation.topicEvaluations) return null
    return evaluation.topicEvaluations.find(
      t => t.idObjective === idObjective && t.idTopic === idTopic
    )
  }

  return (
    <>
      <div className={styles.kioskLayout}>
        <div className={styles.backgroundGradient} />

        <Container fluid className={styles.contentWrapper}>
          {/* Header sempre visível */}
              <Row className="mb-4">
                <Col>
                  <div className="d-flex justify-content-between align-items-center flex-wrap">
                    <h2 className="mb-0" style={{ fontSize: 'clamp(1.5rem, 5vw, 3rem)', fontWeight: '700' }}>Consulta de Avaliações</h2>
                    <img src={logoSwim} alt="Logo" style={{ height: 'clamp(80px, 20vw, 250px)' }} />
                  </div>
                </Col>
              </Row>

          {!selectedMember ? (
          <>
            {/* Campo de busca com texto sendo digitado */}
            <Row className="mb-4">
              <Col>
                <Card>
                  <CardBody className="text-center py-5">
                        <h4 className="text-muted mb-3" style={{ fontSize: '2rem' }}>Digite o nome do aluno</h4>
                    <div className={styles.typingDisplay}>
                      {searchTerm || <span className="text-muted">_ _ _ _ _ _</span>}
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>

            {/* Resultados da busca */}
            {searchTerm.length >= 3 && (
              <Row className="mb-4">
                <Col>
                  {filteredMembers.length > 0 ? (
                    <Card>
                      <CardBody>
                            <h6 className="text-muted mb-3" style={{ fontSize: '1.5rem' }}>Resultados encontrados:</h6>
                        <div className={styles.resultsList}>
                          {filteredMembers.map(member => (
                            <Button
                              key={member.id}
                              color="light"
                              size="lg"
                              className={`${styles.resultButton} w-100 mb-2`}
                              onClick={() => handleSelectMember(member)}
                            >
                              <div className="d-flex justify-content-between align-items-center">
                                <div className="text-start">
                                  <div className="fw-bold">{member.fullName}</div>
                                  <small className="text-muted">
                                    {member.email || member.phone}
                                  </small>
                                </div>
                                <i className="mdi mdi-chevron-right text-primary" style={{ fontSize: '24px' }} />
                              </div>
                            </Button>
                          ))}
                        </div>
                      </CardBody>
                    </Card>
                  ) : (
                    <Card>
                      <CardBody className="text-center py-4">
                        <i className="mdi mdi-account-search text-muted" style={{ fontSize: '48px' }} />
                        <p className="text-muted mb-0 mt-3">Nenhum aluno encontrado</p>
                      </CardBody>
                    </Card>
                  )}
                </Col>
              </Row>
            )}

            {searchTerm.length > 0 && searchTerm.length < 3 && (
              <Row className="mb-4">
                <Col>
                  <Card>
                    <CardBody className="text-center py-4">
                      <i className="mdi mdi-information-outline text-info" style={{ fontSize: '48px' }} />
                      <p className="text-muted mb-0 mt-3">Digite pelo menos 3 letras para buscar</p>
                    </CardBody>
                  </Card>
                </Col>
              </Row>
            )}
          </>
        ) : (
          <></>
        )}

        {showKeyboard && (
          <Row className={styles.keyboardRow}>
            <Col>
              <DigitalKeyboard
                onKeyPress={handleKeyboardInput}
                onBackspace={handleBackspace}
                onClear={handleClear}
              />
            </Col>
          </Row>
        )}

        <Row className={styles.resultsRow}>
          <Col>
            {loadingMember || evaluationsLoading ? (
              <div className={styles.loadingState}>
                <Spinner color="light" />
                <span>Carregando avaliações...</span>
              </div>
            ) : !selectedMember ? (
              <div className={styles.placeholder}>
                <img src="/images/kiosk/placeholder.svg" alt="Busque seu nome" />
                <h3>Busque seu nome para visualizar as avaliações</h3>
                <p>Digite seu nome completo ou e-mail para encontrar seus resultados.</p>
              </div>
            ) : evaluationsSummary.length === 0 ? (
              <div className={styles.placeholder}>
                <img src="/images/kiosk/no-data.svg" alt="Sem avaliações" />
                <h3>Sua jornada está começando!</h3>
                <p>Assim que você fizer uma avaliação, os resultados aparecerão aqui.</p>
                <Button color="primary" size="lg" onClick={handleClear} className="mt-4">
                  <i className="mdi mdi-arrow-left me-2" /> Voltar
                </Button>
              </div>
            ) : (
              <>
                {!isFullscreen && (
                  <div className={styles.resultsHeader}>
                    <div>
                      <h3>{selectedMember?.fullName}</h3>
                      {evaluationsSummary.length > 1 && (
                        <p className={styles.scrollHint}>
                          <i className="mdi mdi-arrow-left-right me-2" />
                          Arraste para ver todas as {evaluationsSummary.length} avaliações
                        </p>
                      )}
                    </div>
                    <div className="d-flex gap-2">
                      <Button color="info" onClick={toggleFullscreen}>
                        <i className="mdi mdi-fullscreen me-2" /> Tela Cheia
                      </Button>
                      <Button color="primary" onClick={handleClear}>
                        <i className="mdi mdi-arrow-left me-2" /> Nova Busca
                      </Button>
                    </div>
                  </div>
                )}

                {isFullscreen && (
                  <div className={styles.fullscreenHeader}>
                    <div>
                      <h2 className="mb-0">{selectedMember?.fullName}</h2>
                      {evaluationsSummary.length > 1 && (
                        <p className={styles.scrollHint}>
                          <i className="mdi mdi-arrow-left-right me-2" />
                          {evaluationsSummary.length} avaliações registradas
                        </p>
                      )}
                    </div>
                    <Button color="danger" size="lg" onClick={toggleFullscreen}>
                      <i className="mdi mdi-fullscreen-exit me-2" /> Sair Tela Cheia
                    </Button>
                  </div>
                )}
                
                <Card>
                  <CardBody className="p-0">
                    <div className={styles.tableWrapper}>
                      <table className={`table table-bordered table-hover mb-0 ${styles.comparisonTable}`}>
                        <thead className="table-light">
                          <tr>
                            <th style={{ minWidth: '250px' }}>Objetivo / Tópico</th>
                            {evaluationsSummary.map((evaluation, index) => (
                              <th key={evaluation.id} className="text-center" style={{ minWidth: '180px' }}>
                                <div className="fw-bold">Avaliação {evaluationsSummary.length - index}</div>
                                <div className="d-flex align-items-center justify-content-center gap-2 mt-2">
                                  <small className="text-muted">
                                    {formatDate(evaluation.date)}
                                  </small>
                                  {index === 0 && (
                                    <i className="mdi mdi-check-circle text-success" style={{ fontSize: '1.25rem' }} />
                                  )}
                                </div>
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                      {Object.values(getAllUniqueTopics).map((objective, objIndex) => (
                        <React.Fragment key={objIndex}>
                          <tr className="table-secondary">
                            <td colSpan={evaluationsSummary.length + 1}>
                              <strong>{objective.name}</strong>
                            </td>
                          </tr>
                          {Object.values(objective.topics).map((topic, topicIndex) => (
                            <tr key={topicIndex}>
                              <td className="ps-4">{topic.topicName}</td>
                              {evaluationsSummary.map((evaluation, evalIndex) => {
                                const topicEval = getTopicEvaluation(
                                  evaluation,
                                  topic.idObjective,
                                  topic.idTopic
                                )
                                
                                // Buscar avaliação anterior para comparação
                                const previousEval = evalIndex < evaluationsSummary.length - 1
                                  ? getTopicEvaluation(
                                      evaluationsSummary[evalIndex + 1],
                                      topic.idObjective,
                                      topic.idTopic
                                    )
                                  : null
                                
                                // Calcular evolução
                                let evolution = null
                                if (topicEval && previousEval) {
                                  evolution = (topicEval.levelValue || 0) - (previousEval.levelValue || 0)
                                }
                                
                                return (
                                  <td key={evaluation.id} className="text-center">
                                    {topicEval ? (
                                      <div className="d-flex align-items-center justify-content-center gap-2">
                                        <span className="fw-semibold" style={{ fontSize: '1.1rem' }}>
                                          {topicEval.levelLabel}
                                        </span>
                                        {evolution !== null && evolution !== 0 && (
                                          <span className={`fw-bold ${
                                            evolution > 0 ? 'text-success' : 'text-danger'
                                          }`} style={{ fontSize: '1.1rem' }}>
                                            {evolution > 0 && <i className="mdi mdi-arrow-up" />}
                                            {evolution < 0 && <i className="mdi mdi-arrow-down" />}
                                            {evolution > 0 ? '+' : ''}{evolution}
                                          </span>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-muted fs-4">—</span>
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
                  </CardBody>
                </Card>

                {isFullscreen && (
                  <div className={styles.fullscreenFooter}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <p className="mb-0" style={{ fontSize: '1.25rem', color: '#6c757d' }}>
                          <i className="mdi mdi-calendar-range me-2" />
                          Histórico completo de avaliações
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="mb-0" style={{ fontSize: '1rem', color: '#6c757d' }}>
                          Sistema de Gestão Swim
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </Col>
        </Row>
        </Container>
      </div>

      {/* Modal Fullscreen */}
      {isFullscreen && selectedMember && (
        <div className={styles.fullscreenModal}>
          <div className={styles.fullscreenContainer}>
            {/* Header Simplificado */}
            <div className={styles.fullscreenHeaderSimple}>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h1 className={styles.fullscreenTitle}>{selectedMember.fullName}</h1>
                  <p className={styles.fullscreenSubtitle}>
                    {evaluationsSummary.length} {evaluationsSummary.length === 1 ? 'avaliação registrada' : 'avaliações registradas'}
                  </p>
                </div>
                <button onClick={toggleFullscreen} className={styles.exitButton}>
                  <i className="mdi mdi-close" style={{ fontSize: '1.75rem' }} />
                </button>
              </div>
            </div>

            {/* Tabela */}
            <div className={styles.fullscreenTableContainer}>
              <table className={`table table-bordered mb-0 ${styles.fullscreenTable}`}>
                <thead>
                  <tr>
                    <th>Objetivo / Tópico</th>
                    {evaluationsSummary.map((evaluation, index) => (
                      <th key={evaluation.id} className="text-center">
                        <div className="fw-bold">Avaliação {evaluationsSummary.length - index}</div>
                        <div className="d-flex align-items-center justify-content-center gap-2 mt-2">
                          <small>
                            {formatDate(evaluation.date)}
                          </small>
                          {index === 0 && (
                            <i className="mdi mdi-check-circle" style={{ fontSize: '1.5rem' }} />
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.values(getAllUniqueTopics).map((objective, objIndex) => (
                    <React.Fragment key={objIndex}>
                      <tr className={styles.objectiveRowFullscreen}>
                        <td colSpan={evaluationsSummary.length + 1}>
                          <strong>{objective.name}</strong>
                        </td>
                      </tr>
                      {Object.values(objective.topics).map((topic, topicIndex) => (
                        <tr key={topicIndex} className={topicIndex % 2 === 0 ? styles.evenRow : ''}>
                          <td className="ps-4">{topic.topicName}</td>
                          {evaluationsSummary.map((evaluation, evalIndex) => {
                            const topicEval = getTopicEvaluation(
                              evaluation,
                              topic.idObjective,
                              topic.idTopic
                            )
                            
                            const previousEval = evalIndex < evaluationsSummary.length - 1
                              ? getTopicEvaluation(
                                  evaluationsSummary[evalIndex + 1],
                                  topic.idObjective,
                                  topic.idTopic
                                )
                              : null
                            
                            let evolution = null
                            if (topicEval && previousEval) {
                              evolution = (topicEval.levelValue || 0) - (previousEval.levelValue || 0)
                            }
                            
                            return (
                              <td key={evaluation.id} className="text-center">
                                {topicEval ? (
                                  <div className="d-flex align-items-center justify-content-center gap-2">
                                    <span className="fw-semibold">
                                      {topicEval.levelLabel}
                                    </span>
                                    {evolution !== null && evolution !== 0 && (
                                      <span className={`fw-bold ${
                                        evolution > 0 ? 'text-success' : 'text-danger'
                                      }`}>
                                        {evolution > 0 && <i className="mdi mdi-arrow-up" />}
                                        {evolution < 0 && <i className="mdi mdi-arrow-down" />}
                                        {evolution > 0 ? '+' : ''}{evolution}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-muted fs-4">—</span>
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

            {/* Footer Simplificado */}
            <div className={styles.fullscreenFooterSimple}>
              <div className="d-flex justify-content-between align-items-center w-100">
                <img src={logoSwim} alt="Logo Swim" style={{ height: '60px', opacity: 0.6 }} />
                <Button color="primary" size="lg" onClick={toggleSearchModal}>
                  <i className="mdi mdi-magnify me-2" />
                  Buscar Outro Aluno
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Busca com Teclado */}
      {showSearchModal && (
        <div className={styles.searchModalOverlay} onClick={toggleSearchModal}>
          <div className={styles.searchModalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.searchModalHeader}>
              <h3>Buscar Aluno</h3>
              <button onClick={toggleSearchModal} className={styles.closeModalButton}>
                <i className="mdi mdi-close" />
              </button>
            </div>

            <div className={styles.searchModalBody}>
              {/* Input de Busca */}
              <div className={styles.searchInputDisplay}>
                {searchTerm || <span className="text-muted">Digite o nome do aluno...</span>}
              </div>

              {/* Resultados */}
              {searchTerm.length >= 3 && (
                <div className={styles.searchResults}>
                  {filteredMembers.length > 0 ? (
                    filteredMembers.map(member => (
                      <button
                        key={member.id}
                        className={styles.searchResultItem}
                        onClick={() => handleSelectMemberFromModal(member)}
                      >
                        <div>
                          <div className={styles.resultName}>{member.fullName}</div>
                          <div className={styles.resultMeta}>
                            {member.email || member.phone}
                          </div>
                        </div>
                        <i className="mdi mdi-chevron-right" />
                      </button>
                    ))
                  ) : (
                    <div className={styles.noResults}>
                      <i className="mdi mdi-account-search" />
                      <p>Nenhum aluno encontrado</p>
                    </div>
                  )}
                </div>
              )}

              {searchTerm.length > 0 && searchTerm.length < 3 && (
                <div className={styles.searchHint}>
                  <i className="mdi mdi-information-outline" />
                  <p>Digite pelo menos 3 letras para buscar</p>
                </div>
              )}
            </div>

            {/* Teclado */}
            <div className={styles.searchModalKeyboard}>
              <DigitalKeyboard
                onKeyPress={handleKeyboardInput}
                onBackspace={handleBackspace}
                onClear={() => setSearchTerm("")}
              />
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default EvaluationsKioskPage

