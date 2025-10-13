import PropTypes from "prop-types"
import React, { useEffect } from "react"
import { Collapse } from "reactstrap"
import { Link } from "react-router-dom"
import withRouter from "components/Common/withRouter"

import { withTranslation } from "react-i18next"

import { connect } from "react-redux"
import { usePermissions } from "../../hooks/usePermissions"
import { PERMISSIONS } from "../../constants/permissions"
import { useToast } from "../../hooks/ui/useToast"

const Navbar = props => {
  const { hasPermission, hasAnyPermission } = usePermissions()
  const { showWarning } = useToast()

  // Handler para clique em menu sem permissão
  const handleNoPermissionClick = (e, menuName) => {
    e.preventDefault()
    showWarning(`Você não tem permissão para acessar ${menuName}. Solicite acesso ao administrador do sistema.`)
  }

  useEffect(() => {
    const pathName = process.env.PUBLIC_URL + props.router.location.pathname

    let matchingMenuItem = null
    const navigation = document.getElementById("navigation")
    if (!navigation) return

    const items = navigation.getElementsByTagName("a")
    removeActivation(items)
    for (let i = 0; i < items.length; ++i) {
      if (pathName === items[i].pathname) {
        matchingMenuItem = items[i]
        break
      }
    }
    if (matchingMenuItem) {
      activateParentDropdown(matchingMenuItem)
    }
  })

  const removeActivation = items => {
    for (let i = 0; i < items.length; ++i) {
      const item = items[i]
      const parent = item.parentElement
      item.classList.remove("active")
      if (parent) {
        parent.classList.remove("active")
      }
    }
  }

  const activateParentDropdown = item => {
    item.classList.add("active")
    let parent = item.parentElement
    while (parent) {
      parent.classList.add("active")
      parent = parent.parentElement
    }
  }

  return (
    <React.Fragment>
      <div className="container-fluid">
        <div className="topnav">
          <nav
            className="navbar navbar-light navbar-expand-lg topnav-menu"
            id="navigation"
          >
            <Collapse
              isOpen={props.leftMenu}
              className="navbar-collapse"
              id="topnav-menu-content"
            >
              <ul className="navbar-nav">
                {/* Dashboard */}
                <li className="nav-item">
                  {hasAnyPermission([
                    PERMISSIONS.DASHBOARD_VIEW,
                    PERMISSIONS.DASHBOARD_OPERATIONAL_VIEW,
                    PERMISSIONS.DASHBOARD_COMMERCIAL_VIEW,
                  ]) ? (
                    <Link className="nav-link" to="/dashboard">
                      <i className="ti-dashboard" /> {props.t("Dashboard")}
                    </Link>
                  ) : (
                    <a 
                      href="#" 
                      className="nav-link" 
                      style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      onClick={(e) => handleNoPermissionClick(e, 'Dashboard')}
                    >
                      <i className="ti-dashboard" /> {props.t("Dashboard")}
                    </a>
                  )}
                </li>

                {/* Alunos/Clientes */}
                <li className="nav-item">
                  {hasPermission(PERMISSIONS.MEMBERS_VIEW) ? (
                    <Link className="nav-link" to="/members">
                      <i className="ti-user" /> Alunos
                    </Link>
                  ) : (
                    <a 
                      href="#" 
                      className="nav-link" 
                      style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      onClick={(e) => handleNoPermissionClick(e, 'Alunos')}
                    >
                      <i className="ti-user" /> Alunos
                    </a>
                  )}
                </li>

                {/* Colaboradores/Funcionários */}
                <li className="nav-item">
                  {hasPermission(PERMISSIONS.EMPLOYEES_VIEW) ? (
                    <Link className="nav-link" to="/employees">
                      <i className="ti-briefcase" /> Colaboradores
                    </Link>
                  ) : (
                    <a 
                      href="#" 
                      className="nav-link" 
                      style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      onClick={(e) => handleNoPermissionClick(e, 'Colaboradores')}
                    >
                      <i className="ti-briefcase" /> Colaboradores
                    </a>
                  )}
                </li>

                {/* Atividades */}
                <li className="nav-item">
                  {hasPermission(PERMISSIONS.ACTIVITIES_VIEW) ? (
                    <Link className="nav-link" to="/activities">
                      <i className="ti-calendar" /> Atividades
                    </Link>
                  ) : (
                    <a 
                      href="#" 
                      className="nav-link" 
                      style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      onClick={(e) => handleNoPermissionClick(e, 'Atividades')}
                    >
                      <i className="ti-calendar" /> Atividades
                    </a>
                  )}
                </li>

                {/* Grade de Horários */}
                <li className="nav-item">
                  {hasPermission(PERMISSIONS.ADMIN_SCHEDULE_VIEW) ? (
                    <Link className="nav-link" to="/admin/schedule">
                      <i className="ti-layout-grid2" /> Grade de Horários
                    </Link>
                  ) : (
                    <a 
                      href="#" 
                      className="nav-link" 
                      style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      onClick={(e) => handleNoPermissionClick(e, 'Grade de Horários')}
                    >
                      <i className="ti-layout-grid2" /> Grade de Horários
                    </a>
                  )}
                </li>

                {/* Administrativo */}
                <li className="nav-item">
                  {hasAnyPermission([
                    PERMISSIONS.ADMIN_AREAS_VIEW,
                    PERMISSIONS.ADMIN_ROLES_VIEW,
                    PERMISSIONS.ADMIN_SERVICES_VIEW,
                    PERMISSIONS.ADMIN_PRODUCTS_VIEW,
                    PERMISSIONS.ADMIN_CLASSES_VIEW,
                    PERMISSIONS.ADMIN_LEVELS_VIEW,
                  ]) ? (
                    <Link className="nav-link" to="/admin">
                      <i className="ti-settings" /> Administrativo
                    </Link>
                  ) : (
                    <a 
                      href="#" 
                      className="nav-link" 
                      style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      onClick={(e) => handleNoPermissionClick(e, 'Administrativo')}
                    >
                      <i className="ti-settings" /> Administrativo
                    </a>
                  )}
                </li>

                {/* Gerencial */}
                <li className="nav-item">
                  {hasAnyPermission([
                    PERMISSIONS.MANAGEMENT_EVALUATIONS_VIEW,
                    PERMISSIONS.MANAGEMENT_CAMPAIGNS_VIEW,
                    PERMISSIONS.MANAGEMENT_CONTRACTS_VIEW,
                  ]) ? (
                    <Link className="nav-link" to="/management">
                      <i className="ti-bar-chart" /> Gerencial
                    </Link>
                  ) : (
                    <a 
                      href="#" 
                      className="nav-link" 
                      style={{ opacity: 0.4, cursor: 'not-allowed' }}
                      onClick={(e) => handleNoPermissionClick(e, 'Gerencial')}
                    >
                      <i className="ti-bar-chart" /> Gerencial
                    </a>
                  )}
                </li>
              </ul>
            </Collapse>
          </nav>
        </div>
      </div>
    </React.Fragment>
  )
}

Navbar.propTypes = {
  leftMenu: PropTypes.any,
  location: PropTypes.any,
  t: PropTypes.any,
}

const mapStatetoProps = state => {
  const { leftMenu } = state.Layout
  return { leftMenu }
}

export default withRouter(
  connect(mapStatetoProps, {})(withTranslation()(Navbar))
)
