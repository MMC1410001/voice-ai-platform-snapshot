import React from 'react';
import { useState } from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  CheckSquare, 
  Columns, 
  Clock,
  Trophy, 
  Settings,
  LogOut,
  Flame,
  Menu,
  X,
  Sparkles
} from 'lucide-react';
import { ViewMode, User } from '../types';

interface NavigationProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  user: User;
  onLogout: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ 
  currentView, 
  onViewChange, 
  user, 
  onLogout 
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard' as ViewMode, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'weekly' as ViewMode, label: 'Weekly Planner', icon: Calendar },
    { id: 'tasks' as ViewMode, label: 'Tasks', icon: CheckSquare },
    { id: 'kanban' as ViewMode, label: 'Kanban', icon: Columns },
    { id: 'timeline' as ViewMode, label: 'Timeline', icon: Clock },
    { id: 'achievements' as ViewMode, label: 'Achievements', icon: Trophy },
    { id: 'settings' as ViewMode, label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-[#1f1f1f] p-2 rounded-lg border border-gray-800"
      >
        {isMobileMenuOpen ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          <Menu className="w-6 h-6 text-white" />
        )}
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Navigation */}
      <nav className={`
        bg-gradient-to-b from-[#1a1a1a] via-[#1f1f1f] to-[#1a1a1a] border-r border-gray-800/50 w-64 h-screen flex flex-col backdrop-blur-xl
        lg:fixed lg:translate-x-0
        fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-gray-800/30">
          <div className="flex items-center space-x-3 mb-6">
            <img 
              src="/schedLogoBgR.png" 
              alt="Sched Logo" 
              className="w-12 h-12 rounded-xl shadow-lg"
            />
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Sched</h1>
              <p className="text-xs text-gray-400 font-medium">Smart Productivity</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-2xl p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-300 text-sm font-medium">Current Streak</span>
              <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 p-2 rounded-lg">
                <Flame className="w-4 h-4 text-orange-400" />
              </div>
            </div>
            <div className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent mb-2">{user.streak} days</div>
            <div className="text-xs text-gray-400 font-medium">
              Keep going, {user.username}!
            </div>
          </div>
        </div>

        <div className="flex-1 px-4 py-4 overflow-y-auto">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={() => {
                      onViewChange(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`group w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] text-black shadow-lg shadow-[#5eead4]/25'
                        : 'text-gray-300 hover:bg-gradient-to-r hover:from-[#2a2a2a] hover:to-[#333] hover:text-white hover:shadow-md'
                    }`}
                  >
                    <div className={`p-1 rounded-lg transition-all duration-300 ${
                      isActive 
                        ? 'bg-black/10' 
                        : 'group-hover:bg-[#5eead4]/10'
                    }`}>
                      <Icon className={`w-5 h-5 transition-all duration-300 ${
                        isActive ? '' : 'group-hover:text-[#5eead4]'
                      }`} />
                    </div>
                    <span className="font-medium text-sm">{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="p-6 border-t border-gray-800/30 mt-auto">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-[#5eead4] to-[#4fd1c7] rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-black font-semibold text-sm">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <div className="text-white font-semibold text-sm">{user.username}</div>
              <div className="text-xs text-gray-400 font-medium">{user.email}</div>
            </div>
          </div>
          
          <button
            onClick={onLogout}
            className="group w-full flex items-center space-x-3 px-4 py-3 text-gray-300 hover:bg-gradient-to-r hover:from-red-500/10 hover:to-red-600/10 hover:text-red-400 rounded-xl transition-all duration-300 text-sm border border-transparent hover:border-red-500/20"
          >
            <div className="p-1 rounded-lg group-hover:bg-red-500/10 transition-all duration-300">
              <LogOut className="w-4 h-4" />
            </div>
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </nav>
    </>
  );
};