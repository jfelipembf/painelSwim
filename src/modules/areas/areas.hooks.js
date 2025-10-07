import { useCallback, useEffect, useRef, useState } from "react"

import { subscribeAreas } from "./areas.api"

export const useAreasData = ({ academyId }) => {
  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const unsubscribeRef = useRef(null)

  const subscribe = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    setLoading(true)
    unsubscribeRef.current = subscribeAreas({
      academyId,
      onData: (items) => {
        setAreas(items)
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

  return { areas, loading, error, reload: subscribe }
}
