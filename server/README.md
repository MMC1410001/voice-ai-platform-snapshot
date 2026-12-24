# Sched Backend

A comprehensive backend system for Sched - a smart task management application with timeline, streak tracking, and weekly planner features.

## Features

- **User Authentication**: JWT-based authentication with registration and login
- **Task Management**: CRUD operations for tasks with categorization and status tracking
- **Timeline View**: Chronological task display with date-based filtering
- **Streak Tracking**: Automated daily streak calculation via cron jobs
- **Weekly Planner**: Day-specific task assignment and management
- **Achievement System**: Automatic achievement unlocking based on streak milestones

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **Scheduling**: Node-cron for automated tasks

## Installation

1. **Clone and navigate to server directory**:
```bash
cd server
```

2. **Install dependencies**:
```bash
npm install
```

3. **Environment setup**:
```bash
cp .env.example .env
```

4. **Configure environment variables** in `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/sched
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
STREAK_CHECK_TIME=59 23 * * *
TIMEZONE=America/New_York
```

5. **Start the server**:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires auth)
- `PUT /api/auth/profile` - Update user profile (requires auth)

### Tasks
- `POST /api/tasks` - Create new task (requires auth)
- `GET /api/tasks` - Get user tasks with filters (requires auth)
- `GET /api/tasks/timeline` - Get tasks for timeline view (requires auth)
- `GET /api/tasks/stats` - Get task statistics (requires auth)
- `PUT /api/tasks/:id` - Update task (requires auth)
- `DELETE /api/tasks/:id` - Delete task (requires auth)

### Health Check
- `GET /api/health` - Server health status

## Database Schema

### User Model
```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  password: String (required, hashed),
  streak: Number (default: 0),
  lastCompletedDate: Date,
  achievements: [String],
  settings: {
    darkMode: Boolean,
    notifications: Boolean
  },
  isActive: Boolean (default: true)
}
```

### Task Model
```javascript
{
  title: String (required),
  day: String (required, enum: days of week),
  taskDate: String (required, YYYY-MM-DD format),
  startTime: String (HH:MM format),
  endTime: String (HH:MM format),
  status: String (enum: 'To Do', 'In Progress', 'Done'),
  notes: String,
  category: String (enum: 'Work', 'Personal', 'Health', 'Learning', 'Social'),
  reminder: {
    dateTime: Date,
    isEnabled: Boolean,
    type: String
  },
  userId: ObjectId (ref: User),
  completedAt: Date
}
```

## Cron Jobs

The system includes automated cron jobs for:
- **Daily Streak Calculation**: Runs at 11:59 PM daily to calculate user streaks
- **Achievement Processing**: Automatically unlocks achievements based on streak milestones

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Rate Limiting**: Prevents API abuse
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet**: Security headers for Express apps
- **Input Validation**: Express Validator for request validation

## Error Handling

- Global error handler for unhandled exceptions
- Validation error responses with detailed messages
- 404 handler for undefined routes
- Environment-specific error details

## Development

```bash
# Install nodemon for development
npm install -g nodemon

# Run in development mode
npm run dev
```

## Production Deployment

1. Set `NODE_ENV=production` in environment
2. Configure production MongoDB URI
3. Set secure JWT secret
4. Configure proper CORS origins
5. Run with `npm start`

## Testing

```bash
npm test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License