const API_BASE_URL = 'https://api.example.com/api';
// const API_BASE_URL = 'http://localhost:6001/api'; // Development only

// Get auth token from localStorage
const getAuthToken = () => {
  const userData = localStorage.getItem('weekly_streak_user');
  if (userData) {
    const user = JSON.parse(userData);
    return user.token;
  }
  return null;
};

// Create axios-like request function
const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(error.message || 'Request failed');
  }

  return response.json();
};

// Auth API
export const authAPI = {
  register: async (userData: { username: string; email: string; password: string }) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  login: async (credentials: { email: string; password: string }) => {
    return apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  getProfile: async () => {
    return apiRequest('/auth/profile');
  },

  updateProfile: async (userData: { username: string; email: string; settings: any }) => {
    return apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
};

// Tasks API
export const tasksAPI = {
  create: async (taskData: any) => {
    return apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  getAll: async (filters?: any) => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          queryParams.append(key, filters[key]);
        }
      });
    }
    const queryString = queryParams.toString();
    return apiRequest(`/tasks${queryString ? `?${queryString}` : ''}`);
  },

  update: async (taskId: string, updates: any) => {
    return apiRequest(`/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  delete: async (taskId: string) => {
    return apiRequest(`/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },

  getTimeline: async (weekOffset = 0) => {
    return apiRequest(`/tasks/timeline?weekOffset=${weekOffset}`);
  },

  getStats: async () => {
    return apiRequest('/tasks/stats');
  },
};

// AI API
export const aiAPI = {
  chat: async (message: string, conversationHistory?: any[]) => {
    return apiRequest('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, conversationHistory }),
    });
  },

  createTasksFromSchedule: async (schedule: any) => {
    return apiRequest('/ai/create-tasks', {
      method: 'POST',
      body: JSON.stringify({ schedule }),
    });
  },
};