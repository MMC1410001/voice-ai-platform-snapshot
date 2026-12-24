const express = require('express');
const { body } = require('express-validator');
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');

const router = express.Router();

// Validation rules
const taskValidation = [
  body('title')
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('day')
    .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Invalid day'),
  body('taskDate')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Task date must be in YYYY-MM-DD format'),
  body('category')
    .isIn(['Work', 'Personal', 'Health', 'Learning', 'Social', 'Agency'])
    .withMessage('Invalid category'),
  body('status')
    .optional()
    .isIn(['To Do', 'In Progress', 'Done'])
    .withMessage('Invalid status')
];

// All routes require authentication
router.use(auth);

// Routes
router.post('/', taskValidation, taskController.createTask);
router.get('/', taskController.getTasks);
router.get('/timeline', taskController.getTasksForTimeline);
router.get('/stats', taskController.getTaskStats);
router.put('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;