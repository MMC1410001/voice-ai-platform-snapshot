import React, { useState } from 'react';
import { Calendar, Clock, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Task, User } from '../types';
import { TaskModal } from './TaskModal';
import { taskService } from '../utils/taskStorage';

interface TimelineProps {
  user: User;
  tasks: Task[];
  onTasksChange: () => void;
}

export const Timeline: React.FC<TimelineProps> = ({ 
  user, 
  tasks, 
  onTasksChange 
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');

  // Get calendar dates for the current month
  const getCalendarDates = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // First day of the month
    const firstDay = new Date(year, month, 1);
    // Last day of the month
    const lastDay = new Date(year, month + 1, 0);
    
    // Start from the first Monday of the week containing the first day
    const startDate = new Date(firstDay);
    const dayOfWeek = firstDay.getDay();
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday = 0
    startDate.setDate(firstDay.getDate() - daysToSubtract);
    
    // Generate 42 days (6 weeks) to fill the calendar grid
    const dates = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      dates.push(date);
    }
    
    return dates;
  };

  const calendarDates = getCalendarDates();
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getTasksForDate = (date: Date) => {
    // Use local date string to avoid timezone issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    
    return tasks
      .filter(task => task.taskDate === dateStr)
      .sort((a, b) => {
        if (!a.startTime) return 1;
        if (!b.startTime) return -1;
        return a.startTime.localeCompare(b.startTime);
      });
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
  };

  const handleTimeSlotClick = (timeSlot: string) => {
    if (selectedDate) {
      setSelectedTimeSlot(timeSlot);
      setIsModalOpen(true);
    }
  };

  const handleCreateTask = () => {
    setSelectedTimeSlot('');
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id' | 'userId' | 'createdAt'>) => {
    try {
      await taskService.createTask({ ...taskData, userId: user.id });
      onTasksChange();
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(currentDate.getMonth() - 1);
    } else {
      newDate.setMonth(currentDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    return slots;
  };

  const timeSlots = getTimeSlots();

  return (
    <div className="p-4 lg:p-8 h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2">Calendar Timeline</h1>
          <p className="text-sm lg:text-base text-gray-400">Click on a date to view tasks, then click time slots to add tasks</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-[#1f1f1f] rounded-lg border border-gray-800">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="px-4 py-2 text-white font-medium min-w-[200px] text-center">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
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

      <div className="flex-1 flex flex-col lg:flex-row gap-6">
        {/* Calendar Grid */}
        <div className="flex-1 bg-[#1f1f1f] rounded-xl border border-gray-800 p-4 lg:p-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {dayNames.map((day) => (
              <div key={day} className="text-center text-gray-400 font-medium py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Dates */}
          <div className="grid grid-cols-7 gap-2">
            {calendarDates.map((date, index) => {
              const dayTasks = getTasksForDate(date);
              const isSelected = selectedDate?.toDateString() === date.toDateString();
              const isTodayDate = isToday(date);
              const isCurrentMonthDate = isCurrentMonth(date);

              return (
                <div
                  key={index}
                  onClick={() => handleDateClick(date)}
                  className={`
                    min-h-[100px] p-2 rounded-lg cursor-pointer transition-all border
                    ${isSelected 
                      ? 'bg-[#5eead4]/20 border-[#5eead4]' 
                      : 'bg-[#2a2a2a] border-gray-700 hover:border-gray-600'
                    }
                    ${!isCurrentMonthDate ? 'opacity-50' : ''}
                  `}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-sm font-medium ${
                      isTodayDate ? 'text-[#5eead4]' : 
                      isCurrentMonthDate ? 'text-white' : 'text-gray-500'
                    }`}>
                      {date.getDate()}
                    </span>
                    {isTodayDate && (
                      <div className="w-2 h-2 bg-[#5eead4] rounded-full" />
                    )}
                  </div>
                  
                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map((task) => (
                      <div
                        key={task.id}
                        className={`text-xs p-1 rounded truncate ${
                          task.status === 'Done' ? 'bg-green-500/30 text-green-300' :
                          task.status === 'In Progress' ? 'bg-blue-500/30 text-blue-300' :
                          'bg-gray-500/30 text-gray-300'
                        }`}
                      >
                        {task.startTime && (
                          <span className="mr-1">
                            {new Date(`2000-01-01T${task.startTime}`).toLocaleTimeString('en-US', {
                              hour: 'numeric',
                              minute: '2-digit',
                              hour12: true
                            })}
                          </span>
                        )}
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-xs text-gray-400">
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Day Detail View */}
        {selectedDate && (
          <div className="w-full lg:w-80 bg-[#1f1f1f] rounded-xl border border-gray-800 flex flex-col max-h-96 lg:max-h-none">
            <div className="p-4 border-b border-gray-800">
              <h3 className="text-lg font-semibold text-white">
                {selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              <p className="text-gray-400 text-sm">
                {getTasksForDate(selectedDate).length} task(s) scheduled
              </p>
            </div>

            <div className="flex-1 overflow-y-auto">
              {timeSlots.map((timeSlot) => {
                const [hour] = timeSlot.split(':').map(Number);
                const tasksAtTime = getTasksForDate(selectedDate).filter(task => {
                  if (!task.startTime) return false;
                  const [taskHour] = task.startTime.split(':').map(Number);
                  return taskHour === hour;
                });

                return (
                  <div
                    key={timeSlot}
                    onClick={() => handleTimeSlotClick(timeSlot)}
                    className="border-b border-gray-800 p-3 hover:bg-[#2a2a2a] cursor-pointer transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="text-xs text-gray-400 w-12 pt-1">
                        {new Date(`2000-01-01T${timeSlot}`).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          hour12: true
                        })}
                      </div>
                      
                      <div className="flex-1">
                        {tasksAtTime.length > 0 ? (
                          <div className="space-y-1">
                            {tasksAtTime.map((task) => (
                              <div
                                key={task.id}
                                className={`p-2 rounded text-xs ${
                                  task.status === 'Done' ? 'bg-green-500/20 text-green-300' :
                                  task.status === 'In Progress' ? 'bg-blue-500/20 text-blue-300' :
                                  'bg-gray-500/20 text-gray-300'
                                }`}
                              >
                                <div className="font-medium">{task.title}</div>
                                <div className="text-gray-400">
                                  {task.startTime} - {task.endTime || 'No end time'}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-gray-500 text-xs py-1">
                            Click to add task
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        userId={user.id}
        selectedDate={selectedDate}
        selectedTimeSlot={selectedTimeSlot}
      />
    </div>
  );
};