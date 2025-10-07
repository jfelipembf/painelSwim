import { useCallback, useEffect, useRef, useState } from "react"

import { subscribeStaff } from "./staff.api"

export const useStaffData = ({ academyId }) => {
  const [staff, setStaff] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const unsubscribeRef = useRef(null)

  const subscribe = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    setLoading(true)
    unsubscribeRef.current = subscribeStaff({
      academyId,
      onData: (items) => {
        setStaff(items)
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

  return { staff, loading, error, reload: subscribe }
}
