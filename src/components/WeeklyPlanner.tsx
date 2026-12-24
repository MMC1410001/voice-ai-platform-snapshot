import React, { useState } from 'react';
import { Plus, Calendar, Clock, Edit, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Task, User } from '../types';
import { TaskModal } from './TaskModal';
import { taskService } from '../utils/taskStorage';

interface WeeklyPlannerProps {
  user: User;
  tasks: Task[];
  onTasksChange: () => void;
}

export const WeeklyPlanner: React.FC<WeeklyPlannerProps> = ({ 
  user, 
  tasks, 
  onTasksChange 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Get current week dates
  const getCurrentWeekDates = () => {
    const today = new Date();
    const currentDay = today.getDay();
    const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay; // Monday as first day
    
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset + (currentWeekOffset * 7));
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      weekDates.push(date);
    }
    
    return weekDates;
  };

  const weekDates = getCurrentWeekDates();
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];

  const getTasksForDay = (day: string) => {
    const dayIndex = days.indexOf(day);
    const targetDate = weekDates[dayIndex];
    const targetDateStr = targetDate.toISOString().split('T')[0];
    
    return tasks
      .filter(task => {
        // Filter by both day and specific date for this week
        return task.day === day && task.taskDate === targetDateStr;
      })
      .sort((a, b) => {
        if (!a.startTime) return 1;
        if (!b.startTime) return -1;
        return a.startTime.localeCompare(b.startTime);
      });
  };

  const handleCreateTask = (day: string) => {
    const dayIndex = days.indexOf(day);
    const selectedDate = weekDates[dayIndex];
    
    // Set URL parameter to pass selected day to modal
    const url = new URL(window.location.href);
    url.searchParams.set('selectedDay', day);
    url.searchParams.set('selectedDate', selectedDate.toISOString().split('T')[0]);
    window.history.replaceState({}, '', url);
    
    setSelectedDay(day);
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

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeekOffset(prev => direction === 'prev' ? prev - 1 : prev + 1);
  };

  const goToCurrentWeek = () => {
    setCurrentWeekOffset(0);
  };

  return (
    <div className="p-4 lg:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Weekly Planner</h1>
          <p className="text-gray-400">Organize your week for maximum productivity</p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Week Navigation */}
          <div className="flex items-center space-x-2 bg-[#1f1f1f] rounded-lg border border-gray-800">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="px-4 py-2 text-center min-w-[200px]">
              <div className="text-white font-medium">
                {weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
              <div className="text-xs text-gray-400">
                {weekStart.getFullYear()}
              </div>
            </div>
            
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          {currentWeekOffset !== 0 && (
            <button
              onClick={goToCurrentWeek}
              className="px-4 py-2 bg-[#5eead4] text-black rounded-lg font-medium hover:bg-[#4fd1c7] transition-colors text-sm"
            >
              This Week
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 lg:gap-6">
        {days.map((day, index) => {
          const dayTasks = getTasksForDay(day);
          const dayDate = weekDates[index];
          const isToday = dayDate.toDateString() === new Date().toDateString();
          const isPast = dayDate < new Date() && !isToday;

          return (
            <div 
              key={day} 
              className={`bg-[#1f1f1f] rounded-xl border min-h-[400px] lg:min-h-[500px] flex flex-col ${
                isToday ? 'border-[#5eead4]' : 
                isPast ? 'border-gray-700' : 'border-gray-800'
              } ${isPast ? 'opacity-75' : ''}`}
            >
              <div className="p-4 border-b border-gray-800">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className={`font-semibold ${
                      isToday ? 'text-[#5eead4]' : 'text-white'
                    }`}>
                      {day}
                    </h3>
                    <div className="text-xs text-gray-400">
                      {dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                  {isToday && (
                    <div className="w-2 h-2 bg-[#5eead4] rounded-full" />
                  )}
                </div>
                <div className="text-sm text-gray-400">
                  {dayTasks.length} task{dayTasks.length !== 1 ? 's' : ''}
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col">
                <div className="space-y-3 flex-1">
                  {dayTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-[#2a2a2a] rounded-lg p-3 hover:bg-[#333] transition-colors group min-h-[80px] flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-white font-medium text-sm break-words">
                            {task.title}
                          </h4>
                          {task.startTime && (
                            <div className="flex items-center space-x-1 mt-1">
                              <Clock className="w-3 h-3 text-gray-400" />
                              <span className="text-xs text-gray-400">
                                {new Date(`2000-01-01T${task.startTime}`).toLocaleTimeString('en-US', {
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                })}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                          <button
                            onClick={() => handleEditTask(task)}
                            className="p-1 hover:bg-[#4a4a4a] rounded text-gray-400 hover:text-white"
                          >
                            <Edit className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 hover:bg-red-500/20 rounded text-gray-400 hover:text-red-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                          task.category === 'Work' ? 'bg-blue-500/20 text-blue-400' :
                          task.category === 'Personal' ? 'bg-green-500/20 text-green-400' :
                          task.category === 'Health' ? 'bg-red-500/20 text-red-400' :
                          task.category === 'Learning' ? 'bg-purple-500/20 text-purple-400' :
                          task.category === 'Social' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-pink-500/20 text-pink-400'
                        }`}>
                          {task.category}
                        </span>

                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value as Task['status'])}
                          className={`text-xs px-2 py-1 rounded-full border-none outline-none cursor-pointer flex-shrink-0 ${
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
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => handleCreateTask(day)}
                  className="w-full py-3 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:border-[#5eead4] hover:text-[#5eead4] transition-colors flex items-center justify-center space-x-2 mt-auto text-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm">Add Task</span>
                </button>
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