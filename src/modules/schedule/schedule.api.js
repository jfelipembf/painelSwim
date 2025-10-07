import {
  listenScheduleWeek,
  createScheduleItem,
  updateScheduleItem,
  deleteScheduleItem,
} from "./schedule.firebase"

export const subscribeToWeeklySchedule = (params) => {
  const { onData, onError } = params
  return listenScheduleWeek({ ...params, onData, onError })
}

export { createScheduleItem, updateScheduleItem, deleteScheduleItem }
