import React, { useState } from 'react';
import { Search, Filter, Plus, Edit, Trash2, Clock, Tag } from 'lucide-react';
import { Task, User } from '../types';
import { TaskModal } from './TaskModal';
import { taskService } from '../utils/taskStorage';

interface TasksListProps {
  user: User;
  tasks: Task[];
  onTasksChange: () => void;
}

export const TasksList: React.FC<TasksListProps> = ({ 
  user, 
  tasks, 
  onTasksChange 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterDay, setFilterDay] = useState<string>('all');

  const categories = ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Agency'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         task.notes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || task.category === filterCategory;
    const matchesDay = filterDay === 'all' || task.day === filterDay;

    return matchesSearch && matchesStatus && matchesCategory && matchesDay;
  });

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

  const handleStatusChange = (taskId: string, newStatus: Task['status']) => {
    taskService.updateTask(taskId, { status: newStatus }, user.id).then(() => {
      onTasksChange();
    }).catch(error => {
      console.error('Error updating task status:', error);
    });
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2">All Tasks</h1>
          <p className="text-sm lg:text-base text-gray-400">{filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} found</p>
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

      {/* Filters */}
      <div className="bg-[#1f1f1f] rounded-xl p-6 mb-6 border border-gray-800">
        <div className="flex items-center space-x-4 mb-4 flex-wrap">
          <Filter className="w-5 h-5 text-gray-400" />
          <span className="text-white font-medium">Filters</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
          >
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={filterDay}
            onChange={(e) => setFilterDay(e.target.value)}
            className="px-4 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
          >
            <option value="all">All Days</option>
            {days.map(day => (
              <option key={day} value={day}>{day}</option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearchTerm('');
              setFilterStatus('all');
              setFilterCategory('all');
              setFilterDay('all');
            }}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg transition-colors text-sm"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="bg-[#1f1f1f] border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <h3 className="text-xl font-semibold text-white">{task.title}</h3>
                    
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value as Task['status'])}
                      className={`px-3 py-1 rounded-full text-sm font-medium border-none outline-none cursor-pointer ${
                        task.status === 'Done' ? 'bg-green-500/20 text-green-400' :
                        task.status === 'In Progress' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-6 text-sm text-gray-400 mb-3">
                    <div className="flex items-center space-x-2">
                      <Tag className="w-4 h-4" />
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        task.category === 'Work' ? 'bg-blue-500/20 text-blue-400' :
                        task.category === 'Personal' ? 'bg-green-500/20 text-green-400' :
                        task.category === 'Health' ? 'bg-red-500/20 text-red-400' :
                        task.category === 'Learning' ? 'bg-purple-500/20 text-purple-400' :
                        task.category === 'Social' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-pink-500/20 text-pink-400'
                      }`}>
                        {task.category}
                      </span>
                    </div>
                    
                    <div>{task.day}</div>
                    
                    {task.startTime && (
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {new Date(`2000-01-01T${task.startTime}`).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  {task.notes && (
                    <p className="text-gray-300 text-sm">{task.notes}</p>
                  )}
                </div>

                <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleEditTask(task)}
                    className="p-2 hover:bg-[#2a2a2a] rounded-lg text-gray-400 hover:text-white transition-colors"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="p-2 hover:bg-red-500/20 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <div className="bg-[#1f1f1f] rounded-xl p-8 border border-gray-800">
              <div className="text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-white mb-2">No tasks found</h3>
              <p className="text-gray-400 mb-6">
                {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' || filterDay !== 'all'
                  ? 'Try adjusting your filters to see more tasks'
                  : 'Create your first task to get started on your productivity journey'
                }
              </p>
              <button
                onClick={handleCreateTask}
                className="bg-[#5eead4] text-black px-6 py-3 rounded-lg font-semibold hover:bg-[#4fd1c7] transition-colors"
              >
                Create Task
              </button>
            </div>
          </div>
        )}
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