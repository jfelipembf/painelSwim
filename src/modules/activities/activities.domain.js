import {
  ACTIVITY_DEFAULT,
  OBJECTIVE_DEFAULT,
  TOPIC_DEFAULT,
  ACTIVITY_STATUS_LABELS,
} from "./activities.types"

const sanitize = value => (value ?? "").toString().trim()
const toDate = value => (value ? new Date(value) : null)

export const mapObjective = objective => ({
  ...OBJECTIVE_DEFAULT,
  id: objective?.id || null,
  name: sanitize(objective?.name),
  description: sanitize(objective?.description),
  order: objective?.order ?? 0,
  topics: (objective?.topics || []).map(mapTopic),
})

export const mapTopic = topic => ({
  ...TOPIC_DEFAULT,
  id: topic?.id || null,
  name: sanitize(topic?.name),
  description: sanitize(topic?.description),
  order: topic?.order ?? 0,
  idObjective: topic?.idObjective || null,
})

export const mapActivity = record => {
  if (!record) return { ...ACTIVITY_DEFAULT }

  return {
    ...ACTIVITY_DEFAULT,
    id: record.id || record.idActivity || null,
    idActivity: record.idActivity || record.id || null,
    photo: record.photo || "",
    name: sanitize(record.name),
    color: sanitize(record.color),
    totalRecords: record.totalRecords ?? 0,
    inactive: Boolean(record.inactive),
    description: sanitize(record.description),
    idBranch: record.idBranch || null,
    objectives: (record.objectives || []).map(mapObjective),
  }
}

export const buildActivityPayload = values => {
  const { id, idActivity, ...rest } = values

  return {
    ...rest,
    name: sanitize(values.name),
    description: sanitize(values.description),
    color: sanitize(values.color),
    inactive: Boolean(values.inactive),
    totalRecords: values.totalRecords ?? 0,
    idBranch: values.idBranch || null,
    objectives: (values.objectives || []).map(obj => ({
      id: obj.id || null,
      name: sanitize(obj.name),
      description: sanitize(obj.description),
      order: obj.order ?? 0,
      topics: (obj.topics || []).map(topic => ({
        id: topic.id || null,
        name: sanitize(topic.name),
        description: sanitize(topic.description),
        order: topic.order ?? 0,
        idObjective: obj.id || null,
      })),
    })),
  }
}

export const getActivityStatusLabel = status => {
  return ACTIVITY_STATUS_LABELS[status] || "Desconhecido"
}
