import React, { useState, useEffect } from "react"
import PropTypes from 'prop-types'
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "reactstrap"

import { Link } from "react-router-dom"
import withRouter from "components/Common/withRouter"
import { getFirebaseBackend } from "../../../helpers/firebase_helper"
import { fetchEmployeeById } from "../../../modules/employees/employees.db"

// Imagem padrão
import userDefault from "../../../assets/images/users/user-1.jpg"

const ProfileMenu = () => {
  const [menu, setMenu] = useState(false)
  const [user, setUser] = useState(null)
  const [employee, setEmployee] = useState(null)

  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Buscar usuário autenticado
        const firebaseBackend = getFirebaseBackend()
        const authUser = firebaseBackend.getAuthenticatedUser()
        
        if (authUser) {
          // Buscar dados completos do funcionário no Firestore
          const employeeData = await fetchEmployeeById(authUser.uid)
          
          if (employeeData) {
            setEmployee(employeeData)
            setUser({
              uid: authUser.uid,
              email: employeeData.email || authUser.email,
              photoURL: employeeData.photoUrl || authUser.photoURL || userDefault,
              displayName: employeeData.fullName || authUser.displayName || authUser.email?.split('@')[0]
            })
          } else {
            // Se não encontrar no Firestore, usa dados do Auth
            setUser({
              uid: authUser.uid,
              email: authUser.email,
              photoURL: authUser.photoURL || userDefault,
              displayName: authUser.displayName || authUser.email?.split('@')[0]
            })
          }
        }
      } catch (error) {
        console.error("Erro ao carregar dados do usuário:", error)
      }
    }

    loadUserData()
  }, [])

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
            src={user?.photoURL || userDefault}
            alt={user?.displayName || "Usuário"}
          />
          <span className="d-none d-xl-inline-block ms-1 fw-medium font-size-15">
            {user?.displayName || "Usuário"}
          </span>
        </DropdownToggle>
        <DropdownMenu className="dropdown-menu-end">
          <DropdownItem header className="bg-light">
            <div className="text-center">
              <h6 className="mb-1">{user?.displayName || "Usuário"}</h6>
              <p className="text-muted mb-0 font-size-12">{user?.email || ""}</p>
            </div>
          </DropdownItem>
          
          <div className="dropdown-divider"/>
          
          <Link to={`/employees/${user?.uid}`} className="dropdown-item">
            <i className="mdi mdi-account-circle font-size-17 text-muted align-middle me-1"/>
            Perfil
          </Link>
          
          <div className="dropdown-divider"/>
          
          <Link to="/logout" className="dropdown-item text-danger">
            <i className="mdi mdi-power font-size-17 text-muted align-middle me-1 text-danger"/>
            <span>Sair</span>
          </Link>
        </DropdownMenu>
      </Dropdown>
    </React.Fragment>
  )
}

ProfileMenu.propTypes = {}

export default withRouter(ProfileMenu)