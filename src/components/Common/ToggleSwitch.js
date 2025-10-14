import React from "react"
import styles from "./ToggleSwitch.module.scss"

const ToggleSwitch = ({
  id,
  checked = false,
  onChange,
  disabled = false,
  className = "",
  labelLeft = "",
  labelRight = "",
}) => {
  const handleToggle = () => {
    if (disabled) return
    if (typeof onChange === "function") {
      onChange(!checked)
    }
  }

  const handleKeyDown = event => {
    if (disabled) return
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      handleToggle()
    }
  }

  return (
    <div className={`${styles.wrapper} ${className}`.trim()}>
      {labelLeft ? <span className={styles.sideLabel}>{labelLeft}</span> : null}
      <div
        id={id}
        role="switch"
        aria-checked={checked}
        tabIndex={disabled ? -1 : 0}
        className={`${styles.toggle} ${checked ? styles.on : styles.off} ${disabled ? styles.disabled : ""}`.trim()}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.track}>
          <div className={styles.thumb} />
        </div>
      </div>
      {labelRight ? <span className={styles.sideLabel}>{labelRight}</span> : null}
    </div>
  )
}

export default ToggleSwitch


