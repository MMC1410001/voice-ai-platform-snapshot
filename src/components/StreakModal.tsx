import React, { useEffect, useState } from 'react';
import { Flame, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../utils/achievements';

interface StreakModalProps {
  isVisible: boolean;
  newStreak: number;
  achievements: string[];
  onClose: () => void;
}

export const StreakModal: React.FC<StreakModalProps> = ({
  isVisible,
  newStreak,
  achievements,
  onClose
}) => {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setTimeout(() => setShowContent(true), 100);
    } else {
      setShowContent(false);
    }
  }, [isVisible]);

  if (!isVisible) return null;

  const newAchievements = achievements.map(id => 
    ACHIEVEMENTS.find(achievement => achievement.id === id)
  ).filter(Boolean);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className={`bg-[#1f1f1f] rounded-2xl border border-[#5eead4] shadow-2xl max-w-md w-full transform transition-all duration-500 ${
        showContent ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
      }`}>
        <div className="p-8 text-center">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="mb-6">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Flame className="w-10 h-10 text-white" />
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">
              Streak Updated! 🔥
            </h2>
            
            <div className="text-6xl font-bold text-[#5eead4] mb-2 animate-bounce">
              {newStreak}
            </div>
            
            <p className="text-gray-300">
              {newStreak === 1 ? 'You started your streak!' : `${newStreak} days in a row!`}
            </p>
          </div>

          {newAchievements.length > 0 && (
            <div className="mb-6 p-4 bg-[#2a2a2a] rounded-xl border border-[#5eead4]/30">
              <div className="flex items-center justify-center space-x-2 mb-3">
                <Trophy className="w-5 h-5 text-[#5eead4]" />
                <span className="text-[#5eead4] font-semibold">New Achievement{newAchievements.length > 1 ? 's' : ''}!</span>
              </div>
              
              {newAchievements.map((achievement) => (
                <div key={achievement!.id} className="mb-2 last:mb-0">
                  <div className="text-2xl mb-1">{achievement!.icon}</div>
                  <div className="text-white font-medium">{achievement!.name}</div>
                  <div className="text-gray-400 text-sm">{achievement!.description}</div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <p className="text-gray-400 text-sm">
              Keep completing all your daily tasks to maintain your streak!
            </p>
            
            <button
              onClick={onClose}
              className="w-full bg-[#5eead4] text-black py-3 px-6 rounded-lg font-semibold hover:bg-[#4fd1c7] transition-colors"
            >
              Continue Streak
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};