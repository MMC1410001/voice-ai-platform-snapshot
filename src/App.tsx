import React, { useState, useEffect } from 'react';
import { Flame, MessageCircle, Sparkles } from 'lucide-react';
import { AuthForm } from './components/AuthForm';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { WeeklyPlanner } from './components/WeeklyPlanner';
import { TasksList } from './components/TasksList';
import { KanbanBoard } from './components/KanbanBoard';
import { Timeline } from './components/Timeline';
import { Achievements } from './components/Achievements';
import { Settings } from './components/Settings';
import { StreakModal } from './components/StreakModal';
import { Footer } from './components/Footer';
import { AIChatbot } from './components/AIChatbot';
import { User, Task, ViewMode, StreakModalData } from './types';
import { authService } from './utils/auth';
import { taskService } from './utils/taskStorage';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentView, setCurrentView] = useState<ViewMode>('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [showChatbot, setShowChatbot] = useState(false);
  const [streakModal, setStreakModal] = useState<StreakModalData>({
    isVisible: false,
    newStreak: 0,
    achievement: undefined
  });

  useEffect(() => {
    // Check for existing user session
    const existingUser = authService.getCurrentUser();
    if (existingUser) {
      setUser(existingUser);
      loadTasks(existingUser.id);
      // Start the cron job for streak checking
      taskService.startCron();
    }
    setIsLoading(false);
    
    // Listen for streak updates
    const handleStreakUpdate = (event: CustomEvent) => {
      setStreakModal({
        isVisible: true,
        newStreak: event.detail.newStreak,
        achievement: event.detail.achievements[0] // Show first achievement if any
      });
      
      // Refresh user data
      const updatedUser = authService.getCurrentUser();
      if (updatedUser) {
        setUser(updatedUser);
      }
    };
    
    window.addEventListener('streak-updated', handleStreakUpdate as EventListener);
    
    return () => {
      window.removeEventListener('streak-updated', handleStreakUpdate as EventListener);
    };
  }, []);

  const loadTasks = (userId: string) => {
    taskService.getTasks(userId).then(userTasks => {
      setTasks(userTasks);
    }).catch(error => {
      console.error('Error loading tasks:', error);
      setTasks([]);
    });
  };

  const handleAuthenticated = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    loadTasks(authenticatedUser.id);
    taskService.startCron();
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setTasks([]);
    setCurrentView('dashboard');
  };

  const handleTasksChange = () => {
    if (user) {
      loadTasks(user.id);
      // Refresh user data in case streak was updated
      const updatedUser = authService.getCurrentUser();
      if (updatedUser) {
        setUser(updatedUser);
      }
    }
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const renderCurrentView = () => {
    if (!user) return null;

    switch (currentView) {
      case 'dashboard':
        return <Dashboard user={user} tasks={tasks} onViewChange={setCurrentView} />;
      case 'weekly':
        return <WeeklyPlanner user={user} tasks={tasks} onTasksChange={handleTasksChange} />;
      case 'tasks':
        return <TasksList user={user} tasks={tasks} onTasksChange={handleTasksChange} />;
      case 'kanban':
        return <KanbanBoard user={user} tasks={tasks} onTasksChange={handleTasksChange} />;
      case 'timeline':
        return <Timeline user={user} tasks={tasks} onTasksChange={handleTasksChange} />;
      case 'achievements':
        return <Achievements user={user} />;
      case 'settings':
        return <Settings user={user} onUserUpdate={handleUserUpdate} />;
      default:
        return <Dashboard user={user} tasks={tasks} onViewChange={setCurrentView} />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#5eead4] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading Sched...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm onAuthenticated={handleAuthenticated} />;
  }

  return (
    <>
      <div className="min-h-screen bg-[#121212] flex flex-col">
        <div className="flex flex-1">
          <Navigation
            currentView={currentView}
            onViewChange={setCurrentView}
            user={user}
            onLogout={handleLogout}
          />
          
          <main className="flex-1 overflow-auto lg:ml-64">
            {renderCurrentView()}
          </main>
        </div>
        
        <Footer />
      </div>
      
      {/* AI Chatbot Button */}
      <button
        onClick={() => setShowChatbot(!showChatbot)}
        className="fixed bottom-6 right-6 z-40 group bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] text-black p-4 rounded-2xl shadow-2xl hover:shadow-[#5eead4]/25 transition-all duration-300 transform hover:scale-110 hover:rotate-3"
      >
        <div className="relative">
          <MessageCircle className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse">
            <Sparkles className="w-2 h-2 text-white absolute top-0.5 left-0.5" />
          </div>
        </div>
        <div className="absolute -top-12 right-0 bg-black/90 text-white text-xs px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap backdrop-blur-sm">
          Plan your day with AI ✨
        </div>
      </button>
      
      {/* AI Chatbot */}
      <AIChatbot
        isOpen={showChatbot}
        onClose={() => setShowChatbot(false)}
        user={user}
        onTasksCreated={handleTasksChange}
      />
      
      <StreakModal
        isVisible={streakModal.isVisible}
        newStreak={streakModal.newStreak}
        achievements={streakModal.achievement ? [streakModal.achievement] : []}
        onClose={() => setStreakModal({ isVisible: false, newStreak: 0 })}
      />
    </>
  );
}

export default App;