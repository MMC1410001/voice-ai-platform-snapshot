import { User } from '../types';

import { authAPI } from '../services/api';

const STORAGE_KEY = 'weekly_streak_user';

export const authService = {
  login: async (email: string, password: string): Promise<User | null> => {
    try {
      const response = await authAPI.login({ email, password });
      const userData = {
        ...response.data.user,
        token: response.data.token
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      return userData;
    } catch (error) {
      console.error('Login error:', error);
      return null;
    }
  },

  register: async (username: string, email: string, password: string): Promise<User> => {
    try {
      const response = await authAPI.register({ username, email, password });
      const userData = {
        ...response.data.user,
        token: response.data.token
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
      return userData;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
  },

  getCurrentUser: (): User | null => {
    const userData = localStorage.getItem(STORAGE_KEY);
    return userData ? JSON.parse(userData) : null;
  },

  updateUser: (user: User) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    
    // Also update on backend
    authAPI.updateProfile({
      username: user.username,
      email: user.email,
      settings: user.settings
    }).catch(error => {
      console.error('Failed to update user on backend:', error);
    });
  }
};