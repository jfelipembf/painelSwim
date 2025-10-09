/**
 * Import function triggers from their respective submodules:
 *
 * const {onCall} = require("firebase-functions/v2/https");
 * const {onDocumentWritten} = require("firebase-functions/v2/firestore");
 *
 * See a full list of supported triggers at https://firebase.google.com/docs/functions
 */

const { setGlobalOptions } = require("firebase-functions/v2/options")
const { onSchedule } = require("firebase-functions/v2/scheduler")
const { onRequest } = require("firebase-functions/v2/https")
const { onDocumentWritten } = require("firebase-functions/v2/firestore")
const logger = require("firebase-functions/logger")
const admin = require("firebase-admin")

const {
  DAILY_RECEPTION_TASK_TIMEZONE,
  buildReceptionTasksForStaff,
  formatReceptionTaskDateKey,
} = require("./receptionTasks")

const STAFF_COLLECTION = "staff"
const TASKS_COLLECTION = "tasks"
const RECEPTIONIST_ROLE = "Recepcionista"
const ACTIVE_STATUS = "ativo"
const TASK_POINTS_COLLECTION = "taskPoints"

if (!admin.apps.length) {
  admin.initializeApp()
}

setGlobalOptions({ maxInstances: 10 })

const FieldValue = admin.firestore.FieldValue

const toDate = (value) => {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value.toDate === "function") return value.toDate()
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const toTimezoneDate = (date = new Date(), timezone = DAILY_RECEPTION_TASK_TIMEZONE) => {
  const base = date instanceof Date ? date : new Date(date)
  return new Date(base.toLocaleString("en-US", { timeZone: timezone }))
}

const getDayBounds = (date = new Date(), timezone = DAILY_RECEPTION_TASK_TIMEZONE) => {
  const start = toTimezoneDate(date, timezone)
  start.setHours(0, 0, 0, 0)
  const end = toTimezoneDate(date, timezone)
  end.setHours(23, 59, 59, 999)

  return {
    start: admin.firestore.Timestamp.fromDate(start),
    end: admin.firestore.Timestamp.fromDate(end),
  }
}

const isBusinessDay = (date = new Date(), timezone = DAILY_RECEPTION_TASK_TIMEZONE) => {
  const zoned = toTimezoneDate(date, timezone)
  const weekday = zoned.getDay()
  return weekday >= 1 && weekday <= 5
}

const getMonthKey = (value) => {
  const date = toDate(value) || new Date()
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  return `${year}-${month}`
}

const asNumber = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const collectCollaborators = (data = {}) => {
  const collaborators = new Map()

  if (data.responsibleId) {
    collaborators.set(data.responsibleId, data.responsibleName || null)
  }

  if (Array.isArray(data.assignedUsers)) {
    data.assignedUsers.forEach((user) => {
      if (!user?.id) return
      collaborators.set(user.id, user.name || user.displayName || null)
    })
  } else if (Array.isArray(data.assignedUserIds)) {
    data.assignedUserIds.forEach((id) => {
      if (!id) return
      collaborators.set(id, null)
    })
  }

  return collaborators
}

const buildPointsState = (data) => {
  if (!data) return {}

  const collaborators = collectCollaborators(data)
  if (!collaborators.size) return {}

  const referenceDate = data.completedAt || data.updatedAt || data.dueDate || data.startDate || data.createdAt
  const monthKey = getMonthKey(referenceDate)

  const reward = data.status === "completed" ? asNumber(data.pointsReward) : 0
  const penalty = data.penaltyApplied ? asNumber(data.pointsPenalty) : 0

  const academyId = data.academyId || null

  const result = {}

  collaborators.forEach((name, collaboratorId) => {
    if (!collaboratorId) return
    const key = `${collaboratorId}|${monthKey}`
    result[key] = {
      collaboratorId,
      collaboratorName: name,
      academyId,
      monthKey,
      reward,
      penalty,
    }
  })

  return result
}

exports.aggregateTaskPoints = onDocumentWritten(`${TASKS_COLLECTION}/{taskId}`, async (event) => {
  const beforeData = event.data?.before?.data() || null
  const afterData = event.data?.after?.data() || null

  const beforeState = buildPointsState(beforeData)
  const afterState = buildPointsState(afterData)

  const keys = new Set([...Object.keys(beforeState), ...Object.keys(afterState)])

  if (!keys.size) {
    return
  }

  const db = admin.firestore()
  const batch = db.batch()

  keys.forEach((key) => {
    const beforeSnapshot = beforeState[key] || null
    const afterSnapshot = afterState[key] || null

    const rewardBefore = beforeSnapshot ? beforeSnapshot.reward : 0
    const penaltyBefore = beforeSnapshot ? beforeSnapshot.penalty : 0
    const rewardAfter = afterSnapshot ? afterSnapshot.reward : 0
    const penaltyAfter = afterSnapshot ? afterSnapshot.penalty : 0

    const rewardDelta = rewardAfter - rewardBefore
    const penaltyDelta = penaltyAfter - penaltyBefore

    if (rewardDelta === 0 && penaltyDelta === 0) {
      return
    }

    const baseSnapshot = afterSnapshot || beforeSnapshot
    if (!baseSnapshot || !baseSnapshot.collaboratorId) {
      return
    }

    const docId = `${baseSnapshot.academyId || "default"}_${baseSnapshot.collaboratorId}`
    const docRef = db.collection(TASK_POINTS_COLLECTION).doc(docId)

    const updateData = {
      academyId: baseSnapshot.academyId || null,
      collaboratorId: baseSnapshot.collaboratorId,
      collaboratorName: baseSnapshot.collaboratorName || null,
      updatedAt: FieldValue.serverTimestamp(),
    }

    updateData[`monthly.${baseSnapshot.monthKey}.completedPoints`] = FieldValue.increment(rewardDelta)
    updateData[`monthly.${baseSnapshot.monthKey}.penaltyPoints`] = FieldValue.increment(penaltyDelta)

    batch.set(docRef, updateData, { merge: true })
  })

  await batch.commit()
})

exports.markTasksAsDelayed = onSchedule(
  {
    schedule: "0 22 * * 1-5",
    timeZone: DAILY_RECEPTION_TASK_TIMEZONE,
    retryCount: 0,
  },
  async () => {
    const db = admin.firestore()
    const now = new Date()

    if (!isBusinessDay(now, DAILY_RECEPTION_TASK_TIMEZONE)) {
      logger.info("markTasksAsDelayed: skipping non-business day", {
        date: toTimezoneDate(now, DAILY_RECEPTION_TASK_TIMEZONE).toISOString(),
      })
      return
    }

    const { start, end } = getDayBounds(now, DAILY_RECEPTION_TASK_TIMEZONE)

    const query = db
      .collection(TASKS_COLLECTION)
      .where("dueDate", "<=", end)
      .where("status", "in", ["open", "in_progress"])
      .orderBy("dueDate", "asc")

    const snapshot = await query.get()

    if (snapshot.empty) {
      logger.info("markTasksAsDelayed: no tasks to update", {
        date: start.toDate().toISOString().slice(0, 10),
        query: {
          dueDateLte: end.toDate().toISOString(),
          status: ["open", "in_progress"],
        },
      })
      return
    }

    const batches = []
    let currentBatch = db.batch()
    let operations = 0

    let updated = 0
    let skipped = 0

    snapshot.docs.forEach((docSnapshot) => {
      const data = docSnapshot.data()
      if (!data) {
        skipped += 1
        return
      }

      if (data.status === "delayed" || data.status === "completed" || data.status === "canceled") {
        skipped += 1
        return
      }

      if (!data.dueDate) {
        skipped += 1
        return
      }

      const dueDate = toDate(data.dueDate)
      if (!dueDate || dueDate > end.toDate()) {
        skipped += 1
        return
      }

      const payload = {
        status: "delayed",
        statusUpdatedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      }

      logger.debug("markTasksAsDelayed: updating task", {
        taskId: docSnapshot.id,
        dueDate: dueDate.toISOString(),
        previousStatus: data.status,
      })

      currentBatch.update(docSnapshot.ref, payload)

      updated += 1
      operations += 1

      if (operations >= 450) {
        batches.push(currentBatch)
        currentBatch = db.batch()
        operations = 0
      }
    })

    if (operations > 0) {
      batches.push(currentBatch)
    }

    await Promise.all(batches.map((batch) => batch.commit()))

    logger.info("markTasksAsDelayed: status updated", {
      date: start.toDate().toISOString().slice(0, 10),
      updated,
      skipped,
      totalChecked: snapshot.size,
    })
  }
)

exports.applyDailyTaskPenalties = onSchedule(
  {
    schedule: "0 22 * * 1-5",
    timeZone: DAILY_RECEPTION_TASK_TIMEZONE,
    retryCount: 0,
  },
  async () => {
    const db = admin.firestore()
    const now = new Date()

    if (!isBusinessDay(now, DAILY_RECEPTION_TASK_TIMEZONE)) {
      logger.info("applyDailyTaskPenalties: skipping non-business day", {
        date: toTimezoneDate(now, DAILY_RECEPTION_TASK_TIMEZONE).toISOString(),
      })
      return
    }

    const { start, end } = getDayBounds(now, DAILY_RECEPTION_TASK_TIMEZONE)

    const query = db
      .collection(TASKS_COLLECTION)
      .where("dueDate", "<=", end)
      .where("status", "in", ["open", "in_progress", "delayed"])
      .orderBy("dueDate", "asc")

    const snapshot = await query.get()

    if (snapshot.empty) {
      logger.info("applyDailyTaskPenalties: no tasks found for penalty application", {
        date: start.toDate().toISOString().slice(0, 10),
        query: {
          dueDateLte: end.toDate().toISOString(),
          status: ["open", "in_progress", "delayed"],
        },
      })
      return
    }

    const batches = []
    let currentBatch = db.batch()
    let operations = 0

    let penalized = 0
    let skipped = 0

    snapshot.docs.forEach((docSnapshot) => {
      const data = docSnapshot.data()

      if (!data) {
        skipped += 1
        return
      }

      if (data.penaltyApplied) {
        skipped += 1
        return
      }

      const penalty = asNumber(data.pointsPenalty)
      if (!penalty) {
        skipped += 1
        return
      }

      if (!data.dueDate) {
        skipped += 1
        return
      }

      const dueDate = toDate(data.dueDate)
      if (!dueDate || dueDate > end.toDate()) {
        skipped += 1
        return
      }

      const updateData = {
        penaltyApplied: true,
        penaltyAppliedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      }

      logger.debug("applyDailyTaskPenalties: applying penalty", {
        taskId: docSnapshot.id,
        dueDate: dueDate.toISOString(),
        penalty,
        previousStatus: data.status,
      })

      currentBatch.update(docSnapshot.ref, updateData)
      penalized += 1
      operations += 1

      if (operations >= 450) {
        batches.push(currentBatch)
        currentBatch = db.batch()
        operations = 0
      }
    })

    if (operations > 0) {
      batches.push(currentBatch)
    }

    await Promise.all(batches.map((batch) => batch.commit()))

    logger.info("applyDailyTaskPenalties: penalties applied", {
      date: start.toDate().toISOString().slice(0, 10),
      penalized,
      skipped,
      totalChecked: snapshot.size,
    })
  }
)

const filterEligibleReceptionStaff = (docs = []) =>
  docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((staff) => {
      if (!staff) return false
      if (staff.deletedAt) return false
      if (staff.status && String(staff.status).toLowerCase() !== ACTIVE_STATUS) return false
      if (staff.role && staff.role.toLowerCase() !== RECEPTIONIST_ROLE.toLowerCase()) return false
      return true
    })

const createReceptionTasksForDate = async ({ date = new Date(), dryRun = false } = {}) => {
  const db = admin.firestore()

  const staffSnapshot = await db
    .collection(STAFF_COLLECTION)
    .where("role", "==", RECEPTIONIST_ROLE)
    .get()

  const eligibleStaff = filterEligibleReceptionStaff(staffSnapshot.docs)

  const dateKey = formatReceptionTaskDateKey(date, DAILY_RECEPTION_TASK_TIMEZONE)

  const summary = {
    date: dateKey,
    timezone: DAILY_RECEPTION_TASK_TIMEZONE,
    dryRun,
    staffFound: staffSnapshot.size,
    staffEligible: eligibleStaff.length,
    tasksCreated: 0,
    tasksSkipped: 0,
  }

  for (const staff of eligibleStaff) {
    const tasks = buildReceptionTasksForStaff({ staff, baseDate: date, timezone: DAILY_RECEPTION_TASK_TIMEZONE })
    for (const task of tasks) {
      if (!task.dailyKey) {
        summary.tasksSkipped += 1
        continue
      }

      const taskRef = db.collection(TASKS_COLLECTION).doc(task.dailyKey)
      const existing = await taskRef.get()

      if (existing.exists) {
        summary.tasksSkipped += 1
        continue
      }

      if (!dryRun) {
        await taskRef.set({
          ...task,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          deletedAt: null,
        })
      }

      summary.tasksCreated += 1
    }
  }

  logger.info("Reception tasks processed", summary)
  return summary
}

exports.createReceptionDailyTasks = onSchedule(
  {
    schedule: "0 6 * * *",
    timeZone: DAILY_RECEPTION_TASK_TIMEZONE,
  },
  async () => {
    await createReceptionTasksForDate({ date: new Date(), dryRun: false })
  }
)

exports.createReceptionDailyTasksManual = onRequest(
  { timeoutSeconds: 540, memory: "512MiB" },
  async (req, res) => {
    try {
      const dateParam = req.query.date || req.body?.date
      const dryRunParam = req.query.dryRun || req.body?.dryRun

      const date = dateParam ? new Date(dateParam) : new Date()
      const dryRun = String(dryRunParam).toLowerCase() === "true"

      if (Number.isNaN(date.getTime())) {
        throw new Error("Data inválida fornecida. Utilize um formato compatível com Date.")
      }

      const summary = await createReceptionTasksForDate({ date, dryRun })
      res.status(200).json({ success: true, summary })
    } catch (error) {
      logger.error("Failed to create reception tasks", error)
      res.status(500).json({ success: false, error: error.message })
    }
  }
)
