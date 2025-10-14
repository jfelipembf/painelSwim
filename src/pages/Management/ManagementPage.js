/**
 * MANAGEMENT PAGE - Página Gerencial
 * Página principal com abas para relatórios gerenciais
 */

import React, { useState } from "react"
import classnames from "classnames"
import {
  Card,
  CardBody,
  Col,
  Nav,
  NavItem,
  NavLink,
  Row,
  TabContent,
  TabPane,
} from "reactstrap"

import EvaluationsTab from "./tabs/EvaluationsTab"
import CampaignsTab from "./tabs/CampaignsTab"
import ContractsTab from "./tabs/ContractsTab"
import MarketingTab from "./tabs/MarketingTab"
import { CampaignsProvider } from "../../modules/campaigns/campaigns.context"
import { ContractsProvider } from "../../modules/contracts/contracts.context"
import { MarketingProvider } from "../../modules/marketing/marketing.context"

const ManagementPage = () => {
  const [activeTab, setActiveTab] = useState("evaluations")

  const handleTabChange = tab => {
    if (activeTab !== tab) {
      setActiveTab(tab)
    }
  }

  return (
    <CampaignsProvider>
      <Row>
        <Col lg={12}>
          <Card>
            <CardBody>
              <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                <div>
                  <h4 className="mb-1">Gerencial</h4>
                  <p className="text-muted mb-0">
                    Relatórios e análises gerenciais do sistema.
                  </p>
                </div>
              </div>

              <Nav tabs className="nav-tabs-custom">
                <NavItem>
                  <NavLink
                    style={{ cursor: "pointer" }}
                    className={classnames({ active: activeTab === "evaluations" })}
                    onClick={() => handleTabChange("evaluations")}
                  >
                    <i className="mdi mdi-chart-box me-1" /> Avaliações
                  </NavLink>
                </NavItem>
                <NavItem>
                  <NavLink
                    style={{ cursor: "pointer" }}
                    className={classnames({ active: activeTab === "campaigns" })}
                    onClick={() => handleTabChange("campaigns")}
                  >
                    <i className="mdi mdi-bullhorn me-1" /> Campanhas
                  </NavLink>
                </NavItem>
                <NavItem>
                  <NavLink
                    style={{ cursor: "pointer" }}
                    className={classnames({ active: activeTab === "contracts" })}
                    onClick={() => handleTabChange("contracts")}
                  >
                    <i className="mdi mdi-file-document me-1" /> Contratos
                  </NavLink>
                </NavItem>
                <NavItem>
                  <NavLink
                    style={{ cursor: "pointer" }}
                    className={classnames({ active: activeTab === "marketing" })}
                    onClick={() => handleTabChange("marketing")}
                  >
                    <i className="mdi mdi-bullhorn-variant me-1" /> Marketing
                  </NavLink>
                </NavItem>
              </Nav>

              <TabContent activeTab={activeTab} className="pt-4">
                <TabPane tabId="evaluations">
                  <EvaluationsTab />
                </TabPane>
                <TabPane tabId="campaigns">
                  <CampaignsTab />
                </TabPane>
                <TabPane tabId="contracts">
                  <ContractsProvider>
                    <ContractsTab />
                  </ContractsProvider>
                </TabPane>
                <TabPane tabId="marketing">
                  <MarketingProvider>
                    <MarketingTab />
                  </MarketingProvider>
                </TabPane>
              </TabContent>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </CampaignsProvider>
  )
}

export default ManagementPage
