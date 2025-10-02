// src/data/clientesData.js
// Arquivo consolidado com todos os dados de clientes do Painel Swim

// Função auxiliar para calcular automaticamente as notas de uma avaliação
export const calcularAvaliacao = (topicos) => {
  const notaTotal = topicos.reduce((total, topico) => total + topico.nota, 0)
  const notaMaxima = topicos.reduce((total, topico) => total + topico.maxNota, 0)
  const aprovado = topicos.every(topico => topico.nota >= 3) // nota mínima para aprovação

  return {
    notaTotal,
    notaMaxima,
    status: aprovado ? "aprovado" : "reprovado"
  }
}

// Dados completos dos clientes - estrutura organizada
export const mockClients = [
  {
    id: 1,
    nome: "João",
    sobrenome: "Silva",
    email: "joao.silva@email.com",
    dataNascimento: "1985-03-15",
    status: "ativo",
    atividade: "Natação Adulto",
    telefone: "(11) 99999-9999",
    foto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
    dataCadastro: "2024-01-10",
    ultimoAcesso: "2024-03-20",
    imagem: "https://via.placeholder.com/60x60?text=Cliente+1",

    // Endereço
    endereco: {
      cep: "01234-567",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Centro",
      rua: "Rua das Flores",
      numero: "123"
    },

    // Responsável
    responsavel: {
      nome: "Maria Silva",
      telefone: "(11) 8888-8888"
    },

    // Informações de saúde
    informacoesSaude: "Cliente apresenta boa condição física geral. Não há restrições médicas conhecidas.",

    // Matrículas
    matriculas: [
      {
        id: 1,
        atividade: "Natação Adulto - Iniciante",
        plano: "Mensal",
        status: "ativo",
        dataInicio: "2024-01-15",
        dataFim: "2024-04-15",
        valor: "R$ 150,00",
        frequencia: "3x por semana",
        horario: "Seg/Qua/Sex - 19:00 às 20:00",
        instrutor: "Maria Silva"
      },
      {
        id: 2,
        atividade: "Natação Infantil - Filho",
        plano: "Trimestral",
        status: "ativo",
        dataInicio: "2024-02-01",
        dataFim: "2024-05-01",
        valor: "R$ 400,00",
        frequencia: "2x por semana",
        horario: "Ter/Qui - 15:00 às 16:00",
        instrutor: "Carlos Santos"
      }
    ],

    // Avaliações
    avaliacoes: [
      {
        id: 1,
        data: "2024-03-15",
        tipo: "Técnica",
        instrutor: "Maria Silva",
        topicos: [
          { nome: "Respiração", nota: 4, maxNota: 4 },
          { nome: "Coordenação", nota: 3, maxNota: 4 },
          { nome: "Braçada", nota: 4, maxNota: 4 },
          { nome: "Pé de pato", nota: 3, maxNota: 4 },
          { nome: "Virada", nota: 2, maxNota: 4 }
        ],
        ...calcularAvaliacao([
          { nome: "Respiração", nota: 4, maxNota: 4 },
          { nome: "Coordenação", nota: 3, maxNota: 4 },
          { nome: "Braçada", nota: 4, maxNota: 4 },
          { nome: "Pé de pato", nota: 3, maxNota: 4 },
          { nome: "Virada", nota: 2, maxNota: 4 }
        ]),
        observacoes: "Excelente progresso na respiração e coordenação. Demonstra boa adaptação aos exercícios propostos.",
        pontosFortes: ["Respiração", "Coordenação", "Concentração"],
        pontosMelhoria: ["Resistência física", "Velocidade"],
        recomendacoes: "Manter o ritmo atual e focar em exercícios de resistência."
      },
      {
        id: 2,
        data: "2024-02-20",
        tipo: "Física",
        instrutor: "Carlos Santos",
        topicos: [
          { nome: "Resistência", nota: 3, maxNota: 4 },
          { nome: "Força", nota: 4, maxNota: 4 },
          { nome: "Flexibilidade", nota: 2, maxNota: 4 },
          { nome: "Equilíbrio", nota: 3, maxNota: 4 },
          { nome: "Velocidade", nota: 3, maxNota: 4 }
        ],
        ...calcularAvaliacao([
          { nome: "Resistência", nota: 3, maxNota: 4 },
          { nome: "Força", nota: 4, maxNota: 4 },
          { nome: "Flexibilidade", nota: 2, maxNota: 4 },
          { nome: "Equilíbrio", nota: 3, maxNota: 4 },
          { nome: "Velocidade", nota: 3, maxNota: 4 }
        ]),
        observacoes: "Boa resistência cardiovascular. Apresenta evolução significativa desde a última avaliação.",
        pontosFortes: ["Resistência", "Força", "Disciplina"],
        pontosMelhoria: ["Flexibilidade", "Equilíbrio"],
        recomendacoes: "Incluir exercícios de alongamento e equilíbrio na rotina."
      }
    ]
  },
  {
    id: 2,
    nome: "Maria",
    sobrenome: "Santos",
    email: "maria.santos@email.com",
    dataNascimento: "1990-07-22",
    status: "ativo",
    atividade: "Hidroginástica",
    telefone: "(11) 88888-8888",
    foto: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
    dataCadastro: "2024-02-05",
    ultimoAcesso: "2024-03-18",
    imagem: "https://via.placeholder.com/60x60?text=Cliente+2",

    // Endereço
    endereco: {
      cep: "04567-890",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Vila Madalena",
      rua: "Rua Fradique Coutinho",
      numero: "456"
    },

    // Responsável
    responsavel: {
      nome: "José Santos",
      telefone: "(11) 7777-7777"
    },

    // Informações de saúde
    informacoesSaude: "Cliente com excelente condição física. Pratica exercícios regularmente. Alergia a medicamentos específicos.",

    // Matrículas
    matriculas: [
      {
        id: 3,
        atividade: "Hidroginástica - Intermediário",
        plano: "Trimestral",
        status: "ativo",
        dataInicio: "2024-02-01",
        dataFim: "2024-05-01",
        valor: "R$ 180,00",
        frequencia: "2x por semana",
        horario: "Ter/Qui - 08:00 às 09:00",
        instrutor: "Ana Costa"
      }
    ],

    // Avaliações
    avaliacoes: [
      {
        id: 3,
        data: "2024-03-10",
        tipo: "Física",
        instrutor: "Ana Costa",
        topicos: [
          { nome: "Resistência", nota: 4, maxNota: 4 },
          { nome: "Força", nota: 4, maxNota: 4 },
          { nome: "Flexibilidade", nota: 3, maxNota: 4 },
          { nome: "Equilíbrio", nota: 4, maxNota: 4 },
          { nome: "Coordenação", nota: 4, maxNota: 4 }
        ],
        ...calcularAvaliacao([
          { nome: "Resistência", nota: 4, maxNota: 4 },
          { nome: "Força", nota: 4, maxNota: 4 },
          { nome: "Flexibilidade", nota: 3, maxNota: 4 },
          { nome: "Equilíbrio", nota: 4, maxNota: 4 },
          { nome: "Coordenação", nota: 4, maxNota: 4 }
        ]),
        observacoes: "Excelente desempenho geral. Cliente muito dedicada aos exercícios.",
        pontosFortes: ["Resistência", "Força", "Equilíbrio"],
        pontosMelhoria: ["Flexibilidade"],
        recomendacoes: "Continuar com os exercícios de alongamento."
      }
    ]
  },
  {
    id: 3,
    nome: "Carlos",
    sobrenome: "Oliveira",
    email: "carlos.oliveira@email.com",
    dataNascimento: "1982-11-08",
    status: "inativo",
    atividade: "Natação Infantil",
    telefone: "(11) 77777-7777",
    foto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
    dataCadastro: "2023-08-15",
    ultimoAcesso: "2024-01-10",
    imagem: "https://via.placeholder.com/60x60?text=Cliente+3",

    // Endereço
    endereco: {
      cep: "07890-123",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Mooca",
      rua: "Rua da Mooca",
      numero: "789"
    },

    // Responsável
    responsavel: {
      nome: "Ana Oliveira",
      telefone: "(11) 6666-6666"
    },

    // Informações de saúde
    informacoesSaude: "Cliente com algumas restrições físicas. Necessita de acompanhamento médico regular.",

    // Matrículas
    matriculas: [
      {
        id: 4,
        atividade: "Natação Infantil - Filho",
        plano: "Anual",
        status: "inativo",
        dataInicio: "2023-09-01",
        dataFim: "2024-09-01",
        valor: "R$ 1.200,00",
        frequencia: "2x por semana",
        horario: "Sáb/Dom - 10:00 às 11:00",
        instrutor: "Pedro Lima"
      }
    ],

    // Avaliações
    avaliacoes: [
      {
        id: 4,
        data: "2024-01-15",
        tipo: "Inicial",
        instrutor: "Pedro Lima",
        topicos: [
          { nome: "Adaptação à água", nota: 2, maxNota: 4 },
          { nome: "Flutuação", nota: 1, maxNota: 4 },
          { nome: "Respiração básica", nota: 2, maxNota: 4 },
          { nome: "Segurança", nota: 3, maxNota: 4 },
          { nome: "Motivação", nota: 1, maxNota: 4 }
        ],
        ...calcularAvaliacao([
          { nome: "Adaptação à água", nota: 2, maxNota: 4 },
          { nome: "Flutuação", nota: 1, maxNota: 4 },
          { nome: "Respiração básica", nota: 2, maxNota: 4 },
          { nome: "Segurança", nota: 3, maxNota: 4 },
          { nome: "Motivação", nota: 1, maxNota: 4 }
        ]),
        observacoes: "Cliente apresenta dificuldades de adaptação. Necessita de mais tempo e paciência.",
        pontosFortes: ["Segurança"],
        pontosMelhoria: ["Adaptação à água", "Flutuação", "Respiração", "Motivação"],
        recomendacoes: "Focar em exercícios de adaptação gradual e motivacionais."
      }
    ]
  }
]

// Dados mantidos para compatibilidade com código existente
export const mockProfileData = {
  personalInfo: mockClients[0], // João Silva como cliente padrão
  stats: {
    matriculasAtivas: mockClients[0].matriculas.filter(m => m.status === 'ativo').length,
    avaliacoesPendentes: 0,
    aulasRealizadas: 45,
    aulasRestantes: 15
  }
}

export const mockMatriculas = mockClients.flatMap(client =>
  client.matriculas.map(matricula => ({
    ...matricula,
    clienteId: client.id,
    clienteNome: `${client.nome} ${client.sobrenome}`
  }))
)

export const mockAvaliacoes = mockClients.flatMap(client =>
  client.avaliacoes.map(avaliacao => ({
    ...avaliacao,
    clienteId: client.id,
    clienteNome: `${client.nome} ${client.sobrenome}`
  }))
);

// Funções auxiliares para formatação

// Função auxiliar para obter status formatado
export const getStatusLabel = (status) => {
  const statusMap = {
    ativo: "Ativo",
    inativo: "Inativo",
    pendente: "Pendente"
  };
  return statusMap[status] || status;
};

// Função auxiliar para obter classe CSS do status
export const getStatusClass = (status) => {
  const statusClassMap = {
    ativo: "badge bg-success",
    inativo: "badge bg-secondary",
    pendente: "badge bg-warning"
  };
  return statusClassMap[status] || "badge bg-secondary";
};

export const getStatusBadge = (status) => {
  const statusMap = {
    ativo: { color: "success", text: "Ativo" },
    inativo: { color: "secondary", text: "Inativo" },
    pendente: { color: "warning", text: "Pendente" },
    cancelado: { color: "danger", text: "Cancelado" }
  }
  return statusMap[status] || { color: "secondary", text: status }
}

export const getNotaBadge = (avaliacao) => {
  // Calcula se foi aprovado (todas as notas >= 3)
  const aprovado = avaliacao.topicos.every(topico => topico.nota >= 3);

  // Calcula a porcentagem da nota total
  const porcentagem = (avaliacao.notaTotal / avaliacao.notaMaxima) * 100;

  let color = "secondary";
  if (aprovado) {
    if (porcentagem >= 90) color = "success";
    else if (porcentagem >= 80) color = "primary";
    else if (porcentagem >= 70) color = "info";
  } else {
    color = "warning"; // amarelo para reprovado
  }

  return {
    color,
    aprovado,
    porcentagem: Math.round(porcentagem),
    notaTotal: avaliacao.notaTotal,
    notaMaxima: avaliacao.notaMaxima
  };
};
