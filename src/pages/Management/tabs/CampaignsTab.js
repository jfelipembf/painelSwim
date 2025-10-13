/**
 * CAMPAIGNS TAB - Aba de Campanhas no Gerencial
 */

import React, { useEffect, useState, useMemo } from 'react'
import {
  Row,
  Col,
  Card,
  CardBody,
  Button,
  Form,
  Label,
  Input,
  FormFeedback,
  Badge,
  Table,
  Spinner,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ListGroup,
  ListGroupItem
} from 'reactstrap'
import moment from 'moment'
import ConfirmDeleteModal from '../../../components/Common/ConfirmDeleteModal'
import { useCampaigns } from '../../../modules/campaigns/campaigns.context'
import {
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_CLIENT_STATUS_OPTIONS,
  QUEUE_STATUS_LABELS
} from '../../../modules/campaigns/campaigns.types'
import { getCampaignDuration } from '../../../modules/campaigns/campaigns.domain'

const StatusBadge = ({ status }) => {
  const colors = {
    active: 'success',
    inactive: 'secondary',
    scheduled: 'info',
    completed: 'dark'
  }
  return <Badge color={colors[status] || 'secondary'}>{CAMPAIGN_STATUS_LABELS[status]}</Badge>
}

const CampaignsTab = () => {
  const {
    campaigns,
    loading,
    loadCampaigns,
    addCampaign,
    editCampaign,
    removeCampaign,
    uploadImage,
    removeImage,
    loadCampaignEligibleMembers,
    sendCampaignScheduled,
    sendCampaignManual,
    loadCampaignSentHistory,
    loadCampaignQueue,
    loadCampaignQueueStats
  } = useCampaigns()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    id: null,
    name: ''
  })
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    status: 'active',
    memberStatus: 'all',
    imageUrl: null
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [recipientsModal, setRecipientsModal] = useState({ isOpen: false, campaign: null })
  const [recipientsLoading, setRecipientsLoading] = useState(false)
  const [eligibleMembers, setEligibleMembers] = useState([])
  const [selectedMemberIds, setSelectedMemberIds] = useState([])
  const [sending, setSending] = useState(false)
  const [reportModal, setReportModal] = useState({ isOpen: false, campaign: null })
  const [reportLoading, setReportLoading] = useState(false)
  const [sentHistory, setSentHistory] = useState([])
  const [queueModal, setQueueModal] = useState({ isOpen: false, campaign: null })
  const [queueLoading, setQueueLoading] = useState(false)
  const [queueStats, setQueueStats] = useState(null)
  const [queueItems, setQueueItems] = useState([])
  const [sendMode, setSendMode] = useState('scheduled') // 'scheduled' ou 'immediate'

  // Carrega campanhas apenas na montagem do componente
  useEffect(() => {
    loadCampaigns()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const showLoadingState = loading && campaigns.length === 0
  const showEmptyState = !loading && campaigns.length === 0

  const handleEdit = (campaign) => {
    setEditingId(campaign.id)
    setFormData({
      name: campaign.name || '',
      description: campaign.description || '',
      startDate: campaign.startDate || '',
      endDate: campaign.endDate || '',
      status: campaign.status || 'active',
      memberStatus: campaign.memberStatus || 'all',
      imageUrl: campaign.imageUrl || null
    })
    setImagePreview(campaign.imageUrl || null)
  }

  const handleOpenDelete = (campaign) => {
    setDeleteModal({ isOpen: true, id: campaign.id, name: campaign.name })
  }

  const handleOpenRecipients = async (campaign) => {
    setRecipientsModal({ isOpen: true, campaign })
    setRecipientsLoading(true)
    try {
      const members = await loadCampaignEligibleMembers(campaign)
      setEligibleMembers(members)
      setSelectedMemberIds(members.map(member => member.id))
    } catch (error) {
      console.error('Erro ao carregar alunos da campanha:', error)
      setEligibleMembers([])
      setSelectedMemberIds([])
    } finally {
      setRecipientsLoading(false)
    }
  }

  const handleCloseRecipients = () => {
    setRecipientsModal({ isOpen: false, campaign: null })
    setEligibleMembers([])
    setSelectedMemberIds([])
  }

  const toggleSelectMember = (memberId) => {
    setSelectedMemberIds(prev => (
      prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId]
    ))
  }

  const allSelected = useMemo(() => {
    if (eligibleMembers.length === 0) return false
    return selectedMemberIds.length === eligibleMembers.length
  }, [eligibleMembers, selectedMemberIds])

  const someSelected = useMemo(() => {
    if (eligibleMembers.length === 0) return false
    return selectedMemberIds.length > 0 && selectedMemberIds.length < eligibleMembers.length
  }, [eligibleMembers, selectedMemberIds])

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedMemberIds([])
    } else {
      setSelectedMemberIds(eligibleMembers.map(member => member.id))
    }
  }

  const handleOpenReport = async (campaign) => {
    setReportModal({ isOpen: true, campaign })
    setReportLoading(true)
    try {
      const history = await loadCampaignSentHistory(campaign.id)
      setSentHistory(history)
    } catch (error) {
      console.error('Erro ao carregar histórico:', error)
      setSentHistory([])
    } finally {
      setReportLoading(false)
    }
  }

  const handleCloseReport = () => {
    setReportModal({ isOpen: false, campaign: null })
    setSentHistory([])
  }

  const handleOpenQueue = async (campaign) => {
    setQueueModal({ isOpen: true, campaign })
    setQueueLoading(true)
    try {
      const [stats, items] = await Promise.all([
        loadCampaignQueueStats(campaign.id),
        loadCampaignQueue(campaign.id)
      ])
      setQueueStats(stats)
      setQueueItems(items)
    } catch (error) {
      console.error('Erro ao carregar fila:', error)
      setQueueStats(null)
      setQueueItems([])
    } finally {
      setQueueLoading(false)
    }
  }

  const handleCloseQueue = () => {
    setQueueModal({ isOpen: false, campaign: null })
    setQueueStats(null)
    setQueueItems([])
  }

  const handleSendCampaign = async () => {
    if (!recipientsModal.campaign) return
    const membersToSend = eligibleMembers.filter(member => selectedMemberIds.includes(member.id))
    if (membersToSend.length === 0) {
      console.warn('Selecione pelo menos um aluno para disparar a campanha.')
      return
    }

    setSending(true)
    try {
      if (sendMode === 'scheduled') {
        // Envio escalonado
        await sendCampaignScheduled(recipientsModal.campaign, membersToSend)
      } else {
        // Envio imediato
        await sendCampaignManual(recipientsModal.campaign, membersToSend)
      }
      handleCloseRecipients()
    } catch (error) {
      console.error('Erro ao disparar campanha:', error)
    } finally {
      setSending(false)
    }
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: '' })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await removeCampaign(deleteModal.id)
    handleCloseDelete()
  }

  const handleCancel = () => {
    setEditingId(null)
    setFormData({
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      status: 'active',
      memberStatus: 'all',
      imageUrl: null
    })
    setImageFile(null)
    setImagePreview(null)
    setFormErrors({})
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = async () => {
    if (editingId && formData.imageUrl) {
      try {
        await removeImage(editingId, formData.imageUrl)
      } catch (err) {
        console.error('Erro ao remover imagem:', err)
      }
    }
    setImageFile(null)
    setImagePreview(null)
    setFormData(prev => ({ ...prev, imageUrl: null }))
  }

  const validateForm = () => {
    const errors = {}

    if (!formData.name.trim()) {
      errors.name = 'Nome é obrigatório'
    }

    if (!formData.startDate) {
      errors.startDate = 'Data de início é obrigatória'
    }

    if (!formData.endDate) {
      errors.endDate = 'Data de término é obrigatória'
    }

    if (!formData.memberStatus) {
      errors.memberStatus = 'Status do cliente é obrigatório'
    }

    if (formData.startDate && formData.endDate) {
      if (moment(formData.endDate).isBefore(moment(formData.startDate))) {
        errors.endDate = 'Data de término deve ser posterior à data de início'
      }
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setSaving(true)

    try {
      let campaignId = editingId

      if (editingId) {
        await editCampaign(campaignId, formData)
      } else {
        campaignId = await addCampaign(formData)
      }

      if (imageFile) {
        await uploadImage(campaignId, imageFile)
      }

      handleCancel()
    } catch (err) {
      console.error('Erro ao salvar campanha:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Campanhas</h5>
            </div>
            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    <th>Nome</th>
                    <th>Período</th>
                    <th>Duração</th>
                    <th>Status Cliente</th>
                    <th>Enviados</th>
                    <th>Status</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {showLoadingState ? (
                    <tr>
                      <td colSpan={7} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : showEmptyState ? (
                    <tr>
                      <td colSpan={7} className="text-center py-4">
                        Nenhuma campanha cadastrada.
                      </td>
                    </tr>
                  ) : (
                    campaigns.map(campaign => (
                      <tr key={campaign.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {campaign.imageUrl && (
                              <img
                                src={campaign.imageUrl}
                                alt={campaign.name}
                                className="rounded me-2"
                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                              />
                            )}
                            <div>
                              <div className="fw-medium">{campaign.name}</div>
                              {campaign.description && (
                                <small className="text-muted text-truncate d-block" style={{ maxWidth: '200px' }}>
                                  {campaign.description}
                                </small>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.85rem' }}>
                            <div>{moment(campaign.startDate).format('DD/MM/YYYY')}</div>
                            <div className="text-muted">{moment(campaign.endDate).format('DD/MM/YYYY')}</div>
                          </div>
                        </td>
                        <td>{getCampaignDuration(campaign)} dias</td>
                        <td>
                          <span className="text-muted" style={{ fontSize: '0.9rem' }}>
                            {CAMPAIGN_CLIENT_STATUS_OPTIONS.find(opt => opt.value === campaign.memberStatus)?.label || 'Todos'}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex flex-column gap-1">
                            <Badge color={(campaign.sentCount || 0) > 0 ? 'success' : 'secondary'}>
                              Enviados: {campaign.sentCount || 0}
                            </Badge>
                            {(campaign.queuedCount || 0) > 0 && (
                              <Badge color="warning">
                                Na fila: {campaign.queuedCount || 0}
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={campaign.status} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
                            {(campaign.queuedCount || 0) > 0 ? (
                              <Button
                                size="sm"
                                color="warning"
                                onClick={() => handleOpenQueue(campaign)}
                                title="Ver fila de envios"
                              >
                                <i className="mdi mdi-clock-outline" /> Fila
                              </Button>
                            ) : (campaign.sentCount || 0) > 0 ? (
                              <Button
                                size="sm"
                                color="info"
                                onClick={() => handleOpenReport(campaign)}
                                title="Ver relatório de envios"
                              >
                                <i className="mdi mdi-file-chart" /> Relatório
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                color="success"
                                onClick={() => handleOpenRecipients(campaign)}
                                title="Disparar campanha"
                              >
                                <i className="mdi mdi-send" /> Enviar
                              </Button>
                            )}
                            <Button
                              size="sm"
                              color="primary"
                              onClick={() => handleEdit(campaign)}
                            >
                              Editar
                            </Button>
                            <Button
                              size="sm"
                              color="danger"
                              onClick={() => handleOpenDelete(campaign)}
                            >
                              Excluir
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </CardBody>
        </Card>
      </Col>

      <Col lg={5}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">
                {editingId ? 'Editar campanha' : 'Nova campanha'}
              </h5>
              {loading && <Spinner size="sm" />}
            </div>

            <Form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <Label for="campaign-name">Nome da Campanha *</Label>
                <Input
                  id="campaign-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleInputChange}
                  invalid={!!formErrors.name}
                  placeholder="Ex: Campanha Verão 2025"
                />
                <FormFeedback>{formErrors.name}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="campaign-description">Descrição</Label>
                <Input
                  id="campaign-description"
                  name="description"
                  type="textarea"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Descreva os objetivos e detalhes da campanha"
                />
              </div>

              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <Label for="campaign-start-date">Data de Início *</Label>
                    <Input
                      id="campaign-start-date"
                      name="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      invalid={!!formErrors.startDate}
                    />
                    <FormFeedback>{formErrors.startDate}</FormFeedback>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <Label for="campaign-end-date">Data de Término *</Label>
                    <Input
                      id="campaign-end-date"
                      name="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      invalid={!!formErrors.endDate}
                    />
                    <FormFeedback>{formErrors.endDate}</FormFeedback>
                  </div>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <Label for="campaign-status">Status da Campanha</Label>
                    <Input
                      id="campaign-status"
                      name="status"
                      type="select"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value="active">Ativa</option>
                      <option value="inactive">Inativa</option>
                      <option value="scheduled">Agendada</option>
                      <option value="completed">Concluída</option>
                    </Input>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <Label for="campaign-member-status">Status do Cliente *</Label>
                    <Input
                      id="campaign-member-status"
                      name="memberStatus"
                      type="select"
                      value={formData.memberStatus}
                      onChange={handleInputChange}
                      invalid={!!formErrors.memberStatus}
                    >
                      {CAMPAIGN_CLIENT_STATUS_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Input>
                    <FormFeedback>{formErrors.memberStatus}</FormFeedback>
                  </div>
                </Col>
              </Row>

              <div className="mb-4">
                <Label for="campaign-image">Imagem da Campanha</Label>
                {imagePreview && (
                  <div className="mb-2 position-relative" style={{ maxWidth: '200px' }}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="img-fluid rounded"
                    />
                    <Button
                      color="danger"
                      size="sm"
                      className="position-absolute top-0 end-0 m-1"
                      onClick={handleRemoveImage}
                      type="button"
                    >
                      <i className="mdi mdi-close" />
                    </Button>
                  </div>
                )}
                <Input
                  id="campaign-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <small className="text-muted">
                  Formatos: JPEG, PNG, WebP. Máx: 2MB
                </small>
              </div>

              <div className="d-flex gap-2">
                <Button type="submit" color="primary" disabled={saving}>
                  {saving ? 'Salvando...' : 'Salvar'}
                </Button>
                {editingId && (
                  <Button type="button" color="light" onClick={handleCancel}>
                    Cancelar
                  </Button>
                )}
              </div>
            </Form>
          </CardBody>
        </Card>
      </Col>

      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        title="Excluir campanha"
        message={`Tem certeza que deseja excluir a campanha "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />

      <Modal isOpen={recipientsModal.isOpen} toggle={handleCloseRecipients} size="lg">
        <ModalHeader toggle={handleCloseRecipients}>
          Alunos da campanha {recipientsModal.campaign?.name || ''}
        </ModalHeader>
        <ModalBody>
          {recipientsLoading ? (
            <div className="py-4 text-center">
              <Spinner size="sm" className="me-2" />
              Carregando alunos...
            </div>
          ) : eligibleMembers.length === 0 ? (
            <div className="py-3 text-center text-muted">Nenhum aluno encontrado para esta campanha.</div>
          ) : (
            <>
              <div className="mb-3 p-3 bg-light rounded">
                <h6 className="mb-2">Modo de Envio</h6>
                <div className="d-flex gap-3">
                  <Label className="d-flex align-items-center gap-2 mb-0">
                    <Input
                      type="radio"
                      name="sendMode"
                      value="scheduled"
                      checked={sendMode === 'scheduled'}
                      onChange={(e) => setSendMode(e.target.value)}
                    />
                    <div>
                      <div className="fw-medium">Envio Escalonado (Recomendado)</div>
                      <small className="text-muted">
                        Envia em blocos aleatórios ao longo de dias, em horário comercial. Evita banimento.
                      </small>
                    </div>
                  </Label>
                </div>
                <div className="d-flex gap-3 mt-2">
                  <Label className="d-flex align-items-center gap-2 mb-0">
                    <Input
                      type="radio"
                      name="sendMode"
                      value="immediate"
                      checked={sendMode === 'immediate'}
                      onChange={(e) => setSendMode(e.target.value)}
                    />
                    <div>
                      <div className="fw-medium">Envio Imediato</div>
                      <small className="text-muted">
                        Envia todas as mensagens agora. Use apenas para poucos contatos.
                      </small>
                    </div>
                  </Label>
                </div>
              </div>

              <div className="d-flex align-items-center justify-content-between mb-2">
                <div>
                  <Input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    indeterminate={`${someSelected ? 'true' : 'false'}`}
                  />
                  <span className="ms-2">Selecionar todos ({selectedMemberIds.length}/{eligibleMembers.length})</span>
                </div>
              </div>
              <ListGroup flush>
                {eligibleMembers.map(member => {
                  const isSelected = selectedMemberIds.includes(member.id)
                  return (
                    <ListGroupItem key={member.id} className="d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-start">
                        <Input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectMember(member.id)}
                          className="me-3 mt-1"
                        />
                        <div>
                          <div className="fw-medium">{member.fullName || member.firstName || 'Nome não disponível'}</div>
                          <div className="text-muted" style={{ fontSize: '0.85rem' }}>{member.phone || 'Telefone não informado'}</div>
                          <div className="text-muted" style={{ fontSize: '0.8rem' }}>Status: {member.status || '—'}</div>
                        </div>
                      </div>
                      <Badge color={isSelected ? 'success' : 'secondary'}>
                        {isSelected ? 'Selecionado' : 'Disponível'}
                      </Badge>
                    </ListGroupItem>
                  )
                })}
              </ListGroup>
            </>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={handleCloseRecipients} disabled={sending}>
            Fechar
          </Button>
          <Button 
            color={sendMode === 'scheduled' ? 'success' : 'warning'} 
            onClick={handleSendCampaign} 
            disabled={sending || selectedMemberIds.length === 0}
          >
            {sending ? 'Processando...' : sendMode === 'scheduled' ? 'Agendar Envio' : 'Enviar Agora'}
          </Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={reportModal.isOpen} toggle={handleCloseReport} size="lg">
        <ModalHeader toggle={handleCloseReport}>
          Relatório de Envios - {reportModal.campaign?.name || ''}
        </ModalHeader>
        <ModalBody>
          {reportLoading ? (
            <div className="py-4 text-center">
              <Spinner size="sm" className="me-2" />
              Carregando relatório...
            </div>
          ) : sentHistory.length === 0 ? (
            <div className="py-3 text-center text-muted">Nenhum envio registrado para esta campanha.</div>
          ) : (
            <>
              <div className="mb-3">
                <h6>Resumo Geral</h6>
                <div className="d-flex gap-3">
                  <Badge color="success" className="p-2">
                    Total Enviado: {reportModal.campaign?.sentCount || 0}
                  </Badge>
                  <Badge color="info" className="p-2">
                    Disparos: {sentHistory.length}
                  </Badge>
                </div>
              </div>

              {sentHistory.map((history, idx) => (
                <Card key={history.id} className="mb-3">
                  <CardBody>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="mb-0">Disparo #{sentHistory.length - idx}</h6>
                      <small className="text-muted">
                        {history.sentAt?.toDate ? moment(history.sentAt.toDate()).format('DD/MM/YYYY HH:mm') : '—'}
                      </small>
                    </div>
                    <div className="d-flex gap-2 mb-3">
                      <Badge color="success">Enviados: {history.totalSent || 0}</Badge>
                      {(history.totalFailed || 0) > 0 && (
                        <Badge color="danger">Falhas: {history.totalFailed}</Badge>
                      )}
                    </div>
                    
                    <ListGroup flush>
                      {history.members?.map((member, memberIdx) => (
                        <ListGroupItem key={memberIdx} className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="fw-medium">{member.fullName || 'Nome não disponível'}</div>
                            <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                              {member.phone || 'Telefone não informado'}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                              Status: {member.status || '—'}
                            </div>
                          </div>
                          <Badge color={member.success ? 'success' : 'danger'}>
                            {member.success ? 'Enviado' : 'Falhou'}
                          </Badge>
                        </ListGroupItem>
                      ))}
                    </ListGroup>
                  </CardBody>
                </Card>
              ))}
            </>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={handleCloseReport}>
            Fechar
          </Button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={queueModal.isOpen} toggle={handleCloseQueue} size="lg">
        <ModalHeader toggle={handleCloseQueue}>
          Fila de Envios - {queueModal.campaign?.name || ''}
        </ModalHeader>
        <ModalBody>
          {queueLoading ? (
            <div className="py-4 text-center">
              <Spinner size="sm" className="me-2" />
              Carregando fila...
            </div>
          ) : !queueStats || queueItems.length === 0 ? (
            <div className="py-3 text-center text-muted">Nenhum item na fila.</div>
          ) : (
            <>
              <div className="mb-3">
                <h6>Estatísticas da Fila</h6>
                <div className="d-flex gap-2 flex-wrap">
                  <Badge color="secondary" className="p-2">
                    Total: {queueStats.total}
                  </Badge>
                  <Badge color="warning" className="p-2">
                    Agendados: {queueStats.scheduled}
                  </Badge>
                  <Badge color="info" className="p-2">
                    Processando: {queueStats.processing}
                  </Badge>
                  <Badge color="success" className="p-2">
                    Enviados: {queueStats.sent}
                  </Badge>
                  {queueStats.failed > 0 && (
                    <Badge color="danger" className="p-2">
                      Falhas: {queueStats.failed}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="mb-2">
                <small className="text-muted">
                  Os envios são processados automaticamente a cada minuto, respeitando horário comercial (9h-18h, dias úteis)
                </small>
              </div>

              <ListGroup flush style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {queueItems.map((item, idx) => {
                  const statusColors = {
                    scheduled: 'warning',
                    processing: 'info',
                    sent: 'success',
                    failed: 'danger',
                    pending: 'secondary'
                  }
                  
                  return (
                    <ListGroupItem key={item.id} className="d-flex justify-content-between align-items-start">
                      <div className="flex-grow-1">
                        <div className="fw-medium">{item.memberName || 'Nome não disponível'}</div>
                        <div className="text-muted" style={{ fontSize: '0.85rem' }}>
                          {item.memberPhone || 'Telefone não informado'}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                          Agendado para: {item.scheduledAt?.toDate ? moment(item.scheduledAt.toDate()).format('DD/MM/YYYY HH:mm') : '—'}
                        </div>
                        {item.sentAt && (
                          <div className="text-success" style={{ fontSize: '0.8rem' }}>
                            Enviado em: {item.sentAt?.toDate ? moment(item.sentAt.toDate()).format('DD/MM/YYYY HH:mm') : '—'}
                          </div>
                        )}
                        {item.error && (
                          <div className="text-danger" style={{ fontSize: '0.8rem' }}>
                            Erro: {item.error}
                          </div>
                        )}
                      </div>
                      <div className="d-flex flex-column align-items-end gap-1">
                        <Badge color={statusColors[item.status] || 'secondary'}>
                          {QUEUE_STATUS_LABELS[item.status] || item.status}
                        </Badge>
                        {item.attempts > 0 && (
                          <small className="text-muted">
                            Tentativas: {item.attempts}
                          </small>
                        )}
                      </div>
                    </ListGroupItem>
                  )
                })}
              </ListGroup>
            </>
          )}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={handleCloseQueue}>
            Fechar
          </Button>
        </ModalFooter>
      </Modal>
    </Row>
  )
}

export default CampaignsTab
