import React, { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  Button,
  Card,
  CardBody,
  Col,
  Row,
  Spinner,
  Badge,
  Nav,
  NavItem,
  NavLink,
  TabContent,
  TabPane,
} from "reactstrap"
import classnames from "classnames"

import { MembersProvider, useMembers } from "../../modules/members/members.context"
import { MEMBERSHIP_STATUS_LABELS } from "../../modules/members/members.types"
import { LevelsProvider } from "../../modules/levels/levels.context"
import MemberEnrollmentsTab from "./tabs/MemberEnrollmentsTab"
import MemberEvaluationsComparisonTab from "./tabs/MemberEvaluationsComparisonTab"

const MembersProfileContent = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState("1")

  const {
    currentMember,
    currentLoading,
    loadMemberProfile,
    clearCurrentMember,
  } = useMembers()

  useEffect(() => {
    if (id) {
      loadMemberProfile(id, {
        showMemberships: true,
        showsResponsibles: true,
      })
    }

    return () => {
      clearCurrentMember()
    }
  }, [id, loadMemberProfile, clearCurrentMember])

  const toggleTab = tab => {
    if (activeTab !== tab) {
      setActiveTab(tab)
    }
  }

  const formatDate = date => {
    if (!date) return "—"
    return new Date(date).toLocaleDateString("pt-BR")
  }

  const formatCurrency = value => {
    if (!value) return "R$ 0,00"
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  if (currentLoading) {
    return (
      <div className="text-center py-5">
        <Spinner color="primary" />
        <p className="mt-3">Carregando perfil...</p>
      </div>
    )
  }

  if (!currentMember?.id) {
    return (
      <Card>
        <CardBody>
          <div className="text-center py-5">
            <i className="mdi mdi-alert-circle-outline display-4 text-muted" />
            <p className="mt-3">Membro não encontrado</p>
            <Button color="primary" onClick={() => navigate("/members")}>
              Voltar para lista
            </Button>
          </div>
        </CardBody>
      </Card>
    )
  }

  return (
    <Row>
      <Col lg={12}>
        {/* Header Card */}
        <Card>
          <CardBody>
            <Row className="align-items-center">
              <Col md="auto">
                {currentMember.photoUrl ? (
                  <img
                    src={currentMember.photoUrl}
                    alt={currentMember.fullName}
                    className="rounded-circle avatar-lg"
                  />
                ) : (
                  <div className="avatar-lg rounded-circle bg-soft-primary text-primary d-flex align-items-center justify-content-center">
                    <span className="fs-1">
                      {currentMember.fullName?.charAt(0).toUpperCase() || "?"}
                    </span>
                  </div>
                )}
              </Col>
              <Col md>
                <h4 className="mb-1">{currentMember.fullName}</h4>
                <p className="text-muted mb-2">{currentMember.email}</p>
                <div className="d-flex gap-2 flex-wrap">
                  {currentMember.membershipStatus && (
                    <Badge color="info" className="px-3 py-2">
                      {MEMBERSHIP_STATUS_LABELS[currentMember.membershipStatus] ||
                        currentMember.membershipStatus}
                    </Badge>
                  )}
                  {currentMember.accessBlocked && (
                    <Badge color="danger" className="px-3 py-2">
                      Acesso Bloqueado
                    </Badge>
                  )}
                </div>
              </Col>
              <Col md="auto">
                <div className="d-flex gap-2">
                  <Button
                    color="primary"
                    onClick={() => navigate(`/members/editar/${id}`)}
                  >
                    <i className="mdi mdi-pencil me-1" />
                    Editar
                  </Button>
                  <Button color="light" onClick={() => navigate("/members")}>
                    Voltar
                  </Button>
                </div>
              </Col>
            </Row>
          </CardBody>
        </Card>

        {/* Tabs */}
        <Card>
          <CardBody>
            <Nav tabs className="nav-tabs-custom">
              <NavItem>
                <NavLink
                  className={classnames({ active: activeTab === "1" })}
                  onClick={() => toggleTab("1")}
                  style={{ cursor: "pointer" }}
                >
                  <i className="mdi mdi-account-circle me-1" />
                  Dados Completos
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  className={classnames({ active: activeTab === "2" })}
                  onClick={() => toggleTab("2")}
                  style={{ cursor: "pointer" }}
                >
                  <i className="mdi mdi-credit-card me-1" />
                  Planos
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  className={classnames({ active: activeTab === "3" })}
                  onClick={() => toggleTab("3")}
                  style={{ cursor: "pointer" }}
                >
                  <i className="mdi mdi-calendar-check me-1" />
                  Matrículas
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink
                  className={classnames({ active: activeTab === "4" })}
                  onClick={() => toggleTab("4")}
                  style={{ cursor: "pointer" }}
                >
                  <i className="mdi mdi-clipboard-text me-1" />
                  Avaliações
                </NavLink>
              </NavItem>
            </Nav>

            <TabContent activeTab={activeTab} className="pt-4">
              {/* Dados Completos */}
              <TabPane tabId="1">
                {/* Dados Pessoais */}
                <Card className="border shadow-none mb-4">
                  <CardBody>
                    <h5 className="mb-4">
                      <i className="mdi mdi-account-circle text-primary me-2"></i>
                      Dados Pessoais
                    </h5>
                    <Row className="g-4">
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Nome Completo</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.fullName || "—"}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">E-mail</label>
                          <p className="mb-0 fw-semibold fs-6">
                            {currentMember.email ? (
                              <a href={`mailto:${currentMember.email}`} className="text-decoration-none">
                                <i className="mdi mdi-email text-info me-1"></i>
                                {currentMember.email}
                              </a>
                            ) : "—"}
                          </p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Telefone (WhatsApp)</label>
                          <p className="mb-0 fw-semibold fs-6">
                            {currentMember.phone ? (
                              <a href={`https://wa.me/55${currentMember.phone}`} target="_blank" rel="noopener noreferrer" className="text-success text-decoration-none">
                                <i className="mdi mdi-whatsapp me-1"></i>
                                {currentMember.phone}
                              </a>
                            ) : "—"}
                          </p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div>
                          <label className="form-label text-muted mb-1 small">CPF</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.cpf || currentMember.document || "—"}</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div>
                          <label className="form-label text-muted mb-1 small">RG</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.rg || currentMember.documentId || "—"}</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Gênero</label>
                          <p className="mb-0 fw-semibold fs-6 text-capitalize">{currentMember.gender || "—"}</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Data de Nascimento</label>
                          <p className="mb-0 fw-semibold fs-6">{formatDate(currentMember.birthDate)}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Data de Cadastro</label>
                          <p className="mb-0 fw-semibold fs-6">
                            {formatDate(currentMember.registerDate)}
                          </p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Último Acesso</label>
                          <p className="mb-0 fw-semibold fs-6">
                            {formatDate(currentMember.lastAccessDate)}
                          </p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Unidade</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.branchName || "—"}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Endereço */}
                <Card className="border shadow-none mb-4">
                  <CardBody>
                    <h5 className="mb-4">
                      <i className="mdi mdi-map-marker text-primary me-2"></i>
                      Endereço
                    </h5>
                    <Row className="g-4">
                      <Col md={3}>
                        <div>
                          <label className="form-label text-muted mb-1 small">CEP</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.zipCode || "—"}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Endereço</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.address || "—"}</p>
                        </div>
                      </Col>
                      <Col md={3}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Número</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.number || "—"}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Bairro</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.neighborhood || "—"}</p>
                        </div>
                      </Col>
                      <Col md={4}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Cidade</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.city || "—"}</p>
                        </div>
                      </Col>
                      <Col md={2}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Estado</label>
                          <p className="mb-0 fw-semibold fs-6 text-uppercase">{currentMember.state || "—"}</p>
                        </div>
                      </Col>
                      <Col md={2}>
                        <div>
                          <label className="form-label text-muted mb-1 small">País</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.country || "—"}</p>
                        </div>
                      </Col>
                      <Col md={12}>
                        <div>
                          <label className="form-label text-muted mb-1 small">Complemento</label>
                          <p className="mb-0 fw-semibold fs-6">{currentMember.complement || "—"}</p>
                        </div>
                      </Col>
                    </Row>
                  </CardBody>
                </Card>

                {/* Responsáveis */}
                <Card className="border shadow-none mb-4">
                  <CardBody>
                    <h5 className="mb-4">
                      <i className="mdi mdi-account-multiple text-primary me-2"></i>
                      Responsáveis
                    </h5>
                {!currentMember.responsibles || currentMember.responsibles.length === 0 ? (
                  <div className="text-center py-4 text-muted">
                    <i className="mdi mdi-account-off display-4" />
                    <p className="mt-2">Nenhum responsável cadastrado</p>
                  </div>
                ) : (
                  <Row className="g-3">
                    {currentMember.responsibles.map((responsible, index) => (
                      <Col md={6} key={index}>
                        <Card className="border">
                          <CardBody>
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <h6 className="mb-0">Responsável {index + 1}</h6>
                              {responsible.financialResponsible && (
                                <Badge color="success">Financeiro</Badge>
                              )}
                            </div>
                            <div className="mb-2">
                              <label className="form-label text-muted small">Nome</label>
                              <p className="mb-0 fw-medium">{responsible.name || "—"}</p>
                            </div>
                            <div className="mb-2">
                              <label className="form-label text-muted small">CPF</label>
                              <p className="mb-0 fw-medium">{responsible.cpf || "—"}</p>
                            </div>
                            <div className="mb-2">
                              <label className="form-label text-muted small">E-mail</label>
                              <p className="mb-0 fw-medium">{responsible.email || "—"}</p>
                            </div>
                            <div className="mb-2">
                              <label className="form-label text-muted small">Telefone</label>
                              <p className="mb-0 fw-medium">{responsible.phone || "—"}</p>
                            </div>
                            {responsible.observation && (
                              <div className="mb-0">
                                <label className="form-label text-muted small">
                                  Observação
                                </label>
                                <p className="mb-0 fw-medium">{responsible.observation}</p>
                              </div>
                            )}
                          </CardBody>
                        </Card>
                      </Col>
                    ))}
                  </Row>
                )}
                  </CardBody>
                </Card>
              </TabPane>

              {/* Planos */}
              <TabPane tabId="2">
                {currentMember.membership ? (
                  <Card className="border">
                    <CardBody>
                      <h5 className="mb-4">Plano Atual</h5>
                      <Row className="g-3">
                        <Col md={6}>
                          <div className="mb-3">
                            <label className="form-label text-muted">Nome do Plano</label>
                            <p className="mb-0 fw-medium">
                              {currentMember.membership.name || "—"}
                            </p>
                          </div>
                        </Col>
                        <Col md={6}>
                          <div className="mb-3">
                            <label className="form-label text-muted">Status</label>
                            <p className="mb-0">
                              <Badge color="info">
                                {currentMember.membership.statusLabel || "—"}
                              </Badge>
                            </p>
                          </div>
                        </Col>
                        <Col md={4}>
                          <div className="mb-3">
                            <label className="form-label text-muted">Data de Início</label>
                            <p className="mb-0 fw-medium">
                              {formatDate(currentMember.membership.startDate)}
                            </p>
                          </div>
                        </Col>
                        <Col md={4}>
                          <div className="mb-3">
                            <label className="form-label text-muted">Data de Término</label>
                            <p className="mb-0 fw-medium">
                              {formatDate(currentMember.membership.endDate)}
                            </p>
                          </div>
                        </Col>
                        <Col md={4}>
                          <div className="mb-3">
                            <label className="form-label text-muted">Próxima Cobrança</label>
                            <p className="mb-0 fw-medium">
                              {formatDate(currentMember.membership.financial?.nextCharge)}
                            </p>
                          </div>
                        </Col>
                        <Col md={12}>
                          <div className="mb-3">
                            <label className="form-label text-muted">
                              Valor Próximo Mês
                            </label>
                            <p className="mb-0 fw-medium fs-5 text-primary">
                              {formatCurrency(
                                currentMember.membership.financial?.valueNextMonth
                              )}
                            </p>
                          </div>
                        </Col>
                      </Row>
                    </CardBody>
                  </Card>
                ) : (
                  <div className="text-center py-4 text-muted">
                    <i className="mdi mdi-credit-card-off display-4" />
                    <p className="mt-2">Nenhum plano ativo</p>
                  </div>
                )}

                {/* Histórico de Planos */}
                {currentMember.memberships && currentMember.memberships.length > 0 && (
                  <div className="mt-4">
                    <h5 className="mb-3">Histórico de Planos</h5>
                    <div className="table-responsive">
                      <table className="table table-bordered">
                        <thead className="table-light">
                          <tr>
                            <th>Plano</th>
                            <th>Status</th>
                            <th>Início</th>
                            <th>Término</th>
                            <th>Valor</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentMember.memberships.map((membership, index) => (
                            <tr key={index}>
                              <td>{membership.name || "—"}</td>
                              <td>
                                <Badge color="secondary">{membership.statusLabel}</Badge>
                              </td>
                              <td>{formatDate(membership.startDate)}</td>
                              <td>{formatDate(membership.endDate)}</td>
                              <td>{formatCurrency(membership.valueNextMonth)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </TabPane>

              {/* Matrículas */}
              <TabPane tabId="3">
                <MemberEnrollmentsTab memberId={id} />
              </TabPane>

              {/* Avaliações */}
              <TabPane tabId="4">
                <MemberEvaluationsComparisonTab memberId={id} />
              </TabPane>
            </TabContent>
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

const MembersProfile = () => (
  <LevelsProvider>
    <MembersProvider>
      <MembersProfileContent />
    </MembersProvider>
  </LevelsProvider>
)

export default MembersProfile
