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
import {
  EmployeesProvider,
  useEmployees,
} from "../../modules/employees/employees.context"
import { EMPLOYEE_FORM_DEFAULTS } from "../../modules/employees/employees.domain"
import { fetchAddressByCep } from "../../utils/address"
import { AdminProvider, useAdmin } from "../../modules/admin/admin.context"

const EmployeesFormContent = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const {
    loadEmployee,
    createEmployee,
    updateEmployee,
    currentEmployee,
    currentLoading,
    saving,
    uploadEmployeePhoto,
    resetError,
  } = useEmployees()

  const { roles, loadRoles } = useAdmin()

  const [initialValues, setInitialValues] = useState(EMPLOYEE_FORM_DEFAULTS)
  const [photoPreview, setPhotoPreview] = useState(EMPLOYEE_FORM_DEFAULTS.photoUrl || "")
  const [photoFile, setPhotoFile] = useState(null)
  const [cepLoading, setCepLoading] = useState(false)
  const [cepError, setCepError] = useState("")
  const cepAbortController = useRef(null)

  // Carregar cargos
  useEffect(() => {
    loadRoles()
  }, [loadRoles])

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        // Modo criação - usar valores padrão
        setInitialValues(EMPLOYEE_FORM_DEFAULTS)
        return
      }

      try {
        const data = await loadEmployee(id)
        if (data) {
          setInitialValues(data)
        }
      } catch (error) {
        console.error("Erro ao carregar funcionário", error)
      }
    }

    fetchData()

    return () => {
      resetError()
    }
  }, [id, loadEmployee, resetError])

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
        name: Yup.string().required("Informe o nome"),
        lastName: Yup.string().required("Informe o sobrenome"),
        email: Yup.string().email("E-mail inválido").required("Informe o e-mail"),
        password: isEdit 
          ? Yup.string().min(6, "Senha deve ter no mínimo 6 caracteres")
          : Yup.string().min(6, "Senha deve ter no mínimo 6 caracteres").required("Informe a senha"),
        role: Yup.object({
          id: Yup.string().required(),
          name: Yup.string().required(),
          permissions: Yup.array().of(Yup.string()).default([]),
          isSuperAdmin: Yup.boolean().default(false),
        })
          .nullable()
          .typeError('Selecione um cargo válido'),
        cellphone: Yup.string(),
      }),
    [isEdit]
  )

  const formik = useFormik({
    enableReinitialize: true,
    initialValues,
    validationSchema,
    onSubmit: async values => {
      try {
        if (isEdit) {
          await updateEmployee(id, values)
          if (photoFile && id) {
            try {
              await uploadEmployeePhoto(id, photoFile)
            } catch (error) {
              console.error("Erro ao atualizar foto", error)
            }
          }
        } else {
          const newId = await createEmployee(values)
          if (photoFile && newId) {
            try {
              await uploadEmployeePhoto(newId, photoFile)
            } catch (error) {
              console.error("Erro ao enviar foto", error)
            }
          }
        }
        navigate("/employees")
      } catch (error) {
        console.error("Erro ao salvar funcionário", error)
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

  return (
    <Row>
      <Col lg={12}>
        <Card>
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="card-title mb-0">
                {isEdit ? "Editar funcionário" : "Novo funcionário"}
              </h4>
              <Button color="light" onClick={() => navigate("/employees")}>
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
                      previewUrl={photoPreview || currentEmployee?.photoUrl || ""}
                      onFileSelect={handlePhotoSelect}
                      onRemove={handlePhotoRemove}
                      disabled={saving}
                    />
                  </Col>
                  <Col xl={9} lg={8} md={7} sm={12}>
                    <Row className="g-3">
                      <Col lg={6} md={6} sm={12}>
                        <Label for="name">Nome</Label>
                        <Input
                          id="name"
                          name="name"
                          value={formik.values.name}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.name && Boolean(formik.errors.name)}
                        />
                        <FormFeedback>{formik.errors.name}</FormFeedback>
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
                        <Label for="cellphone">Telefone</Label>
                        <Input
                          id="cellphone"
                          name="cellphone"
                          value={formik.values.cellphone}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.cellphone && Boolean(formik.errors.cellphone)}
                        />
                        <FormFeedback>{formik.errors.cellphone}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="roleId">Cargo</Label>
                        <Input
                          type="select"
                          id="roleId"
                          name="roleId"
                          value={formik.values.roleId || ''}
                          onChange={(e) => {
                            const selectedRoleId = e.target.value
                            const selectedRole = roles.find(r => r.id === selectedRoleId)
                            
                            formik.setFieldValue('roleId', selectedRoleId)
                            if (selectedRole) {
                              formik.setFieldValue('role', {
                                id: selectedRole.id,
                                name: selectedRole.name,
                                permissions: selectedRole.permissions || [],
                                isSuperAdmin: selectedRole.isSuperAdmin || false
                              })
                            } else {
                              formik.setFieldValue('role', null)
                            }
                          }}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.roleId && Boolean(formik.errors.roleId)}
                        >
                          <option value="">Selecione um cargo</option>
                          {roles
                            .filter(role => role.active)
                            .map(role => (
                              <option key={role.id} value={role.id}>
                                {role.name}
                              </option>
                            ))}
                        </Input>
                        <FormFeedback>{formik.errors.roleId}</FormFeedback>
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="birthday">Data de nascimento</Label>
                        <Input
                          id="birthday"
                          name="birthday"
                          type="date"
                          value={formik.values.birthday}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.birthday && Boolean(formik.errors.birthday)}
                        />
                        <FormFeedback>{formik.errors.birthday}</FormFeedback>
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
                        <Label for="email">E-mail</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formik.values.email}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.email && Boolean(formik.errors.email)}
                          disabled={isEdit}
                        />
                        <FormFeedback>{formik.errors.email}</FormFeedback>
                        {isEdit && <small className="text-muted">Email não pode ser alterado</small>}
                      </Col>
                      <Col lg={6} md={6} sm={12}>
                        <Label for="password">
                          Senha {isEdit && <small className="text-muted">(deixe em branco para não alterar)</small>}
                        </Label>
                        <Input
                          id="password"
                          name="password"
                          type="password"
                          value={formik.values.password || ''}
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          invalid={formik.touched.password && Boolean(formik.errors.password)}
                          placeholder={isEdit ? "Nova senha (opcional)" : "Senha de acesso"}
                        />
                        <FormFeedback>{formik.errors.password}</FormFeedback>
                      </Col>
                    </Row>
                  </Col>
                </Row>

                <Row className="g-3 mt-4 pt-3 border-top">
                  <Col lg={4} md={6} sm={12}>
                    <Label for="document">Documento</Label>
                    <Input
                      id="document"
                      name="document"
                      value={formik.values.document}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.document && Boolean(formik.errors.document)}
                    />
                    <FormFeedback>{formik.errors.document}</FormFeedback>
                  </Col>
                  <Col lg={4} md={6} sm={12}>
                    <Label for="documentId">Órgão emissor</Label>
                    <Input
                      id="documentId"
                      name="documentId"
                      value={formik.values.documentId}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.documentId && Boolean(formik.errors.documentId)}
                    />
                    <FormFeedback>{formik.errors.documentId}</FormFeedback>
                  </Col>
                  <Col lg={4} md={6} sm={12}>
                    <Label for="passport">Passaporte</Label>
                    <Input
                      id="passport"
                      name="passport"
                      value={formik.values.passport}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.passport && Boolean(formik.errors.passport)}
                    />
                    <FormFeedback>{formik.errors.passport}</FormFeedback>
                  </Col>
                </Row>

                <Row className="g-3 mt-4 pt-3 border-top">
                  <Col lg={3} md={6} sm={12}>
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
                  <Col lg={3} md={6} sm={12}>
                    <Label for="state">Estado</Label>
                    <Input
                      id="state"
                      name="state"
                      value={formik.values.state}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      invalid={formik.touched.state && Boolean(formik.errors.state)}
                    />
                    <FormFeedback>{formik.errors.state}</FormFeedback>
                  </Col>
                  <Col lg={3} md={6} sm={12}>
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
                  <Col lg={3} md={6} sm={12}>
                    <Label for="zipCode">CEP</Label>
                    <Input
                      id="zipCode"
                      name="zipCode"
                      value={formik.values.zipCode}
                      onChange={event => {
                        const digits = event.target.value.replace(/\D/g, "")
                        const formatted = digits.replace(/(\d{5})(\d)/, "$1-$2")
                        formik.setFieldValue("zipCode", formatted)
                      }}
                      onBlur={event => {
                        formik.handleBlur(event)
                        handleCepLookup()
                      }}
                      invalid={formik.touched.zipCode && Boolean(formik.errors.zipCode)}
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
                  <Col lg={2} md={4} sm={12}>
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
                  <Col lg={3} md={6} sm={12}>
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
                  <Col lg={3} md={6} sm={12}>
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

const EmployeesForm = () => (
  <AdminProvider>
    <EmployeesProvider>
      <EmployeesFormContent />
    </EmployeesProvider>
  </AdminProvider>
)

export default EmployeesForm
