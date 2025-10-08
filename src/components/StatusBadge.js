import React from "react"
import PropTypes from "prop-types"
import { Badge } from "reactstrap"

import { STATUS, STATUS_LABELS, STATUS_BADGE_VARIANTS } from "../constants/status"

const StatusBadge = ({ status, className = "" }) => {
  const normalized = String(status || "").toLowerCase()

  let label = status || "Desconhecido"
  let variant = "light"
  let extraClasses = "text-dark"

  if (normalized === STATUS.ACTIVE || normalized === "active") {
    label = STATUS_LABELS[STATUS.ACTIVE]
    variant = STATUS_BADGE_VARIANTS[STATUS.ACTIVE]
    extraClasses = ""
  } else if (normalized === STATUS.INACTIVE || normalized === "inactive") {
    label = STATUS_LABELS[STATUS.INACTIVE]
    variant = STATUS_BADGE_VARIANTS[STATUS.INACTIVE]
    extraClasses = ""
  } else if (normalized === STATUS.PAUSED || normalized === "pending") {
    label = STATUS_LABELS[STATUS.PAUSED]
    variant = STATUS_BADGE_VARIANTS[STATUS.PAUSED]
    extraClasses = variant === "warning" ? "text-dark" : ""
  } else if (normalized === "suspenso" || normalized === "suspended") {
    label = "Suspenso"
    variant = "warning"
    extraClasses = "text-dark"
  }

  return (
    <Badge color={variant} className={`${extraClasses} ${className}`.trim()}>
      {label}
    </Badge>
  )
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  className: PropTypes.string,
}

export default StatusBadge
