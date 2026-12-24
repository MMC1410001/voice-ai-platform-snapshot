export interface User {
  id: string;
  username: string;
  email: string;
  streak: number;
  lastCompletedDate: string | null;
  achievements: string[];
  settings: {
    darkMode: boolean;
    notifications: boolean;
  };
}

export interface Task {
  id: string;
  title: string;
  day: string;
  taskDate: string; // ISO date string for the actual date of the task
  startTime: string;
  endTime: string;
  status: 'To Do' | 'In Progress' | 'Done';
  notes: string;
  category: string;
  reminder: {
    dateTime: string;
    isEnabled: boolean;
    type: 'custom' | '10min' | '30min' | '1hour' | '1day';
  };
  isRepeating: boolean;
  userId: string;
  createdAt: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  streakRequired: number;
}

export type ViewMode = 'dashboard' | 'weekly' | 'tasks' | 'kanban' | 'timeline' | 'achievements' | 'settings';

export type KanbanViewType = 'status' | 'category';

export interface StreakModalData {
  isVisible: boolean;
  newStreak: number;
  achievement?: string;
}

export interface AppState {
  user: User | null;
  tasks: Task[];
  currentView: ViewMode;
  isAuthenticated: boolean;
}