# Sched - Smart Task Management & Productivity

> **Sanitised reference implementation.** This is a public copy of a private client project. Client, product and people names, hosts, keys and all data are replaced with made-up values; no client data, screenshots or source files are included. Git history starts fresh.


A comprehensive task management application designed to help users organize their daily activities, track progress, and maintain productivity through intelligent scheduling and gamified elements.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure registration and login system
- **Smart Task Management**: Create, organize, and track tasks with categories, priorities, and deadlines
- **Calendar Timeline**: Full calendar interface with drag-and-drop functionality
- **Weekly Planner**: Organize tasks across days of the week
- **Kanban Board**: Visual task management with status-based columns
- **Streak Tracking**: Gamified daily completion streaks
- **Achievement System**: Unlock rewards for consistent productivity
- **Email Reminders**: Automated notifications for upcoming tasks
- **Performance Analytics**: Detailed insights and progress tracking

### Task Categories
- Work
- Personal
- Health
- Learning
- Social
- Agency

### Views & Interfaces
- **Dashboard**: Comprehensive analytics and performance insights
- **Weekly Planner**: Day-by-day task organization
- **Task List**: Filterable and searchable task management
- **Kanban Board**: Visual workflow management
- **Calendar Timeline**: Full calendar with time-slot scheduling
- **Achievements**: Progress tracking and milestone rewards
- **Settings**: Profile and preference management

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Vite** for build tooling
- **Recharts** for data visualization
- **Lucide React** for icons

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Node-cron** for scheduled tasks
- **Nodemailer** for email notifications
- **Node-schedule** for reminder system

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (external database)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd sched-app
```

2. **Install frontend dependencies**
```bash
npm install
```

3. **Install backend dependencies**
```bash
cd server
npm install
```

4. **Environment Setup**
```bash
cd server
cp .env.example .env
```

5. **Configure environment variables**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://username:user@example.com/sched

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=user@example.com
EMAIL_PASS=your-app-password
EMAIL_FROM=user@example.com

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

6. **Start the application**

Backend:
```bash
cd server
npm run dev
```

Frontend:
```bash
npm run dev
```

## 📱 Usage

1. **Register/Login**: Create an account or sign in
2. **Create Tasks**: Add tasks with categories, times, and reminders
3. **Organize**: Use different views to manage your workflow
4. **Track Progress**: Monitor your productivity and streaks
5. **Stay Notified**: Receive email reminders for important tasks

## 🎯 Key Features

### Smart Scheduling
- Calendar-based task creation
- Time-slot specific scheduling
- Weekly recurring tasks
- Automated reminder system

### Productivity Tracking
- Daily streak monitoring
- Performance analytics
- Category-based insights
- Achievement milestones

### Flexible Views
- Calendar timeline for time-based planning
- Kanban board for workflow management
- List view for detailed task management
- Weekly planner for structured organization

## 🏆 Achievements System

Unlock achievements by maintaining consistent productivity:
- **3-day streak**: Consistency Cadet
- **7-day streak**: Weekly Warrior
- **14-day streak**: Focus Master
- **30-day streak**: Streak Legend

## 📊 Analytics & Insights

- Daily, weekly, and monthly performance analysis
- Category efficiency tracking
- Productivity trend visualization
- Completion rate monitoring

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks` - Get tasks with filters
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `GET /api/tasks/timeline` - Get timeline tasks
- `GET /api/tasks/stats` - Get task statistics

## 🐳 Docker Configuration

The application includes Docker configuration for easy deployment:

### Files:
- `Dockerfile` - Multi-stage production build
- `docker-compose.yml` - Production deployment
- `docker-compose.dev.yml` - Development with hot reload
- `docker/` - Additional Docker configuration files

### Features:
- **Production Ready**: Nginx reverse proxy with optimizations
- **Development Mode**: Hot reload for both frontend and backend
- **Health Checks**: Automatic service monitoring
- **Security**: Rate limiting, security headers, non-root user
- **External Database**: Uses your existing MongoDB from .env

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Created By

**[Dejorix](https://api.example.com/)** - Innovative software solutions

---

*Streamline your productivity with intelligent task management* 🚀