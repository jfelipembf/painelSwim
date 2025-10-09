import React, { useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { useNavigate, useParams } from "react-router-dom"
import {
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Spinner,
  Alert,
} from "reactstrap"

import { setBreadcrumbItems } from "../../store/actions"
import { useStaff } from "../../contexts"
import { StaffRole, StaffStatus, DEFAULT_STAFF_PASSWORD } from "../../modules/staff"
import {
  formatPhoneDisplay,
  normalizePhoneDigits,
  toEvolutionPhone,
} from "../../utils/phone"

const stripInternationalPrefix = (value) => {
  const digits = normalizePhoneDigits(value)
  if (digits.startsWith("55") && digits.length > 11) {
    return digits.slice(2)
  }
  return digits
}

const initialForm = {
  firstName: "",
  lastName: "",
  gender: "",
  birthDate: "",
  email: "",
  phone: "",
  role: "",
  status: StaffStatus.ACTIVE,
  hireDate: "",
  specialties: "",
  notes: "",
  photoUrl: "",
  photoFile: null,
  password: DEFAULT_STAFF_PASSWORD,
  confirmPassword: DEFAULT_STAFF_PASSWORD,
  newPassword: "",
}

const roleOptions = [
  StaffRole.TEACHER,
  StaffRole.COORDINATOR,
  StaffRole.RECEPTIONIST,
  StaffRole.ADMIN,
  StaffRole.INTERN,
]

const statusOptions = [
  StaffStatus.ACTIVE,
  StaffStatus.INACTIVE,
  StaffStatus.PENDING,
]
const NewStaff = ({ setBreadcrumbItems }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const { staff, loading, createStaff, updateStaff, updateStaffPassword } = useStaff()
  const [formData, setFormData] = useState(initialForm)
  const [previewUrl, setPreviewUrl] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitSuccess, setSubmitSuccess] = useState(null)


  const currentStaff = useMemo(() => staff.find(member => member.id === id), [staff, id])

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Funcionários", link: "/staff" },
      { title: isEditing ? "Editar Funcionário" : "Novo Funcionário", link: "#" },
    ]
    setBreadcrumbItems(isEditing ? "Editar Funcionário" : "Novo Funcionário", breadcrumbItems)
  }, [setBreadcrumbItems, isEditing])

  useEffect(() => {
    if (isEditing && currentStaff) {
      setFormData({
        firstName: currentStaff.firstName || "",
        lastName: currentStaff.lastName || "",
        gender: currentStaff.gender || "",
        birthDate: currentStaff.birthDate ? currentStaff.birthDate.toISOString().slice(0, 10) : "",
        email: currentStaff.email || "",
        phone: stripInternationalPrefix(currentStaff.phone || ""),
        role: currentStaff.role || "",
        status: currentStaff.status || StaffStatus.ACTIVE,
        hireDate: currentStaff.hireDate ? currentStaff.hireDate.toISOString().slice(0, 10) : "",
        specialties: Array.isArray(currentStaff.specialties) ? currentStaff.specialties.join(", ") : (currentStaff.specialties || ""),
        notes: currentStaff.notes || "",
        photoUrl: currentStaff.photoUrl || "",
        photoFile: null,
        password: DEFAULT_STAFF_PASSWORD,
        confirmPassword: DEFAULT_STAFF_PASSWORD,
        newPassword: "",
      })
      setPreviewUrl(currentStaff.photoUrl || "")
    }
  }, [isEditing, currentStaff])

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handlePhoneChange = (value) => {
    const digits = normalizePhoneDigits(value).slice(0, 11)
    handleFieldChange("phone", digits)
  }

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      if (formData.photoFile && previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)
      setFormData(prev => ({
        ...prev,
        photoFile: file,
      }))
    }
  }

  useEffect(() => () => {
    if (formData.photoFile && previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
  }, [formData.photoFile, previewUrl])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(null)

    try {
      if (!formData.firstName.trim()) {
        throw new Error("Informe o primeiro nome do funcionário")
      }
      if (!formData.email.trim()) {
        throw new Error("Informe o e-mail do funcionário")
      }

      const specialties = formData.specialties
        ? formData.specialties.split(",").map(item => item.trim()).filter(Boolean)
        : []

      if (isEditing && id) {
        const { newPassword, confirmPassword, password, ...rest } = formData
        const updatePayload = {
          ...rest,
          phone: toEvolutionPhone(rest.phone),
          specialties,
        }

        await updateStaff(id, updatePayload)

        if (newPassword?.trim()) {
          if (newPassword.trim() !== confirmPassword.trim()) {
            throw new Error("As senhas informadas não coincidem.")
          }
          await updateStaffPassword({
            email: updatePayload.email,
            newPassword,
          })
        }

        setSubmitSuccess("Funcionário atualizado com sucesso!")
      } else {
        const { newPassword, confirmPassword, ...rest } = formData
        if ((rest.password?.trim() || DEFAULT_STAFF_PASSWORD) !== (confirmPassword?.trim() || DEFAULT_STAFF_PASSWORD)) {
          throw new Error("As senhas informadas não coincidem.")
        }

        const createPayload = {
          ...rest,
          phone: toEvolutionPhone(rest.phone),
          password: rest.password?.trim() || DEFAULT_STAFF_PASSWORD,
          specialties,
        }

        const newId = await createStaff(createPayload)
        setSubmitSuccess("Funcionário criado com sucesso!")
        setTimeout(() => navigate(`/staff/novo/${newId}`), 1200)
        return
      }

      setTimeout(() => navigate("/staff"), 1200)
    } catch (error) {
      const message = error?.message || "Não foi possível salvar o funcionário."
      setSubmitError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isEditing && loading && !currentStaff) {
    return (
      <Row>
        <Col>
          <Card>
            <CardBody className="text-center">
              <Spinner size="sm" className="me-2" /> Carregando funcionário...
            </CardBody>
          </Card>
        </Col>
      </Row>
    )
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              <CardTitle tag="h4">{isEditing ? "Editar Funcionário" : "Novo Funcionário"}</CardTitle>
              <p className="text-muted mb-4">
                {isEditing
                  ? "Atualize os dados pessoais, profissionais e endereço do funcionário."
                  : "Preencha os dados pessoais, profissionais e endereço do funcionário."}
              </p>

              {submitError ? <Alert color="danger" fade={false}>{submitError}</Alert> : null}
              {submitSuccess ? <Alert color="success" fade={false}>{submitSuccess}</Alert> : null}

              <Form onSubmit={handleSubmit}>
                <Row className="gy-4">
                  <Col xl={2} lg={3}>
                    <Card style={{ minHeight: "220px" }}>
                      <CardBody className="text-center p-2">
                        <div className="mb-3" style={{ height: "180px", width: "100%" }}>
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt="Pré-visualização"
                              className="w-100 h-100"
                              style={{ objectFit: "cover", borderRadius: "8px" }}
                            />
                          ) : (
                            <div
                              className="w-100 h-100 d-flex align-items-center justify-content-center bg-light"
                              style={{ borderRadius: "8px", color: "#999" }}
                            >
                              Pré-visualização
                            </div>
                          )}
                        </div>
                        <Button size="sm" color="primary" tag="label" className="mb-2">
                          Escolher imagem
                          <Input
                            type="file"
                            hidden
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handlePhotoChange}
                          />
                        </Button>
                        <div>
                          <small className="text-muted d-block">Máx. 5MB</small>
                          <small className="text-muted d-block">JPG ou PNG</small>
                        </div>
                      </CardBody>
                    </Card>
                  </Col>

                  <Col xl={10} lg={9}>
                    <div className="mb-4">
                      <h5 className="mb-3">Dados pessoais</h5>
                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="firstName">Nome</Label>
                            <Input
                              id="firstName"
                              value={formData.firstName}
                              onChange={(e) => handleFieldChange("firstName", e.target.value)}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="lastName">Sobrenome</Label>
                            <Input
                              id="lastName"
                              value={formData.lastName}
                              onChange={(e) => handleFieldChange("lastName", e.target.value)}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="gender">Sexo</Label>
                            <Input
                              id="gender"
                              type="select"
                              value={formData.gender}
                              onChange={(e) => handleFieldChange("gender", e.target.value)}
                            >
                              <option value="">Selecione</option>
                              <option value="masculino">Masculino</option>
                              <option value="feminino">Feminino</option>
                              <option value="outro">Outro</option>
                            </Input>
                          </FormGroup>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="birthDate">Data de nascimento</Label>
                            <Input
                              id="birthDate"
                              type="date"
                              value={formData.birthDate}
                              onChange={(e) => handleFieldChange("birthDate", e.target.value)}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="email">Email</Label>
                            <Input
                              id="email"
                              type="email"
                              value={formData.email}
                              onChange={(e) => handleFieldChange("email", e.target.value)}
                              placeholder="funcionario@email.com"
                            />
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="phone">Telefone</Label>
                            <Input
                              id="phone"
                              value={formatPhoneDisplay(formData.phone)}
                              onChange={(e) => handlePhoneChange(e.target.value)}
                              placeholder="(11) 99999-9999"
                            />
                          </FormGroup>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="password">Senha</Label>
                            <Input
                              id="password"
                              type="password"
                              value={formData.password}
                              onChange={(e) => handleFieldChange("password", e.target.value)}
                              placeholder={DEFAULT_STAFF_PASSWORD}
                              disabled={isEditing}
                            />
                            <small className="text-muted">Utilizada no primeiro acesso do colaborador.</small>
                          </FormGroup>
                        </Col>
                        {!isEditing ? (
                          <Col md={4}>
                            <FormGroup className="mb-3">
                              <Label for="confirmPassword">Confirmar senha</Label>
                              <Input
                                id="confirmPassword"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => handleFieldChange("confirmPassword", e.target.value)}
                                placeholder={DEFAULT_STAFF_PASSWORD}
                              />
                            </FormGroup>
                          </Col>
                        ) : null}
                      </Row>
                    </div>

                    <div className="mb-4">
                      <h5 className="mb-3">Informações profissionais</h5>
                      <Row>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="role">Cargo</Label>
                            <Input
                              id="role"
                              type="select"
                              value={formData.role}
                              onChange={(e) => handleFieldChange("role", e.target.value)}
                            >
                              <option value="">Selecione</option>
                              {roleOptions.map(role => (
                                <option key={role} value={role}>{role}</option>
                              ))}
                            </Input>
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="status">Status</Label>
                            <Input
                              id="status"
                              type="select"
                              value={formData.status}
                              onChange={(e) => handleFieldChange("status", e.target.value)}
                            >
                              {statusOptions.map(status => (
                                <option key={status} value={status}>{status}</option>
                              ))}
                            </Input>
                          </FormGroup>
                        </Col>
                        <Col md={4}>
                          <FormGroup className="mb-3">
                            <Label for="hireDate">Data de admissão</Label>
                            <Input
                              id="hireDate"
                              type="date"
                              value={formData.hireDate}
                              onChange={(e) => handleFieldChange("hireDate", e.target.value)}
                            />
                          </FormGroup>
                        </Col>
                      </Row>

                      <Row>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="specialties">Especialidades</Label>
                            <Input
                              id="specialties"
                              value={formData.specialties}
                              onChange={(e) => handleFieldChange("specialties", e.target.value)}
                              placeholder="Ex: Natação infantil, Hidroginástica"
                            />
                            <small className="text-muted">Separe múltiplos itens por vírgula.</small>
                          </FormGroup>
                        </Col>
                        <Col md={6}>
                          <FormGroup className="mb-3">
                            <Label for="notes">Informações profissionais</Label>
                            <Input
                              id="notes"
                              type="textarea"
                              rows="3"
                              value={formData.notes}
                              onChange={(e) => handleFieldChange("notes", e.target.value)}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                    </div>

                    {isEditing ? (
                      <div className="mb-4">
                        <h5 className="mb-3">Atualização de senha</h5>
                        <Row>
                          <Col md={6}>
                            <FormGroup className="mb-3">
                              <Label for="newPassword">Nova senha</Label>
                              <Input
                                id="newPassword"
                                type="password"
                                value={formData.newPassword}
                                onChange={(e) => handleFieldChange("newPassword", e.target.value)}
                                placeholder="Nova senha"
                              />
                            </FormGroup>
                          </Col>
                          <Col md={6}>
                            <FormGroup className="mb-3">
                              <Label for="confirmPasswordUpdate">Confirmar nova senha</Label>
                              <Input
                                id="confirmPasswordUpdate"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => handleFieldChange("confirmPassword", e.target.value)}
                                placeholder="Confirme a nova senha"
                              />
                            </FormGroup>
                          </Col>
                        </Row>
                      </div>
                    ) : null}

                    <div className="d-flex justify-content-end gap-2">
                      <Button type="button" color="link" className="text-decoration-none" onClick={() => navigate(-1)} disabled={isSubmitting}>
                        Cancelar
                      </Button>
                      <Button color="primary" type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Spinner size="sm" className="me-2" /> : null}
                        {isEditing ? "Salvar alterações" : "Cadastrar funcionário"}
                      </Button>
                    </div>
                  </Col>
                </Row>
              </Form>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  )
}

NewStaff.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(NewStaff)
