'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Search, 
  Filter, 
  Calendar,
  User,
  Clock,
  AlertTriangle,
  CheckCircle,
  Play,
  MoreHorizontal,
  Eye
} from 'lucide-react';
import { Task, User as UserType, TaskFilters, Priority, TaskStatus } from '@/lib/types';
import { 
  formatTimeRemaining, 
  getTaskStatusWithOverdue,
  priorityConfig,
  statusConfig,
  formatDateShort
} from '@/lib/utils-tasks';

interface TaskListProps {
  tasks: Task[];
  users: UserType[];
  onViewTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onNewTask?: () => void;
}

export function TaskList({ tasks, users, onViewTask, onUpdateTask, onNewTask }: TaskListProps) {
  const [filters, setFilters] = useState<TaskFilters>({});
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const getUserName = (userId: string) => {
    return users.find(u => u.id === userId)?.name || 'Usuário não encontrado';
  };

  // Filtrar tarefas
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const taskStatus = getTaskStatusWithOverdue(task);
      
      // Filtro de status
      if (filters.status && filters.status.length > 0) {
        if (!filters.status.includes(taskStatus)) return false;
      }
      
      // Filtro de prioridade
      if (filters.priority && filters.priority.length > 0) {
        if (!filters.priority.includes(task.priority)) return false;
      }
      
      // Filtro de responsável
      if (filters.assignedTo && filters.assignedTo.length > 0) {
        if (!filters.assignedTo.includes(task.assignedTo)) return false;
      }
      
      // Filtro de solicitante
      if (filters.requestedBy && filters.requestedBy.length > 0) {
        if (!filters.requestedBy.includes(task.requestedBy)) return false;
      }
      
      // Filtro apenas atrasadas
      if (filters.onlyOverdue) {
        if (taskStatus !== 'atrasada') return false;
      }
      
      // Busca por texto
      if (filters.searchText) {
        const searchLower = filters.searchText.toLowerCase();
        if (!task.title.toLowerCase().includes(searchLower) &&
            !task.description.toLowerCase().includes(searchLower)) {
          return false;
        }
      }
      
      return true;
    });
  }, [tasks, filters]);

  const handleSelectTask = (taskId: string, checked: boolean) => {
    if (checked) {
      setSelectedTasks([...selectedTasks, taskId]);
    } else {
      setSelectedTasks(selectedTasks.filter(id => id !== taskId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedTasks(filteredTasks.map(task => task.id));
    } else {
      setSelectedTasks([]);
    }
  };

  const handleBulkAction = (action: 'start' | 'complete' | 'reassign') => {
    selectedTasks.forEach(taskId => {
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      switch (action) {
        case 'start':
          if (task.status === 'novo') {
            onUpdateTask(taskId, { status: 'em_andamento' });
          }
          break;
        case 'complete':
          if (task.status !== 'concluida') {
            onUpdateTask(taskId, { 
              status: 'concluida',
              completedAt: new Date()
            });
          }
          break;
        // reassign seria implementado com um modal
      }
    });
    setSelectedTasks([]);
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'novo':
        return <Clock className="w-4 h-4" />;
      case 'em_andamento':
        return <Play className="w-4 h-4" />;
      case 'concluida':
        return <CheckCircle className="w-4 h-4" />;
      case 'atrasada':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tarefas</h1>
          <p className="text-gray-600">
            {filteredTasks.length} de {tasks.length} tarefas
          </p>
        </div>
        <Button onClick={onNewTask}>
          Nova Tarefa
        </Button>
      </div>

      {/* Filtros e Busca */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Busca */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Buscar tarefas..."
                  value={filters.searchText || ''}
                  onChange={(e) => setFilters({ ...filters, searchText: e.target.value })}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Filtros rápidos */}
            <div className="flex flex-wrap gap-2">
              <Select
                value={filters.status?.[0] || 'all'}
                onValueChange={(value) => 
                  setFilters({ 
                    ...filters, 
                    status: value === 'all' ? undefined : [value as TaskStatus]
                  })
                }
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="novo">Novo</SelectItem>
                  <SelectItem value="em_andamento">Em andamento</SelectItem>
                  <SelectItem value="concluida">Concluída</SelectItem>
                  <SelectItem value="atrasada">Atrasada</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={filters.priority?.[0] || 'all'}
                onValueChange={(value) => 
                  setFilters({ 
                    ...filters, 
                    priority: value === 'all' ? undefined : [value as Priority]
                  })
                }
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Prioridade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="urgente">Urgente</SelectItem>
                  <SelectItem value="medio">Médio</SelectItem>
                  <SelectItem value="simples">Simples</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => setFilters({ ...filters, onlyOverdue: !filters.onlyOverdue })}
                className={filters.onlyOverdue ? 'bg-red-50 border-red-200 text-red-700' : ''}
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Apenas atrasadas
              </Button>

              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4 mr-2" />
                Mais filtros
              </Button>
            </div>
          </div>

          {/* Filtros avançados */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Responsável
                  </label>
                  <Select
                    value={filters.assignedTo?.[0] || 'all'}
                    onValueChange={(value) => 
                      setFilters({ 
                        ...filters, 
                        assignedTo: value === 'all' ? undefined : [value]
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {users.map(user => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Solicitante
                  </label>
                  <Select
                    value={filters.requestedBy?.[0] || 'all'}
                    onValueChange={(value) => 
                      setFilters({ 
                        ...filters, 
                        requestedBy: value === 'all' ? undefined : [value]
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Todos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {users.map(user => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={() => setFilters({})}
                    className="w-full"
                  >
                    Limpar filtros
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Ações em massa */}
      {selectedTasks.length > 0 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-blue-700">
                {selectedTasks.length} tarefa(s) selecionada(s)
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('start')}
                >
                  Iniciar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleBulkAction('complete')}
                >
                  Concluir
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedTasks([])}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de tarefas */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <Checkbox
              checked={selectedTasks.length === filteredTasks.length && filteredTasks.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <CardTitle className="text-lg">
              Lista de Tarefas ({filteredTasks.length})
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredTasks.map((task) => {
              const taskStatus = getTaskStatusWithOverdue(task);
              const isSelected = selectedTasks.includes(task.id);
              
              return (
                <div
                  key={task.id}
                  className={`p-4 border rounded-lg transition-all duration-200 hover:shadow-md ${
                    isSelected ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => handleSelectTask(task.id, checked as boolean)}
                    />
                    
                    <div className="flex-1 min-w-0">
                      {/* Header da tarefa */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 
                            className="text-lg font-semibold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors"
                            onClick={() => onViewTask(task.id)}
                          >
                            {task.title}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                            {task.description}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewTask(task.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Badges e informações */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <Badge 
                          variant="outline" 
                          className={priorityConfig[task.priority].color}
                        >
                          {priorityConfig[task.priority].label}
                        </Badge>
                        <Badge 
                          variant="outline" 
                          className={statusConfig[taskStatus].color}
                        >
                          {getStatusIcon(taskStatus)}
                          <span className="ml-1">{statusConfig[taskStatus].label}</span>
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          <Calendar className="w-3 h-3 mr-1" />
                          {formatTimeRemaining(task.dueDate)}
                        </Badge>
                      </div>

                      {/* Informações adicionais */}
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          <span className="font-medium">Responsável:</span>
                          <span className="ml-1">{getUserName(task.assignedTo)}</span>
                        </div>
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-1" />
                          <span className="font-medium">Solicitante:</span>
                          <span className="ml-1">{getUserName(task.requestedBy)}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span className="font-medium">Vence:</span>
                          <span className="ml-1">{formatDateShort(task.dueDate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredTasks.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhuma tarefa encontrada
                </h3>
                <p className="text-gray-500">
                  Tente ajustar os filtros ou criar uma nova tarefa
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}