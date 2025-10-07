import React, { useMemo, useState } from "react"
import PropTypes from "prop-types"
import { connect } from "react-redux"
import { useParams, useNavigate } from "react-router-dom"
import { Button, Alert, Spinner } from "reactstrap"
import { toast } from "react-toastify"

import WeeklyCalendar from "../../../components/WeeklyCalendar"
import { useClients } from "../../../contexts"
import { setBreadcrumbItems } from "../../../store/actions"
import { useBreadcrumbs } from "../../../hooks"

const EnrollmentCalendar = ({ setBreadcrumbItems }) => {
  document.title = "Matricular Cliente | Painel Swim"

  const { id } = useParams()
  const navigate = useNavigate()
  const { clients, loading, error, enrollClient } = useClients()
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [confirming, setConfirming] = useState(false)

  useBreadcrumbs(setBreadcrumbItems, "Matricular Cliente", "Clientes")

  const client = useMemo(
    () => clients.find((item) => String(item.id) === String(id)),
    [clients, id]
  )

  const handleBack = () => navigate(`/clients/profile/${id}`)

  const handleConfirm = async () => {
    if (!selectedEvent) return
    try {
      setConfirming(true)
      const scheduleId = selectedEvent.scheduleId || selectedEvent.id
      await enrollClient({
        clientId: id,
        enrollment: {
          scheduleId,
          activityId: selectedEvent.activityId,
          activityName: selectedEvent.activityName,
          atividade: selectedEvent.activityName,
          time: selectedEvent.time || selectedEvent.startTime || "",
          dayOfWeek: selectedEvent.dayOfWeek ?? null,
          startTime: selectedEvent.startTime || "",
          endTime: selectedEvent.endTime || "",
          dataInicio: selectedEvent.startDate instanceof Date
            ? selectedEvent.startDate.toISOString()
            : selectedEvent.startDate || null,
          startDate: selectedEvent.startDate instanceof Date
            ? selectedEvent.startDate.toISOString()
            : selectedEvent.startDate || null,
          valor: selectedEvent.valor || selectedEvent.price || null,
          plano: selectedEvent.plano || selectedEvent.plan || "",
        },
      })
      navigate(`/clients/profile/${id}`)
    } catch (error) {
      const message = error?.message || "Não foi possível realizar a matrícula."
      toast.error(message)
    } finally {
      setConfirming(false)
    }
  }

  const selectedName = selectedEvent?.activityName || "Turma"
  const selectedTime = selectedEvent?.time || ""
  const selectedEventId = selectedEvent?.scheduleId || selectedEvent?.id || null
  const enrolledScheduleIds = useMemo(() => {
    const list = client?.enrollments || client?.meta?.matriculas || []
    if (!Array.isArray(list)) return []
    return list.map((item) => item.scheduleId || item.id).filter(Boolean)
  }, [client])

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner size="sm" className="me-2" /> Carregando cliente...
      </div>
    )
  }

  if (error) {
    return (
      <Alert color="danger" fade={false}>
        Não foi possível carregar os dados do cliente. {error.message || "Tente novamente."}
      </Alert>
    )
  }

  if (!client) {
    return (
      <Alert color="warning" fade={false}>
        Cliente não encontrado.
      </Alert>
    )
  }

  return (
    <React.Fragment>
      <div className="management-toolbar mb-4">
        <div>
          <h4 className="mb-1">Matricular {client.fullName || client.firstName || "Cliente"}</h4>
          <p className="text-muted mb-0">
            Selecione uma turma no calendário abaixo para confirmar a matrícula.
          </p>
        </div>
        <div className="toolbar-actions">
          <Button color="light" onClick={handleBack}>
            <i className="mdi mdi-arrow-left me-1" /> Voltar
          </Button>
          <Button
            color="primary"
            onClick={handleConfirm}
            disabled={!selectedEvent || confirming}
          >
            {confirming ? <Spinner size="sm" className="me-2" /> : null}
            Confirmar matrícula
          </Button>
        </div>
      </div>

      <WeeklyCalendar
        onEventSelect={(event) => setSelectedEvent(event.meta || event)}
        selectedEventId={selectedEventId}
        selectedEventIds={enrolledScheduleIds}
      />

      <div className="mt-4">
        {selectedEvent ? (
          <Alert color="success" fade={false}>
            <strong>Turma selecionada:</strong> {selectedName}
            {selectedTime ? ` • ${selectedTime}` : ""}
          </Alert>
        ) : (
          <Alert color="info" fade={false}>
            Clique em um evento no calendário para selecionar a turma desejada.
          </Alert>
        )}
      </div>
    </React.Fragment>
  )
}

EnrollmentCalendar.propTypes = {
  setBreadcrumbItems: PropTypes.func.isRequired,
}

export default connect(null, { setBreadcrumbItems })(EnrollmentCalendar)
