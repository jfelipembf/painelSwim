// src/data/staffData.js
// Arquivo consolidado com todos os dados de funcionários do Painel Swim

// Dados completos dos funcionários - estrutura organizada
export const mockStaff = [
  {
    id: 1,
    nome: "Maria",
    sobrenome: "Silva",
    email: "maria.silva@painelswim.com",
    dataNascimento: "1985-03-15",
    status: "ativo",
    cargo: "Professor",
    telefone: "(11) 99999-9999",
    foto: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop&crop=face",
    dataAdmissao: "2020-01-15",
    ultimoAcesso: "2024-03-20",
    salario: "R$ 3.500,00",

    // Endereço
    endereco: {
      cep: "01234-567",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Centro",
      rua: "Rua das Flores",
      numero: "123"
    },

    // Informações profissionais
    informacoesProfissionais: "Instrutora certificada em natação infantil e adulto. Experiência de 4 anos na área.",

    // Especialidades
    especialidades: ["Natação Infantil", "Natação Adulto", "Aquagym"],

    // Horários de trabalho
    horariosTrabalho: [
      {
        dia: "Segunda",
        horario: "08:00 - 12:00",
        atividade: "Aulas infantis"
      },
      {
        dia: "Terça",
        horario: "14:00 - 18:00",
        atividade: "Aulas adulto"
      },
      {
        dia: "Quarta",
        horario: "08:00 - 12:00",
        atividade: "Aulas infantil"
      },
      {
        dia: "Quinta",
        horario: "14:00 - 18:00",
        atividade: "Aulas adulto"
      },
      {
        dia: "Sexta",
        horario: "08:00 - 12:00",
        atividade: "Aulas infantil"
      }
    ]
  },
  {
    id: 2,
    nome: "João",
    sobrenome: "Santos",
    email: "joao.santos@painelswim.com",
    dataNascimento: "1990-07-22",
    status: "ativo",
    cargo: "Coordenador",
    telefone: "(11) 88888-8888",
    foto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
    dataAdmissao: "2019-05-10",
    ultimoAcesso: "2024-03-18",
    salario: "R$ 4.200,00",

    // Endereço
    endereco: {
      cep: "04567-890",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Vila Madalena",
      rua: "Rua Fradique Coutinho",
      numero: "456"
    },

    // Informações profissionais
    informacoesProfissionais: "Coordenador pedagógico com formação em Educação Física. Responsável pela coordenação das atividades aquáticas.",

    // Especialidades
    especialidades: ["Coordenação Pedagógica", "Gestão de Equipe", "Avaliação de Desempenho"],

    // Horários de trabalho
    horariosTrabalho: [
      {
        dia: "Segunda",
        horario: "08:00 - 17:00",
        atividade: "Coordenação e administração"
      },
      {
        dia: "Terça",
        horario: "08:00 - 17:00",
        atividade: "Coordenação e administração"
      },
      {
        dia: "Quarta",
        horario: "08:00 - 17:00",
        atividade: "Coordenação e administração"
      },
      {
        dia: "Quinta",
        horario: "08:00 - 17:00",
        atividade: "Coordenação e administração"
      },
      {
        dia: "Sexta",
        horario: "08:00 - 17:00",
        atividade: "Coordenação e administração"
      }
    ]
  },
  {
    id: 3,
    nome: "Ana",
    sobrenome: "Costa",
    email: "ana.costa@painelswim.com",
    dataNascimento: "1995-11-08",
    status: "ativo",
    cargo: "Recepcionista",
    telefone: "(11) 77777-7777",
    foto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face",
    dataAdmissao: "2021-03-01",
    ultimoAcesso: "2024-03-20",
    salario: "R$ 2.100,00",

    // Endereço
    endereco: {
      cep: "07890-123",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Mooca",
      rua: "Rua da Mooca",
      numero: "789"
    },

    // Informações profissionais
    informacoesProfissionais: "Recepcionista com experiência em atendimento ao cliente e gestão administrativa.",

    // Especialidades
    especialidades: ["Atendimento ao Cliente", "Gestão Administrativa", "Organização de Agenda"],

    // Horários de trabalho
    horariosTrabalho: [
      {
        dia: "Segunda",
        horario: "07:00 - 16:00",
        atividade: "Recepção e administração"
      },
      {
        dia: "Terça",
        horario: "07:00 - 16:00",
        atividade: "Recepção e administração"
      },
      {
        dia: "Quarta",
        horario: "07:00 - 16:00",
        atividade: "Recepção e administração"
      },
      {
        dia: "Quinta",
        horario: "07:00 - 16:00",
        atividade: "Recepção e administração"
      },
      {
        dia: "Sexta",
        horario: "07:00 - 16:00",
        atividade: "Recepção e administração"
      },
      {
        dia: "Sábado",
        horario: "08:00 - 12:00",
        atividade: "Recepção"
      }
    ]
  },
  {
    id: 4,
    nome: "Carlos",
    sobrenome: "Oliveira",
    email: "carlos.oliveira@painelswim.com",
    dataNascimento: "1988-05-20",
    status: "ativo",
    cargo: "Professor",
    telefone: "(11) 66666-6666",
    foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
    dataAdmissao: "2022-08-15",
    ultimoAcesso: "2024-03-19",
    salario: "R$ 3.200,00",

    // Endereço
    endereco: {
      cep: "05678-901",
      estado: "SP",
      cidade: "São Paulo",
      bairro: "Pinheiros",
      rua: "Rua Teodoro Sampaio",
      numero: "321"
    },

    // Informações profissionais
    informacoesProfissionais: "Instrutor especializado em natação competitiva e treinamento de alto rendimento.",

    // Especialidades
    especialidades: ["Natação Competitiva", "Treinamento de Alto Rendimento", "Técnicas Avançadas"],

    // Horários de trabalho
    horariosTrabalho: [
      {
        dia: "Segunda",
        horario: "06:00 - 10:00",
        atividade: "Treinos competitivos"
      },
      {
        dia: "Terça",
        horario: "18:00 - 22:00",
        atividade: "Aulas avançadas"
      },
      {
        dia: "Quarta",
        horario: "06:00 - 10:00",
        atividade: "Treinos competitivos"
      },
      {
        dia: "Quinta",
        horario: "18:00 - 22:00",
        atividade: "Aulas avançadas"
      },
      {
        dia: "Sexta",
        horario: "06:00 - 10:00",
        atividade: "Treinos competitivos"
      },
      {
        dia: "Sábado",
        horario: "08:00 - 12:00",
        atividade: "Aulas avançadas"
      }
    ]
  }
]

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

// Função auxiliar para obter label do cargo
export const getCargoLabel = (cargo) => {
  const cargoMap = {
    "Professor": "Professor",
    "Coordenador": "Coordenador",
    "Recepcionista": "Recepcionista",
    "Administrador": "Administrador",
    "Estagiario": "Estagiário"
  };
  return cargoMap[cargo] || cargo;
};

// Função auxiliar para obter classe CSS do cargo
export const getCargoClass = (cargo) => {
  const cargoClassMap = {
    "Professor": "badge bg-primary",
    "Coordenador": "badge bg-info",
    "Recepcionista": "badge bg-secondary",
    "Administrador": "badge bg-dark",
    "Estagiario": "badge bg-warning"
  };
  return cargoClassMap[cargo] || "badge bg-secondary";
};
