import React from "react"
import PropTypes from "prop-types"
import { Badge } from "reactstrap"

// Componente reutilizável para badges de status
const StatusBadge = ({ status, className = "" }) => {
  const getStatusConfig = (status) => {
    switch (status?.toLowerCase()) {
      case "ativo":
        return {
          label: "Ativo",
          className: "badge bg-success"
        }
      case "inativo":
        return {
          label: "Inativo",
          className: "badge bg-secondary"
        }
      case "pendente":
        return {
          label: "Pendente",
          className: "badge bg-warning text-dark"
        }
      case "suspenso":
        return {
          label: "Suspenso",
          className: "badge bg-warning text-dark"
        }
      default:
        return {
          label: status || "Desconhecido",
          className: "badge bg-light text-dark"
        }
    }
  }

  const config = getStatusConfig(status)

  return (
    <Badge className={`${config.className} ${className}`}>
      {config.label}
    </Badge>
  )
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  className: PropTypes.string
}

export default StatusBadge
