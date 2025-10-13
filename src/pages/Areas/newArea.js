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
  Alert
} from "reactstrap"
import { setBreadcrumbItems } from "../../store/actions"
import { useBreadcrumbs } from "../../hooks"

// Dados mockados de áreas
import mockAreas from "../../data/areasData"

const NewArea = ({ setBreadcrumbItems }) => {
  const { id } = useParams()
  const isEditing = !!id

  document.title = isEditing ? "Editar Área | Painel Swim" : "Nova Área | Painel Swim"

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, isEditing ? "Editar Área" : "Nova Área")

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    comprimento: '',
    largura: '',
    status: 'ativo'
  })

  const [success, setSuccess] = useState('')

  // Carregar dados da área para edição
  useEffect(() => {
    if (isEditing && id) {
      const area = mockAreas.find(a => a.id === parseInt(id))
      if (area) {
        setFormData({
          nome: area.nome,
          descricao: area.descricao,
          comprimento: area.comprimento.toString(),
          largura: area.largura.toString(),
          status: area.status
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

  const handleSave = () => {
    // Simulação de salvamento
    setSuccess(isEditing ? 'Área atualizada com sucesso!' : 'Área salva com sucesso!')

    // Limpar formulário após salvar (apenas se for criação)
    if (!isEditing) {
      setTimeout(() => {
        setFormData({
          nome: '',
          descricao: '',
          comprimento: '',
          largura: '',
          status: 'ativo'
        })
        setSuccess('')
      }, 2000)
    } else {
      setTimeout(() => {
        setSuccess('')
      }, 2000)
    }
  }

  const handleClear = () => {
    if (isEditing) {
      // Se estiver editando, recarregar os dados originais
      const area = mockAreas.find(a => a.id === parseInt(id))
      if (area) {
        setFormData({
          nome: area.nome,
          descricao: area.descricao,
          comprimento: area.comprimento.toString(),
          largura: area.largura.toString(),
          status: area.status
        })
      }
    } else {
      // Se for criação, limpar tudo
      setFormData({
        nome: '',
        descricao: '',
        comprimento: '',
        largura: '',
        status: 'ativo'
      })
    }
    setSuccess('')
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardHeader className="bg-light">
              <h5 className="mb-0">{isEditing ? "Editar Área" : "Cadastrar Nova Área"}</h5>
            </CardHeader>
            <CardBody>
              <form onSubmit={(e) => e.preventDefault()}>
                <Row className="g-3">
                  {/* Nome e Descrição */}
                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="nome" className="form-label">
                        Nome da Área *
                      </Label>
                      <Input
                        id="nome"
                        type="text"
                        value={formData.nome}
                        onChange={(e) => handleFieldChange('nome', e.target.value)}
                        placeholder="Ex: Piscina Adulto"
                      />
                    </FormGroup>
                  </Col>

                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="descricao" className="form-label">
                        Descrição
                      </Label>
                      <Input
                        id="descricao"
                        type="text"
                        value={formData.descricao}
                        onChange={(e) => handleFieldChange('descricao', e.target.value)}
                        placeholder="Ex: Piscina principal para aulas de natação"
                      />
                    </FormGroup>
                  </Col>

                  {/* Dimensões */}
                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="comprimento" className="form-label">
                        Comprimento (m)
                      </Label>
                      <Input
                        id="comprimento"
                        type="number"
                        min="1"
                        value={formData.comprimento}
                        onChange={(e) => handleFieldChange('comprimento', e.target.value)}
                        placeholder="Ex: 25"
                      />
                    </FormGroup>
                  </Col>

                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="largura" className="form-label">
                        Largura (m)
                      </Label>
                      <Input
                        id="largura"
                        type="number"
                        min="1"
                        value={formData.largura}
                        onChange={(e) => handleFieldChange('largura', e.target.value)}
                        placeholder="Ex: 15"
                      />
                    </FormGroup>
                  </Col>

                  {/* Status */}
                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="area-status" className="form-label">
                        Status
                      </Label>
                      <Input
                        id="area-status"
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
                    {isEditing ? "Atualizar Área" : "Salvar Área"}
                  </Button>
                  <Button
                    type="button"
                    color="secondary"
                    onClick={handleClear}
                  >
                    {isEditing ? "Restaurar" : "Limpar"}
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

NewArea.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(NewArea)
