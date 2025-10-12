import React, { useState } from "react"
import classnames from "classnames"
import { Card, CardBody, Col, Nav, NavItem, NavLink, Row, TabContent, TabPane } from "reactstrap"

import { AdminProvider } from "../../modules/admin/admin.context"
import { ActivitiesProvider } from "../../modules/activities/activities.context"
import { EmployeesProvider } from "../../modules/employees/employees.context"
import { LevelsProvider } from "../../modules/levels/levels.context"
import AreasTab from "./tabs/AreasTab"
import RolesTab from "./tabs/RolesTab"
import ServicesTab from "./tabs/ServicesTab"
import ProductsTab from "./tabs/ProductsTab"
import ClassesTab from "./tabs/ClassesTab"
import LevelsTab from "./tabs/LevelsTab"

const AdminManagementContent = () => {
  const [activeTab, setActiveTab] = useState("areas")

  const handleTabChange = tab => {
    if (activeTab !== tab) {
      setActiveTab(tab)
    }
  }

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <CardBody>
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
              <div>
                <h4 className="mb-1">Administrativo</h4>
                <p className="text-muted mb-0">Gerencie áreas, cargos, serviços, produtos, turmas e níveis de avaliação.</p>
              </div>
            </div>

            <Nav tabs className="nav-tabs-custom">
              <NavItem>
                <NavLink
                  style={{ cursor: "pointer" }}
                  className={classnames({ active: activeTab === "areas" })}
                  onClick={() => handleTabChange("areas")}
                >
                  <i className="mdi mdi-office-building me-1" /> Áreas
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  style={{ cursor: "pointer" }}
                  className={classnames({ active: activeTab === "roles" })}
                  onClick={() => handleTabChange("roles")}
                >
                  <i className="mdi mdi-briefcase-account me-1" /> Cargos
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  style={{ cursor: "pointer" }}
                  className={classnames({ active: activeTab === "services" })}
                  onClick={() => handleTabChange("services")}
                >
                  <i className="mdi mdi-hammer-wrench me-1" /> Serviços
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  style={{ cursor: "pointer" }}
                  className={classnames({ active: activeTab === "products" })}
                  onClick={() => handleTabChange("products")}
                >
                  <i className="mdi mdi-package-variant-closed me-1" /> Produtos
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  style={{ cursor: "pointer" }}
                  className={classnames({ active: activeTab === "classes" })}
                  onClick={() => handleTabChange("classes")}
                >
                  <i className="mdi mdi-google-classroom me-1" /> Turmas
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  style={{ cursor: "pointer" }}
                  className={classnames({ active: activeTab === "levels" })}
                  onClick={() => handleTabChange("levels")}
                >
                  <i className="mdi mdi-chart-line me-1" /> Níveis
                </NavLink>
              </NavItem>
            </Nav>

            <TabContent activeTab={activeTab} className="pt-4">
              <TabPane tabId="areas">
                <AreasTab />
              </TabPane>
              <TabPane tabId="roles">
                <RolesTab />
              </TabPane>
              <TabPane tabId="services">
                <ServicesTab />
              </TabPane>
              <TabPane tabId="products">
                <ProductsTab />
              </TabPane>
              <TabPane tabId="classes">
                <ClassesTab />
              </TabPane>
              <TabPane tabId="levels">
                <LevelsTab />
              </TabPane>
            </TabContent>
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

const AdminManagement = () => (
  <AdminProvider>
    <ActivitiesProvider>
      <EmployeesProvider>
        <LevelsProvider>
          <AdminManagementContent />
        </LevelsProvider>
      </EmployeesProvider>
    </ActivitiesProvider>
  </AdminProvider>
)

export default AdminManagement
