const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  day: {
    type: String,
    required: [true, 'Day is required'],
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  },
  taskDate: {
    type: String,
    required: [true, 'Task date is required'],
    match: [/^\d{4}-\d{2}-\d{2}$/, 'Task date must be in YYYY-MM-DD format']
  },
  startTime: {
    type: String,
    default: '',
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
  },
  endTime: {
    type: String,
    default: '',
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
  },
  status: {
    type: String,
    enum: ['To Do', 'In Progress', 'Done'],
    default: 'To Do'
  },
  notes: {
    type: String,
    default: '',
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Agency']
  },
  reminder: {
    dateTime: {
      type: String,
      default: ''
    },
    isEnabled: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      enum: ['custom', '10min', '30min', '1hour', '1day'],
      default: 'custom'
    }
  },
  isRepeating: {
    type: Boolean,
    default: false
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for efficient queries
taskSchema.index({ userId: 1, day: 1, taskDate: 1, createdAt: -1 });
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, taskDate: 1, startTime: 1 });

module.exports = mongoose.model('Task', taskSchema);