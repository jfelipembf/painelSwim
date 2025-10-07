import React, { useEffect, useMemo, useState } from "react"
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
  Spinner,
} from "reactstrap"
import { setBreadcrumbItems } from "../../store/actions"
import { useBreadcrumbs } from "../../hooks"
import { useAreas } from "../../contexts"

const emptyForm = () => ({
  name: "",
  description: "",
  length: "",
  width: "",
  status: "ativo",
  photoUrl: "",
  photoFile: null,
})

const mapAreaToForm = (area) => {
  if (!area) return emptyForm()

  const rawLength = area.length ?? area.meta?.length ?? area.meta?.comprimento ?? null
  const rawWidth = area.width ?? area.meta?.width ?? area.meta?.largura ?? null

  return {
    name: area.name || area.meta?.nome || "",
    description: area.description || area.meta?.descricao || "",
    length: rawLength !== null && rawLength !== undefined && rawLength !== "" ? String(rawLength) : "",
    width: rawWidth !== null && rawWidth !== undefined && rawWidth !== "" ? String(rawWidth) : "",
    status: area.status || "ativo",
    photoUrl: area.photoUrl || area.meta?.foto || "",
    photoFile: null,
  }
}

const NewArea = ({ setBreadcrumbItems }) => {
  const { id } = useParams()
  const isEditing = Boolean(id)

  document.title = isEditing ? "Editar Área | Painel Swim" : "Nova Área | Painel Swim"

  useBreadcrumbs(setBreadcrumbItems, isEditing ? "Editar Área" : "Nova Área")

  const {
    areas,
    createArea: createAreaMutation,
    updateArea: updateAreaMutation,
    loading,
  } = useAreas()

  const [formData, setFormData] = useState(emptyForm)
  const [success, setSuccess] = useState("")
  const [formError, setFormError] = useState("")
  const [saving, setSaving] = useState(false)
  const [previewUrl, setPreviewUrl] = useState("")

  const currentArea = useMemo(
    () => areas.find(area => String(area.id) === String(id)),
    [areas, id]
  )

  useEffect(() => {
    if (isEditing && currentArea) {
      setFormData(mapAreaToForm(currentArea))
      setPreviewUrl(currentArea.photoUrl || currentArea.meta?.foto || "")
    }
    if (!isEditing) {
      setFormData(emptyForm())
      setPreviewUrl("")
    }
  }, [isEditing, currentArea])

  const handleFieldChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }))
    if (success) setSuccess("")
    if (formError) setFormError("")
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (formData.photoFile && previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
    setFormData(prev => ({
      ...prev,
      photoFile: file,
    }))
    if (success) setSuccess("")
    if (formError) setFormError("")
  }

  useEffect(() => () => {
    if (formData.photoFile && previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
  }, [formData.photoFile, previewUrl])

  const buildPayload = () => ({
    name: formData.name.trim(),
    description: formData.description.trim(),
    length: formData.length ? Number(formData.length) : null,
    width: formData.width ? Number(formData.width) : null,
    status: formData.status,
    photoUrl: formData.photoUrl,
    photoFile: formData.photoFile,
  })

  const handleSave = async () => {
    if (!formData.name.trim()) {
      setFormError("Informe o nome da área.")
      return
    }

    const payload = buildPayload()

    try {
      setSaving(true)
      if (isEditing && currentArea) {
        await updateAreaMutation(currentArea.id, payload)
        setSuccess("Área atualizada com sucesso!")
      } else {
        await createAreaMutation(payload)
        setSuccess("Área salva com sucesso!")
        setFormData(emptyForm())
        setPreviewUrl("")
      }
    } catch (error) {
      console.error("save area", error)
      setFormError(error?.message || "Não foi possível salvar a área.")
    } finally {
      setSaving(false)
    }
  }

  const handleClear = () => {
    if (isEditing && currentArea) {
      setFormData(mapAreaToForm(currentArea))
      setPreviewUrl(currentArea.photoUrl || currentArea.meta?.foto || "")
    } else {
      if (formData.photoFile && previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      setFormData(emptyForm())
      setPreviewUrl("")
    }
    setFormError("")
    setSuccess("")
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
                  <Col md={3}>
                    <Card className="h-100">
                      <CardHeader className="bg-light py-2">
                        <h6 className="mb-0">Foto da Área</h6>
                      </CardHeader>
                      <CardBody className="d-flex flex-column align-items-center gap-3">
                        <div className="w-100" style={{ height: "180px" }}>
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt="Pré-visualização da área"
                              className="w-100 h-100 rounded"
                              style={{ objectFit: "cover" }}
                            />
                          ) : (
                            <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-light rounded text-muted">
                              Pré-visualização
                            </div>
                          )}
                        </div>
                        <Button size="sm" color="primary" tag="label" disabled={saving}>
                          Escolher imagem
                          <Input
                            type="file"
                            hidden
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handlePhotoChange}
                          />
                        </Button>
                        <small className="text-muted text-center">JPG, PNG ou WEBP até 5MB</small>
                      </CardBody>
                    </Card>
                  </Col>

                  <Col md={9}>
                    <Row className="g-3">
                      <Col md={6}>
                        <FormGroup>
                          <Label htmlFor="name" className="form-label">
                            Nome da Área *
                          </Label>
                          <Input
                            id="name"
                            type="text"
                            value={formData.name}
                            onChange={(e) => handleFieldChange("name", e.target.value)}
                            placeholder="Ex: Piscina Adulto"
                            disabled={saving}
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
                            onChange={(e) => handleFieldChange("description", e.target.value)}
                            placeholder="Ex: Piscina principal para aulas de natação"
                            disabled={saving}
                          />
                        </FormGroup>
                      </Col>

                      <Col md={3}>
                        <FormGroup>
                          <Label htmlFor="length" className="form-label">
                            Comprimento (m)
                          </Label>
                          <Input
                            id="length"
                            type="number"
                            min="0"
                            step="0.1"
                            value={formData.length}
                            onChange={(e) => handleFieldChange("length", e.target.value)}
                            placeholder="Ex: 25"
                            disabled={saving}
                          />
                        </FormGroup>
                      </Col>

                      <Col md={3}>
                        <FormGroup>
                          <Label htmlFor="width" className="form-label">
                            Largura (m)
                          </Label>
                          <Input
                            id="width"
                            type="number"
                            min="0"
                            step="0.1"
                            value={formData.width}
                            onChange={(e) => handleFieldChange("width", e.target.value)}
                            placeholder="Ex: 15"
                            disabled={saving}
                          />
                        </FormGroup>
                      </Col>

                      <Col md={6}>
                        <FormGroup>
                          <Label htmlFor="status" className="form-label">
                            Status
                          </Label>
                          <Input
                            id="status"
                            type="select"
                            value={formData.status}
                            onChange={(e) => handleFieldChange("status", e.target.value)}
                            disabled={saving}
                          >
                            <option value="ativo">Ativo</option>
                            <option value="suspenso">Suspenso</option>
                            <option value="inativo">Inativo</option>
                          </Input>
                        </FormGroup>
                      </Col>
                    </Row>
                  </Col>
                </Row>

                {formError ? (
                  <Alert color="danger" className="mt-3" fade={false}>
                    {formError}
                  </Alert>
                ) : null}

                {success ? (
                  <Alert color="success" className="mt-3" fade={false}>
                    {success}
                  </Alert>
                ) : null}

                <div className="d-flex gap-2 mt-4">
                  <Button
                    type="button"
                    color="primary"
                    onClick={handleSave}
                    disabled={saving || (isEditing && !currentArea && loading)}
                  >
                    {saving ? <Spinner size="sm" className="me-2" /> : null}
                    {isEditing ? "Atualizar Área" : "Salvar Área"}
                  </Button>
                  <Button
                    type="button"
                    color="secondary"
                    onClick={handleClear}
                    disabled={saving}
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
