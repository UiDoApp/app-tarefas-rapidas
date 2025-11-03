'use client';

import { useState } from 'react';
import { Sidebar, Header } from '@/components/layout/sidebar';
import { Dashboard } from '@/components/dashboard/dashboard';
import { TaskList } from '@/components/tasks/task-list';
import { TaskDetail } from '@/components/tasks/task-detail';
import { NewTaskForm } from '@/components/tasks/new-task-form';
import { MetricsDashboard } from '@/components/metrics/metrics-dashboard';
import { mockTasks, mockUsers } from '@/lib/mock-data';
import { Task, User } from '@/lib/types';
import { getTaskStatusWithOverdue } from '@/lib/utils-tasks';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [users] = useState<User[]>(mockUsers);
  
  // Simular usuário atual (Ana Silva - Gestora)
  const currentUserId = '1';

  // Calcular tarefas atrasadas para o badge da sidebar
  const overdueTasks = tasks.filter(task => {
    const status = getTaskStatusWithOverdue(task);
    return status === 'atrasada';
  }).length;

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId 
          ? { ...task, ...updates }
          : task
      )
    );
  };

  const handleCreateTask = (newTask: Omit<Task, 'id'>) => {
    const taskWithId: Task = {
      ...newTask,
      id: Date.now().toString(),
    };
    
    setTasks(prevTasks => [taskWithId, ...prevTasks]);
    setActiveTab('tasks');
  };

  const handleViewTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    setActiveTab('task-detail');
  };

  const handleBackToTasks = () => {
    setSelectedTaskId(null);
    setActiveTab('tasks');
  };

  const handleNewTask = () => {
    setActiveTab('new-task');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            tasks={tasks}
            users={users}
            currentUserId={currentUserId}
            onViewTasks={() => setActiveTab('tasks')}
            onViewTask={handleViewTask}
          />
        );
      
      case 'tasks':
        return (
          <TaskList
            tasks={tasks}
            users={users}
            onViewTask={handleViewTask}
            onUpdateTask={handleUpdateTask}
            onNewTask={handleNewTask}
          />
        );
      
      case 'new-task':
        return (
          <NewTaskForm
            users={users}
            onBack={handleBackToTasks}
            onCreateTask={handleCreateTask}
          />
        );
      
      case 'task-detail':
        if (!selectedTaskId) {
          setActiveTab('tasks');
          return null;
        }
        const selectedTask = tasks.find(t => t.id === selectedTaskId);
        if (!selectedTask) {
          setActiveTab('tasks');
          return null;
        }
        return (
          <TaskDetail
            task={selectedTask}
            users={users}
            onBack={handleBackToTasks}
            onUpdateTask={handleUpdateTask}
          />
        );
      
      case 'metrics':
        return (
          <MetricsDashboard
            tasks={tasks}
            users={users}
          />
        );
      
      case 'team':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Equipe</h1>
                <p className="text-gray-600 mt-1">
                  Gerenciar membros e permissões
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map(user => (
                <div key={user.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      {user.phone && (
                        <p className="text-sm text-gray-500">{user.phone}</p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.role === 'gestor' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {user.role === 'gestor' ? 'Gestor' : 'Membro'}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.status === 'ativo' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Estatísticas do usuário */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Tarefas ativas:</span>
                        <span className="ml-1 font-semibold">
                          {tasks.filter(t => t.assignedTo === user.id && t.status !== 'concluida').length}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Atrasadas:</span>
                        <span className="ml-1 font-semibold text-red-600">
                          {tasks.filter(t => {
                            const status = getTaskStatusWithOverdue(t);
                            return t.assignedTo === user.id && status === 'atrasada';
                          }).length}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        overdueTasks={overdueTasks}
        onNewTask={handleNewTask}
      />
      
      <div className="md:pl-64">
        <Header />
        
        <main className="p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}