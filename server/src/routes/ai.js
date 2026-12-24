const express = require('express');
const { body } = require('express-validator');
const aiController = require('../controllers/aiController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const chatValidation = [
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 1000 })
    .withMessage('Message cannot exceed 1000 characters')
];

const scheduleValidation = [
  body('schedule')
    .notEmpty()
    .withMessage('Schedule is required'),
  body('schedule.tasks')
    .isArray()
    .withMessage('Schedule must contain tasks array')
];

// All routes require authentication
router.use(auth);

// Routes
router.post('/chat', chatValidation, aiController.chatWithAI);
router.post('/create-tasks', scheduleValidation, aiController.createTasksFromSchedule);

module.exports = router;