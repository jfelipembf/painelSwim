import { useCallback, useEffect, useRef, useState } from "react"

import { subscribeTasks } from "./tasks.api"

export const useTasksData = ({ academyId }) => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const unsubscribeRef = useRef(null)

  const subscribe = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    setLoading(true)
    unsubscribeRef.current = subscribeTasks({
      academyId,
      onData: (items) => {
        setTasks(items)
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

  return { tasks, loading, error, reload: subscribe }
}
