/**
 * CAMPAIGNS TAB - Aba de Campanhas no Gerencial
 */

import React, { useEffect, useState } from 'react'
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
  Spinner
} from 'reactstrap'
import moment from 'moment'
import ConfirmDeleteModal from '../../../components/Common/ConfirmDeleteModal'
import { useCampaigns } from '../../../modules/campaigns/campaigns.context'
import { CAMPAIGN_STATUS_LABELS, CAMPAIGN_TARGET_AUDIENCE_LABELS } from '../../../modules/campaigns/campaigns.types'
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
    removeImage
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
    targetAudience: 'all_clients',
    imageUrl: null
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadCampaigns()
  }, [loadCampaigns])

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
      targetAudience: campaign.targetAudience || 'all_clients',
      imageUrl: campaign.imageUrl || null
    })
    setImagePreview(campaign.imageUrl || null)
  }

  const handleOpenDelete = (campaign) => {
    setDeleteModal({ isOpen: true, id: campaign.id, name: campaign.name })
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
      targetAudience: 'all_clients',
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
                    <th>Público-Alvo</th>
                    <th>Status</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {showLoadingState ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : showEmptyState ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4">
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
                            {CAMPAIGN_TARGET_AUDIENCE_LABELS[campaign.targetAudience] || 'Todos'}
                          </span>
                        </td>
                        <td>
                          <StatusBadge status={campaign.status} />
                        </td>
                        <td className="text-end">
                          <div className="d-flex justify-content-end gap-2">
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
                    <Label for="campaign-status">Status</Label>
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
                    <Label for="campaign-target-audience">Público-Alvo *</Label>
                    <Input
                      id="campaign-target-audience"
                      name="targetAudience"
                      type="select"
                      value={formData.targetAudience}
                      onChange={handleInputChange}
                    >
                      <option value="all_clients">Todos os Clientes</option>
                      <option value="active_clients">Clientes Ativos</option>
                      <option value="inactive_clients">Clientes Inativos</option>
                    </Input>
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
    </Row>
  )
}

export default CampaignsTab
