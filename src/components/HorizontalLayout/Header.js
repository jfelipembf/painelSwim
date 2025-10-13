import React from "react"
import PropTypes from "prop-types"

import { connect } from "react-redux"
import { Link } from "react-router-dom"

// Redux Store
import { showRightSidebarAction, toggleLeftmenu } from "../../store/actions"

// reactstrap
import { Container } from "reactstrap"

// Import menuDropdown

import ProfileMenu from "../CommonForBoth/TopbarDropdown/ProfileMenu"
import { usePermissions } from "../../hooks/usePermissions"
import { PERMISSIONS } from "../../constants/permissions"

import styles from "./Header.module.scss"

// imagens
import logoIcon from "../../assets/images/logoIcon.png"
import logoSwim from "../../assets/images/logoSwim.png"

//i18n
import { withTranslation } from "react-i18next"

const Header = (props) => {
  const { hasPermission } = usePermissions()

  return (
    <React.Fragment>
      <div className="navbar-header" style={{ padding: 0 }}>
        {/* mantemos sem padding lateral, mas adicionamos espaço só para a logo */}
        <Container fluid className="px-0">
          <div className="float-start d-flex align-items-center" style={{ paddingLeft: "15px" }}>
            <div className="navbar-brand-box" style={{ padding: 0, width: "auto" }}>
              <Link to="/" className="logo logo-dark">
                <span className="logo-sm">
                  <img src={logoIcon} alt="Painel Swim" height="82" />
                </span>
                <span className="logo-lg">
                  <img src={logoSwim} alt="Painel Swim" height="120" />
                </span>
              </Link>

              <Link to="/" className="logo logo-light">
                <span className="logo-sm">
                  <img src={logoIcon} alt="Painel Swim" height="82" />
                </span>
                <span className="logo-lg">
                  <img src={logoSwim} alt="Painel Swim" height="120" />
                </span>
              </Link>
            </div>

            <button
              type="button"
              className="btn btn-sm px-3 font-size-24 d-lg-none header-item waves-effect waves-light"
              data-toggle="collapse"
              onClick={() => {
                props.toggleLeftmenu(!props.leftMenu)
              }}
              data-target="#topnav-menu-content"
              style={{ marginLeft: "10px" }}
            >
              <i className="mdi mdi-menu"></i>
            </button>
          </div>

          {/* ajusta altura dos componentes da direita */}
          <div className="float-end d-flex align-items-center" style={{ marginTop: "20px", marginRight: "15px" }}>
            {hasPermission(PERMISSIONS.MANAGEMENT_EVALUATIONS_VIEW) && (
              <Link to="/evaluations/kiosk" className={styles.kioskButton}>
                <i className="ti-pulse" /> Avaliações
              </Link>
            )}
            <ProfileMenu />
          </div>
        </Container>
      </div>
    </React.Fragment>
  )
}

Header.propTypes = {
  leftMenu: PropTypes.any,
  showRightSidebar: PropTypes.any,
  showRightSidebarAction: PropTypes.func,
  t: PropTypes.any,
  toggleLeftmenu: PropTypes.func
}

const mapStatetoProps = state => {
  const { layoutType, showRightSidebar, leftMenu } = state.Layout
  return { layoutType, showRightSidebar, leftMenu }
}

export default connect(mapStatetoProps, {
  showRightSidebarAction,
  toggleLeftmenu,
})(withTranslation()(Header))
