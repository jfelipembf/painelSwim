export const ActivityStatus = {
  ACTIVE: "ativo",
  INACTIVE: "inativo",
  PENDING: "pendente",
}

export const DEFAULT_ACTIVITY = {
  name: "",
  description: "",
  status: ActivityStatus.ACTIVE,
  color: "#007bff",
  imageUrl: "",
  objectives: [],
}

export const ACTIVITIES_COLLECTION = "activities"
