import { Achievement } from '../types';

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: '3-day',
    name: 'Consistency Cadet',
    description: 'Complete all tasks for 3 days straight',
    icon: '🎯',
    streakRequired: 3
  },
  {
    id: '7-day',
    name: 'Weekly Warrior',
    description: 'Maintain your streak for a full week',
    icon: '🔥',
    streakRequired: 7
  },
  {
    id: '14-day',
    name: 'Focus Master',
    description: 'Two weeks of unwavering dedication',
    icon: '🧠',
    streakRequired: 14
  },
  {
    id: '30-day',
    name: 'Streak Legend',
    description: 'A full month of consistency - you\'re unstoppable!',
    icon: '🚀',
    streakRequired: 30
  }
];

export const checkForNewAchievements = (currentStreak: number, existingAchievements: string[]): string[] => {
  const newAchievements: string[] = [];
  
  ACHIEVEMENTS.forEach(achievement => {
    if (currentStreak >= achievement.streakRequired && !existingAchievements.includes(achievement.id)) {
      newAchievements.push(achievement.id);
    }
  });
  
  return newAchievements;
};