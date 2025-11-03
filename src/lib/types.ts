export type Priority = 'urgente' | 'medio' | 'simples';
export type TaskStatus = 'novo' | 'em_andamento' | 'concluida' | 'atrasada';
export type UserRole = 'gestor' | 'membro';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: 'ativo' | 'inativo';
  avatar?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  assignedTo: string; // User ID
  requestedBy: string; // User ID
  createdAt: Date;
  dueDate: Date;
  completedAt?: Date;
  checklist?: ChecklistItem[];
  history: TaskHistory[];
  comments?: Comment[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface TaskHistory {
  id: string;
  action: 'created' | 'assigned' | 'status_changed' | 'reassigned';
  userId: string;
  timestamp: Date;
  details: string;
  previousValue?: string;
  newValue?: string;
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  timestamp: Date;
}

export interface TaskFilters {
  status?: TaskStatus[];
  priority?: Priority[];
  assignedTo?: string[];
  requestedBy?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  onlyOverdue?: boolean;
  searchText?: string;
}

export interface KPIData {
  slaPercentage: number;
  overdueTasks: number;
  averageCompletionTime: number; // em horas
  tasksCreated: number;
  tasksCompleted: number;
  trend: 'up' | 'down' | 'stable';
}

export interface WeeklyMetrics {
  week: string;
  slaPercentage: number;
  overdueTasks: number;
}

export interface UserMetrics {
  userId: string;
  userName: string;
  overdueTasks: number;
  slaPercentage: number;
  averageCompletionTime: number;
}