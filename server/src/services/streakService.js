const User = require('../models/User');
const Task = require('../models/Task');

const ACHIEVEMENTS = [
  { id: '3-day', name: 'Consistency Cadet', streakRequired: 3 },
  { id: '7-day', name: 'Weekly Warrior', streakRequired: 7 },
  { id: '14-day', name: 'Focus Master', streakRequired: 14 },
  { id: '30-day', name: 'Streak Legend', streakRequired: 30 }
];

exports.calculateDailyStreaks = async () => {
  try {
    console.log('Starting daily streak calculation...');
    
    const users = await User.find({ isActive: true });
    
    for (const user of users) {
      await this.updateUserStreak(user._id);
    }
    
    console.log(`Processed streaks for ${users.length} users`);
  } catch (error) {
    console.error('Error calculating daily streaks:', error);
  }
};

exports.updateUserStreak = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Get today's tasks
    const todayTasks = await Task.find({
      userId: userId,
      taskDate: todayStr
    });

    if (todayTasks.length === 0) {
      console.log(`No tasks found for user ${userId} today`);
      return;
    }

    // Check if all tasks are completed
    const allTasksCompleted = todayTasks.every(task => task.status === 'Done');
    
    const lastCompleted = user.lastCompletedDate ? user.lastCompletedDate.toISOString().split('T')[0] : null;
    
    if (!allTasksCompleted) {
      // Reset streak to 0 if not all tasks completed
      if (user.streak > 0) {
        user.streak = 0;
        user.lastCompletedDate = null;
        await user.save();
        console.log(`Streak reset to 0 for user ${userId} - incomplete tasks`);
      }
      return;
    }

    // All tasks completed - check if already processed today
    if (lastCompleted === todayStr) {
      console.log(`Streak already processed for user ${userId} today`);
      return;
    }

    // Calculate new streak
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak;
    if (lastCompleted === yesterdayStr) {
      // Consecutive day - increase streak by 1
      newStreak = user.streak + 1;
    } else {
      // Gap in days or first completion - start new streak at 1
      newStreak = 1;
    }

    // Check for new achievements
    const newAchievements = [];
    for (const achievement of ACHIEVEMENTS) {
      if (newStreak >= achievement.streakRequired && 
          !user.achievements.includes(achievement.id)) {
        newAchievements.push(achievement.id);
      }
    }

    // Update user
    user.streak = newStreak;
    user.lastCompletedDate = today;
    user.achievements = [...user.achievements, ...newAchievements];
    
    await user.save();
    
    console.log(`Streak updated for user ${userId}: ${user.streak - 1} → ${newStreak} days`);
    if (newAchievements.length > 0) {
      console.log(`New achievements: ${newAchievements.join(', ')}`);
    }

  } catch (error) {
    console.error(`Error updating streak for user ${userId}:`, error);
  }
};