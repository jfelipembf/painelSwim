/**
 * STATS MODAL - Modal de Estatísticas Completas
 */

import React, { useState, useMemo, useEffect } from 'react'
import {
  Modal,
  ModalHeader,
  ModalBody,
  Row,
  Col,
  Card,
  CardBody,
  Input,
  Label,
  Nav,
  NavItem,
  NavLink,
  TabContent,
  TabPane
} from 'reactstrap'
import classnames from 'classnames'
import moment from 'moment'
import { LEAD_STAGES } from '../../modules/leads/leads.types'

const StatsModal = ({ isOpen, toggle, leads, employees }) => {
  const [selectedMonth, setSelectedMonth] = useState(moment().format('YYYY-MM'))
  const [selectedConsultant, setSelectedConsultant] = useState('all')
  const [currentUser, setCurrentUser] = useState(null)
  const [activeTab, setActiveTab] = useState('1')

  // Carregar usuário autenticado
  useEffect(() => {
    const authUser = localStorage.getItem("authUser")
    if (authUser) {
      const user = JSON.parse(authUser)
      setCurrentUser({
        uid: user.uid,
        name: user.displayName || user.email,
        email: user.email,
        role: user.role || ''
      })
    }
  }, [])

  // Verificar se é admin
  const isAdmin = useMemo(() => {
    if (!currentUser) return false
    if (currentUser.isSuperAdmin) return true
    
    const roleName = typeof currentUser.role === 'string' 
      ? currentUser.role 
      : currentUser.role?.name || ''
    
    return roleName && (
      roleName.toLowerCase().includes('ceo') ||
      roleName.toLowerCase().includes('coordenador') ||
      roleName.toLowerCase().includes('diretor') ||
      roleName.toLowerCase().includes('gerente') ||
      roleName.toLowerCase().includes('admin')
    )
  }, [currentUser])

  // Filtrar leads
  const filteredLeads = useMemo(() => {
    if (!selectedMonth || !currentUser) return []

    return leads.filter(lead => {
      // Filtrar por mês
      const leadDate = lead.createdAt?.toDate ? lead.createdAt.toDate() : new Date(lead.createdAt)
      const leadMonth = moment(leadDate).format('YYYY-MM')
      
      if (leadMonth !== selectedMonth) return false

      // Se não for admin, mostrar apenas seus leads
      if (!isAdmin) {
        return lead.consultantId === currentUser.uid || 
               lead.createdBy === currentUser.uid
      }

      // Se for admin e selecionou "todos", mostrar todos
      if (selectedConsultant === 'all') return true

      // Se selecionou um consultor específico, filtrar
      return lead.consultantId === selectedConsultant || 
             lead.createdBy === selectedConsultant
    })
  }, [leads, selectedMonth, selectedConsultant, currentUser, isAdmin])

  // Calcular estatísticas
  const stats = useMemo(() => {
    const total = filteredLeads.length
    
    const newLeads = filteredLeads.filter(l => l.stage === LEAD_STAGES.NEW_LEADS).length
    const contacted = filteredLeads.filter(l => l.stage === LEAD_STAGES.CONTACTED).length
    const scheduled = filteredLeads.filter(l => l.stage === LEAD_STAGES.SCHEDULED).length
    const negotiation = filteredLeads.filter(l => l.stage === LEAD_STAGES.NEGOTIATION).length
    const enrolled = filteredLeads.filter(l => l.stage === LEAD_STAGES.ENROLLED).length
    const lost = filteredLeads.filter(l => l.stage === LEAD_STAGES.LOST).length

    // Leads com experimental agendada
    const withExperimental = filteredLeads.filter(l => 
      l.experimental && l.experimental.scheduled
    ).length

    // Conversões
    const conversionRate = total > 0 ? ((enrolled / total) * 100).toFixed(1) : 0
    const lossRate = total > 0 ? ((lost / total) * 100).toFixed(1) : 0
    const schedulingRate = total > 0 ? ((scheduled / total) * 100).toFixed(1) : 0

    // Valores
    const totalValue = filteredLeads.reduce((sum, l) => sum + (parseFloat(l.value) || 0), 0)
    const enrolledValue = filteredLeads
      .filter(l => l.stage === LEAD_STAGES.ENROLLED)
      .reduce((sum, l) => sum + (parseFloat(l.value) || 0), 0)
    const lostValue = filteredLeads
      .filter(l => l.stage === LEAD_STAGES.LOST)
      .reduce((sum, l) => sum + (parseFloat(l.value) || 0), 0)
    const negotiationValue = filteredLeads
      .filter(l => l.stage === LEAD_STAGES.NEGOTIATION)
      .reduce((sum, l) => sum + (parseFloat(l.value) || 0), 0)

    // Ticket médio
    const avgTicket = enrolled > 0 ? (enrolledValue / enrolled) : 0

    return {
      total,
      newLeads,
      contacted,
      scheduled,
      negotiation,
      enrolled,
      lost,
      withExperimental,
      conversionRate,
      lossRate,
      schedulingRate,
      totalValue,
      enrolledValue,
      lostValue,
      negotiationValue,
      avgTicket
    }
  }, [filteredLeads])

  // Formatar moeda
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  // Gerar lista de meses
  const monthOptions = useMemo(() => {
    const months = []
    for (let i = 0; i < 12; i++) {
      const date = moment().subtract(i, 'months')
      months.push({
        value: date.format('YYYY-MM'),
        label: date.format('MMMM/YYYY')
      })
    }
    return months
  }, [])

  // Filtrar consultores ativos
  const consultants = useMemo(() => {
    return employees.filter(emp => {
      if (!emp.active) return false
      const roleName = typeof emp.role === 'string' ? emp.role : emp.role?.name || ''
      return roleName.toLowerCase().includes('consultor')
    })
  }, [employees])

  const toggleTab = (tab) => {
    if (activeTab !== tab) setActiveTab(tab)
  }

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="xl" style={{ maxWidth: '95%' }}>
      <ModalHeader toggle={toggle}>
        <i className="mdi mdi-chart-box me-2"></i>
        Estatísticas Detalhadas
      </ModalHeader>
      <ModalBody>
        {/* Filtros */}
        <Row className="mb-3">
          <Col md={6}>
            <Label>Período</Label>
            <Input
              type="select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {monthOptions.map(month => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </Input>
          </Col>
          {isAdmin && (
            <Col md={6}>
              <Label>Consultor</Label>
              <Input
                type="select"
                value={selectedConsultant}
                onChange={(e) => setSelectedConsultant(e.target.value)}
              >
                <option value="all">Todos os consultores</option>
                {consultants.map(consultant => (
                  <option key={consultant.id} value={consultant.id}>
                    {consultant.name} {consultant.lastName}
                  </option>
                ))}
              </Input>
            </Col>
          )}
        </Row>

        {/* Tabs de Navegação */}
        <Nav tabs className="nav-tabs-custom">
          <NavItem>
            <NavLink
              style={{ cursor: "pointer" }}
              className={classnames({ active: activeTab === "1" })}
              onClick={() => toggleTab("1")}
            >
              <i className="mdi mdi-chart-line me-1"></i>
              Visão Geral
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink
              style={{ cursor: "pointer" }}
              className={classnames({ active: activeTab === "2" })}
              onClick={() => toggleTab("2")}
            >
              <i className="mdi mdi-currency-usd me-1"></i>
              Financeiro
            </NavLink>
          </NavItem>
          <NavItem>
            <NavLink
              style={{ cursor: "pointer" }}
              className={classnames({ active: activeTab === "3" })}
              onClick={() => toggleTab("3")}
            >
              <i className="mdi mdi-filter-variant me-1"></i>
              Funil & Taxas
            </NavLink>
          </NavItem>
        </Nav>

        {/* Conteúdo das Abas */}
        <TabContent activeTab={activeTab} className="pt-3">
          {/* ABA 1: Visão Geral */}
          <TabPane tabId="1">
            <Row>
              <Col md={3}>
                <Card className="mini-stat bg-primary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-account-multiple"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Total de Leads</h6>
                      <h2 className="mb-4 text-white">{stats.total}</h2>
                      <span className="badge bg-light text-primary">{stats.newLeads} novos</span>
                      <span className="ms-2">Período selecionado</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="mini-stat bg-secondary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-calendar-check"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Agendamentos</h6>
                      <h2 className="mb-4 text-white">{stats.scheduled}</h2>
                      <span className="badge bg-light text-secondary">{stats.schedulingRate}%</span>
                      <span className="ms-2">Do total de leads</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="mini-stat bg-primary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-swim"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Experimentais</h6>
                      <h2 className="mb-4 text-white">{stats.withExperimental}</h2>
                      <span className="badge bg-light text-primary">Agendadas</span>
                      <span className="ms-2">Aulas experimentais</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="mini-stat bg-secondary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-check-circle"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Vendas</h6>
                      <h2 className="mb-4 text-white">{stats.enrolled}</h2>
                      <span className="badge bg-light text-secondary">{stats.conversionRate}%</span>
                      <span className="ms-2">Taxa de conversão</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </TabPane>

          {/* ABA 2: Financeiro */}
          <TabPane tabId="2">
            <Row>
              <Col md={3}>
                <Card className="mini-stat bg-primary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-currency-usd"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Valor Total</h6>
                      <h2 className="mb-4 text-white">{formatCurrency(stats.totalValue)}</h2>
                      <span className="badge bg-light text-primary">{stats.total} leads</span>
                      <span className="ms-2">Todos os leads</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="mini-stat bg-secondary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-cash-check"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Valor Vendido</h6>
                      <h2 className="mb-4 text-white">{formatCurrency(stats.enrolledValue)}</h2>
                      <span className="badge bg-light text-secondary">{stats.enrolled} vendas</span>
                      <span className="ms-2">Leads convertidos</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="mini-stat bg-primary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-handshake"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Em Negociação</h6>
                      <h2 className="mb-4 text-white">{formatCurrency(stats.negotiationValue)}</h2>
                      <span className="badge bg-light text-primary">{stats.negotiation} leads</span>
                      <span className="ms-2">Em andamento</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={3}>
                <Card className="mini-stat bg-secondary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-chart-line"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Ticket Médio</h6>
                      <h2 className="mb-4 text-white">{formatCurrency(stats.avgTicket)}</h2>
                      <span className="badge bg-light text-secondary">Por venda</span>
                      <span className="ms-2">Média calculada</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
            <Row className="mt-3">
              <Col md={12}>
                <Card className="mini-stat bg-primary" style={{ height: '180px' }}>
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-cash-remove"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Valor Perdido</h6>
                      <h2 className="mb-4 text-white">{formatCurrency(stats.lostValue)}</h2>
                      <span className="badge bg-light text-primary">{stats.lost} leads perdidos</span>
                      <span className="ms-2">Oportunidades não convertidas</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </TabPane>

          {/* ABA 3: Funil & Taxas */}
          <TabPane tabId="3">
            <Card className="bg-primary">
              <CardBody>
                <h4 className="card-title mb-4 text-white">Funil de Vendas</h4>
                <Row>
                  <Col xl={2} sm={4}>
                    <Card className="mini-stat bg-primary" style={{ minHeight: '165px', height: '100%' }}>
                      <CardBody className="mini-stat-img">
                        <div className="mini-stat-icon">
                          <i className="float-end mdi mdi-account-plus"></i>
                        </div>
                        <div className="text-white">
                          <h6 className="text-uppercase mb-3 font-size-16 text-white">Novos</h6>
                          <h2 className="mb-4 text-white">{stats.newLeads}</h2>
                          <span className="badge bg-light text-primary">Leads novos</span>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                  <Col xl={2} sm={4}>
                    <Card className="mini-stat bg-primary" style={{ minHeight: '165px', height: '100%' }}>
                      <CardBody className="mini-stat-img">
                        <div className="mini-stat-icon">
                          <i className="float-end mdi mdi-phone"></i>
                        </div>
                        <div className="text-white">
                          <h6 className="text-uppercase mb-3 font-size-16 text-white">Contatados</h6>
                          <h2 className="mb-4 text-white">{stats.contacted}</h2>
                          <span className="badge bg-light text-primary">1º contato</span>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                  <Col xl={2} sm={4}>
                    <Card className="mini-stat bg-primary" style={{ minHeight: '165px', height: '100%' }}>
                      <CardBody className="mini-stat-img">
                        <div className="mini-stat-icon">
                          <i className="float-end mdi mdi-calendar-check"></i>
                        </div>
                        <div className="text-white">
                          <h6 className="text-uppercase mb-3 font-size-16 text-white">Agendados</h6>
                          <h2 className="mb-4 text-white">{stats.scheduled}</h2>
                          <span className="badge bg-light text-primary">Com horário</span>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                  <Col xl={2} sm={4}>
                    <Card className="mini-stat bg-primary" style={{ minHeight: '165px', height: '100%' }}>
                      <CardBody className="mini-stat-img">
                        <div className="mini-stat-icon">
                          <i className="float-end mdi mdi-handshake"></i>
                        </div>
                        <div className="text-white">
                          <h6 className="text-uppercase mb-3 font-size-16 text-white">Negociação</h6>
                          <h2 className="mb-4 text-white">{stats.negotiation}</h2>
                          <span className="badge bg-light text-primary">Em processo</span>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                  <Col xl={2} sm={4}>
                    <Card className="mini-stat bg-primary" style={{ minHeight: '165px', height: '100%' }}>
                      <CardBody className="mini-stat-img">
                        <div className="mini-stat-icon">
                          <i className="float-end mdi mdi-check-circle"></i>
                        </div>
                        <div className="text-white">
                          <h6 className="text-uppercase mb-3 font-size-16 text-white">Vendidos</h6>
                          <h2 className="mb-4 text-white">{stats.enrolled}</h2>
                          <span className="badge bg-light text-primary">Convertidos</span>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                  <Col xl={2} sm={4}>
                    <Card className="mini-stat bg-primary" style={{ minHeight: '165px', height: '100%' }}>
                      <CardBody className="mini-stat-img">
                        <div className="mini-stat-icon">
                          <i className="float-end mdi mdi-close-circle"></i>
                        </div>
                        <div className="text-white">
                          <h6 className="text-uppercase mb-3 font-size-16 text-white">Perdidos</h6>
                          <h2 className="mb-4 text-white">{stats.lost}</h2>
                          <span className="badge bg-light text-primary">Não convertidos</span>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>
                </Row>
              </CardBody>
            </Card>
            <Row className="mt-3">
              <Col md={4}>
                <Card className="mini-stat bg-primary">
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-trending-up"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Taxa de Conversão</h6>
                      <h2 className="mb-4 text-white">{stats.conversionRate}%</h2>
                      <span className="badge bg-light text-primary">{stats.enrolled} vendas</span>
                      <span className="ms-2">De {stats.total} leads</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="mini-stat bg-secondary">
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-trending-down"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Taxa de Perda</h6>
                      <h2 className="mb-4 text-white">{stats.lossRate}%</h2>
                      <span className="badge bg-light text-secondary">{stats.lost} perdidos</span>
                      <span className="ms-2">De {stats.total} leads</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
              <Col md={4}>
                <Card className="mini-stat bg-primary">
                  <CardBody className="mini-stat-img">
                    <div className="mini-stat-icon">
                      <i className="float-end mdi mdi-calendar-check"></i>
                    </div>
                    <div className="text-white">
                      <h6 className="text-uppercase mb-3 font-size-16 text-white">Taxa de Agendamento</h6>
                      <h2 className="mb-4 text-white">{stats.schedulingRate}%</h2>
                      <span className="badge bg-light text-primary">{stats.scheduled} agendados</span>
                      <span className="ms-2">De {stats.total} leads</span>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          </TabPane>
        </TabContent>
      </ModalBody>
    </Modal>
  )
}

export default StatsModal
