// src/pages/Staff/staffProfile/index.js
import React, { useCallback, useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { useParams } from "react-router-dom"
import {
  Row,
  Col,
  Card,
  CardBody,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Spinner,
  Alert,
} from "reactstrap"

import { setBreadcrumbItems } from "../../../store/Breadcrumb/actions"
import { GENDER_OPTIONS } from "../../../constants/gender"
import { STATUS_OPTIONS, STATUS } from "../../../constants/status"
import { useStaff } from "../../../contexts"
import { StaffRole, DEFAULT_STAFF_PASSWORD } from "../../../modules/staff"
import { useImagePreview } from "../../../hooks"

const INITIAL_FORM_STATE = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  gender: "",
  birthDate: "",
  hireDate: "",
  status: STATUS.ACTIVE,
  role: "",
  specialties: "",
  notes: "",
  photoUrl: "",
  photoFile: null,
  password: "",
  confirmPassword: "",
}

const formatDateInput = (value) => {
  if (!value) return ""
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  try {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ""
    return date.toISOString().slice(0, 10)
  } catch (error) {
    return ""
  }
}

const StaffProfile = ({ setBreadcrumbItems }) => {
  document.title = "Perfil do Funcionário | Painel Swim"

  const { id } = useParams()
  const { staff, loading, updateStaff, updateStaffPassword } = useStaff()

  const currentStaff = useMemo(() => staff.find(member => member.id === id), [staff, id])

  const [formData, setFormData] = useState(INITIAL_FORM_STATE)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const {
    previewUrl,
    file: photoFile,
    setFromUrl: setPreviewUrlFromUrl,
    handleInputChange: handlePreviewInputChange,
    clear: clearPreview,
  } = useImagePreview()

  useEffect(() => {
    const breadcrumbItems = [
      { title: "Painel Swim", link: "#" },
      { title: "Funcionários", link: "/staff" },
      { title: "Perfil", link: "#" },
    ]
    setBreadcrumbItems("Perfil do Funcionário", breadcrumbItems)
  }, [setBreadcrumbItems])

  const syncFormWithStaff = useCallback(() => {
    if (!currentStaff) {
      setFormData(INITIAL_FORM_STATE)
      return
    }

    const specialtiesSource = Array.isArray(currentStaff.specialties)
      ? currentStaff.specialties
      : typeof currentStaff.specialties === "string"
        ? currentStaff.specialties.split(",").map(item => item.trim()).filter(Boolean)
        : []

    const nextForm = {
      firstName: currentStaff.firstName || "",
      lastName: currentStaff.lastName || "",
      email: currentStaff.email || "",
      phone: currentStaff.phone || "",
      gender: currentStaff.gender || "",
      birthDate: formatDateInput(currentStaff.birthDate),
      hireDate: formatDateInput(currentStaff.hireDate),
      status: currentStaff.status || STATUS.ACTIVE,
      role: currentStaff.role || "",
      specialties: specialtiesSource.join(", "),
      notes: currentStaff.notes || "",
      photoUrl: currentStaff.photoUrl || "",
      password: "",
      confirmPassword: "",
      photoFile: null,
    }

    setFormData(nextForm)
    setPreviewUrlFromUrl(nextForm.photoUrl || "")
  }, [currentStaff, setPreviewUrlFromUrl])

  useEffect(() => {
    syncFormWithStaff()
  }, [syncFormWithStaff])

  const handleFieldChange = (field) => (event) => {
    const { value } = event.target
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handlePhotoChange = (event) => {
    if (!isEditing) return
    handlePreviewInputChange(event)
  }

  const toggleEdit = () => {
    setIsEditing(prev => {
      const next = !prev
      if (!next) {
        syncFormWithStaff()
        clearPreview()
      }
      return next
    })
    setError(null)
    setSuccess(null)
  }

  const handleSave = async () => {
    if (!currentStaff) return

    setIsSaving(true)
    setError(null)
    setSuccess(null)

    try {
      if (!formData.firstName.trim()) {
        throw new Error("Informe o primeiro nome do colaborador.")
      }
      if (!formData.email.trim()) {
        throw new Error("Informe o e-mail do colaborador.")
      }

      const wantsPasswordChange = formData.password.trim() || formData.confirmPassword.trim()

      if (wantsPasswordChange && formData.password.trim() !== formData.confirmPassword.trim()) {
        throw new Error("As senhas informadas não coincidem.")
      }

      const updatePayload = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        birthDate: formData.birthDate || null,
        hireDate: formData.hireDate || null,
        status: formData.status,
        role: formData.role,
        specialties: formData.specialties
          ? formData.specialties.split(",").map(item => item.trim()).filter(Boolean)
          : [],
        notes: formData.notes,
        photoUrl: previewUrl || formData.photoUrl,
        photoFile: photoFile,
      }

      await updateStaff(currentStaff.id, updatePayload)

      if (wantsPasswordChange) {
        await updateStaffPassword({
          email: updatePayload.email,
          newPassword: formData.password.trim(),
        })
      }

      setSuccess("Perfil atualizado com sucesso!")
      setIsEditing(false)
      setFormData(prev => ({ ...prev, password: "", confirmPassword: "", photoUrl: updatePayload.photoUrl }))
      clearPreview()
      setPreviewUrlFromUrl(updatePayload.photoUrl || "")
    } catch (err) {
      const message = err?.message || "Não foi possível atualizar o perfil."
      setError(message)
    } finally {
      setIsSaving(false)
    }
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className="text-center py-5">
          <Spinner color="primary" />
        </div>
      )
    }

    if (!currentStaff) {
      return (
        <Alert color="warning" fade={false} className="mb-0">
          Funcionário não encontrado.
        </Alert>
      )
    }

    return (
      <Form onSubmit={(event) => event.preventDefault()}>
        <Row className="gy-4">
          <Col xl={3} lg={4}>
            <Card>
              <CardBody className="text-center">
                <div className="mb-3" style={{ height: "220px" }}>
                  {previewUrl || formData.photoUrl ? (
                    <img
                      src={previewUrl || formData.photoUrl}
                      alt={formData.firstName || "Colaborador"}
                      className="w-100 h-100"
                      style={{ objectFit: "cover", borderRadius: "8px" }}
                    />
                  ) : (
                    <div
                      className="w-100 h-100 d-flex align-items-center justify-content-center bg-light"
                      style={{ borderRadius: "8px", color: "#999" }}
                    >
                      Sem foto
                    </div>
                  )}
                </div>
                <h5 className="mb-2">{`${formData.firstName} ${formData.lastName}`.trim() || "Colaborador"}</h5>
                <small className="text-muted d-block">Senha padrão: {DEFAULT_STAFF_PASSWORD}</small>
                {isEditing ? (
                  <Button size="sm" color="primary" tag="label" className="mt-3">
                    Atualizar foto
                    <Input
                      type="file"
                      hidden
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoChange}
                    />
                  </Button>
                ) : null}
              </CardBody>
            </Card>
          </Col>

          <Col xl={9} lg={8}>
            <div className="d-flex justify-content-end mb-3 gap-2">
              {isEditing ? (
                <>
                  <Button color="secondary" size="sm" type="button" onClick={toggleEdit} disabled={isSaving}>
                    Cancelar
                  </Button>
                  <Button color="success" size="sm" type="button" onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Spinner size="sm" className="me-2" /> : null}
                    Salvar
                  </Button>
                </>
              ) : (
                <Button color="primary" size="sm" type="button" onClick={toggleEdit}>
                  Editar perfil
                </Button>
              )}
            </div>

            <div className="mb-4">
              <h5 className="mb-3">Dados pessoais</h5>
              <Row>
                <Col md={6}>
                  <FormGroup className="mb-3">
                    <Label for="firstName">Nome</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={handleFieldChange("firstName")}
                      readOnly={!isEditing}
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup className="mb-3">
                    <Label for="lastName">Sobrenome</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={handleFieldChange("lastName")}
                      readOnly={!isEditing}
                    />
                  </FormGroup>
                </Col>
              </Row>

              <Row>
                <Col md={4}>
                  <FormGroup className="mb-3">
                    <Label for="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleFieldChange("email")}
                      readOnly={!isEditing}
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup className="mb-3">
                    <Label for="phone">Telefone</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={handleFieldChange("phone")}
                      readOnly={!isEditing}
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
                      onChange={handleFieldChange("gender")}
                      disabled={!isEditing}
                    >
                      <option value="">Selecione</option>
                      {GENDER_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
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
                      onChange={handleFieldChange("birthDate")}
                      disabled={!isEditing}
                    />
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup className="mb-3">
                    <Label for="hireDate">Data de admissão</Label>
                    <Input
                      id="hireDate"
                      type="date"
                      value={formData.hireDate}
                      onChange={handleFieldChange("hireDate")}
                      disabled={!isEditing}
                    />
                  </FormGroup>
                </Col>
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
                      onChange={handleFieldChange("role")}
                      disabled={!isEditing}
                    >
                      <option value="">Selecione</option>
                      {Object.values(StaffRole).map(role => (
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
                      onChange={handleFieldChange("status")}
                      disabled={!isEditing}
                    >
                      {STATUS_OPTIONS.map(({ value, label }) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </Input>
                  </FormGroup>
                </Col>
                <Col md={4}>
                  <FormGroup className="mb-3">
                    <Label for="specialties">Especialidades</Label>
                    <Input
                      id="specialties"
                      value={formData.specialties}
                      onChange={handleFieldChange("specialties")}
                      readOnly={!isEditing}
                      placeholder="Ex: Natação infantil, Hidroginástica"
                    />
                  </FormGroup>
                </Col>
              </Row>

              <FormGroup className="mb-3">
                <Label for="notes">Informações profissionais</Label>
                <Input
                  id="notes"
                  type="textarea"
                  rows="3"
                  value={formData.notes}
                  onChange={handleFieldChange("notes")}
                  readOnly={!isEditing}
                />
              </FormGroup>
            </div>

            {isEditing ? (
              <div className="mb-4">
                <h5 className="mb-3">Alterar senha</h5>
                <Row>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label for="password">Nova senha</Label>
                      <Input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={handleFieldChange("password")}
                        placeholder="Informe a nova senha"
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup className="mb-3">
                      <Label for="confirmPassword">Confirmar senha</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={handleFieldChange("confirmPassword")}
                        placeholder="Repita a nova senha"
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </div>
            ) : null}
          </Col>
        </Row>
      </Form>
    )
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardBody>
              {error ? <Alert color="danger" fade={false}>{error}</Alert> : null}
              {success ? <Alert color="success" fade={false}>{success}</Alert> : null}
              {renderContent()}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </React.Fragment>
  )
}

StaffProfile.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(StaffProfile)
