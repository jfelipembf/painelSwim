import React , {useEffect} from "react"

import { connect } from "react-redux";

// Pages Components
import Miniwidget from "./Miniwidget"
import Tasks from "./Tasks"


//Import Action to copy breadcrumb items from local state to redux state
import { setBreadcrumbItems } from "../../store/actions";

const Dashboard = (props) => {

  document.title = "Dashboard | Painel Swim - Sistema de Gestão Aquática";


  const breadcrumbItems = [
    { title: "Painel Swim", link: "#" },
    { title: "Dashboard", link: "#" }
  ]

  useEffect(() => {
    props.setBreadcrumbItems('Dashboard' , breadcrumbItems)
  },)

  const reports = [
    { title: "Novos Alunos", iconClass: "account-plus", total: "24", average: "+12%", badgecolor: "info" },
    { title: "Alunos Ativos", iconClass: "account-group", total: "312", average: "+4%", badgecolor: "success" },
    { title: "Avaliados", iconClass: "check-decagram", total: "198", average: "+7%", badgecolor: "primary" },
    { title: "Não Avaliados", iconClass: "alert-circle", total: "45", average: "-6%", badgecolor: "warning" },
  ]

  return (
    <React.Fragment>

      <Miniwidget reports={reports} />

      <Tasks />

    </React.Fragment>
  )
}

export default connect(null, { setBreadcrumbItems })(Dashboard);