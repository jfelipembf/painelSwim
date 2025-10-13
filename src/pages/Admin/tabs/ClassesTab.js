import React, { useEffect, useMemo, useState } from "react"
import {
  Badge,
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
  Table,
} from "reactstrap"
import { useFormik } from "formik"
import * as Yup from "yup"

import { useAdmin } from "../../../modules/admin/admin.context"
import { useActivities } from "../../../modules/activities/activities.context"
import { useEmployees } from "../../../modules/employees/employees.context"
import ConfirmDeleteModal from "../../../components/Common/ConfirmDeleteModal"
import {
  ADMIN_CLASS_DEFAULT,
  ADMIN_CLASS_TABLE_COLUMNS,
  WEEKDAY_LABELS,
} from "../../../modules/admin/admin.types"

const StatusBadge = ({ active }) => (
  <Badge color={active ? "success" : "danger"}>{active ? "Ativo" : "Inativo"}</Badge>
)

const ClassesTab = () => {
  const {
    classes,
    classesLoading,
    currentClass,
    currentClassLoading,
    areas,
    loadAreas,
    loadClasses,
    loadClass,
    saveClass,
    deactivateClass,
    deleteClass,
    clearClass,
    saving,
  } = useAdmin()

  const { activities, loadActivities } = useActivities()
  const { employees, loadEmployees } = useEmployees()

  const [editingId, setEditingId] = useState(null)
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, name: "" })
  const [selectedWeekdays, setSelectedWeekdays] = useState([])
  const [filters, setFilters] = useState({
    idService: "",
    weekday: "",
    idInstructor: "",
  })

  // ✅ OTIMIZAÇÃO: Consolidar carregamentos em um único useEffect
  useEffect(() => {
    const loadAllData = async () => {
      await Promise.all([
        loadClasses(),
        loadAreas(),
        loadActivities(),
        loadEmployees(),
      ])
    }
    loadAllData()
  }, [loadClasses, loadAreas, loadActivities, loadEmployees])

  useEffect(() => {
    if (editingId) {
      loadClass(editingId)
    } else {
      clearClass()
      setSelectedWeekdays([])
    }
  }, [editingId, loadClass, clearClass])

  const validationSchema = useMemo(
    () =>
      Yup.object({
        idArea: Yup.string().required("Selecione uma área"),
        idService: Yup.string().required("Selecione uma atividade"),
        idInstructor: Yup.string().required("Selecione um professor"),
        startTime: Yup.string().required("Informe o horário de início"),
        endTime: Yup.string().required("Informe o horário de término"),
        maxCapacity: Yup.number().min(1, "Capacidade deve ser maior que 0"),
        startDate: Yup.string().required("Informe a data de início"),
        endDate: Yup.string(),
      }),
    []
  )

  // Filtrar professores (employees com role de professor)
  const instructors = useMemo(() => {
    return employees.filter(emp => {
      const roleName = typeof emp.role === 'string' ? emp.role : emp.role?.name || ''
      return roleName === "professor" || emp.idRole === "professor"
    })
  }, [employees])

  // Filtrar turmas com base nos filtros selecionados
  const filteredClasses = useMemo(() => {
    return classes.filter(classItem => {
      if (filters.idService && classItem.idService !== filters.idService) {
        return false
      }
      if (filters.weekday !== "" && classItem.weekday !== Number(filters.weekday)) {
        return false
      }
      if (filters.idInstructor && classItem.idInstructor !== filters.idInstructor) {
        return false
      }
      return true
    })
  }, [classes, filters])

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }))
  }

  const clearFilters = () => {
    setFilters({ idService: "", weekday: "", idInstructor: "" })
  }

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: currentClass,
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        // Se estiver editando, salva normalmente
        if (editingId) {
          await saveClass(values)
          await loadClasses()
          setEditingId(null)
          clearClass()
          setSelectedWeekdays([])
          resetForm({ values: ADMIN_CLASS_DEFAULT })
          return
        }

        // Se estiver criando, cria um documento para cada dia selecionado
        if (selectedWeekdays.length === 0) {
          alert("Selecione pelo menos um dia da semana")
          return
        }

        for (const weekday of selectedWeekdays) {
          const payload = {
            ...values,
            weekday: Number(weekday),
          }
          await saveClass(payload)
        }

        await loadClasses()
        setSelectedWeekdays([])
        resetForm({ values: ADMIN_CLASS_DEFAULT })
      } catch (error) {
        // Erro já tratado no contexto
      }
    },
  })

  const handleWeekdayToggle = weekday => {
    setSelectedWeekdays(prev => {
      if (prev.includes(weekday)) {
        return prev.filter(d => d !== weekday)
      }
      return [...prev, weekday]
    })
  }

  const handleDeactivate = async id => {
    await deactivateClass(id)
    await loadClasses()
  }

  const handleOpenDelete = classItem => {
    const activityName = activities.find(a => a.id === classItem.idService)?.name || "Turma"
    setDeleteModal({ isOpen: true, id: classItem.id, name: activityName })
  }

  const handleCloseDelete = () => {
    setDeleteModal({ isOpen: false, id: null, name: "" })
  }

  const handleConfirmDelete = async () => {
    if (!deleteModal.id) return
    await deleteClass(deleteModal.id)
    await loadClasses()
    handleCloseDelete()
  }

  const handleCancel = () => {
    setEditingId(null)
    clearClass()
    setSelectedWeekdays([])
    formik.resetForm({ values: ADMIN_CLASS_DEFAULT })
  }

  const formatTime = time => time || "—"
  const formatDate = date => {
    if (!date) return "—"
    const [year, month, day] = date.split("-")
    return `${day}/${month}/${year}`
  }

  return (
    <Row className="g-4">
      <Col lg={7}>
        <Card className="h-100">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Turmas Cadastradas</h5>
            </div>

            {/* Filtros */}
            <Row className="g-3 mb-3">
              <Col md={4}>
                <Label for="filter-activity" className="form-label">Filtrar por Atividade</Label>
                <Input
                  type="select"
                  id="filter-activity"
                  value={filters.idService}
                  onChange={e => handleFilterChange("idService", e.target.value)}
                >
                  <option value="">Todas as atividades</option>
                  {activities
                    .filter(a => !a.inactive)
                    .map(activity => (
                      <option key={activity.id} value={activity.id}>
                        {activity.name}
                      </option>
                    ))}
                </Input>
              </Col>
              <Col md={4}>
                <Label for="filter-weekday" className="form-label">Filtrar por Dia</Label>
                <Input
                  type="select"
                  id="filter-weekday"
                  value={filters.weekday}
                  onChange={e => handleFilterChange("weekday", e.target.value)}
                >
                  <option value="">Todos os dias</option>
                  {Object.entries(WEEKDAY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Input>
              </Col>
              <Col md={4}>
                <Label for="filter-instructor" className="form-label">Filtrar por Professor</Label>
                <Input
                  type="select"
                  id="filter-instructor"
                  value={filters.idInstructor}
                  onChange={e => handleFilterChange("idInstructor", e.target.value)}
                >
                  <option value="">Todos os professores</option>
                  {instructors.map(instructor => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name}
                    </option>
                  ))}
                </Input>
              </Col>
            </Row>
            {(filters.idService || filters.weekday !== "" || filters.idInstructor) && (
              <div className="mb-3">
                <Button size="sm" color="secondary" outline onClick={clearFilters}>
                  <i className="mdi mdi-filter-remove me-1" />
                  Limpar Filtros
                </Button>
              </div>
            )}

            <div className="table-responsive">
              <Table className="table align-middle table-nowrap">
                <thead className="table-light">
                  <tr>
                    {ADMIN_CLASS_TABLE_COLUMNS.map(column => (
                      <th key={column.key}>{column.label}</th>
                    ))}
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {classesLoading ? (
                    <tr>
                      <td colSpan={ADMIN_CLASS_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        Carregando...
                      </td>
                    </tr>
                  ) : filteredClasses.length === 0 ? (
                    <tr>
                      <td colSpan={ADMIN_CLASS_TABLE_COLUMNS.length + 1} className="text-center py-4">
                        {classes.length === 0 ? "Nenhuma turma cadastrada." : "Nenhuma turma encontrada com os filtros aplicados."}
                      </td>
                    </tr>
                  ) : (
                    filteredClasses.map(classItem => {
                      const area = areas.find(a => a.id === classItem.idArea)
                      const activity = activities.find(a => a.id === classItem.idService)
                      const instructor = employees.find(e => e.id === classItem.idInstructor)
                      return (
                        <tr key={classItem.id}>
                          <td>{area?.name || "—"}</td>
                          <td>{activity?.name || "—"}</td>
                          <td>{instructor?.name || "—"}</td>
                          <td>{WEEKDAY_LABELS[classItem.weekday] || "—"}</td>
                          <td>
                            {formatTime(classItem.startTime)} - {formatTime(classItem.endTime)}
                          </td>
                          <td>{classItem.maxCapacity || 0}</td>
                          <td>
                            {formatDate(classItem.startDate)} - {formatDate(classItem.endDate)}
                          </td>
                          <td>
                            <StatusBadge active={classItem.active} />
                          </td>
                          <td className="text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <Button size="sm" color="primary" onClick={() => setEditingId(classItem.id)}>
                                Editar
                              </Button>
                              <Button
                                size="sm"
                                color="danger"
                                outline
                                onClick={() => handleDeactivate(classItem.id)}
                              >
                                Inativar
                              </Button>
                              <Button
                                size="sm"
                                color="danger"
                                onClick={() => handleOpenDelete(classItem)}
                              >
                                Excluir
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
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
              <h5 className="mb-0">{editingId ? "Editar Turma" : "Nova Turma"}</h5>
              {currentClassLoading && <Spinner size="sm" />}
            </div>

            <Form
              onSubmit={e => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              noValidate
            >
              <div className="mb-3">
                <Label for="class-area">Área *</Label>
                <Input
                  type="select"
                  id="class-area"
                  name="idArea"
                  value={formik.values.idArea || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.idArea && Boolean(formik.errors.idArea)}
                >
                  <option value="">Selecione uma área</option>
                  {areas
                    .filter(a => a.active)
                    .map(area => (
                      <option key={area.id} value={area.id}>
                        {area.name}
                      </option>
                    ))}
                </Input>
                <FormFeedback>{formik.errors.idArea}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="class-service">Atividade *</Label>
                <Input
                  type="select"
                  id="class-service"
                  name="idService"
                  value={formik.values.idService || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.idService && Boolean(formik.errors.idService)}
                >
                  <option value="">Selecione uma atividade</option>
                  {activities
                    .filter(a => !a.inactive)
                    .map(activity => (
                      <option key={activity.id} value={activity.id}>
                        {activity.name}
                      </option>
                    ))}
                </Input>
                <FormFeedback>{formik.errors.idService}</FormFeedback>
              </div>

              <div className="mb-3">
                <Label for="class-instructor">Professor *</Label>
                <Input
                  type="select"
                  id="class-instructor"
                  name="idInstructor"
                  value={formik.values.idInstructor || ""}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.idInstructor && Boolean(formik.errors.idInstructor)}
                >
                  <option value="">Selecione um professor</option>
                  {instructors.map(instructor => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name}
                    </option>
                  ))}
                </Input>
                <FormFeedback>{formik.errors.idInstructor}</FormFeedback>
              </div>

              {!editingId && (
                <div className="mb-3">
                  <Label>Dias da Semana *</Label>
                  <div className="d-flex flex-wrap gap-3">
                    {Object.entries(WEEKDAY_LABELS).map(([value, label]) => (
                      <div key={value} className="form-check">
                        <Input
                          type="checkbox"
                          className="form-check-input"
                          id={`weekday-${value}`}
                          checked={selectedWeekdays.includes(value)}
                          onChange={() => handleWeekdayToggle(value)}
                        />
                        <Label className="form-check-label" htmlFor={`weekday-${value}`}>
                          {label}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <small className="text-muted">
                    Selecione um ou mais dias para criar turmas
                  </small>
                </div>
              )}

              {editingId && (
                <div className="mb-3">
                  <Label for="class-weekday">Dia da Semana *</Label>
                  <Input
                    type="select"
                    id="class-weekday"
                    name="weekday"
                    value={formik.values.weekday ?? ""}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    <option value="">Selecione um dia</option>
                    {Object.entries(WEEKDAY_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </Input>
                </div>
              )}

              <Row className="g-3">
                <Col md={6}>
                  <Label for="class-start-time">Horário Início *</Label>
                  <Input
                    type="time"
                    id="class-start-time"
                    name="startTime"
                    value={formik.values.startTime}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    invalid={formik.touched.startTime && Boolean(formik.errors.startTime)}
                  />
                  <FormFeedback>{formik.errors.startTime}</FormFeedback>
                </Col>
                <Col md={6}>
                  <Label for="class-end-time">Horário Fim *</Label>
                  <Input
                    type="time"
                    id="class-end-time"
                    name="endTime"
                    value={formik.values.endTime}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    invalid={formik.touched.endTime && Boolean(formik.errors.endTime)}
                  />
                  <FormFeedback>{formik.errors.endTime}</FormFeedback>
                </Col>
              </Row>

              <div className="mb-3 mt-3">
                <Label for="class-capacity">Capacidade Máxima *</Label>
                <Input
                  type="number"
                  id="class-capacity"
                  name="maxCapacity"
                  min={1}
                  value={formik.values.maxCapacity}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  invalid={formik.touched.maxCapacity && Boolean(formik.errors.maxCapacity)}
                />
                <FormFeedback>{formik.errors.maxCapacity}</FormFeedback>
              </div>

              <Row className="g-3">
                <Col md={6}>
                  <Label for="class-start-date">Data Início *</Label>
                  <Input
                    type="date"
                    id="class-start-date"
                    name="startDate"
                    value={formik.values.startDate}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    invalid={formik.touched.startDate && Boolean(formik.errors.startDate)}
                  />
                  <FormFeedback>{formik.errors.startDate}</FormFeedback>
                </Col>
                <Col md={6}>
                  <Label for="class-end-date">Data Fim</Label>
                  <Input
                    type="date"
                    id="class-end-date"
                    name="endDate"
                    value={formik.values.endDate}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    invalid={formik.touched.endDate && Boolean(formik.errors.endDate)}
                  />
                  <FormFeedback>{formik.errors.endDate}</FormFeedback>
                </Col>
              </Row>

              <div className="form-check form-switch mb-4 mt-3">
                <Input
                  type="checkbox"
                  className="form-check-input"
                  id="class-active"
                  name="active"
                  checked={formik.values.active}
                  onChange={formik.handleChange}
                />
                <Label className="form-check-label" htmlFor="class-active">
                  Ativo
                </Label>
              </div>

              <div className="d-flex gap-2">
                <Button type="submit" color="primary" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar"}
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
        title="Excluir turma"
        message={`Tem certeza que deseja excluir "${deleteModal.name}"? Essa ação não pode ser desfeita.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDelete}
        loading={saving}
      />
    </Row>
  )
}

export default ClassesTab
