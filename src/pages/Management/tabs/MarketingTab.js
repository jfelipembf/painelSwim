/**
 * MARKETING TAB - Aba de Marketing no Gerencial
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
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { useMarketing } from '../../../modules/marketing/marketing.context'
import { STATUS_OPTIONS } from '../../../constants/status'
import ConfirmDeleteModal from '../../../components/Common/ConfirmDeleteModal'
import { getFirebaseBackend } from '../../../helpers/firebase_helper'

const StatusBadge = ({ status }) => {
  const colors = {
    active: 'success',
    inactive: 'secondary',
    blocked: 'danger',
    canceled: 'dark'
  }
  const statusOption = STATUS_OPTIONS.find(opt => opt.value === status)
  return <Badge color={colors[status] || 'secondary'}>{statusOption?.label || status}</Badge>
}

const MarketingTab = () => {
  const {
    campaigns,
    campaignsLoading,
    formData,
    isEditing,
    loadCampaigns,
    handleInputChange,
    handleCreate,
    handleUpdate,
    handleDelete,
    setFormData
  } = useMarketing()

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    id: null,
    name: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])

  // Carregar campanhas ao montar
  useEffect(() => {
    loadCampaigns()
  }, [loadCampaigns])

  // Atualizar previews quando editar
  useEffect(() => {
    if (isEditing && formData.images && formData.images.length > 0) {
      setImagePreviews(formData.images)
    } else {
      setImagePreviews([])
    }
  }, [isEditing, formData.images])

  // ========================================
  // FORM HANDLERS
  // ========================================

  const validateForm = () => {
    const errors = {}

    if (!formData.name || formData.name.trim() === '') {
      errors.name = 'Nome da campanha é obrigatório'
    }

    if (!formData.startDate) {
      errors.startDate = 'Data de início é obrigatória'
    }

    if (!formData.endDate) {
      errors.endDate = 'Data de término é obrigatória'
    }

    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate)
      const end = new Date(formData.endDate)
      if (end < start) {
        errors.endDate = 'Data de término deve ser posterior à data de início'
      }
    }

    if (!formData.status) {
      errors.status = 'Status é obrigatório'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files)
    setImageFiles(files)

    // Criar previews
    const previews = files.map(file => URL.createObjectURL(file))
    setImagePreviews(previews)
  }

  const handleRemoveImage = (index) => {
    const newFiles = imageFiles.filter((_, i) => i !== index)
    const newPreviews = imagePreviews.filter((_, i) => i !== index)
    
    setImageFiles(newFiles)
    setImagePreviews(newPreviews)

    // Se estiver editando, remover da lista de imagens
    if (isEditing) {
      const newImages = formData.images.filter((_, i) => i !== index)
      handleInputChange('images', newImages)
    }
  }

  const uploadImages = async () => {
    if (imageFiles.length === 0) return []

    setUploadingImages(true)
    try {
      const backend = getFirebaseBackend()
      if (!backend || !backend.storage) {
        throw new Error('Firebase Storage não foi inicializado')
      }

      const uploadPromises = imageFiles.map(async (file, index) => {
        const timestamp = Date.now()
        const fileName = `marketing/${timestamp}-${index}-${file.name}`
        const storageRef = ref(backend.storage, fileName)
        
        await uploadBytes(storageRef, file)
        const url = await getDownloadURL(storageRef)
        return url
      })

      const urls = await Promise.all(uploadPromises)
      return urls
    } catch (error) {
      console.error('Erro ao fazer upload das imagens:', error)
      throw error
    } finally {
      setUploadingImages(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setSaving(true)
    try {
      // Upload de novas imagens
      let imageUrls = []
      if (imageFiles.length > 0) {
        imageUrls = await uploadImages()
      }

      // Combinar com imagens existentes (se estiver editando)
      const allImages = isEditing 
        ? [...(formData.images || []), ...imageUrls]
        : imageUrls

      const dataToSave = {
        ...formData,
        images: allImages
      }

      if (isEditing) {
        await handleUpdate(formData.id, dataToSave)
      } else {
        await handleCreate(dataToSave)
      }

      // Resetar form
      setImageFiles([])
      setImagePreviews([])
      setFormErrors({})
    } catch (error) {
      console.error('Erro ao salvar campanha:', error)
      alert(error.message || 'Erro ao salvar campanha')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (campaign) => {
    setFormData({
      ...campaign,
      startDate: campaign.startDate || '',
      endDate: campaign.endDate || ''
    })
    setImageFiles([])
    setImagePreviews(campaign.images || [])
  }

  const handleCancel = () => {
    setFormData({
      name: '',
      startDate: '',
      endDate: '',
      status: 'active',
      images: [],
      description: ''
    })
    setImageFiles([])
    setImagePreviews([])
    setFormErrors({})
  }

  // ========================================
  // DELETE HANDLERS
  // ========================================

  const openDeleteModal = (id, name) => {
    setDeleteModal({ isOpen: true, id, name })
  }

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, id: null, name: '' })
  }

  const confirmDelete = async () => {
    try {
      await handleDelete(deleteModal.id)
      closeDeleteModal()
    } catch (error) {
      console.error('Erro ao deletar campanha:', error)
      alert('Erro ao deletar campanha')
    }
  }

  // ========================================
  // FORMAT HELPERS
  // ========================================

  const formatDate = (date) => {
    if (!date) return ''
    try {
      const dateObj = typeof date === 'string' ? new Date(date) : date
      return dateObj.toLocaleDateString('pt-BR')
    } catch (error) {
      return ''
    }
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <Row>
      {/* Coluna da Tabela */}
      <Col lg={7}>
        <Card>
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Campanhas de Marketing</h5>
              {campaignsLoading && <Spinner size="sm" />}
            </div>

            <div className="table-responsive">
              <Table className="table-hover mb-0" size="sm">
                <thead className="table-light">
                  <tr>
                    <th>Campanha</th>
                    <th>Período</th>
                    <th>Status</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-4 text-muted">
                        Nenhuma campanha cadastrada.
                      </td>
                    </tr>
                  ) : (
                    campaigns.map(campaign => (
                      <tr key={campaign.id}>
                        <td>
                          <div className="d-flex align-items-center">
                            {campaign.images && campaign.images.length > 0 && (
                              <img
                                src={campaign.images[0]}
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
                            <div>{formatDate(campaign.startDate)}</div>
                            <div className="text-muted">{formatDate(campaign.endDate)}</div>
                          </div>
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
                              onClick={() => openDeleteModal(campaign.id, campaign.name)}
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

      {/* Coluna do Formulário */}
      <Col lg={5}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">
                {isEditing ? 'Editar campanha' : 'Nova campanha'}
              </h5>
              {campaignsLoading && <Spinner size="sm" />}
            </div>

            <Form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <Label for="name">Nome da Campanha *</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  invalid={!!formErrors.name}
                  placeholder="Ex: Campanha Verão 2025"
                />
                <FormFeedback>{formErrors.name}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="description">Descrição</Label>
                <Input
                  id="description"
                  type="textarea"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Descreva os objetivos da campanha"
                />
              </div>

              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <Label for="startDate">Data de Início *</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleInputChange('startDate', e.target.value)}
                      invalid={!!formErrors.startDate}
                    />
                    <FormFeedback>{formErrors.startDate}</FormFeedback>
                  </div>
                </Col>

                <Col md={6}>
                  <div className="mb-3">
                    <Label for="endDate">Data de Término *</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleInputChange('endDate', e.target.value)}
                      invalid={!!formErrors.endDate}
                    />
                    <FormFeedback>{formErrors.endDate}</FormFeedback>
                  </div>
                </Col>
              </Row>

              <div className="mb-3">
                <Label for="status">Status *</Label>
                <Input
                  id="status-id"
                  type="select"
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  invalid={!!formErrors.status}
                >
                  <option value="">Selecione</option>
                  {STATUS_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Input>
                <FormFeedback>{formErrors.status}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="images">Imagens da Campanha</Label>
                <Input
                  id="images"
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                />
                <small className="text-muted d-block">
                  Você pode selecionar múltiplas imagens
                </small>
              </div>

              {/* Preview das imagens */}
              {imagePreviews.length > 0 && (
                <div className="mb-3">
                  <Label>Imagens ({imagePreviews.length}):</Label>
                  <div className="d-flex flex-wrap gap-2">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="position-relative">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="img-thumbnail"
                          style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                        />
                        <Button
                          color="danger"
                          size="sm"
                          className="position-absolute top-0 end-0"
                          style={{ padding: '0.1rem 0.3rem', fontSize: '0.7rem' }}
                          onClick={() => handleRemoveImage(index)}
                        >
                          <i className="mdi mdi-close" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="d-flex gap-2">
                <Button type="submit" color="primary" disabled={saving || uploadingImages}>
                  {saving || uploadingImages ? (uploadingImages ? 'Enviando...' : 'Salvando...') : 'Salvar'}
                </Button>
                {isEditing && (
                  <Button type="button" color="light" onClick={handleCancel}>
                    Cancelar
                  </Button>
                )}
              </div>
            </Form>
          </CardBody>
        </Card>
      </Col>

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmDeleteModal
        isOpen={deleteModal.isOpen}
        onConfirm={confirmDelete}
        onCancel={closeDeleteModal}
        title="Excluir Campanha"
        message={`Tem certeza que deseja excluir a campanha "${deleteModal.name}"?`}
      />
    </Row>
  )
}

export default MarketingTab

