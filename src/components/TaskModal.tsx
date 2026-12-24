import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, Tag, Bell, Repeat } from 'lucide-react';
import { Task } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'userId' | 'createdAt'>) => void;
  task?: Task;
  userId: string;
  selectedDate?: Date | null;
  selectedTimeSlot?: string;
}

export const TaskModal: React.FC<TaskModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  task, 
  userId,
  selectedDate,
  selectedTimeSlot
}) => {
  const [formData, setFormData] = useState({
    title: '',
    day: '',
    taskDate: '',
    startTime: '',
    endTime: '',
    status: 'To Do' as Task['status'],
    notes: '',
    category: '',
    reminder: {
      dateTime: '',
      isEnabled: false,
      type: 'custom'
    },
    isRepeating: false
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title,
        day: task.day,
        taskDate: task.taskDate,
        startTime: task.startTime,
        endTime: task.endTime,
        status: task.status,
        notes: task.notes,
        category: task.category,
        reminder: task.reminder,
        isRepeating: task.isRepeating || false
      });
    } else {
      // Use selected date and time slot if provided
      let defaultDay = '';
      let defaultDate = '';
      let defaultStartTime = selectedTimeSlot || '';

      if (selectedDate) {
        defaultDay = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
        defaultDate = selectedDate.toISOString().split('T')[0];
      } else {
        // Fallback to current day logic
        const urlParams = new URLSearchParams(window.location.search);
        const selectedDayParam = urlParams.get('selectedDay');
        const selectedDateParam = urlParams.get('selectedDate');
        const today = new Date();
        defaultDay = selectedDayParam || today.toLocaleDateString('en-US', { weekday: 'long' });
        
        if (selectedDateParam) {
          defaultDate = selectedDateParam;
        } else {
          const getDateForDay = (dayName: string) => {
            const today = new Date();
            const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
            const currentDayIndex = localToday.getDay();
            const targetDayIndex = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(dayName);
            
            let daysUntilTarget = (targetDayIndex - currentDayIndex + 7) % 7;
            if (daysUntilTarget === 0) {
              daysUntilTarget = 0;
            }
            
            const targetDate = new Date(localToday);
            targetDate.setDate(localToday.getDate() + daysUntilTarget);
            
            return targetDate.toISOString().split('T')[0];
          };
          
          defaultDate = getDateForDay(defaultDay);
        }
      }
      
      setFormData({
        title: '',
        day: defaultDay,
        taskDate: defaultDate || new Date().toISOString().split('T')[0],
        startTime: defaultStartTime,
        endTime: '',
        status: 'To Do',
        notes: '',
        category: 'Personal',
        reminder: {
          dateTime: '',
          isEnabled: false,
          type: 'custom'
        },
        isRepeating: false
      });
    }
  }, [task, isOpen, selectedDate, selectedTimeSlot]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate reminder dateTime based on type
    let reminderDateTime = formData.reminder.dateTime;
    if (formData.reminder.isEnabled && formData.reminder.type !== 'custom' && formData.startTime) {
      const taskDate = new Date();
      const [hours, minutes] = formData.startTime.split(':');
      taskDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      
      switch (formData.reminder.type) {
        case '10min':
          taskDate.setMinutes(taskDate.getMinutes() - 10);
          break;
        case '30min':
          taskDate.setMinutes(taskDate.getMinutes() - 30);
          break;
        case '1hour':
          taskDate.setHours(taskDate.getHours() - 1);
          break;
        case '1day':
          taskDate.setDate(taskDate.getDate() - 1);
          break;
      }
      
      reminderDateTime = taskDate.toISOString().slice(0, 16);
    }
    
    const taskData = {
      ...formData,
      reminder: {
        ...formData.reminder,
        dateTime: reminderDateTime
      }
    };
    
    onSave(taskData);
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (name.startsWith('reminder.')) {
      const reminderField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        reminder: {
          ...prev.reminder,
          [reminderField]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  if (!isOpen) return null;

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const categories = ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Agency'];
  const reminderTypes = [
    { value: 'custom', label: 'Custom' },
    { value: '10min', label: '10 minutes before' },
    { value: '30min', label: '30 minutes before' },
    { value: '1hour', label: '1 hour before' },
    { value: '1day', label: '1 day before' }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-[#1f1f1f] rounded-xl w-full max-w-lg border border-gray-800 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-800 flex-shrink-0">
          <h2 className="text-xl font-semibold text-white">
            {task ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Task Title
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
                placeholder="What needs to be done?"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Day
                </label>
                <select
                  name="day"
                  value={formData.day}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
                >
                  {days.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Task Date
                </label>
                <input
                  type="date"
                  name="taskDate"
                  value={formData.taskDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                <Tag className="w-4 h-4 inline mr-1" />
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Start Time
                </label>
                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  End Time
                </label>
                <input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Notes (Optional)
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
                className="w-full px-3 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent resize-none"
                placeholder="Add any additional notes..."
              />
            </div>

            {/* Weekly Repeat Option */}
            <div className="bg-[#2a2a2a] rounded-lg p-4">
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
                  <Repeat className="w-4 h-4" />
                  <span>Repeat Weekly</span>
                </label>
                <input
                  type="checkbox"
                  name="isRepeating"
                  checked={formData.isRepeating}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-[#5eead4] bg-[#1f1f1f] border-gray-600 rounded focus:ring-[#5eead4] focus:ring-2"
                />
              </div>
              {formData.isRepeating && (
                <p className="text-xs text-gray-400 mt-2">
                  This task will be created for the same day and time every week
                </p>
              )}
            </div>

            {/* Reminder Section */}
            <div className="bg-[#2a2a2a] rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
                  <Bell className="w-4 h-4" />
                  <span>Set Reminder</span>
                </label>
                <input
                  type="checkbox"
                  name="reminder.isEnabled"
                  checked={formData.reminder.isEnabled}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-[#5eead4] bg-[#1f1f1f] border-gray-600 rounded focus:ring-[#5eead4] focus:ring-2"
                />
              </div>
              
              {formData.reminder.isEnabled && (
                <div className="space-y-3">
                  <select
                    name="reminder.type"
                    value={formData.reminder.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-[#1f1f1f] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
                  >
                    {reminderTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                  
                  {formData.reminder.type === 'custom' && (
                    <input
                      type="datetime-local"
                      name="reminder.dateTime"
                      value={formData.reminder.dateTime}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bg-[#1f1f1f] border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
                    />
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#5eead4] text-black px-6 py-2 rounded-lg font-semibold hover:bg-[#4fd1c7] transition-colors"
              >
                {task ? 'Update Task' : 'Create Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};