// Dados mockados de níveis
const mockLevels = [
  {
    id: 1,
    name: "Avaliação Geral",
    description: "Escala geral de avaliação de desempenho",
    options: ["Não avaliado", "Iniciante", "Regular", "Bom", "Muito bom"],
    values: [0, 1, 2, 3, 4], // Valores numéricos correspondentes
    default: true,
    status: "ativo"
  },
  {
    id: 2,
    name: "Avaliação Técnica (0-10)",
    description: "Avaliação técnica em escala de 0 a 10",
    options: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
    values: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    default: true,
    status: "ativo"
  },
  {
    id: 3,
    name: "Avaliação de Segurança",
    description: "Níveis de conhecimento em segurança aquática",
    options: ["Básico", "Intermediário", "Avançado", "Especialista"],
    values: [1, 2, 3, 4],
    default: true,
    status: "ativo"
  },
  {
    id: 4,
    name: "Avaliação de Condicionamento (0-5)",
    description: "Avaliação do condicionamento físico em escala de 0 a 5",
    options: ["0", "1", "2", "3", "4", "5"],
    values: [0, 1, 2, 3, 4, 5],
    default: false,
    status: "ativo"
  },
  {
    id: 5,
    name: "Avaliação Qualitativa",
    description: "Avaliação qualitativa descritiva",
    options: ["Insuficiente", "Regular", "Bom", "Ótimo", "Excelente"],
    values: [1, 2, 3, 4, 5], // Valores numéricos para ordenação
    default: false,
    status: "suspenso"
  },
  {
    id: 6,
    name: "Avaliação Psicomotora",
    description: "Avaliação das habilidades psicomotoras",
    options: ["Básico", "Desenvolvido", "Avançado"],
    values: [1, 2, 3],
    default: false,
    status: "inativo"
  }
]

export default mockLevels
