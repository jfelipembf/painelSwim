import React, { useState, useEffect, useMemo, useCallback, useRef } from "react"
import styles from "./EvaluationsKiosk.module.scss"
import logoSwim from "../../assets/images/logoSwim.png"
import { useMembers } from "../../modules/members/members.context"

const EvaluationsKioskPage = () => {
  const { members, membersLoading, membersLoaded, loadMembers, loadMemberProfile } = useMembers()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [keyboardVisible, setKeyboardVisible] = useState(true)
  const [selectedMember, setSelectedMember] = useState(null)
  const [evaluations, setEvaluations] = useState([])
  const [evaluationsLoading, setEvaluationsLoading] = useState(false)
  const [showScreensaver, setShowScreensaverState] = useState(false)
  
  // Wrapper para atualizar ref
  const setShowScreensaver = (value) => {
    showScreensaverRef.current = value
    setShowScreensaverState(value)
  }
  const [allCampaignImages, setAllCampaignImages] = useState([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [imageFading, setImageFading] = useState(false)
  
  const inactivityTimerRef = useRef(null)
  const imageRotationTimerRef = useRef(null)
  const showScreensaverRef = useRef(false)

  // Carregar membros
  const [membersPrefetched, setMembersPrefetched] = useState(false)

  useEffect(() => {
    if (membersPrefetched) return
    const requireForce = membersLoaded && members.length < 200
    loadMembers(200, false, { force: requireForce })
    setMembersPrefetched(true)
  }, [membersPrefetched, membersLoaded, members.length, loadMembers])

  // Carregar todas as imagens de campanhas ativas
  useEffect(() => {
    const loadActiveCampaigns = async () => {
      try {
        const { collection, query, where, getDocs } = await import('firebase/firestore')
        const { getFirebaseBackend } = await import('../../helpers/firebase_helper')
        
        const backend = getFirebaseBackend()
        const firestore = backend.firestore
        const colRef = collection(firestore, 'marketing')
        
        // Buscar todas as campanhas ativas
        const q = query(colRef, where('status', '==', 'active'))
        const snapshot = await getDocs(q)
        
        if (!snapshot.empty) {
          const now = new Date()
          const campaigns = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }))
          
          // Filtrar por data manualmente
          const activeCampaigns = campaigns.filter(campaign => {
            if (!campaign.startDate || !campaign.endDate) return false
            
            const startDate = new Date(campaign.startDate)
            const endDate = new Date(campaign.endDate)
            
            return now >= startDate && now <= endDate
          })
          
          // Juntar todas as imagens de todas as campanhas ativas
          const allImages = []
          activeCampaigns.forEach(campaign => {
            if (campaign.images && Array.isArray(campaign.images)) {
              allImages.push(...campaign.images)
            }
          })
          
          if (allImages.length > 0) {
            setAllCampaignImages(allImages)
          }
        }
      } catch (error) {
        console.error('❌ Erro ao carregar campanhas:', error)
      }
    }

    loadActiveCampaigns()
  }, [])

  // Reset inactivity timer (usa ref para evitar re-renders)
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current)
    }

    // Se já está no screensaver, sair dele
    if (showScreensaverRef.current) {
      setShowScreensaver(false)
      setCurrentImageIndex(0)
      setImageFading(false)
      if (imageRotationTimerRef.current) {
        clearInterval(imageRotationTimerRef.current)
      }
    }

    // Iniciar novo timer de 1 minuto (60000ms)
    inactivityTimerRef.current = setTimeout(() => {
      if (allCampaignImages && allCampaignImages.length > 0) {
        setShowScreensaver(true)
        setCurrentImageIndex(0)
        setImageFading(false)
      }
    }, 60000) // 1 minuto
  }, [allCampaignImages])

  // Rotação de imagens com fade
  useEffect(() => {
    if (showScreensaver && allCampaignImages && allCampaignImages.length > 1) {
      imageRotationTimerRef.current = setInterval(() => {
        // Inicia o fade out
        setImageFading(true)
        
        // Após 1 segundo (tempo do fade), troca a imagem
        setTimeout(() => {
          setCurrentImageIndex(prev => (prev + 1) % allCampaignImages.length)
          setImageFading(false)
        }, 1000)
      }, 10000) // Trocar imagem a cada 10 segundos

      return () => {
        if (imageRotationTimerRef.current) {
          clearInterval(imageRotationTimerRef.current)
        }
      }
    }
  }, [showScreensaver, allCampaignImages])

  // Detectar atividade do usuário
  useEffect(() => {
    const events = ['mousedown', 'keypress', 'touchstart', 'click']
    
    const handleActivity = () => {
      // Se o screensaver está ativo, NÃO reseta o timer
      // (só o botão do teclado pode sair)
      if (!showScreensaverRef.current) {
        resetInactivityTimer()
      }
    }
    
    events.forEach(event => {
      document.addEventListener(event, handleActivity, { passive: true })
    })

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity)
      })
    }
  }, [resetInactivityTimer])
  
  // Iniciar timer na montagem inicial apenas
  useEffect(() => {
    resetInactivityTimer()
  }, [])

  const handleKeyPress = (key) => {
    setSearchTerm(prev => prev + key)
    resetInactivityTimer()
  }

  const handleBackspace = () => {
    setSearchTerm(prev => prev.slice(0, -1))
    resetInactivityTimer()
  }

  const handleClear = () => {
    setSearchTerm("")
    setSelectedMember(null)
    setEvaluations([])
    setKeyboardVisible(true)
    resetInactivityTimer()
  }

  const toggleKeyboard = () => {
    setKeyboardVisible(prev => !prev)
    resetInactivityTimer()
  }

  // Filtrar membros baseado no termo de busca
  const filteredMembers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term || term.length < 3) return []

    return members
      .filter(member =>
        [member.fullName, member.email, member.phone]
          .filter(Boolean)
          .some(value => value.toLowerCase().includes(term))
      )
      .slice(0, 5)
  }, [members, searchTerm])

  // Selecionar aluno e carregar avaliações
  const handleSelectMember = async (member) => {
    setEvaluationsLoading(true)
    setKeyboardVisible(false)
    
    try {
      const profile = await loadMemberProfile(member.id, { forceRefresh: true })
      
      // Buscar avaliações do aluno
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
      setSearchTerm("")
    } catch (error) {
      console.error('Erro ao carregar avaliações:', error)
      setEvaluations([])
    } finally {
      setEvaluationsLoading(false)
    }
  }

  // Função para formatar data
  const formatDate = (date) => {
    if (!date) return 'Data não disponível'
    
    let dateObj
    if (date?.toDate) dateObj = date.toDate()
    else if (date instanceof Date) dateObj = date
    else if (typeof date === 'string') dateObj = new Date(date)
    else if (typeof date === 'number') dateObj = new Date(date)
    else return 'Data inválida'
    
    if (isNaN(dateObj.getTime())) return 'Data inválida'
    
    return dateObj.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  // Preparar avaliações ordenadas por data
  const evaluationsSummary = useMemo(() => {
    if (!evaluations || evaluations.length === 0) return []

    return evaluations
      .map(evaluation => ({
        id: evaluation.id,
        date: evaluation.updatedAt || evaluation.createdAt,
        topicEvaluations: evaluation.topicEvaluations || []
      }))
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [evaluations])

  // Buscar todos os objetivos e tópicos únicos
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

  // Função para buscar avaliação de um tópico específico
  const getTopicEvaluation = (evaluation, idObjective, idTopic) => {
    if (!evaluation.topicEvaluations) return null
    return evaluation.topicEvaluations.find(
      t => t.idObjective === idObjective && t.idTopic === idTopic
    )
  }

  const keys = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
  ]

  return (
    <div className={styles.kioskLayout}>
      {/* Screensaver - Campanha de Marketing */}
      {showScreensaver && allCampaignImages && allCampaignImages.length > 0 ? (
        <div className={styles.screensaverOverlay}>
          <img 
            src={allCampaignImages[currentImageIndex]} 
            alt="Campanha Marketing"
            className={`${styles.screensaverImage} ${imageFading ? styles.fadeOut : ''}`}
          />
          
          {/* Botão do teclado piscando */}
          <button 
            className={`${styles.toggleButton} ${styles.pulsing}`}
            onClick={resetInactivityTimer}
          >
            <i className="mdi mdi-keyboard"></i>
          </button>
          
          {/* Indicador de imagens */}
          {allCampaignImages.length > 1 && (
            <div className={styles.imageIndicator}>
              {allCampaignImages.map((_, index) => (
                <span 
                  key={index} 
                  className={`${styles.dot} ${index === currentImageIndex ? styles.active : ''}`}
                />
              ))}
            </div>
          )}
          
          {/* Texto de instrução */}
          <div className={styles.screensaverText}>
            <h2>Toque no botão do teclado para buscar suas avaliações</h2>
          </div>
        </div>
      ) : null}
      
      {/* Fundo com gradiente */}
      <div className={styles.oceanBackground}></div>
      
      {/* Logo no canto superior esquerdo */}
      <div className={styles.logoContainer}>
        <img src={logoSwim} alt="Logo Swim" className={styles.logo} />
      </div>
      
      {/* Input de busca - sempre visível */}
      {(keyboardVisible || selectedMember) && (
        <div className={styles.searchInputContainer}>
          <div className={styles.searchInputBox}>
            <i className={selectedMember ? "mdi mdi-account-circle" : "mdi mdi-account-search"}></i>
            <div className={styles.searchInputDisplay}>
              {selectedMember ? (
                selectedMember.fullName
              ) : (
                searchTerm || <span className={styles.placeholder}>Digite o nome do aluno...</span>
              )}
            </div>
            {selectedMember && (
              <button className={styles.clearButton} onClick={handleClear}>
                <i className="mdi mdi-close-circle"></i>
              </button>
            )}
          </div>
          
          {/* Resultados da busca */}
          {!selectedMember && filteredMembers.length > 0 && (
            <div className={styles.searchResults}>
              {filteredMembers.map(member => (
                <button
                  key={member.id}
                  className={styles.searchResultItem}
                  onClick={() => handleSelectMember(member)}
                >
                  <div className={styles.resultInfo}>
                    <div className={styles.resultName}>{member.fullName}</div>
                    <div className={styles.resultMeta}>
                      {member.email || member.phone}
                    </div>
                  </div>
                  <i className="mdi mdi-chevron-right"></i>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      
      {/* Tabela de avaliações - aparece quando um aluno é selecionado */}
      {selectedMember && (
        <div className={styles.evaluationsContainer}>

          {evaluationsLoading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
              <p>Carregando avaliações...</p>
            </div>
          ) : evaluationsSummary.length === 0 ? (
            <div className={styles.noDataContainer}>
              <i className="mdi mdi-clipboard-text-off"></i>
              <h3>Nenhuma avaliação encontrada</h3>
              <p>Este aluno ainda não possui avaliações registradas.</p>
            </div>
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.evaluationsTable}>
                <thead>
                  <tr>
                    <th>Objetivo / Tópico</th>
                    {evaluationsSummary.map((evaluation, index) => (
                      <th key={evaluation.id}>
                        <div>Avaliação {evaluationsSummary.length - index}</div>
                        <div className={styles.evalDate}>
                          {formatDate(evaluation.date)}
                          {index === 0 && <i className="mdi mdi-check-circle"></i>}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.values(getAllUniqueTopics).map((objective, objIndex) => (
                    <React.Fragment key={objIndex}>
                      <tr className={styles.objectiveRow}>
                        <td colSpan={evaluationsSummary.length + 1}>
                          <div className={styles.objectiveContent}>
                            <i className="mdi mdi-check-circle"></i>
                            <strong>{objective.name}</strong>
                          </div>
                        </td>
                      </tr>
                      {Object.values(objective.topics).map((topic, topicIndex) => (
                        <tr key={topicIndex} className={topicIndex % 2 === 0 ? styles.evenRow : ''}>
                          <td className={styles.topicCell}>{topic.topicName}</td>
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
                            
                            const hasPositiveEvolution = evolution !== null && evolution > 0
                            
                            return (
                              <td 
                                key={evaluation.id} 
                                className={`${styles.levelCell} ${hasPositiveEvolution ? styles.hasPositiveEvolution : ''}`}
                              >
                                {topicEval ? (
                                  <div className={styles.levelContent}>
                                    <span className={styles.levelText}>{topicEval.levelLabel}</span>
                                    {evolution !== null && evolution !== 0 && (
                                      <span className={`${styles.evolution} ${evolution > 0 ? styles.positive : styles.negative}`}>
                                        {evolution > 0 && <i className="mdi mdi-arrow-up" />}
                                        {evolution < 0 && <i className="mdi mdi-arrow-down" />}
                                        {evolution > 0 ? '+' : ''}{evolution}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className={styles.noData}>—</span>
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
          )}
        </div>
      )}
      
      {/* Botão para mostrar/ocultar teclado */}
      <button 
        className={`${styles.toggleButton} ${!keyboardVisible ? styles.buttonHidden : ''}`}
        onClick={toggleKeyboard}
      >
        <i className={`mdi mdi-${keyboardVisible ? 'chevron-down' : 'keyboard'}`}></i>
      </button>
      
      {/* Componente translúcido na parte de baixo */}
      <div className={`${styles.bottomPanel} ${!keyboardVisible ? styles.hidden : ''}`}>
        <div className={styles.keyboard}>
          {/* Primeira linha */}
          <div className={styles.keyboardRow}>
            {keys[0].map(key => (
              <button
                key={key}
                className={styles.key}
                onClick={() => handleKeyPress(key)}
              >
                {key}
              </button>
            ))}
          </div>

          {/* Segunda linha */}
          <div className={styles.keyboardRow}>
            <div className={styles.spacer}></div>
            {keys[1].map(key => (
              <button
                key={key}
                className={styles.key}
                onClick={() => handleKeyPress(key)}
              >
                {key}
              </button>
            ))}
            <div className={styles.spacer}></div>
          </div>

          {/* Terceira linha */}
          <div className={styles.keyboardRow}>
            <button className={`${styles.key} ${styles.actionKey}`} onClick={handleClear}>
              <i className="mdi mdi-close-circle"></i>
            </button>
            {keys[2].map(key => (
              <button
                key={key}
                className={styles.key}
                onClick={() => handleKeyPress(key)}
              >
                {key}
              </button>
            ))}
            <button className={`${styles.key} ${styles.actionKey}`} onClick={handleBackspace}>
              <i className="mdi mdi-backspace"></i>
            </button>
          </div>

          {/* Espaço */}
          <div className={styles.keyboardRow}>
            <button className={`${styles.key} ${styles.spaceKey}`} onClick={() => handleKeyPress(' ')}>
              ESPAÇO
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EvaluationsKioskPage
