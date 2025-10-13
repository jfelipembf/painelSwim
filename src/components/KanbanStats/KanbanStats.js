/**
 * KANBAN STATS - Componente de estatísticas do Kanban
 */

import React, { useState, useMemo, useEffect } from 'react'
import {
  Card,
  CardBody,
  Row,
  Col,
  Input,
  Label
} from 'reactstrap'
import moment from 'moment'
import { LEAD_STAGES } from '../../modules/leads/leads.types'

const KanbanStats = ({ leads }) => {
  const [selectedMonth, setSelectedMonth] = useState(moment().format('YYYY-MM'))
  const [currentUser, setCurrentUser] = useState(null)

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

  // Filtrar leads pelo mês selecionado e pelo consultor
  const filteredLeads = useMemo(() => {
    if (!selectedMonth) return []
    
    // Se não tiver usuário, mostrar todos os leads do mês
    if (!currentUser) {
      const filtered = leads.filter(lead => {
        const leadDate = lead.createdAt?.toDate ? lead.createdAt.toDate() : new Date(lead.createdAt)
        const leadMonth = moment(leadDate).format('YYYY-MM')
        return leadMonth === selectedMonth
      })
      return filtered
    }

    // Verificar se é cargo administrativo
    const roleName = typeof currentUser.role === 'string' 
      ? currentUser.role 
      : currentUser.role?.name || ''
    
    const isAdmin = currentUser.isSuperAdmin || (roleName && (
      roleName.toLowerCase().includes('ceo') ||
      roleName.toLowerCase().includes('coordenador') ||
      roleName.toLowerCase().includes('diretor') ||
      roleName.toLowerCase().includes('admin')
    ))

    // Filtrar por mês e consultor (exceto se for admin)
    const filtered = leads.filter(lead => {
      // Filtrar por mês primeiro
      const leadDate = lead.createdAt?.toDate ? lead.createdAt.toDate() : new Date(lead.createdAt)
      const leadMonth = moment(leadDate).format('YYYY-MM')
      
      if (leadMonth !== selectedMonth) return false

      // Se for admin, mostrar todos os leads do mês
      if (isAdmin) return true

      // Verificar se é lead do consultor
      const isMyLead = lead.consultantId === currentUser.uid || 
                       lead.createdBy === currentUser.uid

      return isMyLead
    })
    
    return filtered
  }, [leads, selectedMonth, currentUser])

  // Calcular valor em negociação
  const negotiationValue = useMemo(() => {
    const negotiationLeads = filteredLeads.filter(lead => lead.stage === LEAD_STAGES.NEGOTIATION)
    
    return negotiationLeads.reduce((sum, lead) => {
      const value = parseFloat(lead.value) || 0
      return sum + value
    }, 0)
  }, [filteredLeads])

  // Calcular valor vendido (matriculados)
  const soldValue = useMemo(() => {
    const enrolledLeads = filteredLeads.filter(lead => lead.stage === LEAD_STAGES.ENROLLED)
    
    return enrolledLeads.reduce((sum, lead) => {
      const value = parseFloat(lead.value) || 0
      return sum + value
    }, 0)
  }, [filteredLeads])

  // Calcular valor geral (todos os leads com valor)
  const totalValue = useMemo(() => {
    const leadsWithValue = filteredLeads.filter(lead => lead.value && parseFloat(lead.value) > 0)
    
    return leadsWithValue.reduce((sum, lead) => {
      const value = parseFloat(lead.value) || 0
      return sum + value
    }, 0)
  }, [filteredLeads])

  // Calcular valor perdido
  const lostValue = useMemo(() => {
    const lostLeads = filteredLeads.filter(lead => lead.stage === LEAD_STAGES.LOST)
    
    return lostLeads.reduce((sum, lead) => {
      const value = parseFloat(lead.value) || 0
      return sum + value
    }, 0)
  }, [filteredLeads])

  // Contar leads em negociação
  const negotiationCount = useMemo(() => {
    return filteredLeads.filter(lead => lead.stage === LEAD_STAGES.NEGOTIATION).length
  }, [filteredLeads])

  // Contar leads vendidos
  const soldCount = useMemo(() => {
    return filteredLeads.filter(lead => lead.stage === LEAD_STAGES.ENROLLED).length
  }, [filteredLeads])

  // Contar leads com valor
  const totalCount = useMemo(() => {
    return filteredLeads.filter(lead => lead.value && parseFloat(lead.value) > 0).length
  }, [filteredLeads])

  // Contar leads perdidos
  const lostCount = useMemo(() => {
    return filteredLeads.filter(lead => lead.stage === LEAD_STAGES.LOST).length
  }, [filteredLeads])

  // Formatar valor em moeda
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  // Gerar lista de meses (últimos 12 meses)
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

  return (
    <Row className="mb-3">
      <Col md={3}>
        <div className="mb-3">
          <Label for="month-filter" className="form-label">
            Filtrar por Mês
          </Label>
          <Input
            id="month-filter"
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
          {currentUser && (
            <small className="text-muted">
              <i className="mdi mdi-account-circle me-1"></i>
              {(() => {
                if (!currentUser) return 'Todas as vendas'
                if (currentUser.isSuperAdmin) return 'Todas as vendas'
                
                const roleName = typeof currentUser.role === 'string' 
                  ? currentUser.role 
                  : currentUser.role?.name || ''
                
                const isAdmin = roleName && (
                  roleName.toLowerCase().includes('ceo') ||
                  roleName.toLowerCase().includes('coordenador') ||
                  roleName.toLowerCase().includes('diretor') ||
                  roleName.toLowerCase().includes('admin')
                )
                
                return isAdmin ? 'Todas as vendas' : 'Minhas vendas'
              })()}
            </small>
          )}
        </div>
      </Col>
      <Col md={9}>
        <Row>
          <Col md={3}>
            <Card className="mini-stat bg-primary" style={{ height: '150px' }}>
              <CardBody className="mini-stat-img">
                <div className="mini-stat-icon">
                  <i className="float-end mdi mdi-currency-usd"></i>
                </div>
                <div className="text-white">
                  <h6 className="text-uppercase mb-3 font-size-16 text-white">Geral</h6>
                  <h2 className="mb-4 text-white">{formatCurrency(totalValue)}</h2>
                  <span className="badge bg-light text-primary">{totalCount} leads</span>
                </div>
              </CardBody>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="mini-stat bg-secondary" style={{ height: '150px' }}>
              <CardBody className="mini-stat-img">
                <div className="mini-stat-icon">
                  <i className="float-end mdi mdi-handshake"></i>
                </div>
                <div className="text-white">
                  <h6 className="text-uppercase mb-3 font-size-16 text-white">Em Negociação</h6>
                  <h2 className="mb-4 text-white">{formatCurrency(negotiationValue)}</h2>
                  <span className="badge bg-light text-secondary">{negotiationCount} leads</span>
                </div>
              </CardBody>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="mini-stat bg-primary" style={{ height: '150px' }}>
              <CardBody className="mini-stat-img">
                <div className="mini-stat-icon">
                  <i className="float-end mdi mdi-check-circle"></i>
                </div>
                <div className="text-white">
                  <h6 className="text-uppercase mb-3 font-size-16 text-white">Vendido</h6>
                  <h2 className="mb-4 text-white">{formatCurrency(soldValue)}</h2>
                  <span className="badge bg-light text-primary">{soldCount} leads</span>
                </div>
              </CardBody>
            </Card>
          </Col>
          <Col md={3}>
            <Card className="mini-stat bg-secondary" style={{ height: '150px' }}>
              <CardBody className="mini-stat-img">
                <div className="mini-stat-icon">
                  <i className="float-end mdi mdi-close-circle"></i>
                </div>
                <div className="text-white">
                  <h6 className="text-uppercase mb-3 font-size-16 text-white">Perdidos</h6>
                  <h2 className="mb-4 text-white">{formatCurrency(lostValue)}</h2>
                  <span className="badge bg-light text-secondary">{lostCount} leads</span>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Col>
    </Row>
  )
}

export default KanbanStats
