import React, { useState } from "react"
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
  Alert
} from "reactstrap"
import { setBreadcrumbItems } from "../../store/actions"
import { useBreadcrumbs } from "../../hooks"
import { WEEK_DAYS } from "../../constants/weekdays"
import WeeklyCalendar from "../../components/WeeklyCalendar"

// Dados mockados locais
import events from "../../data/EventsData"

// Constantes de atividades e professores extraídas dos eventos
const activities = [
  { id: 1, name: "Hidroginástica" },
  { id: 2, name: "Natação Adulto" },
  { id: 3, name: "Nado Livre" },
  { id: 4, name: "Funcional Aquático" },
  { id: 5, name: "Natação Infantil" },
  { id: 6, name: "Natação Estágio 1" },
]

const teachers = [
  { id: 1, name: "Filipe Macedo" },
  { id: 2, name: "Equipe A2" },
  { id: 3, name: "Equipe Kids" },
  { id: 4, name: "Zuleide" },
]

// Função auxiliar para calcular datas da semana
const calculateWeekDates = (currentDate) => {
  const dates = []
  const startOfWeek = new Date(currentDate)
  startOfWeek.setDate(currentDate.getDate() - currentDate.getDay()) // Domingo

  for (let i = 0; i < 7; i++) {
    const date = new Date(startOfWeek)
    date.setDate(startOfWeek.getDate() + i)
    dates.push(date)
  }
  return dates
}

const ClassesList = ({ setBreadcrumbItems }) => {
  document.title = "Turmas | Painel Swim"

  // Configurar breadcrumbs usando hook customizado
  useBreadcrumbs(setBreadcrumbItems, "Turmas")

  // Estado local do formulário
  const [formData, setFormData] = useState({
    activityId: '',
    teacherId: '',
    weekDays: [],
    startTime: '',
    endTime: '',
    startDate: '',
    endDate: '',
    maxCapacity: ''
  })

  const [success, setSuccess] = useState('')

  // Selecionar/desselecionar dia da semana
  const handleWeekDayToggle = (dayId) => {
    const newWeekDays = formData.weekDays.includes(dayId)
      ? formData.weekDays.filter(id => id !== dayId)
      : [...formData.weekDays, dayId]

    setFormData(prev => ({
      ...prev,
      weekDays: newWeekDays
    }))
    // Limpar mensagem de sucesso
    if (success) setSuccess('')
  }

  // Atualizar campo do formulário
  const handleFieldChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    // Limpar mensagem de sucesso
    if (success) setSuccess('')
  }

  // Preencher formulário com dados do evento selecionado
  const handleEventSelect = (event) => {
    if (event) {
      console.log('Evento selecionado:', event)

      // Mapear atividade baseada no título do evento
      let activity = activities.find(a => event.title.includes(a.name))
      if (!activity) {
        // Mapeamentos específicos para atividades
        if (event.title.includes('Hidroginástica')) activity = activities.find(a => a.name === 'Hidroginástica')
        else if (event.title.includes('Natação Adulto') || event.title.includes('Natação Infantil') || event.title.includes('Natação Estágio')) activity = activities.find(a => a.name === 'Natação Adulto')
        else if (event.title.includes('Nado Livre')) activity = activities.find(a => a.name === 'Nado Livre')
        else if (event.title.includes('Funcional Aquático')) activity = activities.find(a => a.name === 'Funcional Aquático')
      }

      // Mapear professor
      let teacher = teachers.find(t => t.name === event.teacher)
      if (!teacher) {
        // Mapeamentos específicos para professores
        if (event.teacher === 'Equipe A2') teacher = teachers.find(t => t.name === 'Equipe A2')
        else if (event.teacher === 'Equipe Kids') teacher = teachers.find(t => t.name === 'Equipe Kids')
        else if (event.teacher === 'Zuleide') teacher = teachers.find(t => t.name === 'Zuleide')
        else teacher = teachers.find(t => t.name === 'Filipe Macedo') // fallback
      }

      // Calcular horário de fim baseado no slot (adiciona 45 minutos)
      const [hours, minutes] = event.slot.split(':').map(Number)
      const startDateTime = new Date()
      startDateTime.setHours(hours, minutes, 0, 0)
      const endDateTime = new Date(startDateTime)
      endDateTime.setMinutes(endDateTime.getMinutes() + 45)

      // Preencher formulário com dados do evento
      setFormData({
        activityId: activity ? activity.id.toString() : '',
        teacherId: teacher ? teacher.id.toString() : '',
        weekDays: [event.dayIndex], // Apenas o dia do evento
        startTime: event.slot,
        endTime: `${endDateTime.getHours().toString().padStart(2, '0')}:${endDateTime.getMinutes().toString().padStart(2, '0')}`,
        startDate: '', // Não temos data específica nos eventos
        endDate: '', // Não temos data específica nos eventos
        maxCapacity: event.capacity ? event.capacity.total.toString() : ''
      })

      setSuccess('')
    }
  }

  // Salvar turma (simulação)
  const handleSave = () => {
    // Simulação de salvamento
    setSuccess('Turma salva com sucesso!')

    // Limpar formulário após salvar
    setTimeout(() => {
      handleClear()
    }, 2000)
  }

  // Limpar formulário
  const handleClear = () => {
    setFormData({
      activityId: '',
      teacherId: '',
      weekDays: [],
      startTime: '',
      endTime: '',
      startDate: '',
      endDate: '',
      maxCapacity: ''
    })
    setSuccess('')
  }

  return (
    <React.Fragment>
      <Row>
        <Col>
          <Card>
            <CardHeader className="bg-light">
              <h5 className="mb-0">Nova Turma</h5>
            </CardHeader>
            <CardBody>
              <form onSubmit={(e) => e.preventDefault()}>
                <Row className="g-3">
                  {/* Atividade e Professor */}
                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="activityId" className="form-label">
                        Atividade
                      </Label>
                      <Input
                        id="activityId"
                        type="select"
                        value={formData.activityId}
                        onChange={(e) => {
                          handleFieldChange('activityId', e.target.value)
                        }}
                      >
                        <option value="">Selecione uma atividade</option>
                        {activities.map(activity => (
                          <option key={activity.id} value={activity.id}>
                            {activity.name}
                          </option>
                        ))}
                      </Input>
                    </FormGroup>
                  </Col>

                  <Col md={6}>
                    <FormGroup>
                      <Label htmlFor="teacherId" className="form-label">
                        Professor
                      </Label>
                      <Input
                        id="teacherId"
                        type="select"
                        value={formData.teacherId}
                        onChange={(e) => {
                          handleFieldChange('teacherId', e.target.value)
                        }}
                      >
                        <option value="">Selecione um professor</option>
                        {teachers.map(teacher => (
                          <option key={teacher.id} value={teacher.id}>
                            {teacher.name} - {teacher.specialty}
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
                    Salvar Turma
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

          {/* Componente de Grade - Visualização básica */}
          <WeeklyCalendar
            weekDates={calculateWeekDates(new Date())}
            events={[]}
            activeFilter="todos"
            onFilterChange={() => {}} // Sem funcionalidade
            onPreviousWeek={() => {}}
            onNextWeek={() => {}}
            onEventSelect={handleEventSelect}
            formatDate={(date) => date.toLocaleDateString('pt-BR')}
            isToday={(date) => new Date().toDateString() === date.toDateString()}
            getEventsForSlot={(dayIndex, timeSlot) => {
              // dayIndex vem como 0-6 (domingo-sábado do WeeklyCalendar)
              // EventsData usa 1-7 onde 1=segunda, 2=terça, ..., 7=domingo
              // Precisamos mapear: 0(domingo)=7, 1(segunda)=1, 2(terça)=2, ..., 6(sábado)=6
              const eventDayIndex = dayIndex === 0 ? 7 : dayIndex
              return events.filter(event =>
                event.dayIndex === eventDayIndex && event.slot === timeSlot
              )
            }}
            getWeekRangeText={() => "Semana Atual"}
          />
        </Col>
      </Row>
    </React.Fragment>
  )
}

ClassesList.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired
}

export default connect(null, { setBreadcrumbItems })(ClassesList)
