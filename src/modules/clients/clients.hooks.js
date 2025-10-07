import { useCallback, useEffect, useRef, useState } from "react"

import { subscribeClients } from "./clients.api"

export const useClientsData = ({ academyId }) => {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const unsubscribeRef = useRef(null)

  const subscribe = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    setLoading(true)
    unsubscribeRef.current = subscribeClients({
      academyId,
      onData: (items) => {
        setClients(items)
        setLoading(false)
      },
      onError: (err) => {
        setError(err)
        setLoading(false)
      },
    })
  }, [academyId])

  useEffect(() => {
    subscribe()
    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current()
    }
  }, [subscribe])

  return { clients, loading, error, reload: subscribe }
}
