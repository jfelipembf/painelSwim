import { useCallback, useEffect, useRef, useState } from "react"

import { subscribeToWeeklySchedule } from "./schedule.api"
import { calculateWeekDates } from "../../pages/Grade/grade.domain"

const toStartOfDay = (date) => {
  if (!date) return null
  const result = new Date(date)
  result.setHours(0, 0, 0, 0)
  return result
}

const expandEntriesToWeek = (entries, weekStart, weekEnd) => {
  const weekStartDay = toStartOfDay(weekStart)
  const weekEndDay = toStartOfDay(weekEnd)
  return entries.flatMap(entry => {
    if (entry.deletedAt) return []
    if (typeof entry.dayOfWeek !== "number") return []
    if (!entry.startTime) return []

    const startBoundary = toStartOfDay(entry.startDate || entry.createdAt || new Date())
    const endBoundary = toStartOfDay(entry.endDate || null)

    if (weekEndDay && startBoundary && weekEndDay < startBoundary) return []
    if (endBoundary && weekStartDay && weekStartDay > endBoundary) return []

    const candidate = new Date(weekStart)
    const diff = (entry.dayOfWeek - candidate.getDay() + 7) % 7
    candidate.setDate(candidate.getDate() + diff)
    candidate.setHours(0, 0, 0, 0)

    if (startBoundary && candidate < startBoundary) return []
    if (endBoundary && candidate > endBoundary) return []

    const [startHour = 0, startMinute = 0] = entry.startTime.split(":").map(Number)
    const eventStart = new Date(candidate)
    eventStart.setHours(startHour, startMinute, 0, 0)

    let displayTime = entry.startTime
    let eventEnd = null
    if (entry.endTime) {
      const [endHour = startHour, endMinute = startMinute] = entry.endTime.split(":").map(Number)
      eventEnd = new Date(candidate)
      eventEnd.setHours(endHour, endMinute, 0, 0)
      displayTime = `${entry.startTime} - ${entry.endTime}`
    }

    const dayIndex = entry.dayOfWeek === 0 ? 7 : entry.dayOfWeek

    return [{
      id: `${entry.id}-${candidate.toISOString()}`,
      scheduleId: entry.id,
      academyId: entry.academyId,
      activityId: entry.activityId,
      activityName: entry.activityName,
      activityColor: entry.activityColor,
      areaId: entry.areaId,
      areaName: entry.areaName,
      teacher: entry.teacher,
      staffId: entry.staffId,
      location: entry.location || entry.areaName,
      capacity: entry.capacity,
      slot: entry.startTime,
      time: displayTime,
      dayIndex,
      startDate: eventStart,
      endDate: eventEnd,
      accent: entry.accent,
      accentColor: entry.accentColor,
      objectives: entry.objectives,
      students: entry.students,
      activitySnapshot: entry.meta?.activitySnapshot || entry.meta?.activity || null,
      scheduleSnapshot: entry.meta || null,
      meta: entry,
    }]
  })
}

export const useScheduleData = ({ academyId, weekDate, filters, collection, selectedEventId }) => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const unsubscribeRef = useRef(null)

  const load = useCallback(() => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current()
      unsubscribeRef.current = null
    }

    const baseDate = weekDate || new Date()
    const [weekStartRaw, , , , , , weekEndRaw] = calculateWeekDates(baseDate)
    const weekStart = new Date(weekStartRaw)
    weekStart.setHours(0, 0, 0, 0)
    const weekEnd = new Date(weekEndRaw)
    weekEnd.setHours(23, 59, 59, 999)

    setLoading(true)
    unsubscribeRef.current = subscribeToWeeklySchedule({
      academyId,
      collection,
      startDate: weekStart,
      endDate: weekEnd,
      filters,
      onData: (entries) => {
        const expanded = expandEntriesToWeek(entries, weekStart, weekEnd)
          .map(event => ({
            ...event,
            isSelected: selectedEventId && event.scheduleId === selectedEventId ? true : false,
          }))
          .sort((a, b) => a.slot.localeCompare(b.slot))
        setEvents(expanded)
        setLoading(false)
      },
      onError: (err) => {
        setError(err)
        setLoading(false)
      },
    })
  }, [academyId, collection, filters, weekDate, selectedEventId])

  useEffect(() => {
    load()
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current()
      }
    }
  }, [load])

  return { events, loading, error, reload: load }
}
