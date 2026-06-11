import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckSquare, 
  Clock, 
  FileText, 
  Zap, 
  Sparkles, 
  RotateCw,
  Search,
  ChevronRight,
  Play,
  Pause,
  AlertOctagon,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { DashboardStats, Task } from '../types';

interface DashboardProps {
  token: string | null;
  onNavigate: (tab: string) => void;
  onSelectTask: (task: Task) => void;
}

export default function Dashboard({ token, onNavigate, onSelectTask }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  
  // AI Recommendation mind
  const [aiRecommendation, setAiRecommendation] = useState<string>('');
  const [recoTaskId, setRecoTaskId] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isAiMock, setIsAiMock] = useState(false);

  // Focus Countdown (Live micro-interaction mockup like HTML countdown)
  const [timeLeft, setTimeLeft] = useState(1122); // 18:42 in seconds
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  const fetchDashboardData = async () => {
    if (!token) {
      const saved = localStorage.getItem('nexus_demo_tasks');
      let demoTasks: Task[] = [];
      if (saved) {
        try {
          demoTasks = JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse demo tasks in dashboard:', e);
        }
      }
      if (demoTasks.length === 0) {
        demoTasks = [
          { id: "1", userId: "demo", title: "Establish workspace blueprints", description: "Design responsive sidebar and widgets", priority: "High", category: "General", dueDate: "2026-06-10", status: "Pending", quadrant: "Do Now", tags: ["ux"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: "2", userId: "demo", title: "Refactor core state engines", description: "Improve component modularity and flow limits", priority: "Medium", category: "Coding", dueDate: "2026-06-12", status: "Pending", quadrant: "Schedule", tags: ["clean-code"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          { id: "3", userId: "demo", title: "Review telemetry log audits", description: "Make sure no low-value status decorations clutter context", priority: "High", category: "Work", dueDate: "2026-06-14", status: "Pending", quadrant: "Delegate", tags: ["audit"], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
        ];
        localStorage.setItem('nexus_demo_tasks', JSON.stringify(demoTasks));
      }

      const totalNotes = JSON.parse(localStorage.getItem('nexus_demo_notes') || '[]').length || 1;
      const completedTasks = demoTasks.filter(t => t.status === 'Completed').length;
      const pendingTasks = demoTasks.filter(t => t.status !== 'Completed').length;

      setStats({
        totalNotes,
        completedTasks,
        pendingTasks,
        totalFocusMinutes: 185 + (completedTasks * 25),
        pomodoroStreak: 3 + Math.floor(completedTasks / 2),
        productivityScore: Math.min(100, Math.max(40, 60 + Math.round((completedTasks / (demoTasks.length || 1)) * 40))),
        taskCompletionByCategory: demoTasks.reduce((acc: Record<string, number>, t) => {
          if (t.status === 'Completed') {
            acc[t.category] = (acc[t.category] || 0) + 1;
          }
          return acc;
        }, { "General": 0, "Coding": 0, "Work": 0 }),
        weeklyActivity: [
          { date: 'Mon', completed: 2, focus: 25 },
          { date: 'Tue', completed: 3, focus: 45 },
          { date: 'Wed', completed: 1, focus: 30 },
          { date: 'Thu', completed: 4, focus: 60 },
          { date: 'Today', completed: completedTasks, focus: completedTasks * 25 }
        ]
      });
      setTasks(demoTasks);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const statsRes = await fetch('/api/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const tasksRes = await fetch('/api/tasks', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (statsRes.ok && tasksRes.ok) {
        const statsData = await statsRes.json();
        const tasksData = await tasksRes.json();
        setStats(statsData);
        setTasks(tasksData);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const getAiRecommendation = async () => {
    if (!token) {
      setAiRecommendation("NEXUS recommends focusing immediately on establishing your workspace blueprints. Engage in a 25-minute Pomodoro focus block to build task momentum and clean pending states.");
      setLoadingAi(false);
      return;
    }
    setLoadingAi(true);
    try {
      const res = await fetch('/api/tasks/recommend', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
      });
      if (res.ok) {
        const data = await res.json();
        setAiRecommendation(data.recommendation);
        setRecoTaskId(data.topTaskId);
        setIsAiMock(!!data.isMock);
      }
    } catch (err) {
      console.error('Error getting AI advice:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    getAiRecommendation();
  }, [token]);

  // Live timer tick logic for micro-interaction
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timeLeft]);

  const handlePauseToggle = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const handleAbort = () => {
    setTimeLeft(1500); // Reset to 25m focus
    setIsTimerRunning(false);
  };

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}:${s.toString().padStart(2, '0')}`;
  };

  // Toggle status of task in high priority view
  const toggleTaskStatus = async (id: string, currentStatus: string) => {
    if (!token) return;
    const nextStatus = currentStatus === 'Completed' ? 'Pending' : 'Completed';
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        // Refresh local data
        fetchDashboardData();
      }
    } catch (err) {
      console.error('Error updating task:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium">Assembling your workspace metrics...</p>
      </div>
    );
  }

  // Next Priority tasks for Matrix Q1 (Do Now quadrant, sorted by priority)
  const priorityTasks = tasks
    .filter(t => t.status !== 'Completed')
    .sort((a, b) => {
      const prioOrder = { High: 0, Medium: 1, Low: 2 };
      return prioOrder[a.priority] - prioOrder[b.priority];
    })
    .slice(0, 3);

  // Matrix Health Quadrant Counts
  const matrixCounts = {
    Q1: tasks.filter(t => t.quadrant === 'Do Now' && t.status !== 'Completed').length,
    Q2: tasks.filter(t => t.quadrant === 'Schedule' && t.status !== 'Completed').length,
    Q3: tasks.filter(t => t.quadrant === 'Delegate' && t.status !== 'Completed').length,
    Q4: tasks.filter(t => t.quadrant === 'Eliminate' && t.status !== 'Completed').length
  };

  // Render weekly activity chart bar simulator
  const weeklyStats = stats?.weeklyActivity || [
    { date: 'Mon', completed: 2, focus: 25 },
    { date: 'Tue', completed: 3, focus: 45 },
    { date: 'Wed', completed: 1, focus: 30 },
    { date: 'Thu', completed: 4, focus: 60 },
    { date: 'Today', completed: 5, focus: 90 }
  ];

  return (
    <div className="space-y-xl max-w-7xl mx-auto w-full" id="dashboard_screen">
      
      {/* Welcome Header */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-headline-xl text-headline-xl text-on-surface mb-xs select-none">
            Dashboard Overview
          </h1>
          <p className="text-on-surface-variant font-body-md text-[#c7c4d8] font-medium leading-relaxed">
            Systems clear. Your velocity is up {stats?.productivityScore ? Math.floor(stats.productivityScore / 6) + 4 : 12}% today.
          </p>
        </div>
        <button 
          onClick={() => {
            fetchDashboardData();
            getAiRecommendation();
          }}
          className="flex items-center gap-2 bg-surface-container/60 hover:bg-surface-container-high border border-white/5 px-4 py-2.5 rounded-xl text-xs font-bold text-primary transition-all active:scale-95 shadow-lg"
        >
          <RotateCw className="w-3.5 h-3.5" />
          Refresh Stats
        </button>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
        
        {/* Card 1: Tasks Completed */}
        <div 
          onClick={() => onNavigate('tasks')}
          className="glass-card p-6 group cursor-pointer hover:bg-surface-variant/20 transition-all duration-300"
          style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
        >
          <div className="flex justify-between items-start mb-md">
            <div className="p-2.5 bg-primary-container/20 rounded-lg">
              <CheckSquare className="w-5 h-5 text-primary" />
            </div>
            <span className="text-tertiary text-label-sm font-label-sm font-bold tracking-wider">
              +{stats?.productivityScore ? Math.floor(stats.productivityScore / 10) : 8}%
            </span>
          </div>
          <h3 className="text-on-surface-variant font-label-md text-label-md mb-xs uppercase tracking-widest text-[#c7c4d8] font-bold">
            Tasks Completed
          </h3>
          <div className="text-headline-md font-headline-md text-on-surface font-extrabold text-2xl font-mono">
            {stats?.completedTasks ?? 24} / {(stats?.completedTasks ?? 24) + (stats?.pendingTasks ?? 6)}
          </div>
          
          <div className="mt-md h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-1000" 
              style={{ width: `${stats ? (stats.completedTasks / Math.max((stats.completedTasks + stats.pendingTasks), 1)) * 100 : 80}%` }}
            ></div>
          </div>
        </div>

        {/* Card 2: Focus Time */}
        <div 
          onClick={() => onNavigate('pomodoro')}
          className="glass-card p-6 group cursor-pointer hover:bg-surface-variant/20 transition-all duration-300"
          style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
        >
          <div className="flex justify-between items-start mb-md">
            <div className="p-2.5 bg-tertiary-container/20 rounded-lg">
              <Clock className="w-5 h-5 text-tertiary" />
            </div>
            <span className="text-primary text-label-sm font-label-sm font-bold tracking-widest uppercase">
              Peak State
            </span>
          </div>
          <h3 className="text-on-surface-variant font-label-md text-label-md mb-xs uppercase tracking-widest text-[#c7c4d8] font-bold">
            Focus Time
          </h3>
          <div className="text-headline-md font-headline-md text-on-surface font-extrabold text-2xl font-mono">
            {stats?.totalFocusMinutes ? `${Math.floor(stats.totalFocusMinutes / 60)}h ${stats.totalFocusMinutes % 60}m` : '4h 12m'}
          </div>
          
          <div className="mt-md flex gap-xs items-end h-8">
            <div className="w-full bg-tertiary/20 h-1/2 rounded-t-sm"></div>
            <div className="w-full bg-tertiary/40 h-3/4 rounded-t-sm"></div>
            <div className="w-full bg-tertiary h-full rounded-t-sm"></div>
            <div className="w-full bg-tertiary/60 h-2/3 rounded-t-sm"></div>
            <div className="w-full bg-tertiary/30 h-1/3 rounded-t-sm"></div>
          </div>
        </div>

        {/* Card 3: Notes Captured */}
        <div 
          onClick={() => onNavigate('notes')}
          className="glass-card p-6 group cursor-pointer hover:bg-surface-variant/20 transition-all duration-300"
          style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
        >
          <div className="flex justify-between items-start mb-md">
            <div className="p-2.5 bg-secondary-container/20 rounded-lg">
              <FileText className="w-5 h-5 text-secondary" />
            </div>
            <span className="text-on-surface-variant text-label-sm font-label-sm font-bold uppercase tracking-wider">
              Active Logs
            </span>
          </div>
          <h3 className="text-on-surface-variant font-label-md text-label-md mb-xs uppercase tracking-widest text-[#c7c4d8] font-bold">
            Notes Captured
          </h3>
          <div className="text-headline-md font-headline-md text-on-surface font-extrabold text-2xl font-mono">
            {stats?.totalNotes ?? 118}
          </div>
          <div className="mt-md text-on-surface-variant font-label-sm text-xs italic tracking-wide text-slate-400">
            "Nexus Core Expansion" updated 2m ago
          </div>
        </div>

      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg">
        
        {/* Left Column: Focus Widget & Priority List */}
        <div className="lg:col-span-8 space-y-lg">
          
          {/* Real-time Focus Active Widget */}
          <div 
            className="glass-card p-8 flex flex-col md:flex-row items-center justify-between gap-xl relative overflow-hidden transition-all text-left"
            style={{ 
              background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.15) 0%, rgba(30, 41, 59, 0.85) 100%)', 
              backdropFilter: 'blur(24px)',
              borderRadius: '20px'
            }}
          >
            <div className="text-center md:text-left space-y-4">
              <div className="space-y-1">
                <span className="font-label-md text-xs text-primary font-bold uppercase tracking-widest block leading-none">
                  Active Focus Session
                </span>
                <h2 className="font-headline-lg text-2xl font-black italic tracking-tight text-white">
                  Deep Work: Architecture
                </h2>
              </div>
              <div className="flex gap-3 justify-center md:justify-start">
                <button 
                  onClick={handlePauseToggle}
                  className="bg-on-surface text-background font-bold text-xs px-5 py-2.5 rounded-full shadow transition-transform active:scale-95 cursor-pointer text-[#0b0f10] bg-white hover:bg-slate-100 flex items-center gap-1.5"
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-black" />}
                  {isTimerRunning ? 'Pause' : 'Resume'}
                </button>
                <button 
                  onClick={handleAbort}
                  className="border border-white/10 hover:bg-white/5 font-bold text-xs px-5 py-2.5 rounded-full text-slate-350 transition-colors cursor-pointer"
                >
                  Abort Session
                </button>
              </div>
            </div>

            {/* Countdown circular track */}
            <div className="relative flex items-center justify-center shrink-0">
              <svg className="w-48 h-48 -rotate-90">
                <circle className="text-white/5" cx="96" cy="96" fill="transparent" r="80" stroke="currentColor" strokeWidth="6"></circle>
                <circle className="text-primary" cx="96" cy="96" fill="transparent" r="80" stroke="currentColor" strokeDasharray={2 * Math.PI * 80} strokeDashoffset={2 * Math.PI * 80 * (1 - timeLeft / 1500)} strokeWidth="6" strokeLinecap="round"></circle>
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="font-headline-xl text-3.5xl font-black text-on-surface leading-none font-mono" id="countdown">
                  {formatCountdown(timeLeft)}
                </span>
                <span className="font-label-sm text-[9px] font-bold text-on-surface-variant tracking-widest mt-1">MINUTES LEFT</span>
              </div>
            </div>
          </div>

          {/* Next Priority List (Eisenhower Matrix: Do First Q1) */}
          <div className="glass-card" style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}>
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-500 font-extrabold text-lg">priority_high</span>
                <h3 className="font-headline-md text-lg font-black italic text-on-surface">Next Priority (Matrix Q1: Do First)</h3>
              </div>
              <button 
                onClick={() => onNavigate('eisenhower')}
                className="text-primary text-xs font-bold hover:underline cursor-pointer"
              >
                View Matrix
              </button>
            </div>

            <div className="divide-y divide-white/5">
              {priorityTasks.length === 0 ? (
                <div className="p-12 text-center text-slate-500 space-y-2">
                  <p className="text-xs font-medium uppercase tracking-widest">Core priority is cleared!</p>
                  <p className="text-[11px] text-slate-600">Great work. Schedule more items to maintain momentum.</p>
                </div>
              ) : (
                priorityTasks.map((task) => (
                  <div key={task.id} className="p-5 flex items-stretch gap-4 hover:bg-white/5 transition-all group">
                    <button
                      onClick={() => toggleTaskStatus(task.id, task.status)}
                      className="h-6 w-6 rounded border-2 border-primary/45 group-hover:border-primary flex items-center justify-center cursor-pointer transition-colors mt-0.5 shrink-0"
                    >
                      <span className="text-[10px] text-primary opacity-0 group-hover:opacity-100 font-bold">✓</span>
                    </button>
                    
                    <div className="flex-1 min-w-0 select-text">
                      <h4 className="font-body-md text-sm font-bold text-on-surface truncate">{task.title}</h4>
                      <p className="text-on-surface-variant text-[11px] text-slate-400 mt-1 font-medium">
                        Project: {task.category} • {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : 'No deadline bound'}
                      </p>
                    </div>

                    <div className="flex items-center shrink-0">
                      <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider font-mono ${
                        task.priority === 'High' ? 'bg-rose-500/10 text-rose-450 border border-rose-500/20' :
                        task.priority === 'Medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        'bg-[#0F172A] text-slate-400 border border-white/5'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          task.priority === 'High' ? 'bg-rose-505 animate-pulse' :
                          task.priority === 'Medium' ? 'bg-amber-505' : 'bg-slate-505'
                        }`}></span>
                        {task.priority === 'High' ? 'CRITICAL' : task.priority.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Triage Desk AI Guidance with dynamic advice */}
          <div 
            className="p-6 rounded-2xl border relative overflow-hidden shadow-lg select-text"
            style={{ 
              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(30, 41, 59, 0.85) 100%)', 
              backdropFilter: 'blur(24px)',
              borderColor: 'rgba(6, 182, 212, 0.25)'
            }}
          >
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6">
              <div className="space-y-2 flex-grow min-w-0">
                <span className="bg-[#06B6D4]/15 border border-[#06B6D4]/25 text-[#06B6D4] text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold inline-flex items-center gap-1 leading-none uppercase select-none">
                  <Cpu className="w-3 h-3 anim-pulse" />
                  NEXUS AI MIND
                </span>
                
                <h3 className="text-base font-black italic tracking-wide text-white">Recommended Focus Allocation</h3>
                
                {loadingAi ? (
                  <div className="flex items-center space-x-2 py-1">
                    <div className="w-3 h-3 border-2 border-cyan-405 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs text-slate-400 italic">Consulting workflow stats...</span>
                  </div>
                ) : (
                  <p className="text-slate-300 text-xs leading-relaxed max-w-2xl font-medium">
                    {aiRecommendation || 'Perfect balance! No urgent tasks requested.'}
                  </p>
                )}
              </div>

              <button 
                onClick={getAiRecommendation}
                disabled={loadingAi}
                className="bg-primary-container text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:brightness-110 active:scale-95 transition-all self-start md:self-center shrink-0 shadow shadow-indigo-600/10 cursor-pointer"
              >
                Recalculate
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Activity Chart & Matrix Health */}
        <div className="lg:col-span-4 space-y-lg">
          
          {/* Dynamic Velocity Chart */}
          <div className="glass-card p-6 h-[320px] flex flex-col justify-between" style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}>
            <h3 className="font-label-md text-label-md text-on-surface-variant mb-4 uppercase tracking-widest font-bold text-xs select-none">
              Velocity Chart
            </h3>

            {/* Simulated interactive bars */}
            <div className="flex-grow flex items-end gap-md px-md pt-4 pb-2 select-none">
              {weeklyStats.map((stat, idx) => {
                // Focus height representation
                const percentage = Math.min(100, Math.max(15, stat.focus * 1.5));
                const completedCount = stat.completed;
                const isToday = stat.date === 'Today' || idx === weeklyStats.length - 1;

                return (
                  <div key={idx} className="w-full flex flex-col items-center h-full group relative">
                    {/* Hover Tooltip */}
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-surface-container border border-white/5 text-[9px] font-mono whitespace-nowrap px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-md">
                      {completedCount} ✓ • {stat.focus} min
                    </div>

                    <div 
                      className={`w-full rounded-t-lg transition-all duration-300 relative ${
                        isToday 
                          ? 'bg-primary shadow-[0_0_12px_rgba(195,192,255,0.4)]' 
                          : 'bg-primary/20 group-hover:bg-primary/40'
                      }`}
                      style={{ height: `${percentage}%` }}
                    />
                    
                    <span className="text-[10px] font-mono text-slate-500 font-bold mt-2 select-none">
                      {stat.date}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 text-center text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider select-none">
              Weekly Timeline (Accomplishment points)
            </div>
          </div>

          {/* Secondary Widget: Matrix Health summary */}
          <div className="glass-card p-6" style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}>
            <h3 className="font-label-md text-label-md text-on-surface-variant mb-4 uppercase tracking-widest font-bold text-xs select-none">
              Matrix Health
            </h3>

            <div className="grid grid-cols-2 gap-3 h-40">
              
              <div 
                onClick={() => onNavigate('eisenhower')}
                className="bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/25 rounded-xl flex items-center justify-center flex-col p-2 cursor-pointer transition-all"
              >
                <span className="text-rose-450 font-black text-xl font-mono">{matrixCounts.Q1}</span>
                <span className="text-[8px] text-rose-505 font-bold uppercase tracking-widest mt-1">Do Now</span>
              </div>

              <div 
                onClick={() => onNavigate('eisenhower')}
                className="bg-[#4f46e5]/10 hover:bg-[#4f46e5]/15 border border-[#4f46e5]/25 rounded-xl flex items-center justify-center flex-col p-2 cursor-pointer transition-all"
              >
                <span className="text-primary font-black text-xl font-mono">{matrixCounts.Q2}</span>
                <span className="text-[8px] text-indigo-400 font-bold uppercase tracking-widest mt-1">Planned</span>
              </div>

              <div 
                onClick={() => onNavigate('eisenhower')}
                className="bg-cyan-500/10 hover:bg-cyan-500/15 border border-cyan-500/25 rounded-xl flex items-center justify-center flex-col p-2 cursor-pointer transition-all"
              >
                <span className="text-tertiary font-black text-xl font-mono">{matrixCounts.Q3}</span>
                <span className="text-[8px] text-cyan-405 font-bold uppercase tracking-widest mt-1">Delegate</span>
              </div>

              <div 
                onClick={() => onNavigate('eisenhower')}
                className="bg-slate-700/15 hover:bg-slate-700/25 border border-slate-500/20 rounded-xl flex items-center justify-center flex-col p-2 cursor-pointer transition-all"
              >
                <span className="text-slate-400 font-black text-xl font-mono">{matrixCounts.Q4}</span>
                <span className="text-[8px] text-slate-505 font-bold uppercase tracking-widest mt-1">Eliminate</span>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
