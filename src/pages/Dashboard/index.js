import React, { useEffect, useState } from "react"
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
  const canViewOperational = hasPermission(PERMISSIONS.DASHBOARD_OPERATIONAL_VIEW)
  const canViewCommercial = hasPermission(PERMISSIONS.DASHBOARD_COMMERCIAL_VIEW)

  // Define dashboard padrão baseado em permissões
  const getDefaultDashboard = () => {
    if (canViewCommercial) return "comercial"
    if (canViewOperational) return "operacional"
    return "comercial" // fallback
  }

  const [activeKanban, setActiveKanban] = useState(getDefaultDashboard())

  useEffect(() => {
    props.setBreadcrumbItems("Dashboard", breadcrumbItems)
  }, [])

  // Se não tem permissão para nenhum dashboard, redireciona
  if (!canViewOperational && !canViewCommercial) {
    return <Navigate to="/profile" replace />
  }

  // Se está tentando ver um dashboard sem permissão, redireciona para o permitido
  if (activeKanban === "comercial" && !canViewCommercial && canViewOperational) {
    setActiveKanban("operacional")
  }
  if (activeKanban === "operacional" && !canViewOperational && canViewCommercial) {
    setActiveKanban("comercial")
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