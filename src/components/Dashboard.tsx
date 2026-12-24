import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, LineChart, Line, Area, AreaChart } from 'recharts';
import { 
  Calendar,
  CheckCircle2,
  Clock,
  Target,
  TrendingUp,
  Flame,
  Plus,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Award,
  Zap,
  Timer,
  ArrowUp
} from 'lucide-react';
import { User, Task } from '../types';

interface DashboardProps {
  user: User;
  tasks: Task[];
  onViewChange: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, tasks, onViewChange }) => {
  const [analysisView, setAnalysisView] = React.useState<'daily' | 'weekly' | 'monthly'>('daily');
  
  const today = new Date().toDateString();
  const todayTasks = tasks.filter(task => {
    const taskDate = new Date(task.createdAt).toDateString();
    return taskDate === today;
  });

  const completedTasks = todayTasks.filter(task => task.status === 'Done');
  const inProgressTasks = todayTasks.filter(task => task.status === 'In Progress');
  const todoTasks = todayTasks.filter(task => task.status === 'To Do');

  const completionRate = todayTasks.length > 0 
    ? Math.round((completedTasks.length / todayTasks.length) * 100)
    : 0;

  // Enhanced color schemes
  const statusColors = {
    'Completed': '#10b981',
    'In Progress': '#3b82f6', 
    'To Do': '#6b7280'
  };

  const categoryColors = {
    'Work': '#3b82f6',
    'Personal': '#10b981',
    'Health': '#ef4444',
    'Learning': '#8b5cf6',
    'Social': '#f59e0b',
    'Agency': '#ec4899'
  };

  // Enhanced Weekly Analysis with productivity trends
  const getWeeklyData = () => {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1); // Monday
    
    const weeklyData = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
      
      const dayTasks = tasks.filter(task => task.day === dayName);
      const completedCount = dayTasks.filter(task => task.status === 'Done').length;
      const inProgressCount = dayTasks.filter(task => task.status === 'In Progress').length;
      const todoCount = dayTasks.filter(task => task.status === 'To Do').length;
      
      // Calculate productivity score (weighted completion rate)
      const productivityScore = dayTasks.length > 0 
        ? Math.round(((completedCount * 3 + inProgressCount * 1.5) / (dayTasks.length * 3)) * 100)
        : 0;
      
      weeklyData.push({
        day: dayName.slice(0, 3),
        fullDay: dayName,
        total: dayTasks.length,
        completed: completedCount,
        inProgress: inProgressCount,
        todo: todoCount,
        rate: dayTasks.length > 0 ? Math.round((completedCount / dayTasks.length) * 100) : 0,
        productivity: productivityScore
      });
    }
    return weeklyData;
  };

  // Enhanced Monthly Analysis with category insights
  const getMonthlyData = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const categories = ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Agency'];
    return categories.map(category => {
      const categoryTasks = tasks.filter(task => {
        const taskDate = new Date(task.createdAt);
        return taskDate.getMonth() === currentMonth && 
               taskDate.getFullYear() === currentYear &&
               task.category === category;
      });
      
      const completed = categoryTasks.filter(task => task.status === 'Done').length;
      const inProgress = categoryTasks.filter(task => task.status === 'In Progress').length;
      const todo = categoryTasks.filter(task => task.status === 'To Do').length;
      
      // Calculate category efficiency
      const efficiency = categoryTasks.length > 0 
        ? Math.round(((completed * 2 + inProgress * 1) / (categoryTasks.length * 2)) * 100)
        : 0;
      
      return {
        category,
        total: categoryTasks.length,
        completed,
        inProgress,
        todo,
        rate: categoryTasks.length > 0 ? Math.round((completed / categoryTasks.length) * 100) : 0,
        efficiency
      };
    });
  };

  // Performance insights calculation
  const getPerformanceInsights = () => {
    const weeklyData = getWeeklyData();
    const monthlyData = getMonthlyData();
    
    // Best performing day
    const bestDay = weeklyData.reduce((best, day) => 
      day.productivity > best.productivity ? day : best, weeklyData[0]);
    
    // Most productive category
    const bestCategory = monthlyData.reduce((best, cat) => 
      cat.efficiency > best.efficiency ? cat : best, monthlyData[0]);
    
    // Weekly trend
    const weeklyTrend = weeklyData.slice(-3).reduce((sum, day) => sum + day.productivity, 0) / 3;
    const previousWeekTrend = weeklyData.slice(0, 4).reduce((sum, day) => sum + day.productivity, 0) / 4;
    const trendDirection = weeklyTrend > previousWeekTrend ? 'up' : 'down';
    const trendPercentage = Math.abs(Math.round(((weeklyTrend - previousWeekTrend) / previousWeekTrend) * 100));
    
    return {
      bestDay: bestDay?.fullDay || 'N/A',
      bestDayScore: bestDay?.productivity || 0,
      bestCategory: bestCategory?.category || 'N/A',
      bestCategoryScore: bestCategory?.efficiency || 0,
      trendDirection,
      trendPercentage: isNaN(trendPercentage) ? 0 : trendPercentage
    };
  };

  const weeklyData = getWeeklyData();
  const monthlyData = getMonthlyData();
  const insights = getPerformanceInsights();

  // Prepare enhanced pie chart data
  const getStatusPieData = (data: any[]) => {
    const totalCompleted = data.reduce((sum, item) => sum + item.completed, 0);
    const totalInProgress = data.reduce((sum, item) => sum + item.inProgress, 0);
    const totalTodo = data.reduce((sum, item) => sum + item.todo, 0);
    
    return [
      { name: 'Completed', value: totalCompleted, color: statusColors['Completed'] },
      { name: 'In Progress', value: totalInProgress, color: statusColors['In Progress'] },
      { name: 'To Do', value: totalTodo, color: statusColors['To Do'] }
    ].filter(item => item.value > 0);
  };

  const getCategoryPieData = (data: any[]) => {
    return data.map(item => ({
      name: item.category,
      value: item.total,
      color: categoryColors[item.category as keyof typeof categoryColors] || '#6b7280'
    })).filter(item => item.value > 0);
  };

  const upcomingTasks = tasks
    .filter(task => task.status !== 'Done' && task.startTime && task.taskDate)
    .sort((a, b) => {
      const dateA = new Date(a.taskDate + 'T' + a.startTime);
      const dateB = new Date(b.taskDate + 'T' + b.startTime);
      return dateA.getTime() - dateB.getTime();
    })
    .slice(0, 3);

  const renderAnalysis = () => {
    switch (analysisView) {
      case 'daily':
        const dailyStatusData = getStatusPieData([{
          completed: completedTasks.length,
          inProgress: inProgressTasks.length,
          todo: todoTasks.length
        }]);
        
        const dailyCategoryData = ['Work', 'Personal', 'Health', 'Learning', 'Social', 'Agency'].map(category => {
          const categoryTasks = todayTasks.filter(task => task.category === category);
          return {
            category,
            total: categoryTasks.length,
            completed: categoryTasks.filter(task => task.status === 'Done').length,
            inProgress: categoryTasks.filter(task => task.status === 'In Progress').length,
            todo: categoryTasks.filter(task => task.status === 'To Do').length
          };
        }).filter(item => item.total > 0);
        
        return (
          <div className="space-y-6">
            {/* Enhanced Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 text-center border border-blue-500/30 hover:border-blue-500/50 transition-all duration-300">
                <div className="text-2xl font-bold text-white">{todayTasks.length}</div>
                <div className="text-sm text-gray-400">Total Tasks</div>
                <div className="text-xs text-blue-400 mt-2 bg-blue-500/10 px-2 py-1 rounded-full">Today's Load</div>
              </div>
              <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 text-center border border-green-500/30 hover:border-green-500/50 transition-all duration-300">
                <div className="text-2xl font-bold text-green-500">{completedTasks.length}</div>
                <div className="text-sm text-gray-400">Completed</div>
                <div className="text-xs text-green-400 mt-2 bg-green-500/10 px-2 py-1 rounded-full">✓ Finished</div>
              </div>
              <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 text-center border border-blue-400/30 hover:border-blue-400/50 transition-all duration-300">
                <div className="text-2xl font-bold text-blue-500">{inProgressTasks.length}</div>
                <div className="text-sm text-gray-400">In Progress</div>
                <div className="text-xs text-blue-400 mt-2 bg-blue-500/10 px-2 py-1 rounded-full">⚡ Active</div>
              </div>
              <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 text-center border border-gray-500/30 hover:border-gray-500/50 transition-all duration-300">
                <div className="text-2xl font-bold text-gray-400">{todoTasks.length}</div>
                <div className="text-sm text-gray-400">To Do</div>
                <div className="text-xs text-gray-500 mt-2 bg-gray-500/10 px-2 py-1 rounded-full">📋 Pending</div>
              </div>
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Status Distribution */}
              {dailyStatusData.length > 0 && (
                <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 border border-gray-700/30">
                  <h4 className="text-white font-semibold mb-6 flex items-center space-x-3">
                    <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 p-2 rounded-lg">
                      <PieChartIcon className="w-5 h-5 text-purple-400" />
                    </div>
                    <span>Status Distribution</span>
                  </h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={dailyStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        dataKey="value"
                      >
                        {dailyStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f1f1f', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ color: '#9ca3af' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              
              {/* Category Distribution */}
              {dailyCategoryData.length > 0 && (
                <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 border border-gray-700/30">
                  <h4 className="text-white font-semibold mb-6 flex items-center space-x-3">
                    <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 p-2 rounded-lg">
                      <BarChart3 className="w-5 h-5 text-orange-400" />
                    </div>
                    <span>Category Distribution</span>
                  </h4>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={getCategoryPieData(dailyCategoryData)}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        dataKey="value"
                      >
                        {getCategoryPieData(dailyCategoryData).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f1f1f', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ color: '#9ca3af' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
            
            {/* Detailed Category Breakdown */}
            {dailyCategoryData.length > 0 && (
              <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 border border-gray-700/30">
                <h4 className="text-white font-semibold mb-6">Category Breakdown</h4>
                <div className="space-y-4">
                  {dailyCategoryData.map((category) => (
                    <div key={category.category} className="flex items-center justify-between p-3 bg-[#1f1f1f] rounded-lg hover:bg-[#333] transition-all duration-300">
                      <div className="flex items-center space-x-3">
                        <span className={`w-3 h-3 rounded-full ${
                          category.category === 'Work' ? 'bg-blue-500' :
                          category.category === 'Personal' ? 'bg-green-500' :
                          category.category === 'Health' ? 'bg-red-500' :
                          category.category === 'Learning' ? 'bg-purple-500' :
                          category.category === 'Social' ? 'bg-yellow-500' :
                          'bg-pink-500'
                        }`} />
                        <span className="text-gray-300 w-20">{category.category}</span>
                      </div>
                      <div className="text-sm text-gray-400 flex items-center space-x-4">
                        <span className="text-white font-medium">Total: {category.total}</span>
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span>{category.completed}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span>{category.inProgress}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                            <span>{category.todo}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {todayTasks.length === 0 && (
              <div className="text-center py-12">
                <div className="bg-gradient-to-br from-gray-500/10 to-gray-600/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-10 h-10 text-gray-500" />
                </div>
                <p className="text-gray-400 text-lg">No tasks for today. Create some tasks to see analysis!</p>
              </div>
            )}
          </div>
        );
      
      case 'weekly':
        const weeklyStatusData = getStatusPieData(weeklyData);
        const weeklyTotalTasks = weeklyData.reduce((sum, day) => sum + day.total, 0);
        const weeklyCompleted = weeklyData.reduce((sum, day) => sum + day.completed, 0);
        const weeklyInProgress = weeklyData.reduce((sum, day) => sum + day.inProgress, 0);
        const weeklyTodo = weeklyData.reduce((sum, day) => sum + day.todo, 0);
        
        return (
          <div className="space-y-6">
            {/* Enhanced Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-blue-500">
                <div className="text-2xl font-bold text-white">{weeklyTotalTasks}</div>
                <div className="text-sm text-gray-400">Total Tasks</div>
                <div className="text-xs text-blue-400 mt-1">This Week</div>
              </div>
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-green-500">
                <div className="text-2xl font-bold text-green-500">{weeklyCompleted}</div>
                <div className="text-sm text-gray-400">Completed</div>
                <div className="text-xs text-green-400 mt-1">✓ Done</div>
              </div>
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-blue-400">
                <div className="text-2xl font-bold text-blue-500">{weeklyInProgress}</div>
                <div className="text-sm text-gray-400">In Progress</div>
                <div className="text-xs text-blue-400 mt-1">⚡ Active</div>
              </div>
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-gray-500">
                <div className="text-2xl font-bold text-gray-400">{weeklyTodo}</div>
                <div className="text-sm text-gray-400">To Do</div>
                <div className="text-xs text-gray-500 mt-1">📋 Pending</div>
              </div>
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly Productivity Trend */}
              <div className="bg-[#2a2a2a] rounded-lg p-4">
                <h4 className="text-white font-medium mb-4 flex items-center space-x-2">
                  <Activity className="w-4 h-4" />
                  <span>Weekly Productivity Trend</span>
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={weeklyData}>
                    <XAxis dataKey="day" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f1f1f', 
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="productivity" 
                      stroke="#5eead4" 
                      fill="#5eead4" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              {/* Status Distribution */}
              {weeklyStatusData.length > 0 && (
                <div className="bg-[#2a2a2a] rounded-lg p-4">
                  <h4 className="text-white font-medium mb-4 flex items-center space-x-2">
                    <PieChartIcon className="w-4 h-4" />
                    <span>Weekly Status Distribution</span>
                  </h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={weeklyStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        dataKey="value"
                      >
                        {weeklyStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f1f1f', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ color: '#9ca3af' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
            
            {/* Daily Breakdown with Enhanced Metrics */}
            <div className="bg-[#2a2a2a] rounded-lg p-4">
              <h4 className="text-white font-medium mb-4">Daily Performance Breakdown</h4>
              <div className="space-y-3">
                {weeklyData.map((day) => (
                  <div key={day.day} className="flex items-center justify-between p-3 bg-[#1f1f1f] rounded-lg">
                    <div className="flex items-center space-x-4">
                      <span className="text-gray-300 w-12 font-medium">{day.day}</span>
                      <div className="w-32 bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-[#5eead4] h-2 rounded-full transition-all duration-500"
                          style={{ width: `${day.rate}%` }}
                        />
                      </div>
                      <div className="w-24 bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${day.productivity}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-sm text-gray-400 flex items-center space-x-4">
                      <span className="text-white">Total: {day.total}</span>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span>{day.completed}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span>{day.inProgress}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                          <span>{day.todo}</span>
                        </div>
                        <span className="text-[#5eead4] font-medium">({day.rate}%)</span>
                        <span className="text-blue-400 font-medium">P:{day.productivity}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'monthly':
        const monthlyStatusData = getStatusPieData(monthlyData);
        const monthlyTotalTasks = monthlyData.reduce((sum, cat) => sum + cat.total, 0);
        const monthlyCompleted = monthlyData.reduce((sum, cat) => sum + cat.completed, 0);
        const monthlyInProgress = monthlyData.reduce((sum, cat) => sum + cat.inProgress, 0);
        const monthlyTodo = monthlyData.reduce((sum, cat) => sum + cat.todo, 0);
        
        return (
          <div className="space-y-6">
            {/* Enhanced Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-blue-500">
                <div className="text-2xl font-bold text-white">{monthlyTotalTasks}</div>
                <div className="text-sm text-gray-400">Total Tasks</div>
                <div className="text-xs text-blue-400 mt-1">This Month</div>
              </div>
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-green-500">
                <div className="text-2xl font-bold text-green-500">{monthlyCompleted}</div>
                <div className="text-sm text-gray-400">Completed</div>
                <div className="text-xs text-green-400 mt-1">✓ Achieved</div>
              </div>
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-blue-400">
                <div className="text-2xl font-bold text-blue-500">{monthlyInProgress}</div>
                <div className="text-sm text-gray-400">In Progress</div>
                <div className="text-xs text-blue-400 mt-1">⚡ Working</div>
              </div>
              <div className="bg-[#2a2a2a] rounded-lg p-4 text-center border-l-4 border-gray-500">
                <div className="text-2xl font-bold text-gray-400">{monthlyTodo}</div>
                <div className="text-sm text-gray-400">To Do</div>
                <div className="text-xs text-gray-500 mt-1">📋 Planned</div>
              </div>
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Category Efficiency Chart */}
              <div className="bg-[#2a2a2a] rounded-lg p-4">
                <h4 className="text-white font-medium mb-4 flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4" />
                  <span>Category Efficiency</span>
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={monthlyData}>
                    <XAxis dataKey="category" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1f1f1f', 
                        border: '1px solid #374151',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Bar dataKey="efficiency" fill="#5eead4" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              
              {/* Status Distribution */}
              {monthlyStatusData.length > 0 && (
                <div className="bg-[#2a2a2a] rounded-lg p-4">
                  <h4 className="text-white font-medium mb-4 flex items-center space-x-2">
                    <PieChartIcon className="w-4 h-4" />
                    <span>Monthly Status Distribution</span>
                  </h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={monthlyStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        dataKey="value"
                      >
                        {monthlyStatusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1f1f1f', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ color: '#9ca3af' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
            
            {/* Enhanced Category Breakdown */}
            <div className="bg-[#2a2a2a] rounded-lg p-4">
              <h4 className="text-white font-medium mb-4">Category Performance Analysis</h4>
              <div className="space-y-3">
                {monthlyData.map((category) => (
                  <div key={category.category} className="flex items-center justify-between p-3 bg-[#1f1f1f] rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className={`w-3 h-3 rounded-full ${
                        category.category === 'Work' ? 'bg-blue-500' :
                        category.category === 'Personal' ? 'bg-green-500' :
                        category.category === 'Health' ? 'bg-red-500' :
                        category.category === 'Learning' ? 'bg-purple-500' :
                        category.category === 'Social' ? 'bg-yellow-500' :
                        'bg-pink-500'
                      }`} />
                      <span className="text-gray-300 w-20">{category.category}</span>
                      <div className="w-24 bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${
                            category.category === 'Work' ? 'bg-blue-500' :
                            category.category === 'Personal' ? 'bg-green-500' :
                            category.category === 'Health' ? 'bg-red-500' :
                            category.category === 'Learning' ? 'bg-purple-500' :
                            category.category === 'Social' ? 'bg-yellow-500' :
                            'bg-pink-500'
                          }`}
                          style={{ width: `${category.efficiency}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-sm text-gray-400 flex items-center space-x-4">
                      <span className="text-white">Total: {category.total}</span>
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span>{category.completed}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span>{category.inProgress}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                          <span>{category.todo}</span>
                        </div>
                        <span className="text-[#5eead4] font-medium">({category.rate}%)</span>
                        <span className="text-orange-400 font-medium">E:{category.efficiency}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 bg-gradient-to-br from-[#0f0f0f] to-[#1a1a1a] min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-3">
            Welcome back, {user.username}
          </h1>
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-[#5eead4] rounded-full animate-pulse"></div>
            <p className="text-gray-400 font-medium">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Track your progress and stay productive
          </p>
        </div>
        
        <div className="relative">
          <button
            onClick={() => onViewChange('weekly')}
            className="group relative bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] text-black px-6 lg:px-8 py-3 lg:py-4 rounded-2xl font-semibold hover:shadow-lg hover:shadow-[#5eead4]/25 transition-all duration-300 transform hover:scale-105 flex items-center space-x-3"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#4fd1c7] to-[#5eead4] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <Plus className="w-5 h-5 relative z-10" />
            <span className="relative z-10 text-sm lg:text-base">Plan My Day</span>
          </button>
        </div>
      </div>

      {/* Enhanced Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-6 border border-gray-800/50 hover:border-orange-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/10 overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-orange-500/10 to-transparent rounded-full -translate-y-10 translate-x-10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 p-3 rounded-xl backdrop-blur-sm">
                <Flame className="w-6 h-6 text-orange-400" />
              </div>
              <div className="text-right">
                <div className="text-2xl lg:text-3xl font-bold text-white">{user.streak}</div>
                <div className="text-xs text-gray-400 font-medium">Day Streak</div>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {user.streak > 0 ? '🔥 Keep the momentum!' : '✨ Start your journey!'}
            </div>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-6 border border-gray-800/50 hover:border-green-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-green-500/10 overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-green-500/10 to-transparent rounded-full -translate-y-10 translate-x-10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 p-3 rounded-xl backdrop-blur-sm">
                <CheckCircle2 className="w-6 h-6 text-green-400" />
              </div>
              <div className="text-right">
                <div className="text-2xl lg:text-3xl font-bold text-white">{completedTasks.length}</div>
                <div className="text-xs text-gray-400 font-medium">Completed</div>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              ✅ Tasks finished today
            </div>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-6 border border-gray-800/50 hover:border-blue-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500/10 to-transparent rounded-full -translate-y-10 translate-x-10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-3 rounded-xl backdrop-blur-sm">
                <Clock className="w-6 h-6 text-blue-400" />
              </div>
              <div className="text-right">
                <div className="text-2xl lg:text-3xl font-bold text-white">{inProgressTasks.length}</div>
                <div className="text-xs text-gray-400 font-medium">In Progress</div>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              ⚡ Currently active
            </div>
          </div>
        </div>

        <div className="group relative bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-6 border border-gray-800/50 hover:border-[#5eead4]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[#5eead4]/10 overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-[#5eead4]/10 to-transparent rounded-full -translate-y-10 translate-x-10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20 p-3 rounded-xl backdrop-blur-sm">
                <TrendingUp className="w-6 h-6 text-[#5eead4]" />
              </div>
              <div className="text-right">
                <div className="text-2xl lg:text-3xl font-bold text-white">{completionRate}%</div>
                <div className="text-xs text-gray-400 font-medium">Completion</div>
              </div>
            </div>
            <div className="text-xs text-gray-400">
              📊 Today's progress
            </div>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
          <div className="bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20 p-2 rounded-xl">
            <Zap className="w-6 h-6 text-[#5eead4]" />
          </div>
          <span>Performance Insights</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 text-center border border-gray-700/50 hover:border-yellow-500/30 transition-all duration-300 group">
            <div className="flex items-center justify-center mb-3">
              <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Award className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
            <div className="text-xl font-bold text-white mb-1">{insights.bestDay}</div>
            <div className="text-sm text-gray-400 mb-2">Most Productive Day</div>
            <div className="text-xs text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded-full">
              {insights.bestDayScore}% efficiency
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 text-center border border-gray-700/50 hover:border-green-500/30 transition-all duration-300 group">
            <div className="flex items-center justify-center mb-3">
              <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Target className="w-6 h-6 text-green-400" />
              </div>
            </div>
            <div className="text-xl font-bold text-white mb-1">{insights.bestCategory}</div>
            <div className="text-sm text-gray-400 mb-2">Top Category</div>
            <div className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">
              {insights.bestCategoryScore}% completion
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-[#2a2a2a] to-[#1f1f1f] rounded-xl p-6 text-center border border-gray-700/50 hover:border-blue-500/30 transition-all duration-300 group">
            <div className="flex items-center justify-center mb-3">
              <div className={`bg-gradient-to-br p-3 rounded-xl group-hover:scale-110 transition-transform duration-300 ${
                insights.trendDirection === 'up' 
                  ? 'from-green-500/20 to-green-600/20' 
                  : 'from-red-500/20 to-red-600/20'
              }`}>
                <TrendingUp className={`w-6 h-6 ${
                  insights.trendDirection === 'up' ? 'text-green-400' : 'text-red-400'
                }`} />
              </div>
            </div>
            <div className="text-xl font-bold text-white mb-1">
              {insights.trendDirection === 'up' ? '↗' : '↘'} {insights.trendPercentage}%
            </div>
            <div className="text-sm text-gray-400 mb-2">Weekly Trend</div>
            <div className={`text-xs px-2 py-1 rounded-full ${
              insights.trendDirection === 'up' 
                ? 'text-green-400 bg-green-500/10' 
                : 'text-red-400 bg-red-500/10'
            }`}>
              {insights.trendDirection === 'up' ? '📈 Improving' : '📉 Declining'}
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Analysis Section */}
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
            <div className="bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20 p-2 rounded-xl">
              <BarChart3 className="w-6 h-6 text-[#5eead4]" />
            </div>
            <span>Performance Analysis</span>
          </h2>
          
          <div className="flex items-center space-x-1 bg-[#2a2a2a] rounded-xl p-1 border border-gray-700/50">
            {['daily', 'weekly', 'monthly'].map((view) => (
              <button
                key={view}
                onClick={() => setAnalysisView(view as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 capitalize ${
                  analysisView === view
                    ? 'bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] text-black shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-[#1f1f1f]'
                }`}
              >
                {view}
              </button>
            ))}
          </div>
        </div>
        
        {renderAnalysis()}
      </div>

      {/* Today's Progress */}
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center space-x-3">
          <div className="bg-gradient-to-br from-[#5eead4]/20 to-[#4fd1c7]/20 p-2 rounded-xl">
            <Target className="w-6 h-6 text-[#5eead4]" />
          </div>
          <span>Today's Progress</span>
        </h2>
        
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-300 font-medium">Overall Progress</span>
            <span className="text-white font-bold text-lg">{completionRate}%</span>
          </div>
          <div className="w-full bg-gray-700/50 rounded-full h-4 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#5eead4] to-[#4fd1c7] h-4 rounded-full transition-all duration-1000 ease-out shadow-lg shadow-[#5eead4]/30"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Upcoming Tasks */}
      <div className="bg-gradient-to-br from-[#1a1a1a] to-[#2a2a2a] rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-2 rounded-xl">
              <Calendar className="w-6 h-6 text-blue-400" />
            </div>
            <span>Upcoming Tasks</span>
          </h2>
          <button
            onClick={() => onViewChange('tasks')}
            className="text-[#5eead4] hover:text-[#4fd1c7] text-sm font-medium hover:underline transition-all duration-300"
          >
            View All
          </button>
        </div>

        {upcomingTasks.length > 0 ? (
          <div className="space-y-4">
            {upcomingTasks.map(task => (
              <div key={task.id} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-[#2a2a2a] to-[#1f1f1f] rounded-xl hover:from-[#333] hover:to-[#2a2a2a] transition-all duration-300 border border-gray-700/30 hover:border-gray-600/50">
                <div className={`w-3 h-3 rounded-full ${
                  task.status === 'Done' ? 'bg-green-500' :
                  task.status === 'In Progress' ? 'bg-blue-500' : 'bg-gray-500'
                }`} />
                <div className="flex-1">
                  <div className="text-white font-medium">{task.title}</div>
                  <div className={`text-xs px-3 py-1 rounded-full inline-block mt-1 ${
                    task.category === 'Work' ? 'bg-blue-500/20 text-blue-400' :
                    task.category === 'Personal' ? 'bg-green-500/20 text-green-400' :
                    task.category === 'Health' ? 'bg-red-500/20 text-red-400' :
                    task.category === 'Learning' ? 'bg-purple-500/20 text-purple-400' :
                    task.category === 'Social' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-pink-500/20 text-pink-400'
                  }`}>
                    {task.category}
                  </div>
                </div>
                <div className="text-gray-400 text-sm text-right bg-[#1f1f1f] rounded-lg p-2">
                  {task.taskDate && task.startTime ? (
                    <>
                      <div className="font-medium">{new Date(task.taskDate).toLocaleDateString('en-US', { 
                        weekday: 'short', 
                        month: 'short', 
                        day: 'numeric' 
                      })}</div>
                      <div className="flex items-center space-x-1 text-xs">
                        <Timer className="w-3 h-3" />
                        <span>{new Date(`2000-01-01T${task.startTime}`).toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit',
                          hour12: true 
                        })}</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-500">No time set</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="bg-gradient-to-br from-gray-500/10 to-gray-600/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-gray-500" />
            </div>
            <p className="text-gray-400 text-lg mb-2">No upcoming tasks scheduled</p>
            <button
              onClick={() => onViewChange('weekly')}
              className="text-[#5eead4] hover:text-[#4fd1c7] font-medium hover:underline transition-all duration-300"
            >
              Add some tasks to get started
            </button>
          </div>
        )}
      </div>
    </div>
  );
};