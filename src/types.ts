export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  stats: {
    totalTasksCompleted: number;
    focusTimeMinutes: number;
    streakDays: number;
    lastActiveDate: string | null;
  };
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  summary?: string;
  actionItems?: string[];
  tags: string[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  priority: 'High' | 'Medium' | 'Low';
  category: string; // e.g. Work, Personal, Study, Coding, Fitness
  dueDate?: string; // YYYY-MM-DD
  status: 'Pending' | 'In Progress' | 'Completed';
  quadrant: 'Do Now' | 'Schedule' | 'Delegate' | 'Eliminate'; // Eisenhower Quadrant
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PomodoroSession {
  id: string;
  userId: string;
  taskId?: string; // Optional task associated
  durationMinutes: number;
  type: 'Focus' | 'ShortBreak' | 'LongBreak';
  createdAt: string;
}

export interface AuthResponse {
  user: Omit<User, 'passwordHash'>;
  token: string;
}

export interface DashboardStats {
  totalNotes: number;
  completedTasks: number;
  pendingTasks: number;
  totalFocusMinutes: number;
  pomodoroStreak: number;
  productivityScore: number; // calculated on backend based on task done & focus sessions
  taskCompletionByCategory: Record<string, number>;
  weeklyActivity: { date: string; completed: number; focus: number }[];
}
