import PropTypes from "prop-types"
import React, { useMemo } from "react"

import { connect } from "react-redux"

import { Link } from "react-router-dom"

// import megamenuImg from "../../assets/images/megamenu-img.png"
import logoIcon from "../../assets/images/logoIcon.png"
import logoSwim from "../../assets/images/logoSwim.png"

import ProfileMenu from "../CommonForBoth/TopbarDropdown/ProfileMenu"
import { useAuth, useStaff } from "../../contexts"
import defaultAvatar from "../../assets/images/users/user-1.jpg"

//i18n
import { withTranslation } from "react-i18next"

// Redux Store
import {
  showRightSidebarAction,
  toggleLeftmenu,
  changeSidebarType,
} from "../../store/actions"

const Header = (props) => {
  const { user } = useAuth()
  const { staff } = useStaff()

  const authUid = useMemo(() => (
    user?.uid
    || user?.user?.uid
    || user?.authUid
    || user?.meta?.uid
    || null
  ), [user])

  const staffProfile = useMemo(() => {
    if (!authUid || !Array.isArray(staff)) return null
    return staff.find((item) => item?.id === authUid || item?.authUid === authUid) || null
  }, [authUid, staff])

  const displayName = useMemo(() => {
    const staffName = staffProfile
      ? `${staffProfile.firstName ?? ""} ${staffProfile.lastName ?? ""}`.trim()
      : ""

    const fallbackName = user?.displayName
      || user?.fullName
      || user?.name
      || user?.profile?.name
      || user?.email
      || "Usuário"

    return staffName || fallbackName
  }, [staffProfile, user])

  const avatarSrc = useMemo(() => (
    staffProfile?.photoUrl
    || staffProfile?.meta?.photoUrl
    || staffProfile?.meta?.foto
    || user?.photoURL
    || user?.photoUrl
    || user?.avatarUrl
    || user?.profile?.photoUrl
    || user?.profile?.picture
    || user?.user?.photoURL
    || null
  ), [staffProfile, user])

  function tToggle() {
    var body = document.body;
    body.classList.toggle("vertical-collpsed");
    body.classList.toggle("sidebar-enable");
  }
  return (
    <React.Fragment>
      <header id="page-topbar">
        <div className="navbar-header">
          <div className="d-flex">
            <div className="navbar-brand-box">
              <Link to="/" className="logo logo-dark">
                <span className="logo-sm">
                  <img src={logoIcon} alt="Painel Swim" height="48" />
                </span>
                <span className="logo-lg">
                  <img src={logoSwim} alt="Painel Swim" height="64" />
                </span>
              </Link>

              <Link to="/" className="logo logo-light">
                <span className="logo-sm">
                  <img src={logoIcon} alt="Painel Swim" height="48" />
                </span>
                <span className="logo-lg">
                  <img src={logoSwim} alt="Painel Swim" height="64" />
                </span>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => {
                tToggle()
              }}
              id="vertical-menu-btn"
            >
              <i className="mdi mdi-menu"></i>
            </button>
          </div>
          <div className="d-flex align-items-center ms-auto gap-3">
            <div className="d-flex align-items-center">
              <div className="d-none d-md-flex flex-column text-end me-3">
                <span className="fw-semibold text-truncate" style={{ maxWidth: 160 }}>{displayName}</span>
              </div>
              <div className="header-user-avatar d-flex align-items-center justify-content-center">
                <img
                  src={avatarSrc || defaultAvatar}
                  alt={displayName}
                  className="rounded-circle header-profile-user"
                  onError={(event) => {
                    event.currentTarget.onerror = null
                    event.currentTarget.src = defaultAvatar
                  }}
                />
              </div>
            </div>
            <ProfileMenu />
          </div>
        </div>
      </header>
    </React.Fragment>
  )
}
Header.propTypes = {
  changeSidebarType: PropTypes.func,
  leftMenu: PropTypes.any,
  leftSideBarType: PropTypes.any,
  showRightSidebar: PropTypes.any,
  showRightSidebarAction: PropTypes.func,
  t: PropTypes.any,
  toggleLeftmenu: PropTypes.func
}

const mapStatetoProps = state => {
  const {
    layoutType,
    showRightSidebar,
    leftMenu,
    leftSideBarType,
  } = state.Layout
  return { layoutType, showRightSidebar, leftMenu, leftSideBarType }
}

export default connect(mapStatetoProps, {
  showRightSidebarAction,
  toggleLeftmenu,
  changeSidebarType,
})(withTranslation()(Header))
