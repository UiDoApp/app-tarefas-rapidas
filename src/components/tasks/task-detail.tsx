'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  ArrowLeft,
  Calendar,
  User,
  Clock,
  CheckCircle,
  Play,
  RotateCcw,
  MessageSquare,
  History,
  CheckSquare
} from 'lucide-react';
import { Task, User as UserType, ChecklistItem } from '@/lib/types';
import { 
  formatTimeRemaining, 
  getTaskStatusWithOverdue,
  priorityConfig,
  statusConfig,
  formatDate,
  formatDateShort
} from '@/lib/utils-tasks';

interface TaskDetailProps {
  task: Task;
  users: UserType[];
  onBack: () => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
}

export function TaskDetail({ task, users, onBack, onUpdateTask }: TaskDetailProps) {
  const [newComment, setNewComment] = useState('');
  const taskStatus = getTaskStatusWithOverdue(task);
  
  const getUserName = (userId: string) => {
    return users.find(u => u.id === userId)?.name || 'Usuário não encontrado';
  };

  const handleStatusChange = (newStatus: 'em_andamento' | 'concluida') => {
    const updates: Partial<Task> = { status: newStatus };
    
    if (newStatus === 'concluida') {
      updates.completedAt = new Date();
    }

    // Adicionar ao histórico
    const newHistory = {
      id: Date.now().toString(),
      action: 'status_changed' as const,
      userId: '1', // ID do usuário atual (simulado)
      timestamp: new Date(),
      details: `Status alterado para ${statusConfig[newStatus].label}`,
      previousValue: task.status,
      newValue: newStatus,
    };

    updates.history = [...task.history, newHistory];
    
    onUpdateTask(task.id, updates);
  };

  const handleChecklistToggle = (itemId: string) => {
    if (!task.checklist) return;
    
    const updatedChecklist = task.checklist.map(item =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    
    onUpdateTask(task.id, { checklist: updatedChecklist });
  };

  const getActionHistory = (action: string) => {
    switch (action) {
      case 'created': return 'criou a tarefa';
      case 'assigned': return 'atribuiu a tarefa';
      case 'status_changed': return 'alterou o status';
      case 'reassigned': return 'reatribuiu a tarefa';
      default: return action;
    }
  };

  const canStart = task.status === 'novo';
  const canComplete = task.status === 'em_andamento' || task.status === 'novo';
  const isOverdue = taskStatus === 'atrasada';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <div className="h-6 w-px bg-gray-300" />
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
        </div>
      </div>

      {/* Status e Prioridade */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge 
          variant="outline" 
          className={`${priorityConfig[task.priority].color} text-sm px-3 py-1`}
        >
          {priorityConfig[task.priority].label}
        </Badge>
        <Badge 
          variant="outline" 
          className={`${statusConfig[taskStatus].color} text-sm px-3 py-1`}
        >
          {statusConfig[taskStatus].label}
        </Badge>
        <Badge variant="outline" className="text-sm px-3 py-1">
          <Calendar className="w-4 h-4 mr-1" />
          {formatTimeRemaining(task.dueDate)}
        </Badge>
        {isOverdue && (
          <Badge variant="destructive" className="text-sm px-3 py-1">
            Atrasada!
          </Badge>
        )}
      </div>

      {/* Informações principais */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Descrição */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Descrição</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">{task.description}</p>
            </CardContent>
          </Card>

          {/* Checklist (se existir) */}
          {task.checklist && task.checklist.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <CheckSquare className="w-5 h-5 mr-2" />
                  Checklist
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {task.checklist.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3">
                      <Checkbox
                        checked={item.completed}
                        onCheckedChange={() => handleChecklistToggle(item.id)}
                      />
                      <span className={`flex-1 ${item.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Histórico */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <History className="w-5 h-5 mr-2" />
                Histórico
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {task.history
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((historyItem) => (
                    <div key={historyItem.id} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">
                          <span className="font-medium">{getUserName(historyItem.userId)}</span>
                          {' '}
                          {getActionHistory(historyItem.action)}
                          {historyItem.previousValue && historyItem.newValue && (
                            <span className="text-gray-600">
                              {' '}de "{historyItem.previousValue}" para "{historyItem.newValue}"
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDate(historyItem.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Comentários (placeholder para fase 2) */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <MessageSquare className="w-5 h-5 mr-2" />
                Comentários
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Textarea
                  placeholder="Adicionar comentário..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <Button size="sm" disabled>
                  Adicionar Comentário
                </Button>
                <p className="text-sm text-gray-500">
                  Funcionalidade de comentários será implementada na Fase 2
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar com informações e ações */}
        <div className="space-y-6">
          {/* Informações da tarefa */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Responsável</label>
                <div className="flex items-center space-x-2 mt-1">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{getUserName(task.assignedTo)}</span>
                </div>
              </div>

              <Separator />

              <div>
                <label className="text-sm font-medium text-gray-500">Solicitante</label>
                <div className="flex items-center space-x-2 mt-1">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{getUserName(task.requestedBy)}</span>
                </div>
              </div>

              <Separator />

              <div>
                <label className="text-sm font-medium text-gray-500">Data de criação</label>
                <div className="flex items-center space-x-2 mt-1">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{formatDateShort(task.createdAt)}</span>
                </div>
              </div>

              <Separator />

              <div>
                <label className="text-sm font-medium text-gray-500">Data de vencimento</label>
                <div className="flex items-center space-x-2 mt-1">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-900'}`}>
                    {formatDateShort(task.dueDate)}
                  </span>
                </div>
                <p className={`text-xs mt-1 ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                  {formatTimeRemaining(task.dueDate)}
                </p>
              </div>

              {task.completedAt && (
                <>
                  <Separator />
                  <div>
                    <label className="text-sm font-medium text-gray-500">Concluída em</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-gray-900">{formatDateShort(task.completedAt)}</span>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Ações */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {canStart && (
                <Button 
                  className="w-full" 
                  onClick={() => handleStatusChange('em_andamento')}
                >
                  <Play className="w-4 h-4 mr-2" />
                  Iniciar Tarefa
                </Button>
              )}

              {canComplete && (
                <Button 
                  className="w-full" 
                  onClick={() => handleStatusChange('concluida')}
                  variant={task.status === 'em_andamento' ? 'default' : 'outline'}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Marcar como Concluída
                </Button>
              )}

              <Button variant="outline" className="w-full" disabled>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reatribuir
              </Button>

              <p className="text-xs text-gray-500 text-center">
                Reatribuição será implementada na próxima versão
              </p>
            </CardContent>
          </Card>

          {/* Contagem regressiva */}
          {!task.completedAt && (
            <Card className={isOverdue ? 'border-red-200 bg-red-50' : ''}>
              <CardHeader>
                <CardTitle className={`text-lg ${isOverdue ? 'text-red-700' : ''}`}>
                  {isOverdue ? 'Tarefa Atrasada' : 'Tempo Restante'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className={`text-2xl font-bold ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                    {formatTimeRemaining(task.dueDate)}
                  </div>
                  <p className={`text-sm mt-1 ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                    {isOverdue ? 'Precisa de atenção urgente' : 'Para o vencimento'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}