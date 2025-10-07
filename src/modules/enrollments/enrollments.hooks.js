import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { subscribeEnrollments } from "./enrollments.api"
import { EnrollmentStatus } from "./enrollments.types"

const chunkArray = (items, size) => {
  if (!Array.isArray(items) || items.length === 0) return []
  const chunks = []
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }
  return chunks
}

const mergeChunks = (chunkStateMap) => {
  const merged = new Map()
  chunkStateMap.forEach((list) => {
    list.forEach((item) => {
      if (item?.id) merged.set(item.id, item)
    })
  })
  return Array.from(merged.values())
}

const filterEnrollments = (items, { onlyActive }) => {
  if (!Array.isArray(items)) return []
  if (!onlyActive) return items
  return items.filter((item) => (item?.status || EnrollmentStatus.ACTIVE) === EnrollmentStatus.ACTIVE)
}

const dedupeAndSortIds = (values) => {
  if (!Array.isArray(values)) return []
  return Array.from(new Set(values.map((value) => String(value)).filter(Boolean))).sort()
}

export const useEnrollmentsData = ({
  academyId,
  clientId,
  clientIds,
  scheduleId,
  scheduleIds,
  onlyActive = false,
} = {}) => {
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const unsubscribeRef = useRef([])
  const chunkStateRef = useRef(new Map())

  const normalizedScheduleIdsKey = useMemo(() => dedupeAndSortIds(scheduleIds).join("|"), [scheduleIds])
  const normalizedScheduleIds = useMemo(
    () => (normalizedScheduleIdsKey ? normalizedScheduleIdsKey.split("|") : []),
    [normalizedScheduleIdsKey]
  )

  const normalizedClientIdsKey = useMemo(() => dedupeAndSortIds(clientIds).join("|"), [clientIds])
  const normalizedClientIds = useMemo(
    () => (normalizedClientIdsKey ? normalizedClientIdsKey.split("|") : []),
    [normalizedClientIdsKey]
  )

  const cleanup = useCallback(() => {
    unsubscribeRef.current.forEach((fn) => {
      if (typeof fn === "function") fn()
    })
    unsubscribeRef.current = []
    chunkStateRef.current.clear()
  }, [])

  const handleDataUpdate = useCallback((items, options) => {
    setEnrollments(filterEnrollments(items, { onlyActive: options.onlyActive }))
    setLoading(false)
  }, [])

  const load = useCallback(() => {
    cleanup()
    setError(null)

    const hasScheduleArray = normalizedScheduleIds.length > 0
    const hasClientArray = normalizedClientIds.length > 0
    const hasSingleFilter = Boolean(scheduleId || clientId)

    if (!hasScheduleArray && !hasClientArray && !hasSingleFilter && !academyId) {
      setEnrollments([])
      return
    }

    setLoading(true)

    if (hasScheduleArray && normalizedScheduleIds.length > 10) {
      const chunks = chunkArray(normalizedScheduleIds, 10)
      const chunkState = new Map()
      chunkStateRef.current = chunkState

      const unsubscribes = chunks.map((chunk, index) => subscribeEnrollments({
        academyId,
        scheduleIds: chunk,
        onData: (items) => {
          chunkState.set(index, items)
          const merged = mergeChunks(chunkState)
          handleDataUpdate(merged, { onlyActive })
        },
        onError: (err) => {
          setError(err)
          setLoading(false)
        },
      }))

      unsubscribeRef.current = unsubscribes
      return
    }

    const unsubscribe = subscribeEnrollments({
      academyId,
      clientId,
      clientIds: hasClientArray ? normalizedClientIds : undefined,
      scheduleId,
      scheduleIds: hasScheduleArray ? normalizedScheduleIds : undefined,
      onData: (items) => handleDataUpdate(items, { onlyActive }),
      onError: (err) => {
        setError(err)
        setLoading(false)
      },
    })

    unsubscribeRef.current = [unsubscribe]
  }, [academyId, cleanup, clientId, handleDataUpdate, normalizedClientIds, normalizedScheduleIds, onlyActive, scheduleId])

  useEffect(() => {
    load()
    return () => cleanup()
  }, [cleanup, load])

  return { enrollments, loading, error, reload: load }
}
