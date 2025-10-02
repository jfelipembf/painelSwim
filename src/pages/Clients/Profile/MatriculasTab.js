// src/pages/Clients/Profile/MatriculasTab.js
import React from 'react'
import {
  CardTitle,
  Button,
  Table,
  Badge
} from 'reactstrap'

import { mockClients } from '../../../data/clientesData'

const MatriculasTab = ({ clienteId }) => {
  // Encontra as matrículas do cliente específico
  const cliente = mockClients.find(c => c.id === parseInt(clienteId))
  const matriculas = cliente?.matriculas || []

  const getStatusBadge = (status) => {
    const statusMap = {
      ativo: { text: 'Ativa', color: 'success' },
      inativo: { text: 'Inativa', color: 'secondary' },
      cancelada: { text: 'Cancelada', color: 'danger' },
      pendente: { text: 'Pendente', color: 'warning' }
    }
    return statusMap[status] || { text: 'Desconhecido', color: 'secondary' }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <CardTitle tag="h5" className="mb-0">
          Matrículas do Cliente #{clienteId}
        </CardTitle>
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
            {matriculas.map(matricula => (
              <tr key={matricula.id}>
                <td>
                  <div className="d-flex align-items-center">
                    <div className="fw-semibold">{matricula.atividade}</div>
                  </div>
                </td>
                <td>{matricula.plano}</td>
                <td>
                  <Badge color={getStatusBadge(matricula.status).color}>
                    {getStatusBadge(matricula.status).text}
                  </Badge>
                </td>
                <td>{new Date(matricula.dataInicio).toLocaleDateString('pt-BR')}</td>
                <td>R$ {parseFloat(matricula.valor).toFixed(2)}</td>
                <td className="text-center">
                  <Button size="sm" color="link" title="Cancelar">
                    <i className="mdi mdi-delete-outline fs-5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  )
}

export default MatriculasTab
