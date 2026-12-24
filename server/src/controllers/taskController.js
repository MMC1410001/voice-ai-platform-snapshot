const Task = require('../models/Task');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const reminderService = require('../services/reminderService');

exports.createTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const taskData = {
      ...req.body,
      userId: req.user.userId
    };

    const task = await Task.create(taskData);

    // Schedule reminder if enabled
    if (task.reminder.isEnabled && task.reminder.dateTime) {
      const user = await User.findById(req.user.userId);
      if (user && user.email) {
        const reminderScheduled = await reminderService.scheduleTaskReminder(
          task._id.toString(),
          task.reminder.dateTime,
          user.email,
          task.title,
          task.startTime,
          task.taskDate
        );
        
        if (!reminderScheduled) {
          console.warn(`Failed to schedule reminder for task ${task._id}`);
        } else {
          console.log(`Reminder scheduled successfully for task ${task._id} at ${task.reminder.dateTime}`);
        }
      }
    }

    // Map _id to id for frontend compatibility
    const taskResponse = {
      ...task.toObject(),
      id: task._id.toString(),
      userId: task.userId.toString()
    };
    delete taskResponse._id;
    delete taskResponse.__v;
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task: taskResponse }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error creating task',
      error: error.message
    });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { day, category, status, startDate, endDate, taskDate } = req.query;
    
    let filter = { userId: req.user.userId };
    
    if (day) filter.day = day;
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (taskDate) filter.taskDate = taskDate;
    
    if (startDate && endDate) {
      filter.taskDate = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const tasks = await Task.find(filter).sort({ taskDate: -1, startTime: 1 });

    // Map _id to id for all tasks
    const tasksResponse = tasks.map(task => {
      const taskObj = task.toObject();
      return {
        ...taskObj,
        id: task._id.toString(),
        userId: task.userId.toString()
      };
    }).map(task => {
      delete task._id;
      delete task.__v;
      return task;
    });
    res.json({
      success: true,
      data: { tasks: tasksResponse }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching tasks',
      error: error.message
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const task = await Task.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Handle reminder scheduling
    if (updates.reminder) {
      // Cancel existing reminder
      reminderService.cancelTaskReminder(id);
      
      // Schedule new reminder if enabled
      if (updates.reminder.isEnabled && updates.reminder.dateTime) {
        const user = await User.findById(req.user.userId);
        if (user && user.email) {
          const reminderScheduled = await reminderService.scheduleTaskReminder(
            task._id.toString(),
            updates.reminder.dateTime,
            user.email,
            task.title,
            task.startTime,
            task.taskDate
          );
          
          if (!reminderScheduled) {
            console.warn(`Failed to schedule reminder for updated task ${task._id}`);
          } else {
            console.log(`Reminder rescheduled successfully for task ${task._id} at ${updates.reminder.dateTime}`);
          }
        }
      }
    }

    // If task is marked as done, record completion time
    if (updates.status === 'Done' && task.status !== 'Done') {
      task.completedAt = new Date();
      await task.save();
    }

    // Map _id to id for frontend compatibility
    const taskResponse = {
      ...task.toObject(),
      id: task._id.toString(),
      userId: task.userId.toString()
    };
    delete taskResponse._id;
    delete taskResponse.__v;
    res.json({
      success: true,
      message: 'Task updated successfully',
      data: { task: taskResponse }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating task',
      error: error.message
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    // Cancel any scheduled reminder
    reminderService.cancelTaskReminder(id);

    const task = await Task.findOneAndDelete({
      _id: id,
      userId: req.user.userId
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting task',
      error: error.message
    });
  }
};

exports.getTasksForTimeline = async (req, res) => {
  try {
    const { weekOffset = 0 } = req.query;
    
    // Calculate week start date
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + 1 + (weekOffset * 7));
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    // Format dates as YYYY-MM-DD for comparison
    const startDateStr = startOfWeek.toISOString().split('T')[0];
    const endDateStr = endOfWeek.toISOString().split('T')[0];

    const tasks = await Task.find({
      userId: req.user.userId,
      taskDate: {
        $gte: startDateStr,
        $lte: endDateStr
      }
    }).sort({ taskDate: 1, startTime: 1 });

    // Map _id to id for all tasks
    const tasksResponse = tasks.map(task => {
      const taskObj = task.toObject();
      return {
        ...taskObj,
        id: task._id.toString(),
        userId: task.userId.toString()
      };
    }).map(task => {
      delete task._id;
      delete task.__v;
      return task;
    });
    res.json({
      success: true,
      data: { 
        tasks: tasksResponse,
        weekStart: startOfWeek,
        weekEnd: endOfWeek
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching timeline tasks',
      error: error.message
    });
  }
};

exports.getTaskStats = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Get today's tasks
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = await Task.find({ userId, taskDate: today });
    
    // Get weekly stats
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    const weekStartStr = startOfWeek.toISOString().split('T')[0];
    const weekEndStr = endOfWeek.toISOString().split('T')[0];
    
    const weeklyTasks = await Task.find({
      userId,
      taskDate: { $gte: weekStartStr, $lte: weekEndStr }
    });
    
    // Calculate stats
    const stats = {
      today: {
        total: todayTasks.length,
        completed: todayTasks.filter(t => t.status === 'Done').length,
        inProgress: todayTasks.filter(t => t.status === 'In Progress').length,
        todo: todayTasks.filter(t => t.status === 'To Do').length
      },
      weekly: {
        total: weeklyTasks.length,
        completed: weeklyTasks.filter(t => t.status === 'Done').length,
        inProgress: weeklyTasks.filter(t => t.status === 'In Progress').length,
        todo: weeklyTasks.filter(t => t.status === 'To Do').length
      }
    };
    
    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching task stats',
      error: error.message
    });
  }
};