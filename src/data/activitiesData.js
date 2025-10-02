// src/data/activitiesData.js

// Dados mock para atividades
export const mockActivities = [
  {
    id: 1,
    nome: "Natação Infantil",
    descricao: "Aulas de natação para crianças de 4 a 8 anos",
    cor: "#007bff",
    status: "ativo",
    objetivos: "Desenvolver coordenação motora e confiança na água",
    imagem: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=200&h=150&fit=crop&auto=format",
    dataCriacao: "2024-01-15",
    ultimoAcesso: "2024-03-20"
  },
  {
    id: 2,
    nome: "Treinamento Avançado",
    descricao: "Aulas para nadadores avançados e competição",
    cor: "#28a745",
    status: "ativo",
    objetivos: "Melhorar técnica e resistência para competições",
    imagem: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=200&h=150&fit=crop&auto=format",
    dataCriacao: "2024-02-01",
    ultimoAcesso: "2024-03-19"
  },
  {
    id: 3,
    nome: "Hidroginástica",
    descricao: "Exercícios terapêuticos na água",
    cor: "#dc3545",
    status: "inativo",
    objetivos: "Reabilitação física e fortalecimento muscular",
    imagem: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=200&h=150&fit=crop&auto=format",
    dataCriacao: "2024-01-10",
    ultimoAcesso: "2024-02-15"
  },
  {
    id: 4,
    nome: "Aqua Fitness",
    descricao: "Programa de condicionamento físico aquático",
    cor: "#ffc107",
    status: "ativo",
    objetivos: "Condicionamento cardiovascular e fortalecimento",
    imagem: "https://images.unsplash.com/photo-1530549387789-4c1017266635?w=200&h=150&fit=crop&auto=format",
    dataCriacao: "2024-02-15",
    ultimoAcesso: "2024-03-18"
  }
]

// Funções auxiliares para status
export const getStatusLabel = (status) => {
  const statusMap = {
    "ativo": "Ativo",
    "inativo": "Inativo",
    "pendente": "Pendente"
  }
  return statusMap[status] || status
}

export const getStatusClass = (status) => {
  const statusClassMap = {
    ativo: "badge bg-success",
    inativo: "badge bg-secondary",
    pendente: "badge bg-warning"
  }
  return statusClassMap[status] || "badge bg-secondary"
}
