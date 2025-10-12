import React, { createContext, useContext, useMemo } from "react"
import moment from "moment"

const LeadsAnalyticsContext = createContext(null)

export const LeadsAnalyticsProvider = React.memo(({ children, leads }) => {
  
  /**
   * ÍNDICES MEMOIZADOS - Calculados UMA VEZ quando leads muda
   * Lookup O(1) em vez de filter O(n)
   */
  const indices = useMemo(() => {
    const byPeriod = {}
    const byConsultant = {}
    const byTeacher = {}
    const byWeek = {}
    
    leads.forEach(lead => {
      if (!lead.experimental?.scheduled) return
      
      const exp = lead.experimental
      
      // Índice por período (yearMonth)
      if (exp.yearMonth) {
        if (!byPeriod[exp.yearMonth]) byPeriod[exp.yearMonth] = []
        byPeriod[exp.yearMonth].push(lead)
      }
      
      // Índice por consultor
      if (exp.scheduledBy) {
        if (!byConsultant[exp.scheduledBy]) byConsultant[exp.scheduledBy] = {}
        if (!byConsultant[exp.scheduledBy][exp.yearMonth]) {
          byConsultant[exp.scheduledBy][exp.yearMonth] = []
        }
        byConsultant[exp.scheduledBy][exp.yearMonth].push(lead)
      }
      
      // Índice por professor
      if (exp.teacherId) {
        if (!byTeacher[exp.teacherId]) byTeacher[exp.teacherId] = {}
        if (!byTeacher[exp.teacherId][exp.yearMonth]) {
          byTeacher[exp.teacherId][exp.yearMonth] = []
        }
        byTeacher[exp.teacherId][exp.yearMonth].push(lead)
      }
      
      // Índice por semana
      const weekKey = `${exp.year}-${exp.month}-${exp.week}`
      if (!byWeek[weekKey]) byWeek[weekKey] = []
      byWeek[weekKey].push(lead)
    })
    
    return { byPeriod, byConsultant, byTeacher, byWeek }
  }, [leads])
  
  /**
   * FUNÇÕES DE CONSULTA - Usam índices para lookup O(1)
   */
  
  const countExperimentalsInMonth = useMemo(() => {
    return (year, month) => {
      const yearMonth = `${year}-${String(month).padStart(2, '0')}`
      return indices.byPeriod[yearMonth]?.length || 0
    }
  }, [indices])

  const getExperimentalsByPeriod = useMemo(() => {
    return (yearMonth) => {
      return indices.byPeriod[yearMonth] || []
    }
  }, [indices])
  
  const getExperimentalsByWeek = useMemo(() => {
    return (year, month, week) => {
      const weekKey = `${year}-${month}-${week}`
      return indices.byWeek[weekKey] || []
    }
  }, [indices])
  
  const getExperimentalsByConsultant = useMemo(() => {
    return (consultantId, yearMonth = null) => {
      if (!indices.byConsultant[consultantId]) return []
      
      if (yearMonth) {
        return indices.byConsultant[consultantId][yearMonth] || []
      }
      
      // Retorna todos os períodos
      return Object.values(indices.byConsultant[consultantId]).flat()
    }
  }, [indices])
  
  const getExperimentalsByTeacher = useMemo(() => {
    return (teacherId, yearMonth = null) => {
      if (!indices.byTeacher[teacherId]) return []
      
      if (yearMonth) {
        return indices.byTeacher[teacherId][yearMonth] || []
      }
      
      // Retorna todos os períodos
      return Object.values(indices.byTeacher[teacherId]).flat()
    }
  }, [indices])
  
  /**
   * Taxa de comparecimento - Usa índices para performance
   */
  const getAttendanceRate = useMemo(() => {
    return (filters = {}) => {
      let experimentals = []
      
      // Usa índices quando possível
      if (filters.yearMonth && filters.consultantId) {
        experimentals = indices.byConsultant[filters.consultantId]?.[filters.yearMonth] || []
      } else if (filters.yearMonth && filters.teacherId) {
        experimentals = indices.byTeacher[filters.teacherId]?.[filters.yearMonth] || []
      } else if (filters.yearMonth) {
        experimentals = indices.byPeriod[filters.yearMonth] || []
      } else if (filters.consultantId) {
        experimentals = Object.values(indices.byConsultant[filters.consultantId] || {}).flat()
      } else if (filters.teacherId) {
        experimentals = Object.values(indices.byTeacher[filters.teacherId] || {}).flat()
      } else {
        experimentals = Object.values(indices.byPeriod).flat()
      }
      
      const total = experimentals.length
      const attended = experimentals.filter(l => l.experimental?.attended === true).length
      
      return {
        total,
        attended,
        noShow: total - attended,
        rate: total > 0 ? ((attended / total) * 100).toFixed(2) : 0
      }
    }
  }, [indices])
  
  /**
   * Taxa de conversão - Usa índices para performance
   */
  const getConversionRate = useMemo(() => {
    return (filters = {}) => {
      let experimentals = []
      
      // Usa índices quando possível
      if (filters.yearMonth && filters.consultantId) {
        experimentals = indices.byConsultant[filters.consultantId]?.[filters.yearMonth] || []
      } else if (filters.yearMonth && filters.teacherId) {
        experimentals = indices.byTeacher[filters.teacherId]?.[filters.yearMonth] || []
      } else if (filters.yearMonth) {
        experimentals = indices.byPeriod[filters.yearMonth] || []
      } else if (filters.consultantId) {
        experimentals = Object.values(indices.byConsultant[filters.consultantId] || {}).flat()
      } else if (filters.teacherId) {
        experimentals = Object.values(indices.byTeacher[filters.teacherId] || {}).flat()
      } else {
        experimentals = Object.values(indices.byPeriod).flat()
      }
      
      const total = experimentals.filter(l => l.experimental?.attended === true).length
      const converted = experimentals.filter(l => l.experimental?.converted === true).length
      
      return {
        totalAttended: total,
        converted,
        notConverted: total - converted,
        rate: total > 0 ? ((converted / total) * 100).toFixed(2) : 0
      }
    }
  }, [indices])
  
  /**
   * Dashboard de estatísticas completo (memoizado)
   */
  const getExperimentalStats = useMemo(() => {
    return (yearMonth = null) => {
      const currentYearMonth = yearMonth || moment().format('YYYY-MM')
      
      const experimentalsInPeriod = leads.filter(l => 
        l.experimental?.scheduled && 
        l.experimental?.yearMonth === currentYearMonth
      )
      
      return {
        period: currentYearMonth,
        totalScheduled: experimentalsInPeriod.length,
        attendance: getAttendanceRate({ yearMonth: currentYearMonth }),
        conversion: getConversionRate({ yearMonth: currentYearMonth }),
        byDayOfWeek: experimentalsInPeriod.reduce((acc, lead) => {
          const day = lead.experimental.dayOfWeek
          acc[day] = (acc[day] || 0) + 1
          return acc
        }, {})
      }
    }
  }, [leads, getAttendanceRate, getConversionRate])

  /**
   * Estatísticas por consultor (memoizado)
   */
  const getConsultantStats = useMemo(() => {
    return (consultantId, yearMonth = null) => {
      const experimentals = getExperimentalsByConsultant(consultantId, yearMonth)
      
      return {
        totalScheduled: experimentals.length,
        attended: experimentals.filter(l => l.experimental?.attended === true).length,
        noShow: experimentals.filter(l => l.experimental?.attended === false).length,
        converted: experimentals.filter(l => l.experimental?.converted === true).length,
        attendanceRate: getAttendanceRate({ consultantId, yearMonth }),
        conversionRate: getConversionRate({ consultantId, yearMonth })
      }
    }
  }, [leads, getExperimentalsByConsultant, getAttendanceRate, getConversionRate])

  /**
   * Estatísticas por professor (memoizado)
   */
  const getTeacherStats = useMemo(() => {
    return (teacherId, yearMonth = null) => {
      const experimentals = getExperimentalsByTeacher(teacherId, yearMonth)
      
      return {
        totalScheduled: experimentals.length,
        attended: experimentals.filter(l => l.experimental?.attended === true).length,
        noShow: experimentals.filter(l => l.experimental?.attended === false).length,
        converted: experimentals.filter(l => l.experimental?.converted === true).length,
        attendanceRate: getAttendanceRate({ teacherId, yearMonth }),
        conversionRate: getConversionRate({ teacherId, yearMonth })
      }
    }
  }, [leads, getExperimentalsByTeacher, getAttendanceRate, getConversionRate])

  const value = {
    // Contadores
    countExperimentalsInMonth,
    
    // Consultas
    getExperimentalsByPeriod,
    getExperimentalsByWeek,
    getExperimentalsByConsultant,
    getExperimentalsByTeacher,
    
    // Taxas
    getAttendanceRate,
    getConversionRate,
    
    // Dashboards
    getExperimentalStats,
    getConsultantStats,
    getTeacherStats
  }

  return (
    <LeadsAnalyticsContext.Provider value={value}>
      {children}
    </LeadsAnalyticsContext.Provider>
  )
})

export const useLeadsAnalytics = () => {
  const context = useContext(LeadsAnalyticsContext)
  if (!context) {
    throw new Error("useLeadsAnalytics must be used within a LeadsAnalyticsProvider")
  }
  return context
}
