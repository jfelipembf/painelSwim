import React, { useState, useEffect } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { useParams } from "react-router-dom"
import {
  Row,
  Col,
  Card,
  CardBody,
  CardHeader,
  FormGroup,
  Label,
  Input,
  Button,
  Alert,
  Badge
} from "reactstrap"
import { setBreadcrumbItems } from "../../store/actions"
import { useBreadcrumbs } from "../../hooks"

// Dados mockados de níveis
import mockLevels from "../../data/levelsData"

const NewLevel = ({ setBreadcrumbItems }) => {
  const { id } = useParams()
  const isEditing = !!id

  document.title = isEditing ? "Editar Nível | Painel Swim" : "Novo Nível | Painel Swim"

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, isEditing ? "Editar Nível" : "Novo Nível")

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    options: [],
    values: [],
    default: false,
    status: 'ativo'
  })

  const [newOption, setNewOption] = useState('')
  const [newValue, setNewValue] = useState('')

  const [success, setSuccess] = useState('')

  // Carregar dados do nível para edição
  useEffect(() => {
    if (isEditing && id) {
      const level = mockLevels.find(l => l.id === parseInt(id))
      if (level) {
        setFormData({
          name: level.name,
          description: level.description,
          options: level.options,
          values: level.values || level.options.map((_, i) => i),
          default: level.default,
          status: level.status
        })
      }
    }
  }, [id, isEditing])

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    if (success) setSuccess('')
  }

  const handleAddOption = () => {
    if (newOption.trim()) {
      const value = newValue.trim() ? parseFloat(newValue) || formData.options.length : formData.options.length
      setFormData(prev => ({
        ...prev,
        options: [...prev.options, newOption.trim()],
        values: [...prev.values, value]
      }))
      setNewOption('')
      setNewValue('')
      if (success) setSuccess('')
    }
  }

  const handleRemoveOption = (index) => {
    setFormData(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index),
      values: prev.values.filter((_, i) => i !== index)
    }))
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddOption()
    }
  }

  const handleSave = () => {
    // Simulação de salvamento
    setSuccess('Nível salvo com sucesso!')

    // Limpar formulário após salvar
    setTimeout(() => {
      setFormData({
        name: '',
        description: '',
        options: [],
        values: [],
        default: false,
        status: 'ativo'
      })
      setNewOption('')
      setNewValue('')
      setSuccess('')
    }, 2000)
  }

  const handleClear = () => {
    setFormData({
      name: '',
      description: '',
      options: [],
      values: [],
      default: false,
      status: 'ativo'
    })
    setNewOption('')
    setNewValue('')
    setSuccess('')
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardHeader className="bg-light">
              <h5 className="mb-0">{isEditing ? "Editar Nível" : "Cadastrar Novo Nível"}</h5>
            </CardHeader>
            <CardBody>
              <form onSubmit={(e) => e.preventDefault()}>
                <Row className="g-3">
                  {/* Nome e Descrição */}
                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="name" className="form-label">
                        Nome do Nível *
                      </Label>
                      <Input
                        id="name"
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="Ex: Avaliação Técnica Básica"
                      />
                    </FormGroup>
                  </Col>

                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="description" className="form-label">
                        Descrição
                      </Label>
                      <Input
                        id="description"
                        type="text"
                        value={formData.description}
                        onChange={(e) => handleFieldChange('description', e.target.value)}
                        placeholder="Ex: Escala para avaliação de técnicas fundamentais"
                      />
                    </FormGroup>
                  </Col>

                  {/* Adicionar Opções */}
                  <Col md={12}>
                    <Card className="border">
                      <CardBody className="p-3">
                        <Label className="form-label mb-3">
                          Opções de Avaliação *
                        </Label>

                        {/* Campo para adicionar nova opção */}
                        <Row className="g-2 mb-3">
                          <Col md={6}>
                            <Input
                              type="text"
                              placeholder="Digite a opção (ex: Bom, Regular, Excelente)"
                              value={newOption}
                              onChange={(e) => setNewOption(e.target.value)}
                              onKeyPress={handleKeyPress}
                            />
                          </Col>
                          <Col md={4}>
                            <Input
                              type="number"
                              placeholder="Valor (opcional)"
                              value={newValue}
                              onChange={(e) => setNewValue(e.target.value)}
                              onKeyPress={handleKeyPress}
                            />
                          </Col>
                          <Col md={2}>
                            <Button
                              color="outline-primary"
                              onClick={handleAddOption}
                              disabled={!newOption.trim()}
                              block
                            >
                              <i className="mdi mdi-plus"></i>
                            </Button>
                          </Col>
                        </Row>

                        {/* Lista de opções adicionadas */}
                        {formData.options.length > 0 && (
                          <div className="mb-0">
                            <small className="text-muted d-block mb-2">Opções adicionadas:</small>
                            <div className="d-flex flex-wrap gap-2">
                              {formData.options.map((option, index) => (
                                <Badge
                                  key={index}
                                  color="primary"
                                  className="d-flex align-items-center gap-1 px-2 py-1 text-white"
                                >
                                  <span>{option}</span>
                                  {formData.values[index] !== undefined && formData.values[index] !== index && (
                                    <small className="text-white-50">({formData.values[index]})</small>
                                  )}
                                  <Button
                                    size="sm"
                                    color="link"
                                    className="text-white p-0 ms-1"
                                    style={{ fontSize: '12px', lineHeight: 1 }}
                                    onClick={() => handleRemoveOption(index)}
                                  >
                                    <i className="mdi mdi-close"></i>
                                  </Button>
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {formData.options.length === 0 && (
                          <div className="text-center text-muted py-3">
                            <small>Nenhuma opção adicionada ainda</small>
                          </div>
                        )}
                      </CardBody>
                    </Card>
                  </Col>

                  {/* Tipo Padrão */}
                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="default" className="form-label">
                        Tipo Padrão
                      </Label>
                      <div className="form-check form-switch">
                        <Input
                          className="form-check-input"
                          type="checkbox"
                          id="default"
                          checked={formData.default}
                          onChange={(e) => handleFieldChange('default', e.target.checked)}
                        />
                        <Label className="form-check-label" htmlFor="default">
                          {formData.default ? 'Padrão' : 'Secundária'}
                        </Label>
                      </div>
                    </FormGroup>
                  </Col>

                  {/* Status */}
                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="level-status" className="form-label">
                        Status
                      </Label>
                      <Input
                        id="level-status"
                        name="status"
                        type="select"
                        value={formData.status}
                        onChange={(e) => handleFieldChange('status', e.target.value)}
                      >
                        <option value="ativo">Ativo</option>
                        <option value="suspenso">Suspenso</option>
                        <option value="inativo">Inativo</option>
                      </Input>
                    </FormGroup>
                  </Col>

                  {/* Espaço vazio para manter layout */}
                  <Col md={12}>
                  </Col>
                </Row>

                {/* Sucesso */}
                {success && (
                  <Alert color="success" className="mt-3">
                    {success}
                  </Alert>
                )}

                {/* Botões */}
                <div className="d-flex gap-2 mt-4">
                  <Button
                    type="button"
                    color="primary"
                    onClick={handleSave}
                  >
                    {isEditing ? "Atualizar Nível" : "Salvar Nível"}
                  </Button>
                  <Button
                    type="button"
                    color="secondary"
                    onClick={handleClear}
                  >
                    Limpar
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  )
}

NewLevel.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(NewLevel)
