const schedule = require('node-schedule');
const Task = require('../models/Task');
const User = require('../models/User');
const emailService = require('./emailService');

class ReminderService {
  constructor() {
    this.scheduledJobs = new Map();
  }

  async scheduleTaskReminder(taskId, reminderDateTime, userEmail, taskTitle, taskTime, taskDate) {
    try {
      // Cancel existing job if it exists
      if (this.scheduledJobs.has(taskId)) {
        this.scheduledJobs.get(taskId).cancel();
        this.scheduledJobs.delete(taskId);
      }

      const reminderDate = new Date(reminderDateTime);
      
      // Check if reminder time is in the future
      if (reminderDate <= new Date()) {
        console.log(`Reminder time for task ${taskId} is in the past (${reminderDate}), skipping`);
        return false;
      }

      // Schedule the job
      const job = schedule.scheduleJob(reminderDate, async () => {
        console.log(`Executing reminder for task: ${taskTitle} at ${new Date()}`);
        
        try {
          const result = await emailService.sendTaskReminder(userEmail, taskTitle, taskTime, taskDate);
          if (result.success) {
            console.log(`Reminder sent successfully for task ${taskId} to ${userEmail}`);
          } else {
            console.error(`Failed to send reminder for task ${taskId}:`, result.error);
          }
        } catch (error) {
          console.error(`Failed to send reminder for task ${taskId}:`, error);
        }
        
        // Remove from scheduled jobs after execution
        this.scheduledJobs.delete(taskId);
      });

      if (!job) {
        console.error(`Failed to schedule job for task ${taskId}`);
        return false;
      }
      this.scheduledJobs.set(taskId, job);
      console.log(`Reminder scheduled for task ${taskId} at ${reminderDate} (${reminderDate.toLocaleString()})`);
      return true;
    } catch (error) {
      console.error(`Error scheduling reminder for task ${taskId}:`, error);
      return false;
    }
  }

  cancelTaskReminder(taskId) {
    if (this.scheduledJobs.has(taskId)) {
      this.scheduledJobs.get(taskId).cancel();
      this.scheduledJobs.delete(taskId);
      console.log(`Reminder cancelled for task ${taskId}`);
      return true;
    }
    return false;
  }

  async scheduleAllPendingReminders() {
    try {
      console.log('Scheduling all pending reminders...');
      
      const now = new Date();
      const tasks = await Task.find({
        'reminder.isEnabled': true,
        'reminder.dateTime': { $gt: now.toISOString() }
      }).populate('userId');

      let scheduledCount = 0;
      
      for (const task of tasks) {
        if (task.userId && task.userId.email) {
          const success = await this.scheduleTaskReminder(
            task._id.toString(),
            task.reminder.dateTime,
            task.userId.email,
            task.title,
            task.startTime,
            task.taskDate
          );
          
          if (success) {
            scheduledCount++;
          }
        }
      }
      
      console.log(`Scheduled ${scheduledCount} pending reminders`);
      return scheduledCount;
    } catch (error) {
      console.error('Error scheduling pending reminders:', error);
      return 0;
    }
  }

  getScheduledJobsCount() {
    return this.scheduledJobs.size;
  }

  listScheduledJobs() {
    const jobs = [];
    this.scheduledJobs.forEach((job, taskId) => {
      jobs.push({
        taskId,
        nextInvocation: job.nextInvocation()
      });
    });
    return jobs;
  }
}

module.exports = new ReminderService();