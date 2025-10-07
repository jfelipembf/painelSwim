export const ScheduleCollection = {
  CLASSES: "classes",
  LESSONS: "lessons",
  SESSIONS: "sessions",
}

export const WeekFilter = {
  ALL: "todos",
  MORNING: "manha",
  AFTERNOON: "tarde",
  EVENING: "noite",
}

export const DEFAULT_SCHEDULE_CONFIG = {
  collection: ScheduleCollection.SESSIONS,
  weekFilter: WeekFilter.ALL,
  academyId: null,
}
