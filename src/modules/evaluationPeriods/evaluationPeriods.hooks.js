import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { subscribeEvaluationPeriods } from "./evaluationPeriods.api"
import { mapEvaluationPeriods } from "./evaluationPeriods.transform"
import {
  findActiveEvaluationPeriod,
  findNextEvaluationPeriod,
} from "./evaluationPeriods.domain"

export const useEvaluationPeriodsData = ({ academyId, status, limit = 20 } = {}) => {
  const [periods, setPeriods] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const unsubscribeRef = useRef(null)

  const subscribe = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    setLoading(true)
    setError(null)

    unsubscribeRef.current = subscribeEvaluationPeriods({
      academyId,
      status,
      limit,
      onData: (items) => {
        const normalized = mapEvaluationPeriods(items)
        setPeriods(normalized)
        setLoading(false)
      },
      onError: (err) => {
        setError(err)
        setLoading(false)
      },
    })
    return unsubscribeRef.current
  }, [academyId, status, limit])

  useEffect(() => {
    const unsubscribe = subscribe()
    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe()
      }
    }
  }, [subscribe])

  const activePeriod = useMemo(() => findActiveEvaluationPeriod(periods), [periods])
  const nextPeriod = useMemo(() => findNextEvaluationPeriod(periods), [periods])

  return {
    periods,
    activePeriod,
    nextPeriod,
    loading,
    error,
    reload: subscribe,
  }
}
