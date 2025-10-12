import { ENROLLMENT_STATUS, ENROLLMENT_ORIGIN } from "../../constants/activityStatus"

export const CLASS_ENROLLMENT_COLLECTION = "classEnrollments"

// Matrícula de aluno em sessão (baseado no modelo EVO - Enrollment)
export const CLASS_ENROLLMENT_DEFAULT = {
  id: null,
  idSession: null,              // Referência à sessão (classSessions)
  idConfiguration: null,        // Referência à turma (adminClasses)
  idMember: null,               // ID do aluno
  idProspect: null,             // ID do prospect (se aplicável)
  idEmployee: null,             // ID do colaborador (se aplicável)
  slotNumber: null,             // Número da vaga (se aplicável)
  enrollmentDate: "",           // Data da matrícula
  status: ENROLLMENT_STATUS.ACTIVE, // Status da matrícula
  origin: ENROLLMENT_ORIGIN.RECEPTION_SINGLE, // Origem da matrícula
  justifiedAbsence: false,      // Falta justificada
  exclusive: false,             // Vaga exclusiva
  replacement: false,           // Reposição
  suspended: false,             // Suspenso
  removed: false,               // Removido
  notes: "",                    // Observações
  active: true,
}

export const CLASS_ENROLLMENT_TABLE_COLUMNS = [
  { key: "member", label: "Aluno" },
  { key: "session", label: "Sessão" },
  { key: "enrollmentDate", label: "Data Matrícula" },
  { key: "status", label: "Status" },
  { key: "origin", label: "Origem" },
]
