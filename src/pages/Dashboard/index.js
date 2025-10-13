import React, { useEffect, useMemo, useState } from "react"
import { connect } from "react-redux"
import { Navigate } from "react-router-dom"
import { setBreadcrumbItems } from "../../store/actions"
import { usePermissions } from "../../hooks/usePermissions"
import { PERMISSIONS } from "../../constants/permissions"
import KanbanComercial from "../KanbanComercial"
import KanbanOperacional from "../KanbanOperacional"

const Dashboard = (props) => {
  document.title = "Dashboard | Painel Swim"
  
  const { hasPermission } = usePermissions()

  const breadcrumbItems = [
    { title: "Painel Swim", link: "#" },
    { title: "Dashboard", link: "#" },
  ]

  // Verifica permissões
  const canViewGeneral = hasPermission(PERMISSIONS.DASHBOARD_VIEW)
  const canViewOperational = hasPermission(PERMISSIONS.DASHBOARD_OPERATIONAL_VIEW) || canViewGeneral
  const canViewCommercial = hasPermission(PERMISSIONS.DASHBOARD_COMMERCIAL_VIEW) || canViewGeneral

  // Define dashboard padrão baseado em permissões
  const defaultKanban = useMemo(() => {
    if (canViewCommercial) return "comercial"
    if (canViewOperational) return "operacional"
    return "comercial"
  }, [canViewCommercial, canViewOperational])

  const [activeKanban, setActiveKanban] = useState(defaultKanban)

  useEffect(() => {
    props.setBreadcrumbItems("Dashboard", breadcrumbItems)
  }, [])

  useEffect(() => {
    setActiveKanban(prev => {
      if (prev === "comercial" && !canViewCommercial && canViewOperational) {
        return "operacional"
      }
      if (prev === "operacional" && !canViewOperational && canViewCommercial) {
        return "comercial"
      }
      if (!canViewOperational && !canViewCommercial) {
        return defaultKanban
      }
      return prev
    })
  }, [canViewCommercial, canViewOperational, defaultKanban])

  // Se não tem permissão para nenhum dashboard, redireciona
  if (!canViewOperational && !canViewCommercial) {
    return <Navigate to="/profile" replace />
  }

  return (
    <React.Fragment>
      {activeKanban === "comercial" && canViewCommercial ? (
        <KanbanComercial 
          {...props} 
          activeKanban={activeKanban} 
          setActiveKanban={setActiveKanban}
          canViewOperational={canViewOperational}
          canViewCommercial={canViewCommercial}
        />
      ) : activeKanban === "operacional" && canViewOperational ? (
        <KanbanOperacional 
          {...props} 
          activeKanban={activeKanban} 
          setActiveKanban={setActiveKanban}
          canViewOperational={canViewOperational}
          canViewCommercial={canViewCommercial}
        />
      ) : null}
    </React.Fragment>
  )
}

export default connect(null, { setBreadcrumbItems })(Dashboard)