import React, { useState } from 'react';
import { Plus, Edit, Trash2, Clock, Tag, ToggleLeft, ToggleRight } from 'lucide-react';
import { Task, User, KanbanViewType } from '../types';
import { TaskModal } from './TaskModal';
import { taskService } from '../utils/taskStorage';

interface KanbanBoardProps {
  user: User;
  tasks: Task[];
  onTasksChange: () => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ 
  user, 
  tasks, 
  onTasksChange 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [viewType, setViewType] = useState<KanbanViewType>('status');

  const statusColumns = [
    { id: 'To Do', title: 'To Do', color: 'bg-gray-500/20 text-gray-400' },
    { id: 'In Progress', title: 'In Progress', color: 'bg-blue-500/20 text-blue-400' },
    { id: 'Done', title: 'Done', color: 'bg-green-500/20 text-green-400' }
  ];

  const categoryColumns = [
    { id: 'Work', title: 'Work', color: 'bg-blue-500/20 text-blue-400' },
    { id: 'Personal', title: 'Personal', color: 'bg-green-500/20 text-green-400' },
    { id: 'Health', title: 'Health', color: 'bg-red-500/20 text-red-400' },
    { id: 'Learning', title: 'Learning', color: 'bg-purple-500/20 text-purple-400' },
    { id: 'Social', title: 'Social', color: 'bg-yellow-500/20 text-yellow-400' },
    { id: 'Agency', title: 'Agency', color: 'bg-pink-500/20 text-pink-400' }
  ];

  const columns = viewType === 'status' ? statusColumns : categoryColumns;

  const getTasksByStatus = (status: Task['status']) => {
    return tasks.filter(task => task.status === status);
  };

  const getTasksByCategory = (category: string) => {
    return tasks.filter(task => task.category === category);
  };

  const getTasksForColumn = (columnId: string) => {
    return viewType === 'status' 
      ? getTasksByStatus(columnId as Task['status'])
      : getTasksByCategory(columnId);
  };

  const handleCreateTask = () => {
    setEditingTask(undefined);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'userId' | 'createdAt'>) => {
    if (editingTask) {
      taskService.updateTask(editingTask.id, taskData, user.id).then(() => {
        onTasksChange();
      }).catch(error => {
        console.error('Error updating task:', error);
      });
    } else {
      taskService.createTask({ ...taskData, userId: user.id }).then(() => {
        onTasksChange();
      }).catch(error => {
        console.error('Error creating task:', error);
      });
    }
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      taskService.deleteTask(taskId, user.id).then(() => {
        onTasksChange();
      }).catch(error => {
        console.error('Error deleting task:', error);
      });
    }
  };

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    
    if (!draggedTask) return;
    
    const updates: Partial<Task> = {};
    
    if (viewType === 'status' && draggedTask.status !== columnId) {
      updates.status = columnId as Task['status'];
    } else if (viewType === 'category' && draggedTask.category !== columnId) {
      updates.category = columnId;
    }
    
    if (Object.keys(updates).length > 0) {
      taskService.updateTask(draggedTask.id, updates, user.id);
      onTasksChange();
    }
    
    setDraggedTask(null);
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2">Kanban Board</h1>
          <p className="text-sm lg:text-base text-gray-400">Drag and drop tasks to update their status</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-[#1f1f1f] rounded-lg p-2 border border-gray-800">
            <span className="text-gray-300 text-sm">View by:</span>
            <button
              onClick={() => setViewType(viewType === 'status' ? 'category' : 'status')}
              className="flex items-center space-x-2 text-[#5eead4] hover:text-[#4fd1c7] transition-colors"
            >
              {viewType === 'status' ? <ToggleLeft className="w-5 h-5" /> : <ToggleRight className="w-5 h-5" />}
              <span className="text-sm font-medium capitalize">{viewType}</span>
            </button>
          </div>
          
          <button
            onClick={handleCreateTask}
            className="bg-[#5eead4] text-black px-4 lg:px-6 py-2 lg:py-3 rounded-lg font-semibold hover:bg-[#4fd1c7] transition-colors flex items-center space-x-2 text-sm lg:text-base"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">New Task</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {columns.map((column) => {
          const columnTasks = getTasksForColumn(column.id);
          
          return (
            <div
              key={column.id}
              className="bg-[#1f1f1f] rounded-xl border border-gray-800"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="p-6 border-b border-gray-800">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">{column.title}</h2>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${column.color}`}>
                    {columnTasks.length}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-4 min-h-[400px]">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task)}
                    className="bg-[#2a2a2a] rounded-lg p-4 hover:bg-[#333] transition-colors cursor-move group border border-transparent hover:border-gray-600"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-white font-medium flex-1 pr-2">{task.title}</h3>
                      
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditTask(task)}
                          className="p-1 hover:bg-[#4a4a4a] rounded text-gray-400 hover:text-white"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1 hover:bg-red-500/20 rounded text-gray-400 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      {viewType === 'status' ? (
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          task.category === 'Work' ? 'bg-blue-500/20 text-blue-400' :
                          task.category === 'Personal' ? 'bg-green-500/20 text-green-400' :
                          task.category === 'Health' ? 'bg-red-500/20 text-red-400' :
                          task.category === 'Learning' ? 'bg-purple-500/20 text-purple-400' :
                          task.category === 'Social' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-pink-500/20 text-pink-400'
                        }`}>
                          <Tag className="w-3 h-3 inline mr-1" />
                          {task.category}
                        </span>
                      ) : (
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          task.status === 'Done' ? 'bg-green-500/20 text-green-400' :
                          task.status === 'In Progress' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {task.status}
                        </span>
                      )}
                      
                      <span className="text-xs text-gray-400">{task.day}</span>
                    </div>

                    {task.startTime && (
                      <div className="flex items-center space-x-1 text-xs text-gray-400 mb-2">
                        <Clock className="w-3 h-3" />
                        <span>
                          {new Date(`2000-01-01T${task.startTime}`).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true
                          })}
                        </span>
                      </div>
                    )}

                    {task.notes && (
                      <p className="text-gray-300 text-sm line-clamp-2">{task.notes}</p>
                    )}
                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <div className="text-4xl mb-2">📋</div>
                    <p className="text-sm">No tasks in {column.title.toLowerCase()}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        task={editingTask}
        userId={user.id}
      />
    </div>
  );
};