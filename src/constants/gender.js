export const GENDERS = {
  MALE: "masculino",
  FEMALE: "feminino",
  OTHER: "outro",
}

export const GENDER_LABELS = {
  [GENDERS.MALE]: "Masculino",
  [GENDERS.FEMALE]: "Feminino",
  [GENDERS.OTHER]: "Outro",
}

export const GENDER_OPTIONS = Object.entries(GENDER_LABELS).map(([value, label]) => ({
  value,
  label,
}))
