// src/pages/Clients/Profile/MatriculasTab.js
import React from 'react'
import PropTypes from 'prop-types'
import {
  CardTitle,
  Table,
  Badge,
  Button,
  Spinner,
} from 'reactstrap'
import { Link } from 'react-router-dom'
import { useEnrollmentsData } from '../../../modules/enrollments'
import { STATUS, STATUS_BADGE_VARIANTS, STATUS_LABELS } from '../../../constants/status'

const MatriculasTab = ({
  clienteId,
  client = null,
  onRemoveEnrollment = () => {},
  removingEnrollmentId = null,
}) => {
  const { enrollments: matriculas, loading, error } = useEnrollmentsData({ clientId: clienteId })

  const getStatusBadge = (status) => {
    const normalized = String(status || '').toLowerCase()
    if (normalized === STATUS.ACTIVE || normalized === 'active') {
      return { text: STATUS_LABELS[STATUS.ACTIVE], color: STATUS_BADGE_VARIANTS[STATUS.ACTIVE] }
    }
    if (normalized === STATUS.INACTIVE || normalized === 'inactive') {
      return { text: STATUS_LABELS[STATUS.INACTIVE], color: STATUS_BADGE_VARIANTS[STATUS.INACTIVE] }
    }
    if (normalized === STATUS.PAUSED || normalized === 'pending') {
      return { text: STATUS_LABELS[STATUS.PAUSED], color: STATUS_BADGE_VARIANTS[STATUS.PAUSED] }
    }
    if (normalized === 'cancelada' || normalized === 'canceled') {
      return { text: 'Cancelada', color: 'danger' }
    }
    return { text: 'Desconhecido', color: 'secondary' }
  }

  const fallbackName = `#${clienteId}`
  const clientName = (client?.fullName || `${client?.firstName || ''} ${client?.lastName || ''}`.trim()) || fallbackName

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <CardTitle tag="h5" className="mb-0">
          Matrículas de {clientName}
        </CardTitle>
        <Link to={`/clients/profile/${clienteId}/matricular`} className="btn btn-primary btn-sm">
          <i className="mdi mdi-plus me-1" /> Matricular
        </Link>
      </div>

      <div className="table-responsive">
        <Table className="align-middle mb-0 table-borderless">
          <thead className="table-light">
            <tr>
              <th className="bg-transparent">Atividade</th>
              <th className="bg-transparent">Plano</th>
              <th className="bg-transparent">Status</th>
              <th className="bg-transparent">Data de Início</th>
              <th className="bg-transparent">Valor</th>
              <th className="bg-transparent text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-4">
                  <Spinner size="sm" className="me-2" /> Carregando matrículas...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-danger">
                  Não foi possível carregar as matrículas. {error.message || 'Tente novamente.'}
                </td>
              </tr>
            ) : matriculas.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center text-muted py-4">
                  Nenhuma matrícula registrada.
                </td>
              </tr>
            ) : matriculas.map(matricula => {
              const activityName = matricula.atividade
                || matricula.activityName
                || matricula.scheduleSnapshot?.activityName
                || "—"
              const planLabel = matricula.plano
                || matricula.plan
                || matricula.scheduleSnapshot?.plan
                || "—"
              const startDate = matricula.startDate
                || matricula.dataInicio
                || matricula.scheduleSnapshot?.startDate
                || null
              const startDateDisplay = startDate ? new Date(startDate).toLocaleDateString('pt-BR') : '—'
              const value = matricula.valor ?? matricula.price ?? matricula.scheduleSnapshot?.price ?? null
              const valueDisplay = value !== null && value !== '' ? `R$ ${parseFloat(value).toFixed(2)}` : '—'
              const scheduleIdentifier = matricula.scheduleId || matricula.id
              const isRemoving = matricula.id && String(removingEnrollmentId) === String(matricula.id)

              return (
              <tr key={scheduleIdentifier || activityName}>
                <td>
                  <div className="d-flex align-items-center">
                    <div className="fw-semibold">{activityName}</div>
                  </div>
                </td>
                <td>{planLabel}</td>
                <td>
                  <Badge color={getStatusBadge(matricula.status).color}>
                    {getStatusBadge(matricula.status).text}
                  </Badge>
                </td>
                <td>{startDateDisplay}</td>
                <td>{valueDisplay}</td>
                <td className="text-center">
                  <Button
                    size="sm"
                    color="link"
                    title="Remover matrícula"
                    onClick={() => onRemoveEnrollment({ enrollmentId: matricula.id, scheduleId: scheduleIdentifier })}
                    disabled={!matricula.id || isRemoving}
                  >
                    {isRemoving ? (
                      <Spinner size="sm" />
                    ) : (
                      <i className="mdi mdi-delete-outline fs-5" />
                    )}
                  </Button>
                </td>
              </tr>
            )})}
         </tbody>
       </Table>
     </div>
   </>
  )
}

MatriculasTab.propTypes = {
  clienteId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  client: PropTypes.object,
  onRemoveEnrollment: PropTypes.func,
  removingEnrollmentId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
}

export default MatriculasTab
