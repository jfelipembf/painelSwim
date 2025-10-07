import { createContext, useContext, useEffect, useMemo, useCallback } from "react"

import { useScheduleData } from "../../modules/schedule/schedule.hooks"
import { DEFAULT_SCHEDULE_CONFIG } from "../../modules/schedule/schedule.types"
import { useGrade } from "../../hooks/useGrade"
import { useAuth } from "../auth/AuthContext"
import { getAcademyId } from "../utils/getAcademyId"
import {
  createScheduleItem,
  updateScheduleItem,
  deleteScheduleItem,
} from "../../modules/schedule"

const mergeConfig = (overrides) => ({
  ...DEFAULT_SCHEDULE_CONFIG,
  ...overrides,
})

const ScheduleContext = createContext(null)

export const ScheduleProvider = ({ children, config }) => {
  const { user } = useAuth()
  const { collection, weekFilter, academyId: configAcademyId } = mergeConfig(config)

  const grade = useGrade({ initialFilter: weekFilter })
  const { setEventSource, selectedEvent, ...gradeRest } = grade

  const academyId = getAcademyId({ config: { academyId: configAcademyId }, user })
  const filters = useMemo(() => ({}), [])

  const selectedEventId = selectedEvent?.meta?.id || selectedEvent?.meta?.scheduleId || selectedEvent?.scheduleId || selectedEvent?.id || null

  const scheduleData = useScheduleData({
    academyId,
    weekDate: gradeRest.currentDate,
    filters,
    collection,
    selectedEventId,
  })

  useEffect(() => {
    if (typeof setEventSource === "function") {
      setEventSource(scheduleData.events || [])
    }
  }, [scheduleData.events, setEventSource])

  const createEntry = useCallback(async (payload) => {
    return createScheduleItem({ academyId, collection, data: payload })
  }, [academyId, collection])

  const updateEntry = useCallback((id, payload) => updateScheduleItem({ id, data: payload }), [])
  const deleteEntry = useCallback((id) => deleteScheduleItem(id), [])

  const value = useMemo(() => ({
    ...gradeRest,
    selectedEvent,
    events: scheduleData.events,
    scheduleLoading: scheduleData.loading,
    scheduleError: scheduleData.error,
    reloadSchedule: scheduleData.reload,
    createClass: createEntry,
    updateClass: updateEntry,
    deleteClass: deleteEntry,
  }), [gradeRest, scheduleData, selectedEvent, createEntry, updateEntry, deleteEntry])

  return (
    <ScheduleContext.Provider value={value}>
      {children}
    </ScheduleContext.Provider>
  )
}

export const useSchedule = () => {
  const context = useContext(ScheduleContext)
  if (!context) {
    throw new Error("useSchedule must be used within a ScheduleProvider")
  }
  return context
}

export default ScheduleContext
