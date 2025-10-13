import React from "react"
import { Button, Row, Col } from "reactstrap"
import styles from "./DigitalKeyboard.module.scss"

const DigitalKeyboard = ({ onKeyPress, onBackspace, onClear }) => {
  const handleKeyPress = (key) => {
    if (onKeyPress) {
      onKeyPress(key)
    }
  }

  const handleBackspace = () => {
    if (onBackspace) {
      onBackspace()
    }
  }

  const handleClear = () => {
    if (onClear) {
      onClear()
    }
  }

  const handleSpace = () => {
    if (onKeyPress) {
      onKeyPress(' ')
    }
  }

  return (
    <div className={styles.keyboard}>
      {/* Primeira linha */}
      <div className={styles.keyboardRow}>
        {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map(key => (
          <button
            key={key}
            className={styles.key}
            onClick={() => handleKeyPress(key)}
          >
            {key}
          </button>
        ))}
      </div>
      
      {/* Segunda linha */}
      <div className={styles.keyboardRow}>
        <div className={styles.spacer}></div>
        {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'].map(key => (
          <button
            key={key}
            className={styles.key}
            onClick={() => handleKeyPress(key)}
          >
            {key}
          </button>
        ))}
        <div className={styles.spacer}></div>
      </div>
      
      {/* Terceira linha */}
      <div className={styles.keyboardRow}>
        <button
          className={`${styles.key} ${styles.actionKey}`}
          onClick={handleClear}
        >
          <i className="mdi mdi-close-circle" />
        </button>
        {['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map(key => (
          <button
            key={key}
            className={styles.key}
            onClick={() => handleKeyPress(key)}
          >
            {key}
          </button>
        ))}
        <button
          className={`${styles.key} ${styles.actionKey}`}
          onClick={handleBackspace}
        >
          <i className="mdi mdi-backspace" />
        </button>
      </div>
      
      {/* Quarta linha - Espaço */}
      <div className={styles.keyboardRow}>
        <button
          className={`${styles.key} ${styles.spaceKey}`}
          onClick={handleSpace}
        >
          ESPAÇO
        </button>
      </div>
    </div>
  )
}

export default DigitalKeyboard

