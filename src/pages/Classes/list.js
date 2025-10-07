import React, { useEffect, useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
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
import { WEEK_DAYS } from "../../constants/weekdays"
import WeeklyCalendar from "../../components/WeeklyCalendar"
import { useActivities, useAreas, useSchedule, useStaff } from "../../contexts"
import { toast } from "react-toastify"

const formatDateInput = (value) => {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const ClassesList = ({ setBreadcrumbItems }) => {
  document.title = "Turmas | Painel Swim"

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, "Turmas")

  const { activities, loading: activitiesLoading } = useActivities()
  const { areas, loading: areasLoading } = useAreas()
  const { staff: staffMembers, loading: staffLoading } = useStaff()
  const {
    createClass,
    updateClass,
    scheduleLoading,
    selectedEvent,
    closeModal,
  } = useSchedule()

  const activityOptions = useMemo(() => activities.map(activity => ({
    id: activity.id,
    name: activity.name,
    color: activity.color,
  })), [activities])

  const findActivity = (activityId) => activityOptions.find(item => String(item.id) === String(activityId))
  const areaOptions = useMemo(() => areas.map(area => ({
    id: area.id,
    name: area.name || area.meta?.nome || "Área",
    status: area.status,
  })), [areas])
  const findArea = (areaId) => areaOptions.find(item => String(item.id) === String(areaId))
  const teacherOptions = useMemo(() => staffMembers.map(member => ({
    id: member.id,
    name: `${member.firstName || ""} ${member.lastName || ""}`.trim() || member.email,
    specialty: Array.isArray(member.specialties) ? member.specialties.join(", ") : member.notes,
  })), [staffMembers])

  const findTeacher = (teacherId) => teacherOptions.find(teacher => String(teacher.id) === String(teacherId))

  // Estado local do formulário
  const [formData, setFormData] = useState({
    activityId: '',
    areaId: '',
    teacherId: '',
    weekDays: [],
    startTime: '',
    endTime: '',
    startDate: '',
    endDate: '',
    maxCapacity: ''
  })

  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [editingCapacityFilled, setEditingCapacityFilled] = useState(0)

  const getFirstName = (value) => {
    if (!value || typeof value !== 'string') return ''
    const parts = value.trim().split(/\s+/).filter(Boolean)
    return parts[0] || value.trim()
  }

  useEffect(() => {
    if (selectedEvent?.meta) {
      const meta = selectedEvent.meta
      setEditingEvent(meta)
      setEditingCapacityFilled(meta?.capacity?.filled ?? 0)
      setFormData({
        activityId: meta.activityId || '',
        areaId: meta.areaId || '',
        teacherId: meta.staffId || meta.teacherId || '',
        weekDays: typeof meta.dayOfWeek === 'number' ? [meta.dayOfWeek] : [],
        startTime: meta.startTime || '',
        endTime: meta.endTime || '',
        startDate: formatDateInput(meta.startDate),
        endDate: formatDateInput(meta.endDate),
        maxCapacity: meta.capacity?.total ? String(meta.capacity.total) : '',
      })
      setSubmitError('')
    }
  }, [selectedEvent])

  useEffect(() => {
    if (!selectedEvent) {
      setEditingEvent(null)
      setEditingCapacityFilled(0)
    }
  }, [selectedEvent])

  const parseDate = (value) => {
    if (!value) return null
    const [year, month, day] = value.split('-').map(Number)
    if (!year || !month || !day) return null
    return new Date(year, month - 1, day)
  }

  const adjustDateToWeekDay = (baseDate, weekDayIndex) => {
    if (!baseDate) return null
    const date = new Date(baseDate)
    const diff = (weekDayIndex - date.getDay() + 7) % 7
    date.setDate(date.getDate() + diff)
    return date
  }

  // Selecionar/desselecionar dia da semana
  const handleWeekDayToggle = (dayId) => {
    const newWeekDays = formData.weekDays.includes(dayId)
      ? formData.weekDays.filter(id => id !== dayId)
      : editingEvent
        ? [dayId]
        : [...formData.weekDays, dayId]

    setFormData(prev => ({
      ...prev,
      weekDays: newWeekDays
    }))
    // Limpar mensagem de sucesso
    if (submitError) setSubmitError('')
  }

  // Atualizar campo do formulário
  const handleFieldChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    // Limpar mensagem de sucesso
    if (submitError) setSubmitError('')
  }

  // Salvar turma (simulação)
  const handleSave = () => {
    setSubmitError('')

    if (!formData.activityId) {
      setSubmitError('Selecione uma atividade para continuar.')
      return
    }

    if (!formData.teacherId) {
      setSubmitError('Selecione um professor.')
      return
    }

    if (!formData.areaId) {
      setSubmitError('Selecione uma área.')
      return
    }

    if (!formData.weekDays.length) {
      setSubmitError('Escolha pelo menos um dia da semana.')
      return
    }

    if (editingEvent && formData.weekDays.length !== 1) {
      setSubmitError('Selecione exatamente um dia da semana para editar a turma.')
      return
    }

    if (!formData.startDate || !formData.startTime) {
      setSubmitError('Informe data e horário de início.')
      return
    }

    const activity = findActivity(formData.activityId)
    const teacher = findTeacher(formData.teacherId)
    const area = findArea(formData.areaId)

    if (!activity) {
      setSubmitError('Atividade selecionada não encontrada.')
      return
    }

    if (!teacher) {
      setSubmitError('Funcionário selecionado não encontrado.')
      return
    }

    if (!area) {
      setSubmitError('Área selecionada não encontrada.')
      return
    }

    const baseDate = parseDate(formData.startDate)

    setSaving(true)

    const endDateParsed = parseDate(formData.endDate)

    if (editingEvent) {
      const targetDay = formData.weekDays[0]
      const classDate = adjustDateToWeekDay(baseDate, targetDay)
      const payload = {
        activityId: activity.id,
        activityName: activity.name,
        activityColor: activity.color,
        areaId: area.id,
        areaName: area.name,
        location: area.name,
        staffId: teacher ? teacher.id : null,
        teacherId: teacher ? teacher.id : null,
        teacher: teacher ? getFirstName(teacher.name) : '',
        staffName: teacher ? teacher.name : '',
        dayOfWeek: targetDay,
        startTime: formData.startTime,
        endTime: formData.endTime || "",
        startDate: classDate || null,
        endDate: endDateParsed || null,
        capacity: {
          filled: editingCapacityFilled,
          total: Number(formData.maxCapacity) || 0,
        },
      }

      updateClass(editingEvent.id, payload)
        .then(() => {
          toast.success('Turma atualizada com sucesso!')
          handleClear()
        })
        .catch((error) => {
          const message = error?.message || 'Erro ao atualizar a turma. Tente novamente.'
          setSubmitError(message)
        })
        .finally(() => {
          setSaving(false)
        })
      return
    }

    const promises = formData.weekDays.map(async (weekDay) => {
      const classDate = adjustDateToWeekDay(baseDate, weekDay)
      if (!classDate) return

      await createClass({
        activityId: activity.id,
        activityName: activity.name,
        activityColor: activity.color,
        areaId: area.id,
        areaName: area.name,
        location: area.name,
        staffId: teacher ? teacher.id : null,
        teacherId: teacher ? teacher.id : null,
        teacher: teacher ? getFirstName(teacher.name) : '',
        staffName: teacher ? teacher.name : '',
        dayOfWeek: weekDay,
        startTime: formData.startTime,
        endTime: formData.endTime || "",
        startDate: classDate || null,
        endDate: endDateParsed || null,
        capacity: {
          filled: 0,
          total: Number(formData.maxCapacity) || 0,
        },
      })
    })

    Promise.all(promises.filter(Boolean))
      .then(() => {
        toast.success('Turma salva com sucesso!')
        handleClear()
      })
      .catch((error) => {
        const message = error?.message || 'Erro ao salvar a turma. Tente novamente.'
        setSubmitError(message)
      })
      .finally(() => {
        setSaving(false)
      })
  }

  // Limpar formulário
  const handleClear = () => {
    setFormData({
      activityId: '',
      areaId: '',
      teacherId: '',
      weekDays: [],
      startTime: '',
      endTime: '',
      startDate: '',
      endDate: '',
      maxCapacity: ''
    })
    setSubmitError('')
    setEditingEvent(null)
    setEditingCapacityFilled(0)
    if (closeModal) closeModal()
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardHeader className="bg-light d-flex justify-content-between align-items-center">
              <h5 className="mb-0">{editingEvent ? "Editar Turma" : "Nova Turma"}</h5>
              <Button
                type="button"
                color="link"
                className="text-decoration-none p-0"
                onClick={handleClear}
                title="Limpar formulário"
                aria-label="Limpar formulário"
              >
                <i className="mdi mdi-broom fs-4" />
              </Button>
            </CardHeader>
            <CardBody>
              <form onSubmit={(e) => e.preventDefault()}>
                <Row className="g-3">
                  {/* Atividade e Professor */}
                  <Col md={4}>
                    <FormGroup>
                      <Label htmlFor="activityId" className="form-label">
                        Atividade
                      </Label>
                      <Input
                        id="activityId"
                        type="select"
                        disabled={activitiesLoading}
                        value={formData.activityId}
                        onChange={(e) => {
                          handleFieldChange('activityId', e.target.value)
                        }}
                      >
                        <option value="">Selecione uma atividade</option>
                        {activityOptions.map(activity => (
                          <option key={activity.id} value={activity.id}>
                            {activity.name}
                          </option>
                        ))}
                      </Input>
                    </FormGroup>
                  </Col>

                  <Col md={4}>
                    <FormGroup>
                      <Label htmlFor="teacherId" className="form-label">
                        Professor
                      </Label>
                      <Input
                        id="teacherId"
                        type="select"
                        disabled={staffLoading}
                        value={formData.teacherId}
                        onChange={(e) => {
                          handleFieldChange('teacherId', e.target.value)
                        }}
                      >
                        <option value="">Selecione um professor</option>
                        {!staffLoading && teacherOptions.length === 0 ? (
                          <option disabled>Cadastre um funcionário na área de Staff</option>
                        ) : null}
                        {teacherOptions.map(teacher => (
                          <option key={teacher.id} value={teacher.id}>
                            {teacher.name}{teacher.specialty ? ` - ${teacher.specialty}` : ""}
                          </option>
                        ))}
                      </Input>
                    </FormGroup>
                  </Col>

                  <Col md={4}>
                    <FormGroup>
                      <Label htmlFor="areaId" className="form-label">
                        Área
                      </Label>
                      <Input
                        id="areaId"
                        type="select"
                        disabled={areasLoading}
                        value={formData.areaId}
                        onChange={(e) => {
                          handleFieldChange('areaId', e.target.value)
                        }}
                      >
                        <option value="">Selecione uma área</option>
                        {!areasLoading && areaOptions.length === 0 ? (
                          <option disabled>Cadastre uma área antes de criar turmas</option>
                        ) : null}
                        {areaOptions.map(areaOption => (
                          <option key={areaOption.id} value={areaOption.id}>
                            {areaOption.name}{areaOption.status && areaOption.status !== 'ativo' ? ` (${areaOption.status})` : ''}
                          </option>
                        ))}
                      </Input>
                    </FormGroup>
                  </Col>

                  {/* Dias da Semana */}
                  <Col md={12}>
                    <FormGroup>
                      <Label className="form-label">
                        Dias da Semana
                      </Label>
                      <div className="d-flex gap-2 flex-wrap" style={{ marginTop: '0.5rem' }}>
                        {WEEK_DAYS.map(day => (
                          <Button
                            key={day.index}
                            type="button"
                            size="md"
                            color={formData.weekDays.includes(day.index) ? "primary" : "light"}
                            onClick={() => handleWeekDayToggle(day.index)}
                            style={{
                              minWidth: '60px',
                              minHeight: '40px',
                              fontWeight: '600',
                              fontSize: '0.9rem',
                              border: '2px solid',
                              borderColor: formData.weekDays.includes(day.index) ? '#007bff' : '#dee2e6',
                              borderRadius: '8px',
                              transition: 'all 0.2s ease',
                              boxShadow: formData.weekDays.includes(day.index) ? '0 2px 4px rgba(0, 123, 255, 0.3)' : 'none'
                            }}
                          >
                            {day.short}
                          </Button>
                        ))}
                      </div>
                    </FormGroup>
                  </Col>

                  {/* Horários */}
                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="startTime" className="form-label">
                        Horário Início
                      </Label>
                      <Input
                        id="startTime"
                        type="time"
                        value={formData.startTime}
                        onChange={(e) => {
                          handleFieldChange('startTime', e.target.value)
                        }}
                      />
                    </FormGroup>
                  </Col>

                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="endTime" className="form-label">
                        Horário Fim
                      </Label>
                      <Input
                        id="endTime"
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => {
                          handleFieldChange('endTime', e.target.value)
                        }}
                      />
                    </FormGroup>
                  </Col>

                  {/* Datas */}
                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="startDate" className="form-label">
                        Data Início
                      </Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => {
                          handleFieldChange('startDate', e.target.value)
                        }}
                      />
                    </FormGroup>
                  </Col>

                  <Col md={3}>
                    <FormGroup>
                      <Label htmlFor="endDate" className="form-label">
                        Data Fim
                      </Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => {
                          handleFieldChange('endDate', e.target.value)
                        }}
                      />
                    </FormGroup>
                  </Col>

                  {/* Lotação Máxima */}
                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="maxCapacity" className="form-label">
                        Lotação Máxima
                      </Label>
                      <Input
                        id="maxCapacity"
                        type="number"
                        min="1"
                        max="50"
                        value={formData.maxCapacity}
                        onChange={(e) => {
                          handleFieldChange('maxCapacity', e.target.value)
                        }}
                        placeholder="Ex: 20"
                      />
                    </FormGroup>
                  </Col>

                  {/* Espaço vazio para manter o layout */}
                  <Col md={6}>
                  </Col>
                </Row>

                {submitError && (
                  <Alert color="danger" className="mt-3" fade={false}>
                    {submitError}
                  </Alert>
                )}


                {/* Botões */}
                <div className="d-flex gap-2 mt-4">
                  <Button
                    type="button"
                    color="primary"
                    onClick={handleSave}
                    disabled={saving || scheduleLoading || activitiesLoading || staffLoading || areasLoading}
                  >
                    {saving ? <Spinner size="sm" className="me-2" /> : null}
                    Salvar Turma
                  </Button>
                  <Button
                    type="button"
                    color="secondary"
                    onClick={handleClear}
                    disabled={saving}
                  >
                    Limpar
                  </Button>
                </div>
              </form>
            </CardBody>
          </Card>

          {/* Componente de Grade - Visualização básica */}
          <WeeklyCalendar />
        </Col>
      </Row>
    </React.Fragment>
  )
}

ClassesList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired
}

export default connect(null, { setBreadcrumbItems })(ClassesList)
