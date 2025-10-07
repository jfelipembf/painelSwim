import { useCallback, useEffect, useRef, useState } from "react"

import { subscribeActivities } from "./activities.api"

export const useActivitiesData = ({ academyId }) => {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const unsubscribeRef = useRef(null)

  const subscribe = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    setLoading(true)
    unsubscribeRef.current = subscribeActivities({
      academyId,
      onData: (items) => {
        setActivities(items)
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

  return { activities, loading, error, reload: subscribe }
}
