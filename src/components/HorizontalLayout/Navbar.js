import PropTypes from "prop-types"
import React from "react"
import { Collapse } from "reactstrap"
import { Link } from "react-router-dom"
import withRouter from "../Common/withRouter"

//i18n
import { withTranslation } from "react-i18next"

import { connect } from "react-redux"

const Navbar = props => {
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
                <li className="nav-item">
                  <Link to="/dashboard" className="nav-link">
                    <i className="ti-dashboard"></i> {props.t("Dashboard")} {props.menuOpen}
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/clients" className="nav-link">
                    <i className="ti-user"></i> Clientes
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/staff" className="nav-link">
                    <i className="ti-id-badge"></i> Funcionários
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/grade" className="nav-link">
                    <i className="ti-calendar"></i> Grade
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/activities" className="nav-link">
                    <i className="ti-layout-grid2"></i> Atividades
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/classes" className="nav-link">
                    <i className="ti-agenda"></i> Turmas
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/areas" className="nav-link">
                    <i className="ti-home"></i> Áreas
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/levels" className="nav-link">
                    <i className="ti-bar-chart"></i> Níveis
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/tasks" className="nav-link">
                    <i className="ti-check-box"></i> Tarefas
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/evaluations/config" className="nav-link">
                    <i className="ti-ruler-pencil"></i> Avaliações
                  </Link>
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
  menuOpen: PropTypes.any,
  t: PropTypes.any,
}

const mapStatetoProps = state => {
  const { leftMenu } = state.Layout
  return { leftMenu }
}

export default withRouter(connect(mapStatetoProps, {})(withTranslation()(Navbar)))
