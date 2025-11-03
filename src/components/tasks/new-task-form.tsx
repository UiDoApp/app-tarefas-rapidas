'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft,
  Plus,
  X,
  Calendar,
  User,
  AlertTriangle,
  CheckSquare
} from 'lucide-react';
import { Task, User as UserType, Priority, ChecklistItem } from '@/lib/types';
import { calculateDueDate } from '@/lib/mock-data';
import { priorityConfig } from '@/lib/utils-tasks';

interface NewTaskFormProps {
  users: UserType[];
  onBack: () => void;
  onCreateTask: (task: Omit<Task, 'id'>) => void;
}

export function NewTaskForm({ users, onBack, onCreateTask }: NewTaskFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medio' as Priority,
    assignedTo: '',
  });
  
  const [checklist, setChecklist] = useState<Omit<ChecklistItem, 'id'>[]>([]);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.assignedTo) return;

    setIsSubmitting(true);

    const now = new Date();
    const dueDate = calculateDueDate(now, formData.priority);

    const newTask: Omit<Task, 'id'> = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      status: 'novo',
      assignedTo: formData.assignedTo,
      requestedBy: '1', // ID do usuário atual (simulado)
      createdAt: now,
      dueDate,
      checklist: checklist.length > 0 ? checklist.map((item, index) => ({
        id: `checklist-${now.getTime()}-${index}`,
        text: item.text,
        completed: false,
      })) : undefined,
      history: [
        {
          id: `history-${now.getTime()}`,
          action: 'created',
          userId: '1',
          timestamp: now,
          details: 'Tarefa criada',
        },
      ],
    };

    onCreateTask(newTask);
    setIsSubmitting(false);
  };

  const addChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    
    setChecklist([...checklist, { text: newChecklistItem.trim(), completed: false }]);
    setNewChecklistItem('');
  };

  const removeChecklistItem = (index: number) => {
    setChecklist(checklist.filter((_, i) => i !== index));
  };

  const getDueDatePreview = () => {
    const dueDate = calculateDueDate(new Date(), formData.priority);
    return dueDate.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
        <div className="h-6 w-px bg-gray-300" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Nova Tarefa</h1>
          <p className="text-gray-600">Criar uma nova tarefa para a equipe</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informações básicas */}
            <Card>
              <CardHeader>
                <CardTitle>Informações da Tarefa</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: Revisar proposta comercial cliente ABC"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Descreva os detalhes da tarefa..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="priority">Prioridade *</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value: Priority) => setFormData({ ...formData, priority: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="urgente">
                          <div className="flex items-center space-x-2">
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                            <span>Urgente (24h)</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="medio">
                          <div className="flex items-center space-x-2">
                            <AlertTriangle className="w-4 h-4 text-yellow-600" />
                            <span>Médio (48h)</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="simples">
                          <div className="flex items-center space-x-2">
                            <AlertTriangle className="w-4 h-4 text-green-600" />
                            <span>Simples (96h)</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="assignedTo">Responsável *</Label>
                    <Select
                      value={formData.assignedTo}
                      onValueChange={(value) => setFormData({ ...formData, assignedTo: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar responsável" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.filter(u => u.status === 'ativo').map(user => (
                          <SelectItem key={user.id} value={user.id}>
                            <div className="flex items-center space-x-2">
                              <User className="w-4 h-4" />
                              <span>{user.name}</span>
                              <Badge variant="outline" className="text-xs">
                                {user.role === 'gestor' ? 'Gestor' : 'Membro'}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Checklist */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckSquare className="w-5 h-5 mr-2" />
                  Checklist (Opcional)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    value={newChecklistItem}
                    onChange={(e) => setNewChecklistItem(e.target.value)}
                    placeholder="Adicionar item ao checklist..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addChecklistItem())}
                  />
                  <Button type="button" variant="outline" onClick={addChecklistItem}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {checklist.length > 0 && (
                  <div className="space-y-2">
                    {checklist.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">{item.text}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeChecklistItem(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar com preview */}
          <div className="space-y-6">
            {/* Preview da tarefa */}
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {formData.title && (
                  <div>
                    <Label className="text-sm font-medium text-gray-500">Título</Label>
                    <p className="text-sm text-gray-900 mt-1">{formData.title}</p>
                  </div>
                )}

                <Separator />

                <div>
                  <Label className="text-sm font-medium text-gray-500">Prioridade</Label>
                  <div className="mt-1">
                    <Badge 
                      variant="outline" 
                      className={priorityConfig[formData.priority].color}
                    >
                      {priorityConfig[formData.priority].label}
                    </Badge>
                  </div>
                </div>

                <Separator />

                {formData.assignedTo && (
                  <>
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Responsável</Label>
                      <p className="text-sm text-gray-900 mt-1">
                        {users.find(u => u.id === formData.assignedTo)?.name}
                      </p>
                    </div>
                    <Separator />
                  </>
                )}

                <div>
                  <Label className="text-sm font-medium text-gray-500">Vencimento</Label>
                  <div className="flex items-center space-x-2 mt-1">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {getDueDatePreview()}
                    </span>
                  </div>
                </div>

                {checklist.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <Label className="text-sm font-medium text-gray-500">Checklist</Label>
                      <p className="text-sm text-gray-900 mt-1">
                        {checklist.length} item(s)
                      </p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Ações */}
            <Card>
              <CardHeader>
                <CardTitle>Ações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  type="submit" 
                  className="w-full"
                  disabled={!formData.title.trim() || !formData.assignedTo || isSubmitting}
                >
                  {isSubmitting ? 'Criando...' : 'Criar Tarefa'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full"
                  onClick={onBack}
                >
                  Cancelar
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}