import React, { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  Button,
  Card,
  CardBody,
  Col,
  Form,
  FormFeedback,
  Input,
  Label,
  Row,
  Spinner,
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"

import PhotoUpload from "../../components/Common/PhotoUpload"
import { GENDER_OPTIONS } from "../../constants/gender"
import { MembersProvider, useMembers } from "../../modules/members/members.context"
import { MEMBER_PROFILE_DEFAULT, MEMBER_RESPONSIBLE_DEFAULT, MEMBER_STATUS } from "../../modules/members/members.types"
import { fetchAddressByCep } from "../../utils/address"
import { maskCPF, maskRG, maskCEP, maskPhone } from "../../utils/masks"

const MembersFormContent = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const {
    currentMember,
    currentLoading,
    saving,
    loadMemberProfile,
    clearCurrentMember,
    createMember,
    updateMember,
    uploadMemberPhoto,
  } = useMembers()

  const [initialValues, setInitialValues] = useState(MEMBER_PROFILE_DEFAULT)
  const [photoPreview, setPhotoPreview] = useState(MEMBER_PROFILE_DEFAULT.photoUrl || "")
  const [photoFile, setPhotoFile] = useState(null)
  const [cepLoading, setCepLoading] = useState(false)
  const [cepError, setCepError] = useState("")
  const [responsibles, setResponsibles] = useState([])
  const cepAbortController = useRef(null)

  useEffect(() => {
    const fetchData = async () => {
      if (!isEdit) {
        setInitialValues(MEMBER_PROFILE_DEFAULT)
        return
      }

      try {
        const profile = await loadMemberProfile(id, {
          showMemberships: true,
          showsResponsibles: true,
        })
        if (profile) {
          // Corrigir birthDate se for inválida
          const cleanedProfile = {
            ...profile,
            birthDate: profile.birthDate && !isNaN(new Date(profile.birthDate).getTime()) 
              ? profile.birthDate 
              : null
          }
          setInitialValues(cleanedProfile)
          setResponsibles(profile.responsibles || [])
        }
      } catch (error) {
        console.error("Erro ao carregar membro", error)
      }
    }

    fetchData()

    return () => {
      clearCurrentMember()
    }
  }, [id, isEdit, loadMemberProfile, clearCurrentMember])

  useEffect(() => {
    setPhotoPreview(initialValues.photoUrl || "")
    setPhotoFile(null)
  }, [initialValues.photoUrl])

  useEffect(() => {
    return () => {
      if (cepAbortController.current) {
        cepAbortController.current.abort()
      }
      if (photoPreview && photoPreview.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreview)
      }
    }
  }, [photoPreview])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        firstName: Yup.string().required("Informe o primeiro nome"),
        lastName: Yup.string().required("Informe o sobrenome"),
        email: Yup.string().email("E-mail inválido").required("Informe o e-mail"),
        phone: Yup.string()
          .matches(/^[0-9]{10,11}$/, "Telefone deve ter 10 ou 11 dígitos")
          .required("Informe o telefone"),
        document: Yup.string().required("Informe o CPF"),
        status: Yup.string().required("Informe o status"),
      }),
    []
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: async values => {
      try {
        const payload = {
          ...values,
          responsibles,
        }
        
        if (isEdit) {
          await updateMember(id, payload)
          if (photoFile && id) {
            try {
              await uploadMemberPhoto(id, photoFile)
            } catch (error) {
              console.error("Erro ao atualizar foto", error)
            }
          }
        } else {
          const newId = await createMember(payload)
          if (photoFile && newId) {
            try {
              await uploadMemberPhoto(newId, photoFile)
            } catch (error) {
              console.error("Erro ao enviar foto", error)
            }
          }
        }
        navigate("/members")
      } catch (error) {
        console.error("Erro ao salvar membro", error)
      }
    },
  })

  const handlePhotoSelect = file => {
    if (!file) return
    if (photoPreview && photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview)
    }
    const objectUrl = URL.createObjectURL(file)
    setPhotoPreview(objectUrl)
    setPhotoFile(file)
    formik.setFieldValue("photoUrl", "")
  }

  const handlePhotoRemove = () => {
    if (photoPreview && photoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(photoPreview)
    }
    setPhotoPreview("")
    setPhotoFile(null)
    formik.setFieldValue("photoUrl", "")
  }

  const handleCepLookup = async () => {
    const cepValue = formik.values.zipCode
    if (!cepValue || cepValue.replace(/\D/g, "").length !== 8) {
      return
    }

    if (cepAbortController.current) {
      cepAbortController.current.abort()
    }

    const controller = new AbortController()
    cepAbortController.current = controller

    setCepLoading(true)
    setCepError("")

    try {
      const address = await fetchAddressByCep(cepValue, controller.signal)
      formik.setValues(prev => ({
        ...prev,
        zipCode: address.zipCode || prev.zipCode,
        address: address.address || prev.address,
        neighborhood: address.neighborhood || prev.neighborhood,
        city: address.city || prev.city,
        state: address.state || prev.state,
        complement: address.complement || prev.complement,
      }))
    } catch (error) {
      if (error.name !== "AbortError") {
        setCepError(error.message || "Não foi possível buscar o endereço.")
      }
    } finally {
      setCepLoading(false)
    }
  }

  const handleAddResponsible = () => {
    setResponsibles([...responsibles, { ...MEMBER_RESPONSIBLE_DEFAULT }])
  }

  const handleRemoveResponsible = index => {
    setResponsibles(responsibles.filter((_, i) => i !== index))
  }

  const handleResponsibleChange = (index, field, value) => {
    const updated = [...responsibles]
    updated[index] = { ...updated[index], [field]: value }
    setResponsibles(updated)
  }

  const formatDateForInput = (date) => {
    if (!date) return ""
    
    // Se for string, retorna os primeiros 10 caracteres
    if (typeof date === "string") {
      return date.substring(0, 10)
    }
    
    // Se for Date object, verifica se é válido antes de converter
    if (date instanceof Date) {
      if (isNaN(date.getTime())) {
        return "" // Data inválida
      }
      return date.toISOString().substring(0, 10)
    }
    
    return ""
  }

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="card-title mb-0">
                {isEdit ? "Editar membro" : "Novo membro"}
              </h4>
              <Button color="light" onClick={() => navigate("/members")}>
                Voltar
              </Button>
            </div>

            {currentLoading ? (
              <div className="text-center py-5">
                <Spinner color="primary" />
              </div>
            ) : (
              <Form
                onSubmit={e => {
                  e.preventDefault()
                  formik.handleSubmit()
                }}
                noValidate
              >
                <Row className="g-3 align-items-start">
                  <Col xl={3} lg={4} md={5} sm={12}>
                    <PhotoUpload
                      label="Foto"
                      previewUrl={photoPreview || currentMember?.photoUrl || ""}
                      onFileSelect={handlePhotoSelect}
                      onRemove={handlePhotoRemove}
                      disabled={saving}
                    />
                  </Col>
                  <Col xl={9} lg={8} md={7} sm={12}>
                    <Row className="g-3">
                      <Col lg={6} md={6} sm={12}>
                        <Label for="firstName">Primeiro nome</Label>
                        <Input
                          id="firstName"
                          name="firstName"
                          value={formik.values.firstName}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.firstName && Boolean(formik.errors.firstName)}
                        />
                        <FormFeedback>{formik.errors.firstName}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="lastName">Sobrenome</Label>
                        <Input
                          id="lastName"
                          name="lastName"
                          value={formik.values.lastName}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.lastName && Boolean(formik.errors.lastName)}
                        />
                        <FormFeedback>{formik.errors.lastName}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="email">E-mail</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formik.values.email}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.email && Boolean(formik.errors.email)}
                        />
                        <FormFeedback>{formik.errors.email}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="phone">Telefone (WhatsApp)</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="text"
                          placeholder="79 99999 9999"
                          value={formik.values.phone}
                          onChange={e => {
                            // Remove tudo que não é número
                            const value = e.target.value.replace(/\D/g, '')
                            formik.setFieldValue('phone', value)
                          }}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.phone && Boolean(formik.errors.phone)}
                          maxLength="11"
                        />
                        <FormFeedback>{formik.errors.phone}</FormFeedback>
                        <small className="text-muted">Apenas números (DDD + número)</small>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="gender">Gênero</Label>
                        <Input
                          type="select"
                          id="gender"
                          name="gender"
                          value={formik.values.gender}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.gender && Boolean(formik.errors.gender)}
                        >
                          <option value="">Selecione</option>
                          {GENDER_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </Input>
                        <FormFeedback>{formik.errors.gender}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="birthDate">Data de nascimento</Label>
                        <Input
                          id="birthDate"
                          name="birthDate"
                          type="date"
                          value={formatDateForInput(formik.values.birthDate)}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.birthDate && Boolean(formik.errors.birthDate)}
                        />
                        <FormFeedback>{formik.errors.birthDate}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="status">Status do Cliente</Label>
                        <Input
                          type="select"
                          id="status"
                          name="status"
                          value={formik.values.status}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.status && Boolean(formik.errors.status)}
                        >
                          <option value="">Selecione</option>
                          <option value={MEMBER_STATUS.ACTIVE}>Ativo</option>
                          <option value={MEMBER_STATUS.INACTIVE}>Inativo</option>
                          <option value={MEMBER_STATUS.BLOCKED}>Bloqueado</option>
                          <option value={MEMBER_STATUS.CANCELED}>Cancelado</option>
                        </Input>
                        <FormFeedback>{formik.errors.status}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="document">CPF *</Label>
                        <Input
                          id="document"
                          name="document"
                          value={formik.values.document}
                          onChange={e => {
                            formik.setFieldValue("document", maskCPF(e.target.value))
                          }}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.document && Boolean(formik.errors.document)}
                          placeholder="000.000.000-00"
                          maxLength={14}
                        />
                        <FormFeedback>{formik.errors.document}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="documentId">RG</Label>
                        <Input
                          id="documentId"
                          name="documentId"
                          value={formik.values.documentId}
                          onChange={e => {
                            formik.setFieldValue("documentId", maskRG(e.target.value))
                          }}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.documentId && Boolean(formik.errors.documentId)}
                          placeholder="00.000.000-0"
                          maxLength={12}
                        />
                        <FormFeedback>{formik.errors.documentId}</FormFeedback>
                      </Col>
                    </Row>
                  </Col>
                </Row>

                {/* Endereço */}
                <Row className="g-3 mt-4 pt-3 border-top">
                  <Col xs={12}>
                    <h5 className="mb-3">Endereço</h5>
                  </Col>
                  <Col lg={3} md={6} sm={12}>
                    <Label for="zipCode">CEP</Label>
                    <Input
                      id="zipCode"
                      name="zipCode"
                      value={formik.values.zipCode}
                      onChange={e => {
                        formik.setFieldValue("zipCode", maskCEP(e.target.value))
                      }}
                      onBlur={event => {
                        formik.handleBlur(event)
                        handleCepLookup()
                      }}
                      invalid={formik.touched.zipCode && Boolean(formik.errors.zipCode)}
                      placeholder="00000-000"
                      maxLength={9}
                    />
                    <FormFeedback>{formik.errors.zipCode}</FormFeedback>
                    {cepLoading ? (
                      <div className="text-muted small mt-1">Buscando endereço...</div>
                    ) : null}
                    {cepError ? (
                      <div className="text-danger small mt-1">{cepError}</div>
                    ) : null}
                  </Col>
                  <Col lg={6} md={8} sm={12}>
                    <Label for="address">Endereço</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formik.values.address}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.address && Boolean(formik.errors.address)}
                    />
                    <FormFeedback>{formik.errors.address}</FormFeedback>
                  </Col>
                  <Col lg={3} md={4} sm={12}>
                    <Label for="number">Número</Label>
                    <Input
                      id="number"
                      name="number"
                      value={formik.values.number}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.number && Boolean(formik.errors.number)}
                    />
                    <FormFeedback>{formik.errors.number}</FormFeedback>
                  </Col>
                  <Col lg={4} md={6} sm={12}>
                    <Label for="neighborhood">Bairro</Label>
                    <Input
                      id="neighborhood"
                      name="neighborhood"
                      value={formik.values.neighborhood}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.neighborhood && Boolean(formik.errors.neighborhood)}
                    />
                    <FormFeedback>{formik.errors.neighborhood}</FormFeedback>
                  </Col>
                  <Col lg={4} md={6} sm={12}>
                    <Label for="city">Cidade</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formik.values.city}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.city && Boolean(formik.errors.city)}
                    />
                    <FormFeedback>{formik.errors.city}</FormFeedback>
                  </Col>
                  <Col lg={2} md={6} sm={12}>
                    <Label for="state">Estado</Label>
                    <Input
                      id="state"
                      name="state"
                      value={formik.values.state}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.state && Boolean(formik.errors.state)}
                      maxLength={2}
                    />
                    <FormFeedback>{formik.errors.state}</FormFeedback>
                  </Col>
                  <Col lg={2} md={6} sm={12}>
                    <Label for="country">País</Label>
                    <Input
                      id="country"
                      name="country"
                      value={formik.values.country}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.country && Boolean(formik.errors.country)}
                    />
                    <FormFeedback>{formik.errors.country}</FormFeedback>
                  </Col>
                  <Col lg={12} md={12} sm={12}>
                    <Label for="complement">Complemento</Label>
                    <Input
                      id="complement"
                      name="complement"
                      value={formik.values.complement}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.complement && Boolean(formik.errors.complement)}
                    />
                    <FormFeedback>{formik.errors.complement}</FormFeedback>
                  </Col>
                </Row>

                {/* Responsáveis */}
                <Row className="g-3 mt-4 pt-3 border-top">
                  <Col xs={12}>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Responsáveis</h5>
                      <Button
                        color="success"
                        size="sm"
                        onClick={handleAddResponsible}
                        disabled={saving}
                      >
                        + Adicionar Responsável
                      </Button>
                    </div>
                  </Col>
                  {responsibles.length === 0 ? (
                    <Col xs={12}>
                      <div className="text-muted text-center py-3">
                        Nenhum responsável cadastrado
                      </div>
                    </Col>
                  ) : (
                    responsibles.map((responsible, index) => (
                      <Col xs={12} key={index}>
                        <Card className="border">
                          <CardBody>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                              <h6 className="mb-0">Responsável {index + 1}</h6>
                              <Button
                                color="danger"
                                size="sm"
                                onClick={() => handleRemoveResponsible(index)}
                                disabled={saving}
                              >
                                Remover
                              </Button>
                            </div>
                            <Row className="g-3">
                              <Col lg={6} md={6} sm={12}>
                                <Label>Nome</Label>
                                <Input
                                  value={responsible.name}
                                  onChange={e =>
                                    handleResponsibleChange(index, "name", e.target.value)
                                  }
                                  disabled={saving}
                                />
                              </Col>
                              <Col lg={6} md={6} sm={12}>
                                <Label>CPF</Label>
                                <Input
                                  value={responsible.cpf}
                                  onChange={e =>
                                    handleResponsibleChange(index, "cpf", maskCPF(e.target.value))
                                  }
                                  disabled={saving}
                                  placeholder="000.000.000-00"
                                  maxLength={14}
                                />
                              </Col>
                              <Col lg={6} md={6} sm={12}>
                                <Label>E-mail</Label>
                                <Input
                                  type="email"
                                  value={responsible.email}
                                  onChange={e =>
                                    handleResponsibleChange(index, "email", e.target.value)
                                  }
                                  disabled={saving}
                                />
                              </Col>
                              <Col lg={6} md={6} sm={12}>
                                <Label>Telefone</Label>
                                <Input
                                  value={responsible.phone}
                                  onChange={e =>
                                    handleResponsibleChange(index, "phone", maskPhone(e.target.value))
                                  }
                                  disabled={saving}
                                  placeholder="(00) 00000-0000"
                                  maxLength={15}
                                />
                              </Col>
                              <Col lg={12} md={12} sm={12}>
                                <Label>Observação</Label>
                                <Input
                                  type="textarea"
                                  value={responsible.observation}
                                  onChange={e =>
                                    handleResponsibleChange(index, "observation", e.target.value)
                                  }
                                  disabled={saving}
                                  rows={2}
                                />
                              </Col>
                              <Col lg={12} md={12} sm={12}>
                                <div className="form-check">
                                  <Input
                                    type="checkbox"
                                    className="form-check-input"
                                    id={`financialResponsible-${index}`}
                                    checked={responsible.financialResponsible}
                                    onChange={e =>
                                      handleResponsibleChange(
                                        index,
                                        "financialResponsible",
                                        e.target.checked
                                      )
                                    }
                                    disabled={saving}
                                  />
                                  <Label
                                    className="form-check-label"
                                    for={`financialResponsible-${index}`}
                                  >
                                    Responsável Financeiro
                                  </Label>
                                </div>
                              </Col>
                            </Row>
                          </CardBody>
                        </Card>
                      </Col>
                    ))
                  )}
                </Row>

                <div className="d-flex justify-content-end mt-4">
                  <Button color="primary" type="submit" disabled={saving}>
                    {saving ? "Salvando..." : "Salvar"}
                  </Button>
                </div>
              </Form>
            )}
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

const MembersForm = () => (
  <MembersProvider>
    <MembersFormContent />
  </MembersProvider>
)

export default MembersForm
