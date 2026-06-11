import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clipboard, 
  CheckCircle2, 
  Clock, 
  Flame, 
  Sparkles, 
  LayoutDashboard, 
  ListTodo, 
  BookOpen, 
  CalendarRange, 
  UserCircle,
  LogOut,
  Bell,
  X,
  Menu,
  ShieldAlert,
  Home
} from 'lucide-react';

import HomeModule from './components/HomeModule';
import Dashboard from './components/Dashboard';
import NotesModule from './components/NotesModule';
import TasksModule from './components/TasksModule';
import EisenhowerModule from './components/EisenhowerModule';
import PomodoroModule from './components/PomodoroModule';
import ProfileModule from './components/ProfileModule';
import { User, Task } from './types';

interface ToastAlert {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warn';
}

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('nexus_token'));
  const [currentUser, setCurrentUser] = useState<Omit<User, 'passwordHash'> | null>(null);
  const [activeTab, setActiveTab] = useState<string>('home');
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (localStorage.getItem('nexus_token')) return [];
    try {
      const saved = localStorage.getItem('nexus_demo_tasks');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse initial tasks:', e);
    }
    const defaults = [
      { id: "1", userId: "demo", title: "Establish workspace blueprints", description: "Design responsive sidebar and widgets", priority: "High", category: "General", dueDate: "2026-06-10", status: "Pending", quadrant: "Do Now", tags: ["ux"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: "2", userId: "demo", title: "Refactor core state engines", description: "Improve component modularity and flow limits", priority: "Medium", category: "Coding", dueDate: "2026-06-12", status: "Pending", quadrant: "Schedule", tags: ["clean-code"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: "3", userId: "demo", title: "Review telemetry log audits", description: "Make sure no low-value status decorations clutter context", priority: "High", category: "Work", dueDate: "2026-06-14", status: "Pending", quadrant: "Delegate", tags: ["audit"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
    ];
    localStorage.setItem('nexus_demo_tasks', JSON.stringify(defaults));
    return defaults;
  });
  const [boundFocusTask, setBoundFocusTask] = useState<Task | null>(null);
  
  // Custom toast list
  const [toasts, setToasts] = useState<ToastAlert[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Load User profile & tasks if Token exists
  const loadProfileAndTasks = async (currentToken: string) => {
    try {
      // 1. Fetch User Profile
      const profRes = await fetch('/api/auth/profile', {
        headers: { Authorization: `Bearer ${currentToken}` }
      });
      // 2. Fetch Tasks list
      const tasksRes = await fetch('/api/tasks', {
        headers: { Authorization: `Bearer ${currentToken}` }
      });

      if (profRes.ok && tasksRes.ok) {
        const uData = await profRes.json();
        const tData = await tasksRes.json();
        setCurrentUser(uData);
        setTasks(tData);
      } else {
        // Stale or bad token
        handleLogout();
      }
    } catch (err) {
      console.error('Core app load failing:', err);
    }
  };

  useEffect(() => {
    if (token) {
      loadProfileAndTasks(token);
    }
  }, [token]);

  // Polling checks: Notify about near task due dates
  useEffect(() => {
    if (!token) return;
    
    const checkDeadlines = () => {
      const todayStr = new Date().toISOString().split('T')[0];
      const pendingWithDeadlines = tasks.filter(t => t.status !== 'Completed' && t.dueDate === todayStr);
      
      pendingWithDeadlines.forEach(task => {
        addToast(`🎯 Deadline cross-today: "${task.title}". Complete inside your workspace!`, 'warn');
      });
    };

    // check after tasks list changes, or every 60 seconds
    checkDeadlines();
    const interval = setInterval(checkDeadlines, 60000);
    return () => clearInterval(interval);
  }, [tasks, token]);

  const handleLoginSuccess = (userResponse: Omit<User, 'passwordHash'>, tokenResponse: string) => {
    localStorage.setItem('nexus_token', tokenResponse);
    setToken(tokenResponse);
    setCurrentUser(userResponse);
    addToast(`🔑 Workspace loaded. Welcome back, ${userResponse.name}!`, 'success');
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_token');
    setToken(null);
    setCurrentUser(null);
    
    // Seat back onto local demo tasks list
    const saved = localStorage.getItem('nexus_demo_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        setTasks([]);
      }
    } else {
      setTasks([]);
    }

    setBoundFocusTask(null);
    setActiveTab('dashboard');
    addToast('🚪 Workspace locked. Signed out successfully.', 'info');
  };

  const handleTasksUpdated = async () => {
    if (!token) {
      const saved = localStorage.getItem('nexus_demo_tasks');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setTasks(parsed);
          
          if (boundFocusTask) {
            const matched = parsed.find((t: Task) => t.id === boundFocusTask.id);
            if (matched && matched.status === 'Completed') {
              setBoundFocusTask(null);
              addToast('🏆 Associated focus task completed!', 'success');
            } else {
              setBoundFocusTask(matched || null);
            }
          }
        } catch (e) {
          console.error('Failed syncing local tasks:', e);
        }
      }
      return;
    }
    try {
      const res = await fetch('/api/tasks', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
        // Sync bound task if it changed
        if (boundFocusTask) {
          const matched = data.find((t: Task) => t.id === boundFocusTask.id);
          if (matched && matched.status === 'Completed') {
            setBoundFocusTask(null);
            addToast('🏆 Associated focus task completed!', 'success');
          } else {
            setBoundFocusTask(matched || null);
          }
        }
      }

      // Also reload profile statistics periodically
      const profRes = await fetch('/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (profRes.ok) {
        const uData = await profRes.json();
        setCurrentUser(uData);
      }
    } catch (err) {
      console.error('Error syncing tasks:', err);
    }
  };

  // Add toast helper
  const addToast = (message: string, type: 'info' | 'success' | 'warn' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove Toast after 6 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  };

  const activeTabsConfigs = [
    { id: 'home', label: 'Welcome Portal', icon: <Home className="w-4 h-4" /> },
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'notes', label: 'Smart Notes', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'tasks', label: 'Roadmap Tasks', icon: <ListTodo className="w-4 h-4" /> },
    { id: 'eisenhower', label: 'Eisenhower Board', icon: <CalendarRange className="w-4 h-4" /> },
    { id: 'pomodoro', label: 'Pomodoro Timer', icon: <Clock className="w-4 h-4" /> },
    { id: 'profile', label: 'Workspace Profile', icon: <UserCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col font-sans select-none overflow-x-hidden antialiased relative">
      
      {/* Dynamic Atmospheric Animated Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-primary-container/10 rounded-full blur-[120px] animate-slow-pulse"></div>
        <div className="absolute -bottom-[10%] -right-[10%] w-[50%] h-[50%] bg-tertiary-container/5 rounded-full blur-[100px] animate-slow-pulse" style={{ animationDelay: '-2s' }}></div>
      </div>

      {/* Top Mobile Menu Header bar */}
      {activeTab !== 'home' && (
        <header className="lg:hidden shrink-0 bg-surface-container/90 backdrop-blur-md border-b border-white/5 p-4 flex items-center justify-between sticky top-0 z-50 shadow-md">
          <div className="flex items-center space-x-2">
            <h1 className="font-sans text-2xl font-black tracking-tight text-primary">
              NEXUS
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-on-surface-variant hover:text-on-surface p-1 cursor-pointer"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </header>
      )}

      {/* Main Grid Viewport structure */}
      <div className="flex-grow flex flex-col lg:flex-row relative items-stretch z-10">
        
        {/* Left Side desktop navigation sidebar - responsive drawer */}
        {activeTab !== 'home' && (
          <aside className={`
            shrink-0 lg:w-64 bg-surface-container/90 backdrop-blur-2xl border-r border-white/5 flex flex-col justify-between 
            fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 lg:relative lg:transform-none lg:z-auto shadow-xl lg:shadow-none
            ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            
            <div className="flex flex-col space-y-7 p-5">
              {/* Logo details */}
              <div className="hidden lg:flex flex-col gap-0.5 px-0.5 py-1 selection:hidden">
                <h1 className="font-sans text-3.5xl font-extrabold tracking-tighter text-primary">
                  NEXUS
                </h1>
                <p className="text-[10px] uppercase font-bold text-on-surface-variant tracking-[0.16em] opacity-80 font-mono leading-none mt-1">Productivity Suite</p>
              </div>

              {/* Navigation Lists */}
              <nav className="space-y-1 list-none">
                {activeTabsConfigs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <li key={tab.id}>
                      <button
                        onClick={() => {
                          setActiveTab(tab.id);
                          setIsMobileMenuOpen(false);
                        }}
                        className={`
                          w-full flex items-center gap-3 px-4.5 py-3 rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all duration-150
                          ${isActive 
                            ? 'bg-primary-container/15 text-primary border-l-4 border-primary rounded-l-none font-bold shadow-sm' 
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest/50'}
                        `}
                      >
                        {tab.icon}
                        {tab.label}
                      </button>
                    </li>
                  );
                })}
              </nav>
            </div>

            {/* Sidebar drawer footers */}
            <div className="p-5 border-t border-white/5 flex flex-col space-y-4">
              
              {currentUser && (
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-primary-container/15 border border-primary/20 text-primary text-sm font-bold rounded-lg flex items-center justify-center pointer-events-none">
                    {currentUser.name[0].toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1 leading-snug">
                    <h4 className="text-xs font-bold text-white truncate">{currentUser.name}</h4>
                    <p className="text-[10px] text-on-surface-variant truncate font-semibold">{currentUser.email}</p>
                  </div>
                </div>
              )}

              {token ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 bg-background border border-white/5 hover:bg-surface-container-highest text-rose-300 hover:text-rose-200 font-bold text-xs py-2.5 rounded-xl cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout Session
                </button>
              ) : (
                <div 
                  onClick={() => setActiveTab('profile')}
                  className="bg-background/50 border border-white/5 p-3 rounded-xl text-center cursor-pointer hover:bg-surface-container transition animate-pulse"
                >
                  <p className="text-[10px] uppercase font-bold text-primary tracking-wider">Gateway Locked</p>
                  <p className="text-[9px] text-on-surface-variant mt-1 font-semibold">Log in to unlock durable stats & AI summaries</p>
                </div>
              )}

            </div>

          </aside>
        )}

        {/* Backdrop for responsive drawer map */}
        {activeTab !== 'home' && isMobileMenuOpen && (
          <div 
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}

        {/* Secondary Main workspace screen content */}
        <main className={`flex-1 overflow-y-auto relative z-10 custom-scrollbar ${
          activeTab === 'home' 
            ? 'w-full p-0 max-w-none' 
            : 'p-6 lg:p-8 max-w-7xl mx-auto w-full'
        }`}>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.15 }}
              className="h-full select-text"
            >
              {activeTab === 'home' && (
                <HomeModule 
                  token={token} 
                  onNavigate={setActiveTab} 
                  currentUser={currentUser} 
                />
              )}

              {activeTab === 'dashboard' && (
                <Dashboard 
                  token={token} 
                  onNavigate={setActiveTab} 
                  onSelectTask={setBoundFocusTask} 
                />
              )}

              {activeTab === 'notes' && (
                <NotesModule token={token} />
              )}

              {activeTab === 'tasks' && (
                <TasksModule 
                  token={token} 
                  tasks={tasks} 
                  onTasksUpdated={handleTasksUpdated} 
                  onSelectTask={setBoundFocusTask}
                />
              )}

              {activeTab === 'eisenhower' && (
                <EisenhowerModule 
                  token={token} 
                  tasks={tasks} 
                  onTasksUpdated={handleTasksUpdated} 
                  onSelectTask={(task) => {
                    setBoundFocusTask(task);
                    setActiveTab('pomodoro');
                  }} 
                />
              )}

              {activeTab === 'pomodoro' && (
                <PomodoroModule 
                  token={token} 
                  activeTask={boundFocusTask} 
                  onClearActiveTask={() => setBoundFocusTask(null)}
                  onSessionLogged={handleTasksUpdated}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileModule 
                  user={currentUser} 
                  onLoginSuccess={handleLoginSuccess}
                  onLogout={handleLogout}
                  onUpdateProfile={(updatedUser) => {
                    setCurrentUser(updatedUser);
                  }}
                  addToast={addToast}
                />
              )}
            </motion.div>
          </AnimatePresence>

        </main>

      </div>

      {/* Floating In-App TOAST / Alarm notification tray (Bottom-Right overlay) */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm w-full select-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.95 }}
              className={`
                p-4 rounded-xl border shadow-xl flex items-start gap-3 backdrop-blur-md relative overflow-hidden
                ${toast.type === 'success' 
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300' 
                  : toast.type === 'warn' 
                  ? 'bg-amber-950/80 border-amber-500/40 text-amber-300' 
                  : 'bg-slate-900/90 border-slate-700/60 text-slate-300'}
              `}
            >
              <div className="flex-1 text-xs font-semibold leading-normal">
                {toast.message}
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-slate-450 hover:text-white transition cursor-pointer self-start"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
