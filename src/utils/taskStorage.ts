import { tasksAPI } from '../services/api';
import { Task, User } from '../types';
import { authService } from './auth';
import { checkForNewAchievements } from './achievements';

// Cron job simulation - runs every minute to check for end of day
let cronInterval: NodeJS.Timeout | null = null;

const startStreakCron = () => {
  if (cronInterval) clearInterval(cronInterval);
  
  cronInterval = setInterval(() => {
    const now = new Date();
    // Check if it's 11:59 PM (end of day)
    if (now.getHours() === 23 && now.getMinutes() === 59) {
      checkEndOfDayStreak();
    }
  }, 60000); // Check every minute
};

const checkEndOfDayStreak = () => {
  const user = authService.getCurrentUser();
  if (!user) return;

  const today = new Date().toDateString();
  
  // Get today's tasks from backend
  tasksAPI.getAll({ taskDate: new Date().toISOString().split('T')[0] })
    .then(response => {
      const todayTasks = response.data.tasks;

      if (todayTasks.length === 0) return;

      const allTasksDone = todayTasks.every((task: Task) => task.status === 'Done');
      const lastCompleted = user.lastCompletedDate ? new Date(user.lastCompletedDate).toDateString() : null;

      if (lastCompleted === today) {
        // Already processed today
        return;
      }

      if (!allTasksDone) {
        // Reset streak to 0 if tasks are incomplete
        if (user.streak > 0) {
          const updatedUser: User = {
            ...user,
            streak: 0,
            lastCompletedDate: null,
            achievements: user.achievements // Keep existing achievements
          };

          authService.updateUser(updatedUser);
          console.log('Streak reset to 0 - incomplete tasks');
        }
        return;
      }

      // All tasks completed - calculate new streak
      if (allTasksDone) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        let newStreak;
        if (lastCompleted === yesterdayStr) {
          // Consecutive day - increase by 1
          newStreak = user.streak + 1;
        } else {
          // Gap in days or first completion - start at 1
          newStreak = 1;
        }

        const newAchievements = checkForNewAchievements(newStreak, user.achievements);
        
        const updatedUser: User = {
          ...user,
          streak: newStreak,
          lastCompletedDate: today,
          achievements: [...user.achievements, ...newAchievements]
        };

        authService.updateUser(updatedUser);
        
        // Trigger streak modal
        window.dispatchEvent(new CustomEvent('streak-updated', { 
          detail: { 
            newStreak,
            achievements: newAchievements 
          } 
        }));
      }
    })
    .catch(error => {
      console.error('Error checking streak:', error);
    });
};

export const taskService = {
  startCron: startStreakCron,
  
  getTasks: async (userId: string): Promise<Task[]> => {
    try {
      const response = await tasksAPI.getAll();
      return response.data.tasks;
    } catch (error) {
      console.error('Error fetching tasks:', error);
      return [];
    }
  },

  createTask: async (taskData: Omit<Task, 'id' | 'createdAt'>): Promise<Task> => {
    try {
      if (taskData.isRepeating) {
        // Create tasks for the next 12 weeks, but each with the correct date
        const tasks = [];
        const baseDate = new Date(taskData.taskDate);
        const dayName = taskData.day;
        
        for (let i = 0; i < 12; i++) {
          // Calculate the correct date for this day in each week
          const weekDate = new Date(baseDate);
          weekDate.setDate(baseDate.getDate() + (i * 7));
          
          const weekTaskData = {
            ...taskData,
            taskDate: weekDate.toISOString().split('T')[0],
            day: dayName, // Ensure day stays consistent
            isRepeating: i === 0 // Only mark the first task as repeating
          };
          
          const response = await tasksAPI.create(weekTaskData);
          tasks.push(response.data.task);
        }
        
        return tasks[0]; // Return the first task
      } else {
        const response = await tasksAPI.create(taskData);
        return response.data.task;
      }
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  },

  updateTask: async (taskId: string, updates: Partial<Task>, userId: string): Promise<Task | null> => {
    try {
      const response = await tasksAPI.update(taskId, updates);
      return response.data.task;
    } catch (error) {
      console.error('Error updating task:', error);
      return null;
    }
  },

  deleteTask: async (taskId: string, userId: string): Promise<void> => {
    try {
      await tasksAPI.delete(taskId);
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  },

  checkAndUpdateStreak: (userId: string) => {
    // This is now handled by the cron job
    // But we can still allow manual checking for immediate feedback
    checkEndOfDayStreak();
  }
};