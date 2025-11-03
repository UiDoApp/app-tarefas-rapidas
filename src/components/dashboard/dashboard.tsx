'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  User,
  ArrowRight
} from 'lucide-react';
import { Task, User as UserType } from '@/lib/types';
import { 
  formatTimeRemaining, 
  getTaskStatusWithOverdue,
  priorityConfig,
  statusConfig,
  formatDateShort
} from '@/lib/utils-tasks';

interface DashboardProps {
  tasks: Task[];
  users: UserType[];
  currentUserId: string;
  onViewTasks: () => void;
  onViewTask: (taskId: string) => void;
}

export function Dashboard({ tasks, users, currentUserId, onViewTasks, onViewTask }: DashboardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentUser = users.find(u => u.id === currentUserId);
  const isManager = currentUser?.role === 'gestor';

  // Calcular métricas
  const myTasks = tasks.filter(task => task.assignedTo === currentUserId);
  const overdueTasks = tasks.filter(task => {
    const status = getTaskStatusWithOverdue(task);
    return status === 'atrasada';
  });
  const myOverdueTasks = overdueTasks.filter(task => task.assignedTo === currentUserId);
  
  const tasksDueToday = tasks.filter(task => {
    if (!mounted) return false; // Evita diferenças de hydration
    const today = new Date();
    const dueDate = new Date(task.dueDate);
    return (
      task.status !== 'concluida' &&
      dueDate.toDateString() === today.toDateString()
    );
  });
  const myTasksDueToday = tasksDueToday.filter(task => task.assignedTo === currentUserId);

  // Calcular SLA da última semana (simulado)
  const completedTasks = myTasks.filter(task => task.status === 'concluida');
  const onTimeTasks = completedTasks.filter(task => {
    if (!task.completedAt) return false;
    return task.completedAt <= task.dueDate;
  });
  const mySLAPercentage = completedTasks.length > 0 
    ? Math.round((onTimeTasks.length / completedTasks.length) * 100)
    : 0;

  const getUserName = (userId: string) => {
    return users.find(u => u.id === userId)?.name || 'Usuário não encontrado';
  };

  const getTrendIcon = (value: number) => {
    if (value > 80) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (value < 60) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-600" />;
  };

  // Renderização condicional para evitar hydration mismatch
  if (!mounted) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Carregando...
          </h1>
          <p className="text-gray-600 mt-1">
            Preparando seu dashboard
          </p>
        </div>
        
        {/* Skeleton loading */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-16 animate-pulse mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Olá, {currentUser?.name || 'Usuário'}! 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Aqui está um resumo das suas tarefas e da equipe
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Meu SLA */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Meu SLA</CardTitle>
            {getTrendIcon(mySLAPercentage)}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mySLAPercentage}%</div>
            <p className="text-xs text-muted-foreground">
              Última semana
            </p>
            <Progress value={mySLAPercentage} className="mt-2" />
          </CardContent>
        </Card>

        {/* Minhas Tarefas Atrasadas */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Atrasadas</CardTitle>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{myOverdueTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              Minhas tarefas
            </p>
          </CardContent>
        </Card>

        {/* Vencem Hoje */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencem Hoje</CardTitle>
            <Clock className="w-4 h-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{myTasksDueToday.length}</div>
            <p className="text-xs text-muted-foreground">
              Requer atenção
            </p>
          </CardContent>
        </Card>

        {/* Total Geral (se gestor) */}
        {isManager ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Atrasadas</CardTitle>
              <AlertTriangle className="w-4 h-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{overdueTasks.length}</div>
              <p className="text-xs text-muted-foreground">
                Toda a equipe
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Concluídas</CardTitle>
              <CheckCircle className="w-4 h-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {myTasks.filter(t => t.status === 'concluida').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Este mês
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Tarefas Urgentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Tarefas Urgentes</CardTitle>
            <Button variant="ghost" size="sm" onClick={onViewTasks}>
              Ver todas
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tasks
                .filter(task => 
                  (task.priority === 'urgente' || getTaskStatusWithOverdue(task) === 'atrasada') &&
                  task.status !== 'concluida'
                )
                .slice(0, 5)
                .map((task) => {
                  const status = getTaskStatusWithOverdue(task);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => onViewTask(task.id)}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {task.title}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge 
                            variant="outline" 
                            className={priorityConfig[task.priority].color}
                          >
                            {priorityConfig[task.priority].label}
                          </Badge>
                          <Badge 
                            variant="outline" 
                            className={statusConfig[status].color}
                          >
                            {statusConfig[status].label}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <div className="flex items-center">
                            <User className="w-3 h-3 mr-1" />
                            {getUserName(task.assignedTo)}
                          </div>
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {formatTimeRemaining(task.dueDate)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              
              {tasks.filter(task => 
                (task.priority === 'urgente' || getTaskStatusWithOverdue(task) === 'atrasada') &&
                task.status !== 'concluida'
              ).length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
                  <p>Nenhuma tarefa urgente! 🎉</p>
                  <p className="text-sm">Tudo sob controle</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Atividade Recente */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Atividade Recente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tasks
                .filter(task => task.history.length > 0)
                .sort((a, b) => {
                  const lastHistoryA = a.history[a.history.length - 1];
                  const lastHistoryB = b.history[b.history.length - 1];
                  return new Date(lastHistoryB.timestamp).getTime() - new Date(lastHistoryA.timestamp).getTime();
                })
                .slice(0, 6)
                .map((task) => {
                  const lastHistory = task.history[task.history.length - 1];
                  return (
                    <div key={`${task.id}-${lastHistory.id}`} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900">
                          <span className="font-medium">{getUserName(lastHistory.userId)}</span>
                          {' '}
                          {lastHistory.action === 'created' && 'criou'}
                          {lastHistory.action === 'assigned' && 'atribuiu'}
                          {lastHistory.action === 'status_changed' && 'alterou status de'}
                          {lastHistory.action === 'reassigned' && 'reatribuiu'}
                          {' '}
                          <span className="font-medium">{task.title}</span>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDateShort(lastHistory.timestamp)}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}