/**
 * Provider Composto para Leads
 * 
 * Une os 3 contextos separados em um único provider
 * para facilitar o uso nos componentes
 */

import React from "react"
import { LeadsProvider, useLeads } from "./LeadsContext"
import { ExperimentalProvider, useExperimental } from "./ExperimentalContext"
import { LeadsAnalyticsProvider, useLeadsAnalytics } from "./LeadsAnalyticsContext"

/**
 * Provider composto que une todos os contextos de leads
 * OTIMIZADO: Evita re-renders desnecessários
 */
export const LeadsManagementProvider = ({ children }) => {
  return (
    <LeadsProvider>
      <NestedProviders>
        {children}
      </NestedProviders>
    </LeadsProvider>
  )
}

/**
 * Nested Providers - Separado para evitar re-render em cascata
 * React.memo previne re-render quando leads não muda de referência
 */
const NestedProviders = React.memo(({ children }) => {
  const { leads, setLeads, loadLeads } = useLeads()
  
  return (
    <ExperimentalProvider leads={leads} setLeads={setLeads} loadLeads={loadLeads}>
      <LeadsAnalyticsProvider leads={leads}>
        {children}
      </LeadsAnalyticsProvider>
    </ExperimentalProvider>
  )
})

/**
 * Hook customizado que une todos os contextos
 * 
 * Uso:
 * const { 
 *   // LeadsContext
 *   leads, loadLeads, createNewLead, updateExistingLead, deleteLead,
 *   // ExperimentalContext
 *   scheduleExperimental, confirmD1, markAttendance,
 *   // LeadsAnalyticsContext
 *   getExperimentalStats, getAttendanceRate, getConversionRate
 * } = useLeadsManagement()
 */
export const useLeadsManagement = () => {
  const leadsContext = useLeads()
  const experimentalContext = useExperimental()
  const analyticsContext = useLeadsAnalytics()
  
  return {
    ...leadsContext,
    ...experimentalContext,
    ...analyticsContext
  }
}

// Exportar hooks individuais também
export { useLeads, useExperimental, useLeadsAnalytics }

// Exportar providers individuais para casos específicos
export { LeadsProvider, ExperimentalProvider, LeadsAnalyticsProvider }
