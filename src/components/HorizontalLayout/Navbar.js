import PropTypes from "prop-types"
import React, { useEffect } from "react"
import { Collapse } from "reactstrap"
import { Link } from "react-router-dom"
import withRouter from "components/Common/withRouter"

import { withTranslation } from "react-i18next"

import { connect } from "react-redux"

const Navbar = props => {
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
                <li className="nav-item">
                  <Link className="nav-link" to="/dashboard">
                    <i className="ti-dashboard" /> {props.t("Dashboard")}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/members">
                    <i className="ti-user" /> Clientes
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/employees">
                    <i className="ti-briefcase" /> Funcionários
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/activities">
                    <i className="ti-calendar" /> Atividades
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin/schedule">
                    <i className="ti-layout-grid2" /> Grade de Horários
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin">
                    <i className="ti-settings" /> Administrativo
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/management">
                    <i className="ti-bar-chart" /> Gerencial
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
  t: PropTypes.any,
}

const mapStatetoProps = state => {
  const { leftMenu } = state.Layout
  return { leftMenu }
}

export default withRouter(
  connect(mapStatetoProps, {})(withTranslation()(Navbar))
)
