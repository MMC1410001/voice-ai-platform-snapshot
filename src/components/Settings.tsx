import React, { useState } from 'react';
import { Settings as SettingsIcon, Bell, Moon, Trash2, Save, User } from 'lucide-react';
import { User as UserType } from '../types';
import { authService } from '../utils/auth';

interface SettingsProps {
  user: UserType;
  onUserUpdate: (user: UserType) => void;
}

export const Settings: React.FC<SettingsProps> = ({ user, onUserUpdate }) => {
  const [formData, setFormData] = useState({
    username: user.username,
    email: user.email,
    darkMode: user.settings.darkMode,
    notifications: user.settings.notifications
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = () => {
    const updatedUser: UserType = {
      ...user,
      username: formData.username,
      email: formData.email,
      settings: {
        darkMode: formData.darkMode,
        notifications: formData.notifications
      }
    };
    
    authService.updateUser(updatedUser);
    onUserUpdate(updatedUser);
  };

  const handleResetStreak = () => {
    if (showResetConfirm) {
      const updatedUser: UserType = {
        ...user,
        streak: 0,
        lastCompletedDate: null,
        achievements: []
      };
      
      authService.updateUser(updatedUser);
      onUserUpdate(updatedUser);
      setShowResetConfirm(false);
    } else {
      setShowResetConfirm(true);
    }
  };

  const handleDeleteAccount = () => {
    if (showDeleteConfirm) {
      authService.logout();
      localStorage.clear();
      window.location.reload();
    } else {
      setShowDeleteConfirm(true);
    }
  };

  return (
    <div className="p-4 lg:p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-sm lg:text-base text-gray-400">Manage your account and preferences</p>
      </div>

      <div className="space-y-6">
        {/* Profile Settings */}
        <div className="bg-[#1f1f1f] rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
            <User className="w-5 h-5" />
            <span>Profile Information</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Username
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-[#2a2a2a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5eead4] focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="mt-6">
            <button
              onClick={handleSave}
              className="bg-[#5eead4] text-black px-6 py-3 rounded-lg font-semibold hover:bg-[#4fd1c7] transition-colors flex items-center space-x-2"
            >
              <Save className="w-5 h-5" />
              <span>Save Changes</span>
            </button>
          </div>
        </div>

        {/* App Preferences */}
        <div className="bg-[#1f1f1f] rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
            <SettingsIcon className="w-5 h-5" />
            <span>App Preferences</span>
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-[#2a2a2a] rounded-lg">
              <div className="flex items-center space-x-3">
                <Moon className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-white font-medium">Dark Mode</div>
                  <div className="text-gray-400 text-sm">Use dark theme across the app</div>
                </div>
              </div>
              <input
                type="checkbox"
                name="darkMode"
                checked={formData.darkMode}
                onChange={handleInputChange}
                className="w-5 h-5 text-[#5eead4] bg-[#1f1f1f] border-gray-600 rounded focus:ring-[#5eead4] focus:ring-2"
              />
            </div>
            
            <div className="flex items-center justify-between p-4 bg-[#2a2a2a] rounded-lg">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-gray-400" />
                <div>
                  <div className="text-white font-medium">Notifications</div>
                  <div className="text-gray-400 text-sm">Receive reminders and achievement alerts</div>
                </div>
              </div>
              <input
                type="checkbox"
                name="notifications"
                checked={formData.notifications}
                onChange={handleInputChange}
                className="w-5 h-5 text-[#5eead4] bg-[#1f1f1f] border-gray-600 rounded focus:ring-[#5eead4] focus:ring-2"
              />
            </div>
          </div>
        </div>

        {/* Progress Stats */}
        <div className="bg-[#1f1f1f] rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-semibold text-white mb-6">Your Progress</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-[#2a2a2a] rounded-lg">
              <div className="text-3xl font-bold text-[#5eead4] mb-2">{user.streak}</div>
              <div className="text-gray-400">Current Streak</div>
            </div>
            
            <div className="text-center p-4 bg-[#2a2a2a] rounded-lg">
              <div className="text-3xl font-bold text-blue-400 mb-2">{user.achievements.length}</div>
              <div className="text-gray-400">Achievements</div>
            </div>
            
            <div className="text-center p-4 bg-[#2a2a2a] rounded-lg">
              <div className="text-3xl font-bold text-orange-500 mb-2">
                {user.lastCompletedDate ? new Date(user.lastCompletedDate).toLocaleDateString() : 'None'}
              </div>
              <div className="text-gray-400">Last Completed</div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-[#1f1f1f] rounded-xl p-6 border border-red-500/20">
          <h2 className="text-xl font-semibold text-red-400 mb-6">Danger Zone</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <div>
                <div className="text-white font-medium">Reset Streak</div>
                <div className="text-gray-400 text-sm">
                  This will reset your streak to 0 and remove all achievements
                </div>
              </div>
              <button
                onClick={handleResetStreak}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  showResetConfirm
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                }`}
              >
                {showResetConfirm ? 'Confirm Reset' : 'Reset Streak'}
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <div>
                <div className="text-white font-medium">Delete Account</div>
                <div className="text-gray-400 text-sm">
                  Permanently delete your account and all data
                </div>
              </div>
              <button
                onClick={handleDeleteAccount}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors flex items-center space-x-2 ${
                  showDeleteConfirm
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>{showDeleteConfirm ? 'Confirm Delete' : 'Delete Account'}</span>
              </button>
            </div>
          </div>
          
          {(showResetConfirm || showDeleteConfirm) && (
            <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <p className="text-yellow-400 text-sm">
                Click the button again to confirm this action. This cannot be undone.
              </p>
              <button
                onClick={() => {
                  setShowResetConfirm(false);
                  setShowDeleteConfirm(false);
                }}
                className="mt-2 text-gray-400 hover:text-white text-sm underline"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};