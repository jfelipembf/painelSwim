import React, { createContext, useCallback, useContext, useState } from "react"
import { useToast } from "../../../hooks/ui/useToast"
import { updateLead as updateLeadRequest } from "../leads.db"
import { sendWhatsAppText } from "../../../services/evolutionApi"
import moment from "moment"
import "moment/locale/pt-br"

moment.locale('pt-br')

const ExperimentalContext = createContext(null)

export const ExperimentalProvider = React.memo(({ children, leads, setLeads, loadLeads }) => {
  const { showSuccess, showError } = useToast()
  const [saving, setSaving] = useState(false)

  /**
   * Agenda aula experimental e envia WhatsApp automático
   */
  const scheduleExperimental = useCallback(async (leadId, scheduleData) => {
    try {
      setSaving(true)
      
      const lead = leads.find(l => l.id === leadId)
      if (!lead) throw new Error("Lead não encontrado")
      
      // Obter informações do consultor/criador
      const consultantId = lead.createdBy || lead.consultantId || null
      const consultantName = lead.createdByName || lead.consultantName || null
      
      // Criar timestamps para facilitar consultas
      const scheduledAt = new Date()
      const scheduledDate = new Date(scheduleData.date)
      const year = scheduledDate.getFullYear()
      const month = scheduledDate.getMonth() + 1
      const week = Math.ceil(scheduledDate.getDate() / 7)
      const dayOfWeek = scheduledDate.getDay()
      
      // Estrutura otimizada para consultas
      const experimentalData = {
        scheduled: true,
        confirmedD1: false,
        attended: null,
        converted: false,
        date: scheduleData.date,
        time: scheduleData.time,
        scheduledAt: scheduledAt.toISOString(),
        year,
        month,
        week,
        dayOfWeek,
        yearMonth: `${year}-${String(month).padStart(2, '0')}`,
        teacherId: scheduleData.teacherId || null,
        teacherName: scheduleData.teacherName || null,
        teacherPhone: scheduleData.teacherPhone || null,
        scheduledBy: consultantId,
        scheduledByName: consultantName,
        confirmedAt: null,
        attendedAt: null,
        convertedAt: null,
        noShowCount: lead.experimental?.noShowCount || 0,
        lastNoShowDate: lead.experimental?.lastNoShowDate || null,
        notes: lead.experimental?.notes || []
      }
      
      // Adicionar substatus "scheduled"
      const newSubstatus = lead.substatus || []
      if (!newSubstatus.includes('scheduled')) {
        newSubstatus.push('scheduled')
      }
      
      // Atualização otimista
      setLeads(prevLeads => 
        prevLeads.map(l => 
          l.id === leadId 
            ? { ...l, experimental: experimentalData, substatus: newSubstatus } 
            : l
        )
      )
      
      // Atualizar no Firebase
      await updateLeadRequest(leadId, {
        experimental: experimentalData,
        substatus: newSubstatus
      })
      
      // Enviar WhatsApp
      await sendExperimentalNotifications(lead, scheduleData)
      
    } catch (error) {
      console.error("Erro ao agendar experimental:", error)
      showError(error?.message || "Erro ao agendar experimental")
      await loadLeads()
      throw error
    } finally {
      setSaving(false)
    }
  }, [leads, setLeads, loadLeads, showSuccess, showError])

  /**
   * Envia notificações via WhatsApp para aluno e professor
   */
  const sendExperimentalNotifications = async (lead, scheduleData) => {
    const formattedDate = moment(scheduleData.date).format('DD/MM/YYYY')
    const formattedDay = moment(scheduleData.date).format('dddd')
    
    console.log('📱 Dados de agendamento:', {
      leadPhone: lead.phone,
      teacherName: scheduleData.teacherName,
      teacherPhone: scheduleData.teacherPhone,
      scheduleData
    })
    
    let studentSent = false
    let teacherSent = false
    
    // Mensagem para o aluno
    try {
      const studentMessage = `Olá ${lead.name}! 👋\n\n` +
        `Sua aula experimental na *A2 Aquática* está agendada para:\n\n` +
        `📅 *${formattedDay}, ${formattedDate}* às *${scheduleData.time}*\n` +
        `👨‍🏫 Professor(a): *${scheduleData.teacherName}*\n\n` +
        `Estamos ansiosos para te receber! 🏊‍♂️\n\n` +
        `Caso precise reagendar, entre em contato conosco.\n\n` +
        `_A2 Aquática_`
      
      console.log('📤 Enviando WhatsApp para aluno:', lead.phone)
      await sendWhatsAppText({
        number: lead.phone,
        text: studentMessage
      })
      console.log('✅ WhatsApp enviado para aluno')
      studentSent = true
      
      // Delay de 2 segundos entre envios
      await new Promise(resolve => setTimeout(resolve, 2000))
    } catch (studentError) {
      console.error("❌ Erro ao enviar WhatsApp para aluno:", studentError)
    }
    
    // Mensagem para o professor
    if (scheduleData.teacherPhone) {
      try {
        const teacherMessage = `Olá Prof. ${scheduleData.teacherName}! 👋\n\n` +
          `Você tem uma aula experimental agendada:\n\n` +
          `👤 Aluno(a): *${lead.name}*\n` +
          `📅 *${formattedDay}, ${formattedDate}* às *${scheduleData.time}*\n\n` +
          `_A2 Aquática_`
        
        console.log('📤 Enviando WhatsApp para professor:', scheduleData.teacherPhone)
        await sendWhatsAppText({
          number: scheduleData.teacherPhone,
          text: teacherMessage
        })
        console.log('✅ WhatsApp enviado para professor')
        teacherSent = true
      } catch (teacherError) {
        console.error("❌ Erro ao enviar WhatsApp para professor:", teacherError)
      }
    } else {
      console.warn('⚠️ Professor sem telefone cadastrado')
    }
    
    // Notificação baseada no resultado
    if (studentSent && teacherSent) {
      showSuccess(`Experimental agendada! Confirmações enviadas via WhatsApp para ${lead.name} e ${scheduleData.teacherName}!`)
    } else if (studentSent && !teacherSent) {
      showSuccess(`Experimental agendada! Confirmação enviada para ${lead.name}. Não foi possível enviar para o professor.`)
    } else if (!studentSent && teacherSent) {
      showSuccess(`Experimental agendada! Confirmação enviada para ${scheduleData.teacherName}. Não foi possível enviar para o aluno.`)
    } else {
      showError("Experimental agendada, mas não foi possível enviar as mensagens via WhatsApp.")
    }
  }

  /**
   * Confirma D-1 da experimental
   */
  const confirmD1 = useCallback(async (leadId) => {
    try {
      setSaving(true)
      
      const confirmedAt = new Date().toISOString()
      
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId 
            ? { 
                ...lead, 
                experimental: { 
                  ...lead.experimental, 
                  confirmedD1: true,
                  confirmedAt
                }
              } 
            : lead
        )
      )
      
      await updateLeadRequest(leadId, { 
        'experimental.confirmedD1': true,
        'experimental.confirmedAt': confirmedAt
      })
      
      showSuccess("Confirmação D-1 registrada!")
    } catch (error) {
      console.error("Erro ao confirmar D-1:", error)
      showError(error?.message || "Erro ao confirmar D-1")
      await loadLeads()
    } finally {
      setSaving(false)
    }
  }, [setLeads, loadLeads, showSuccess, showError])

  /**
   * Marca comparecimento da experimental
   */
  const markAttendance = useCallback(async (leadId, attended = true) => {
    try {
      setSaving(true)
      
      const attendedAt = new Date().toISOString()
      const lead = leads.find(l => l.id === leadId)
      const currentNoShowCount = lead?.experimental?.noShowCount || 0
      
      setLeads(prevLeads => 
        prevLeads.map(l => 
          l.id === leadId 
            ? { 
                ...l, 
                experimental: { 
                  ...l.experimental, 
                  attended,
                  attendedAt: attended ? attendedAt : null,
                  noShowCount: attended ? 0 : currentNoShowCount + 1,
                  lastNoShowDate: attended ? null : attendedAt
                }
              } 
            : l
        )
      )
      
      await updateLeadRequest(leadId, { 
        'experimental.attended': attended,
        'experimental.attendedAt': attended ? attendedAt : null,
        'experimental.noShowCount': attended ? 0 : currentNoShowCount + 1,
        'experimental.lastNoShowDate': attended ? null : attendedAt
      })
      
      showSuccess(attended ? "Comparecimento registrado!" : "Falta registrada.")
    } catch (error) {
      console.error("Erro ao marcar comparecimento:", error)
      showError(error?.message || "Erro ao marcar comparecimento")
      await loadLeads()
    } finally {
      setSaving(false)
    }
  }, [leads, setLeads, loadLeads, showSuccess, showError])

  const value = {
    saving,
    scheduleExperimental,
    confirmD1,
    markAttendance
  }

  return (
    <ExperimentalContext.Provider value={value}>
      {children}
    </ExperimentalContext.Provider>
  )
})

export const useExperimental = () => {
  const context = useContext(ExperimentalContext)
  if (!context) {
    throw new Error("useExperimental must be used within an ExperimentalProvider")
  }
  return context
}
