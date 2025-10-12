import { ACTIVITY_STATUS } from "../../constants/activityStatus"

export const CLASS_SESSION_COLLECTION = "classSessions"

// Sessão de aula (baseado no modelo EVO - Activity Session)
export const CLASS_SESSION_DEFAULT = {
  id: null,
  idConfiguration: null,        // Referência à turma (adminClasses)
  idActivity: null,             // Atividade
  idArea: null,                 // Área
  idInstructor: null,           // Professor
  activityDate: "",             // Data específica da aula (YYYY-MM-DD)
  startTime: "",                // HH:mm
  endTime: "",                  // HH:mm
  capacity: 0,                  // Capacidade máxima
  ocupation: 0,                 // Vagas ocupadas
  status: ACTIVITY_STATUS.AVAILABLE, // Status da sessão
  allowChoosingSpot: false,     // Permite escolher vaga específica
  confirmed: false,             // Aula confirmada
  cancelled: false,             // Aula cancelada
  cancelReason: "",             // Motivo do cancelamento
  notes: "",                    // Observações
  active: true,
}

export const CLASS_SESSION_TABLE_COLUMNS = [
  { key: "date", label: "Data" },
  { key: "activity", label: "Atividade" },
  { key: "instructor", label: "Professor" },
  { key: "time", label: "Horário" },
  { key: "ocupation", label: "Ocupação" },
  { key: "status", label: "Status" },
]
