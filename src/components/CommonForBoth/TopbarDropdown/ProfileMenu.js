import React, { useMemo, useState } from "react"
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "reactstrap"

import { Link, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"

import { useAuth, useStaff } from "../../../contexts"
// users
import user1 from "../../../assets/images/users/user-1.jpg"

const ProfileMenu = () => {
  // Declare a new state variable, which we'll call "menu"
  const [menu, setMenu] = useState(false)
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { user, logout, loading } = useAuth()
  const { staff } = useStaff()

  const authUid = useMemo(() => (
    user?.uid
    || user?.user?.uid
    || user?.authUid
    || user?.meta?.uid
    || null
  ), [user])

  const staffProfile = useMemo(() => {
    if (!Array.isArray(staff) || staff.length === 0) return null

    const normalizedUid = authUid?.toLowerCase?.() || null
    const normalizedEmail = user?.email?.toLowerCase?.() || null

    return staff.find((item) => {
      if (!item) return false

      const itemId = item.id?.toLowerCase?.()
      const itemAuthUid = item.authUid?.toLowerCase?.() || item?.meta?.authUid?.toLowerCase?.()
      const itemEmail = item.email?.toLowerCase?.() || item?.meta?.email?.toLowerCase?.()

      return (
        (normalizedUid && (itemId === normalizedUid || itemAuthUid === normalizedUid))
        || (normalizedEmail && itemEmail === normalizedEmail)
      )
    }) || null
  }, [authUid, staff, user?.email])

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
    || user1
  ), [staffProfile, user])

  const handleLogout = async () => {
    if (loading) return
    try {
      await logout()
    } finally {
      navigate("/login")
    }
  }

  return (
    <React.Fragment>
      <Dropdown
        isOpen={menu}
        toggle={() => setMenu(!menu)}
        className="d-inline-block"
      >
        <DropdownToggle
          className="btn header-item waves-effect"
          id="page-header-user-dropdown"
          tag="button"
        >
          <img
            className="rounded-circle header-profile-user"
            src={avatarSrc}
            alt="Header Avatar"
          />
          <span className="d-none d-xl-inline-block ms-2 text-start">
            <h6 className="mb-0 text-truncate" style={{ maxWidth: 120 }}>
              {displayName}
            </h6>
          </span>
        </DropdownToggle>
        <DropdownMenu className="dropdown-menu-end">
          <DropdownItem tag={Link} to="/staff/profile/1">
            <i className="mdi mdi-account-circle font-size-17 text-muted align-middle me-1"/>
            {t("Perfil")}
          </DropdownItem>

          <div className="dropdown-divider"/>
          <DropdownItem onClick={handleLogout} className="text-danger">
            <i className="mdi mdi-power font-size-17 text-muted align-middle me-1 text-danger"/>
            <span>{t("Sair")}</span>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </React.Fragment>
  )
}

export default ProfileMenu
