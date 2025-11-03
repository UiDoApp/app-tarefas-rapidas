'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Users,
  BarChart3
} from 'lucide-react';
import { Task, User as UserType } from '@/lib/types';
import { 
  getTaskStatusWithOverdue,
  calculateSLAPercentage,
  getOverdueTasks,
  calculateAverageCompletionTime
} from '@/lib/utils-tasks';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface MetricsDashboardProps {
  tasks: Task[];
  users: UserType[];
}

export function MetricsDashboard({ tasks, users }: MetricsDashboardProps) {
  // Calcular KPIs principais
  const overdueTasks = getOverdueTasks(tasks);
  const slaPercentage = calculateSLAPercentage(tasks);
  const avgCompletionTime = calculateAverageCompletionTime(tasks);
  const tasksCreated = tasks.length;
  const tasksCompleted = tasks.filter(t => t.status === 'concluida').length;

  // Dados simulados para gráficos semanais
  const weeklyData = [
    { week: 'Sem 1', slaPercentage: 85, overdueTasks: 1 },
    { week: 'Sem 2', slaPercentage: 72, overdueTasks: 3 },
    { week: 'Sem 3', slaPercentage: 90, overdueTasks: 0 },
    { week: 'Sem 4', slaPercentage: slaPercentage, overdueTasks: overdueTasks.length },
  ];

  // Métricas por usuário
  const userMetrics = users.map(user => {
    const userTasks = tasks.filter(t => t.assignedTo === user.id);
    const userOverdueTasks = userTasks.filter(t => getTaskStatusWithOverdue(t) === 'atrasada');
    const userSLA = calculateSLAPercentage(userTasks);
    const userAvgTime = calculateAverageCompletionTime(userTasks);

    return {
      userId: user.id,
      userName: user.name,
      overdueTasks: userOverdueTasks.length,
      slaPercentage: userSLA,
      averageCompletionTime: userAvgTime,
      totalTasks: userTasks.length,
      completedTasks: userTasks.filter(t => t.status === 'concluida').length,
    };
  }).sort((a, b) => b.slaPercentage - a.slaPercentage);

  const getTrendIcon = (value: number) => {
    if (value >= 80) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (value < 60) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-600" />;
  };

  const getTrendColor = (value: number) => {
    if (value >= 80) return 'text-green-600';
    if (value < 60) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Métricas e KPIs</h1>
        <p className="text-gray-600 mt-1">
          Análise de desempenho e produtividade da equipe
        </p>
      </div>

      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SLA Geral</CardTitle>
            {getTrendIcon(slaPercentage)}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getTrendColor(slaPercentage)}`}>
              {slaPercentage}%
            </div>
            <p className="text-xs text-muted-foreground">
              Cumprimento de prazo
            </p>
            <Progress value={slaPercentage} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tarefas Atrasadas</CardTitle>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              Requer atenção urgente
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio</CardTitle>
            <Clock className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{avgCompletionTime}h</div>
            <p className="text-xs text-muted-foreground">
              Para conclusão
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Conclusão</CardTitle>
            <CheckCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {tasksCreated > 0 ? Math.round((tasksCompleted / tasksCreated) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              {tasksCompleted} de {tasksCreated} tarefas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Evolução Semanal do SLA */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Evolução do SLA
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis domain={[0, 100]} />
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'SLA']}
                  labelFormatter={(label) => `Semana: ${label}`}
                />
                <Line 
                  type="monotone" 
                  dataKey="slaPercentage" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Tarefas Atrasadas por Semana */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Atrasos por Semana
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`${value}`, 'Tarefas Atrasadas']}
                  labelFormatter={(label) => `Semana: ${label}`}
                />
                <Bar dataKey="overdueTasks" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Ranking por Usuário */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Desempenho por Membro
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {userMetrics.map((user, index) => (
              <div key={user.userId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full">
                    <span className="text-white text-sm font-medium">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{user.userName}</h4>
                    <p className="text-sm text-gray-600">
                      {user.completedTasks} de {user.totalTasks} tarefas concluídas
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className={`text-lg font-bold ${getTrendColor(user.slaPercentage)}`}>
                      {user.slaPercentage}%
                    </div>
                    <p className="text-xs text-gray-500">SLA</p>
                  </div>
                  
                  <div className="text-center">
                    <div className={`text-lg font-bold ${user.overdueTasks > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {user.overdueTasks}
                    </div>
                    <p className="text-xs text-gray-500">Atrasadas</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-600">
                      {user.averageCompletionTime}h
                    </div>
                    <p className="text-xs text-gray-500">Tempo médio</p>
                  </div>
                  
                  <Badge 
                    variant="outline" 
                    className={user.slaPercentage >= 80 ? 'border-green-200 text-green-800' : 
                              user.slaPercentage >= 60 ? 'border-yellow-200 text-yellow-800' : 
                              'border-red-200 text-red-800'}
                  >
                    {user.slaPercentage >= 80 ? 'Excelente' : 
                     user.slaPercentage >= 60 ? 'Bom' : 'Precisa melhorar'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Resumo de Prioridades */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['urgente', 'medio', 'simples'].map((priority) => {
          const priorityTasks = tasks.filter(t => t.priority === priority);
          const priorityOverdue = priorityTasks.filter(t => getTaskStatusWithOverdue(t) === 'atrasada');
          const priorityCompleted = priorityTasks.filter(t => t.status === 'concluida');
          
          return (
            <Card key={priority}>
              <CardHeader>
                <CardTitle className="text-lg capitalize">
                  Prioridade {priority === 'urgente' ? 'Urgente' : priority === 'medio' ? 'Média' : 'Simples'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total:</span>
                  <span className="font-semibold">{priorityTasks.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Concluídas:</span>
                  <span className="font-semibold text-green-600">{priorityCompleted.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Atrasadas:</span>
                  <span className="font-semibold text-red-600">{priorityOverdue.length}</span>
                </div>
                <Progress 
                  value={priorityTasks.length > 0 ? (priorityCompleted.length / priorityTasks.length) * 100 : 0} 
                  className="mt-2" 
                />
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}