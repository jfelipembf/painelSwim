import React, { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import {
  Alert,
  Button,
  Card,
  CardBody,
  Col,
  Form,
  Row,
  Spinner,
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"

import { fetchAddressByCep } from "../../utils/address"
import { AdminProvider, useAdmin } from "../../modules/admin/admin.context"
import {
  EmployeesProvider,
  useEmployees,
} from "../../modules/employees/employees.context"
import { EMPLOYEE_FORM_DEFAULTS } from "../../modules/employees/employees.domain"
import EmployeeFormFields from "./EmployeeFormFields"

const EmployeesFormContent = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)
  
  // Verificar se está em modo "perfil" (visualização sem permissão de edição)
  const isProfileView = window.location.pathname.includes('/employees/perfil/')

  const {
    loadEmployee,
    createEmployee,
    updateEmployee,
    currentEmployee,
    currentLoading,
    saving,
    uploadEmployeePhoto,
    resetError,
    error,
  } = useEmployees()

  const { roles, loadRoles } = useAdmin()

  const [initialValues, setInitialValues] = useState(EMPLOYEE_FORM_DEFAULTS)
  const [photoPreview, setPhotoPreview] = useState(EMPLOYEE_FORM_DEFAULTS.photoUrl || "")
  const [photoFile, setPhotoFile] = useState(null)
  const [cepLoading, setCepLoading] = useState(false)
  const [cepError, setCepError] = useState("")
  const cepAbortController = useRef(null)

  // Carregar cargos ao montar
  useEffect(() => {
    loadRoles()
  }, [loadRoles])

  useEffect(() => {
    const fetchData = async () => {
      if (!id) {
        setInitialValues(EMPLOYEE_FORM_DEFAULTS)
        return
      }

      try {
        const data = await loadEmployee(id)
        if (data) {
          setInitialValues({
            ...EMPLOYEE_FORM_DEFAULTS,
            ...data,
            // Garantir boolean em active para controlar o toggle corretamente
            active: Boolean(data.active),
            password: "",
          })
        }
      } catch (err) {
        console.error("Erro ao carregar funcionário", err)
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
        roleId: Yup.string().required("Selecione um cargo"),
        role: Yup.object({
          id: Yup.string().required(),
          name: Yup.string().required(),
          permissions: Yup.array().of(Yup.string()).default([]),
          isSuperAdmin: Yup.boolean().default(false),
        })
          .nullable()
          .typeError("Selecione um cargo válido"),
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
            } catch (uploadErr) {
              console.error("Erro ao atualizar foto", uploadErr)
            }
          }
        } else {
          const newId = await createEmployee(values)
          if (photoFile && newId) {
            try {
              await uploadEmployeePhoto(newId, photoFile)
            } catch (uploadErr) {
              console.error("Erro ao enviar foto", uploadErr)
            }
          }
        }

        navigate("/employees")
      } catch (submitErr) {
        console.error("Erro ao salvar funcionário", submitErr)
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
    } catch (lookupErr) {
      if (lookupErr.name !== "AbortError") {
        setCepError(lookupErr.message || "Não foi possível buscar o endereço.")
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
                {isProfileView ? "Meu Perfil" : isEdit ? "Editar funcionário" : "Novo funcionário"}
              </h4>
              <Button color="light" onClick={() => navigate(isProfileView ? "/dashboard" : "/employees")}>
                Voltar
              </Button>
            </div>

            {isProfileView && (
              <Alert color="info" className="mb-4">
                <i className="mdi mdi-information me-2" />
                Você está visualizando seu perfil. Alguns campos não podem ser editados.
              </Alert>
            )}

            {error ? (
              <Alert color="danger" className="mb-4">
                {error.message || "Não foi possível salvar o funcionário."}
              </Alert>
            ) : null}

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
                <EmployeeFormFields
                  formik={formik}
                  isProfileView={isProfileView}
                  photoPreview={photoPreview}
                  currentEmployee={currentEmployee}
                  roles={roles}
                  saving={saving}
                  cepLoading={cepLoading}
                  cepError={cepError}
                  handlePhotoSelect={handlePhotoSelect}
                  handlePhotoRemove={handlePhotoRemove}
                  handleCepBlur={handleCepLookup}
                />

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
