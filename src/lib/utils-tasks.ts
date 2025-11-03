import { Task, Priority, TaskStatus } from './types';
import { formatDistanceToNow, isToday, isTomorrow, differenceInHours, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export const priorityConfig = {
  urgente: {
    label: 'Urgente',
    color: 'bg-red-100 text-red-800 border-red-200',
    hours: 24,
  },
  medio: {
    label: 'Médio',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    hours: 48,
  },
  simples: {
    label: 'Simples',
    color: 'bg-green-100 text-green-800 border-green-200',
    hours: 96,
  },
};

export const statusConfig = {
  novo: {
    label: 'Novo',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  em_andamento: {
    label: 'Em andamento',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  concluida: {
    label: 'Concluída',
    color: 'bg-green-100 text-green-800 border-green-200',
  },
  atrasada: {
    label: 'Atrasada',
    color: 'bg-red-100 text-red-800 border-red-200',
  },
};

export const formatTimeRemaining = (dueDate: Date): string => {
  const now = new Date();
  const hoursRemaining = differenceInHours(dueDate, now);
  
  if (hoursRemaining < 0) {
    return `Atrasada há ${Math.abs(hoursRemaining)}h`;
  }
  
  if (isToday(dueDate)) {
    return 'Hoje';
  }
  
  if (isTomorrow(dueDate)) {
    return 'Amanhã';
  }
  
  if (hoursRemaining < 24) {
    return `Em ${hoursRemaining}h`;
  }
  
  return formatDistanceToNow(dueDate, { 
    addSuffix: true, 
    locale: ptBR 
  });
};

export const formatDate = (date: Date): string => {
  return format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
};

export const formatDateShort = (date: Date): string => {
  return format(date, 'dd/MM/yyyy', { locale: ptBR });
};

export const getTaskStatusWithOverdue = (task: Task): TaskStatus => {
  if (task.status === 'concluida') return 'concluida';
  
  const now = new Date();
  const isOverdue = now > task.dueDate;
  
  if (isOverdue && task.status !== 'concluida') {
    return 'atrasada';
  }
  
  return task.status;
};

export const calculateSLAPercentage = (tasks: Task[]): number => {
  const completedTasks = tasks.filter(task => task.status === 'concluida');
  if (completedTasks.length === 0) return 0;
  
  const onTimeTasks = completedTasks.filter(task => {
    if (!task.completedAt) return false;
    return task.completedAt <= task.dueDate;
  });
  
  return Math.round((onTimeTasks.length / completedTasks.length) * 100);
};

export const getOverdueTasks = (tasks: Task[]): Task[] => {
  const now = new Date();
  return tasks.filter(task => 
    task.status !== 'concluida' && now > task.dueDate
  );
};

export const getTasksDueToday = (tasks: Task[]): Task[] => {
  return tasks.filter(task => 
    task.status !== 'concluida' && isToday(task.dueDate)
  );
};

export const calculateAverageCompletionTime = (tasks: Task[]): number => {
  const completedTasks = tasks.filter(task => 
    task.status === 'concluida' && task.completedAt
  );
  
  if (completedTasks.length === 0) return 0;
  
  const totalHours = completedTasks.reduce((sum, task) => {
    if (!task.completedAt) return sum;
    const hours = differenceInHours(task.completedAt, task.createdAt);
    return sum + hours;
  }, 0);
  
  return Math.round(totalHours / completedTasks.length);
};

export const generateWhatsAppMessage = {
  newTask: (task: Task, assignedUser: string, requester: string) => 
    `*[We Do]* Nova tarefa: **${task.title}**. Prioridade: ${priorityConfig[task.priority].label}. Vence: ${formatDate(task.dueDate)}. Solicitante: ${requester}. Acesse: [link]`,
  
  reminder: (task: Task, hoursRemaining: number) => 
    `*[We Do]* Lembrete: **${task.title}** vence em ${hoursRemaining}h. Status: ${statusConfig[task.status].label}. Acesse: [link]`,
  
  overdue: (task: Task) => 
    `*[We Do]* **Atrasada**: ${task.title} venceu em ${formatDate(task.dueDate)}. Prioridade: ${priorityConfig[task.priority].label}. Atualize o status: [link]`,
  
  completed: (task: Task, assignedUser: string, completedDate: Date) => 
    `*[We Do]* Concluída: **${task.title}** por ${assignedUser} em ${formatDate(completedDate)}. Veja detalhes: [link]`,
};