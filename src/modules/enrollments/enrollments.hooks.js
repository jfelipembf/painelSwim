import { useCallback, useEffect, useRef, useState } from "react"

import { subscribeEnrollments } from "./enrollments.api"

export const useEnrollmentsData = ({ academyId, clientId, scheduleId } = {}) => {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const unsubscribeRef = useRef(null)

  const load = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    setLoading(true)
    unsubscribeRef.current = subscribeEnrollments({
      academyId,
      clientId,
      scheduleId,
      onData: (items) => {
        setEnrollments(items)
        setLoading(false)
      },
      onError: (err) => {
        setError(err)
        setLoading(false)
      },
    })
  }, [academyId, clientId, scheduleId])

  useEffect(() => {
    load()
    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current()
    }
  }, [load])

  return { enrollments, loading, error, reload: load }
}
