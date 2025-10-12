import React, { useEffect, useState } from "react"
import { connect } from "react-redux"
import { setBreadcrumbItems } from "../../store/actions"
import KanbanComercial from "../KanbanComercial"
import KanbanOperacional from "../KanbanOperacional"

const Dashboard = (props) => {
  document.title = "Dashboard | Painel Swim"

  const breadcrumbItems = [
    { title: "Painel Swim", link: "#" },
    { title: "Dashboard", link: "#" },
  ]

  const [activeKanban, setActiveKanban] = useState("comercial")

  useEffect(() => {
    props.setBreadcrumbItems("Dashboard", breadcrumbItems)
  }, [])

  return (
    <React.Fragment>
      {activeKanban === "comercial" ? (
        <KanbanComercial {...props} activeKanban={activeKanban} setActiveKanban={setActiveKanban} />
      ) : (
        <KanbanOperacional {...props} activeKanban={activeKanban} setActiveKanban={setActiveKanban} />
      )}
    </React.Fragment>
  )
}

export default connect(null, { setBreadcrumbItems })(Dashboard)