const aiService = require('../services/aiService');
const Task = require('../models/Task');
const { validationResult } = require('express-validator');

exports.chatWithAI = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { message, conversationHistory } = req.body;
    const userId = req.user.userId;

    const aiResponse = await aiService.chatWithAI(userId, message, conversationHistory || []);

    res.json({
      success: true,
      data: {
        message: aiResponse.message,
        schedule: aiResponse.schedule,
        conversationHistory: aiResponse.conversationHistory,
        hasSchedule: !!aiResponse.schedule
      }
    });

  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process AI request',
      error: error.message
    });
  }
};

exports.createTasksFromSchedule = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { schedule } = req.body;
    const userId = req.user.userId;

    if (!schedule || !schedule.tasks || !Array.isArray(schedule.tasks)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule format'
      });
    }

    // Get today's date and day
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });

    const createdTasks = [];

    // Create tasks one by one
    for (const taskData of schedule.tasks) {
      try {
        const task = await Task.create({
          title: taskData.title,
          day: dayName,
          taskDate: todayStr,
          startTime: taskData.startTime || '',
          endTime: taskData.endTime || '',
          status: 'To Do',
          notes: taskData.notes || '',
          category: taskData.category || 'Personal',
          reminder: {
            dateTime: '',
            isEnabled: false,
            type: 'custom'
          },
          isRepeating: false,
          userId: userId
        });

        // Format task for response
        const taskResponse = {
          ...task.toObject(),
          id: task._id.toString(),
          userId: task.userId.toString()
        };
        delete taskResponse._id;
        delete taskResponse.__v;
        
        createdTasks.push(taskResponse);
      } catch (error) {
        console.error('Error creating individual task:', error);
      }
    }

    // Clear conversation history after successful task creation
    aiService.clearConversation(userId);

    res.json({
      success: true,
      message: `Successfully created ${createdTasks.length} tasks from AI schedule`,
      data: {
        tasks: createdTasks,
        count: createdTasks.length
      }
    });

  } catch (error) {
    console.error('Create Tasks Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create tasks from schedule',
      error: error.message
    });
  }
};