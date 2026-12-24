import React, { useEffect, useState } from 'react';
import { Trophy, Flame, Target, Zap, Lock } from 'lucide-react';
import { User } from '../types';
import { ACHIEVEMENTS } from '../utils/achievements';

interface AchievementsProps {
  user: User;
}

export const Achievements: React.FC<AchievementsProps> = ({ user }) => {
  const [showNotification, setShowNotification] = useState(false);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);

  useEffect(() => {
    const handleAchievementUnlocked = (event: CustomEvent) => {
      setNewAchievements(event.detail.achievements);
      setShowNotification(true);
      
      setTimeout(() => {
        setShowNotification(false);
      }, 5000);
    };

    window.addEventListener('achievement-unlocked', handleAchievementUnlocked as EventListener);
    
    return () => {
      window.removeEventListener('achievement-unlocked', handleAchievementUnlocked as EventListener);
    };
  }, []);

  const getNextMilestone = () => {
    const nextAchievement = ACHIEVEMENTS.find(
      achievement => achievement.streakRequired > user.streak
    );
    return nextAchievement;
  };

  const nextMilestone = getNextMilestone();
  const progressToNext = nextMilestone 
    ? (user.streak / nextMilestone.streakRequired) * 100 
    : 100;

  return (
    <div className="p-4 lg:p-8">
      {/* Achievement Notification */}
      {showNotification && newAchievements.length > 0 && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
          {newAchievements.map((achievementId) => {
            const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
            if (!achievement) return null;
            
            return (
              <div key={achievementId} className="bg-[#1f1f1f] border border-[#5eead4] rounded-xl p-4 mb-2 shadow-2xl">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">{achievement.icon}</div>
                  <div>
                    <div className="text-[#5eead4] font-semibold">Achievement Unlocked!</div>
                    <div className="text-white font-medium">{achievement.name}</div>
                    <div className="text-gray-400 text-sm">{achievement.description}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white mb-2">Achievements</h1>
          <p className="text-sm lg:text-base text-gray-400">Track your progress and unlock rewards</p>
        </div>
        
        <div className="bg-[#1f1f1f] rounded-xl p-4 border border-gray-800">
          <div className="flex items-center space-x-3">
            <Flame className="w-8 h-8 text-orange-500" />
            <div>
              <div className="text-2xl font-bold text-white">{user.streak}</div>
              <div className="text-sm text-gray-400">Current Streak</div>
            </div>
          </div>
        </div>
      </div>

      {/* Next Milestone */}
      {nextMilestone && (
        <div className="bg-[#1f1f1f] rounded-xl p-6 mb-8 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Next Milestone</span>
            </h2>
            <div className="text-[#5eead4] font-semibold">
              {user.streak} / {nextMilestone.streakRequired} days
            </div>
          </div>
          
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-300">{nextMilestone.name}</span>
              <span className="text-gray-400">{Math.round(progressToNext)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] h-3 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(progressToNext, 100)}%` }}
              />
            </div>
          </div>
          
          <p className="text-gray-400 text-sm">{nextMilestone.description}</p>
        </div>
      )}

      {/* Achievement Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ACHIEVEMENTS.map((achievement) => {
          const isUnlocked = user.achievements.includes(achievement.id);
          const isInProgress = user.streak > 0 && user.streak < achievement.streakRequired;
          
          return (
            <div
              key={achievement.id}
              className={`rounded-xl p-6 border transition-all duration-300 ${
                isUnlocked 
                  ? 'bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20 border-[#5eead4] shadow-lg'
                  : isInProgress
                  ? 'bg-[#1f1f1f] border-blue-500/50 hover:border-blue-500'
                  : 'bg-[#1f1f1f] border-gray-800 hover:border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`text-4xl ${isUnlocked ? 'animate-bounce' : ''}`}>
                  {isUnlocked ? achievement.icon : <Lock className="w-8 h-8 text-gray-600" />}
                </div>
                
                {isUnlocked && (
                  <div className="bg-[#5eead4] text-black px-3 py-1 rounded-full text-sm font-semibold">
                    Unlocked
                  </div>
                )}
                
                {isInProgress && (
                  <div className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm font-semibold">
                    In Progress
                  </div>
                )}
              </div>

              <h3 className={`text-xl font-semibold mb-2 ${
                isUnlocked ? 'text-[#5eead4]' : 'text-white'
              }`}>
                {achievement.name}
              </h3>
              
              <p className="text-gray-400 text-sm mb-4">
                {achievement.description}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Flame className="w-4 h-4 text-orange-500" />
                  <span className="text-gray-300 text-sm">
                    {achievement.streakRequired} day streak
                  </span>
                </div>
                
                {isInProgress && (
                  <div className="text-blue-400 text-sm font-medium">
                    {user.streak}/{achievement.streakRequired}
                  </div>
                )}
              </div>

              {isInProgress && (
                <div className="mt-3">
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                      style={{ 
                        width: `${Math.min((user.streak / achievement.streakRequired) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Achievement Stats */}
      <div className="mt-8 bg-[#1f1f1f] rounded-xl p-6 border border-gray-800">
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
          <Trophy className="w-5 h-5" />
          <span>Achievement Stats</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-[#5eead4] mb-2">
              {user.achievements.length}
            </div>
            <div className="text-gray-400">Achievements Unlocked</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400 mb-2">
              {ACHIEVEMENTS.length - user.achievements.length}
            </div>
            <div className="text-gray-400">Still Locked</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-500 mb-2">
              {user.streak}
            </div>
            <div className="text-gray-400">Best Streak</div>
          </div>
        </div>
      </div>
    </div>
  );
};