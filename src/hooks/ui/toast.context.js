import React, { createContext, useCallback, useContext, useMemo, useState } from "react"
import { createPortal } from "react-dom"

const ToastContext = createContext(null)

const DEFAULT_OPTIONS = {
  status: "info",
  duration: 4000,
}

const TOAST_CONTAINER_ID = "global-toast-root"

const ensureContainer = () => {
  let container = document.getElementById(TOAST_CONTAINER_ID)
  if (!container) {
    container = document.createElement("div")
    container.id = TOAST_CONTAINER_ID
    document.body.appendChild(container)
  }
  return container
}

const ToastViewport = ({ toast, onDismiss }) => {
  if (!toast) return null

  const { message, status } = toast

  return createPortal(
    <div className={`toast-container position-fixed top-0 end-0 p-3`} style={{ zIndex: 1080 }}>
      <div className={`toast show align-items-center text-bg-${status}`} role="alert">
        <div className="d-flex">
          <div className="toast-body">{message}</div>
          <button
            type="button"
            className="btn-close btn-close-white me-2 m-auto"
            aria-label="Close"
            onClick={onDismiss}
          />
        </div>
      </div>
    </div>,
    ensureContainer()
  )
}

const ToastProviderComponent = ({ children }) => {
  const [currentToast, setCurrentToast] = useState(null)
  const [timerId, setTimerId] = useState(null)

  const clearTimer = useCallback(() => {
    if (timerId) {
      clearTimeout(timerId)
      setTimerId(null)
    }
  }, [timerId])

  const dismiss = useCallback(() => {
    clearTimer()
    setCurrentToast(null)
  }, [clearTimer])

  const show = useCallback(
    (message, options = {}) => {
      clearTimer()

      const toast = {
        ...DEFAULT_OPTIONS,
        ...options,
        message,
      }

      setCurrentToast(toast)

      if (toast.duration && toast.duration > 0) {
        const timeout = setTimeout(() => {
          setCurrentToast(null)
          setTimerId(null)
        }, toast.duration)

        setTimerId(timeout)
      }
    },
    [clearTimer]
  )

  const showSuccess = useCallback(
    (message, options = {}) => show(message, { ...options, status: "success" }),
    [show]
  )

  const showError = useCallback(
    (message, options = {}) => show(message, { ...options, status: "danger", duration: options.duration ?? 6000 }),
    [show]
  )

  const showInfo = useCallback(
    (message, options = {}) => show(message, { ...options, status: "info" }),
    [show]
  )

  const showWarning = useCallback(
    (message, options = {}) => show(message, { ...options, status: "warning", duration: options.duration ?? 5000 }),
    [show]
  )

  const value = useMemo(
    () => ({
      show,
      showSuccess,
      showError,
      showInfo,
      showWarning,
      dismiss,
    }),
    [dismiss, show, showError, showInfo, showSuccess, showWarning]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toast={currentToast} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

export const ToastProvider = ToastProviderComponent

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider")
  }
  return context
}
