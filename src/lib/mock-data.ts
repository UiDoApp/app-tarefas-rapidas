import { Task, User, Priority, TaskStatus, KPIData, WeeklyMetrics, UserMetrics } from './types';

// Usuários de exemplo
export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Ana Silva',
    email: 'ana.silva@empresa.com',
    phone: '+55 11 99999-1111',
    role: 'gestor',
    status: 'ativo',
  },
  {
    id: '2',
    name: 'Carlos Santos',
    email: 'carlos.santos@empresa.com',
    phone: '+55 11 99999-2222',
    role: 'membro',
    status: 'ativo',
  },
  {
    id: '3',
    name: 'Maria Oliveira',
    email: 'maria.oliveira@empresa.com',
    phone: '+55 11 99999-3333',
    role: 'membro',
    status: 'ativo',
  },
  {
    id: '4',
    name: 'João Costa',
    email: 'joao.costa@empresa.com',
    phone: '+55 11 99999-4444',
    role: 'membro',
    status: 'ativo',
  },
  {
    id: '5',
    name: 'Fernanda Lima',
    email: 'fernanda.lima@empresa.com',
    phone: '+55 11 99999-5555',
    role: 'membro',
    status: 'inativo',
  },
];

// Função para calcular data de vencimento baseada na prioridade
export const calculateDueDate = (createdAt: Date, priority: Priority): Date => {
  const dueDate = new Date(createdAt);
  switch (priority) {
    case 'urgente':
      dueDate.setHours(dueDate.getHours() + 24);
      break;
    case 'medio':
      dueDate.setHours(dueDate.getHours() + 48);
      break;
    case 'simples':
      dueDate.setHours(dueDate.getHours() + 96);
      break;
  }
  return dueDate;
};

// Função para determinar status baseado na data de vencimento
export const getTaskStatus = (task: Task): TaskStatus => {
  if (task.status === 'concluida') return 'concluida';
  
  const now = new Date();
  const isOverdue = now > task.dueDate;
  
  if (isOverdue && task.status !== 'concluida') {
    return 'atrasada';
  }
  
  return task.status;
};

// Tarefas de exemplo
export const mockTasks: Task[] = [
  {
    id: '1',
    title: 'Revisar proposta comercial cliente ABC',
    description: 'Revisar e ajustar a proposta comercial para o cliente ABC conforme feedback recebido na reunião.',
    priority: 'urgente',
    status: 'novo',
    assignedTo: '2',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 horas atrás
    dueDate: calculateDueDate(new Date(Date.now() - 2 * 60 * 60 * 1000), 'urgente'),
    history: [
      {
        id: '1',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
    ],
  },
  {
    id: '2',
    title: 'Atualizar documentação do sistema',
    description: 'Atualizar a documentação técnica do sistema com as novas funcionalidades implementadas.',
    priority: 'medio',
    status: 'em_andamento',
    assignedTo: '3',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000), // 36 horas atrás
    dueDate: calculateDueDate(new Date(Date.now() - 36 * 60 * 60 * 1000), 'medio'),
    history: [
      {
        id: '2',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
      {
        id: '3',
        action: 'status_changed',
        userId: '3',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        details: 'Status alterado',
        previousValue: 'novo',
        newValue: 'em_andamento',
      },
    ],
  },
  {
    id: '3',
    title: 'Preparar relatório mensal',
    description: 'Compilar dados e preparar o relatório mensal de vendas para apresentação na reunião de diretoria.',
    priority: 'simples',
    status: 'atrasada',
    assignedTo: '4',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 120 * 60 * 60 * 1000), // 5 dias atrás
    dueDate: calculateDueDate(new Date(Date.now() - 120 * 60 * 60 * 1000), 'simples'),
    history: [
      {
        id: '4',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 120 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
    ],
  },
  {
    id: '4',
    title: 'Configurar backup automático',
    description: 'Implementar e configurar sistema de backup automático para o banco de dados principal.',
    priority: 'medio',
    status: 'concluida',
    assignedTo: '2',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000), // 3 dias atrás
    dueDate: calculateDueDate(new Date(Date.now() - 72 * 60 * 60 * 1000), 'medio'),
    completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 dia atrás
    history: [
      {
        id: '5',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 72 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
      {
        id: '6',
        action: 'status_changed',
        userId: '2',
        timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
        details: 'Status alterado',
        previousValue: 'novo',
        newValue: 'em_andamento',
      },
      {
        id: '7',
        action: 'status_changed',
        userId: '2',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        details: 'Status alterado',
        previousValue: 'em_andamento',
        newValue: 'concluida',
      },
    ],
  },
  {
    id: '5',
    title: 'Testar nova funcionalidade mobile',
    description: 'Realizar testes completos da nova funcionalidade no aplicativo mobile em diferentes dispositivos.',
    priority: 'urgente',
    status: 'atrasada',
    assignedTo: '3',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 30 * 60 * 60 * 1000), // 30 horas atrás
    dueDate: calculateDueDate(new Date(Date.now() - 30 * 60 * 60 * 1000), 'urgente'),
    history: [
      {
        id: '8',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 30 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
    ],
  },
  {
    id: '6',
    title: 'Organizar treinamento equipe',
    description: 'Organizar e agendar treinamento sobre as novas ferramentas para toda a equipe de desenvolvimento.',
    priority: 'simples',
    status: 'novo',
    assignedTo: '4',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 horas atrás
    dueDate: calculateDueDate(new Date(Date.now() - 12 * 60 * 60 * 1000), 'simples'),
    history: [
      {
        id: '9',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
    ],
  },
  {
    id: '7',
    title: 'Revisar código da API',
    description: 'Fazer code review da nova API de integração antes do deploy em produção.',
    priority: 'medio',
    status: 'em_andamento',
    assignedTo: '2',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000), // 18 horas atrás
    dueDate: calculateDueDate(new Date(Date.now() - 18 * 60 * 60 * 1000), 'medio'),
    history: [
      {
        id: '10',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
      {
        id: '11',
        action: 'status_changed',
        userId: '2',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        details: 'Status alterado',
        previousValue: 'novo',
        newValue: 'em_andamento',
      },
    ],
  },
  {
    id: '8',
    title: 'Atualizar certificados SSL',
    description: 'Renovar e atualizar os certificados SSL de todos os domínios da empresa.',
    priority: 'urgente',
    status: 'novo',
    assignedTo: '2',
    requestedBy: '1',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 horas atrás
    dueDate: calculateDueDate(new Date(Date.now() - 6 * 60 * 60 * 1000), 'urgente'),
    history: [
      {
        id: '12',
        action: 'created',
        userId: '1',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        details: 'Tarefa criada',
      },
    ],
  },
];

// Dados de KPI de exemplo
export const mockKPIData: KPIData = {
  slaPercentage: 78,
  overdueTasks: 2,
  averageCompletionTime: 36,
  tasksCreated: 12,
  tasksCompleted: 8,
  trend: 'up',
};

// Métricas semanais de exemplo
export const mockWeeklyMetrics: WeeklyMetrics[] = [
  { week: 'Sem 1', slaPercentage: 85, overdueTasks: 1 },
  { week: 'Sem 2', slaPercentage: 72, overdueTasks: 3 },
  { week: 'Sem 3', slaPercentage: 90, overdueTasks: 0 },
  { week: 'Sem 4', slaPercentage: 78, overdueTasks: 2 },
];

// Métricas por usuário de exemplo
export const mockUserMetrics: UserMetrics[] = [
  {
    userId: '2',
    userName: 'Carlos Santos',
    overdueTasks: 1,
    slaPercentage: 85,
    averageCompletionTime: 28,
  },
  {
    userId: '3',
    userName: 'Maria Oliveira',
    overdueTasks: 1,
    slaPercentage: 75,
    averageCompletionTime: 42,
  },
  {
    userId: '4',
    userName: 'João Costa',
    overdueTasks: 0,
    slaPercentage: 95,
    averageCompletionTime: 24,
  },
];