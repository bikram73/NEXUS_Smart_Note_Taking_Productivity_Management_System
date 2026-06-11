import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, 
  Calendar, 
  Users, 
  Trash2, 
  Plus, 
  PlayCircle,
  Skull,
  HelpCircle,
  Clock,
  Sparkles,
  UserPlus
} from 'lucide-react';
import { Task } from '../types';

interface EisenhowerModuleProps {
  token: string | null;
  tasks: Task[];
  onTasksUpdated: () => void;
  onSelectTask?: (task: Task) => void;
}

export default function EisenhowerModule({ token, tasks, onTasksUpdated, onSelectTask }: EisenhowerModuleProps) {
  // Local quick adds values
  const [quickTitle, setQuickTitle] = useState<Record<string, string>>({
    'Do Now': '',
    'Schedule': '',
    'Delegate': '',
    'Eliminate': '',
  });

  const quadrants = [
    {
      id: 'Do Now' as const,
      title: 'Do First',
      badge: 'Urgent & Important',
      desc: 'Execute immediately to satisfy key critical milestones.',
      strokeColor: 'border-l-4 border-l-rose-500',
      bgColor: 'bg-rose-500/[0.04]',
      badgeStyle: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
      bullet: <span className="w-2.5 h-2.5 rounded-full bg-rose-505 animate-pulse" />,
      avatarSeed: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBYYEOKJRY8Ehy5b2ds8u-oWi5YFl1F1UPSuozgB5p_cVm38RfXFSdb9xlllboLhpCGLiBYuMLVAVwFSP-pPvAcEkH48KVclNuRM4qa3ezBz8aQCYnkKvj5Dl2uCeUI85zfhwDy2XBXDGxviFllEnZUJ_yo2AMVHgxdRaP5EyMoT_vD72xjhhBc8xMnu2XpIzCS-P1xd488wb-f62IdWbSKniSNJ63629oOURG7O-Ts3HfNPdY84inr0-miVtKmyGPU8Oi9iDgvBMg'
    },
    {
      id: 'Schedule' as const,
      title: 'Schedule',
      badge: 'Important, Not Urgent',
      desc: 'Define timeline, roadmap plans, and learning milestones.',
      strokeColor: 'border-l-4 border-l-indigo-400',
      bgColor: 'bg-[#4f46e5]/[0.04]',
      badgeStyle: 'bg-[#4f46e5]/10 text-indigo-300 border border-[#4f46e5]/20',
      bullet: <span className="w-2.5 h-2.5 rounded-full bg-primary" />,
      avatarSeed: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDVI4JYMu5xjr4ef55gEQrWatbUvR0R13RZrKVtFOTIEAONcTbwl4FjAWyMhQT2lkkcai_nYciiJ9Ay9zRttox6nkfxekwQvzsuKyd8CseTMrfI3HGiFLveXcBwhfbSOfeS9r1xOXSzRQgeP2IJFnTPIkRTfWuDtkZct-hk7iZ-SCC_i7PCPgQGHfJUdj-E2KTpVMS_Fn_gdTagNVuJBUM9-1dvuF4GMYLb7W8Stv9MWhsiqNq-Yxbn9zn7PdvcX3MZE-lxUZAuPo'
    },
    {
      id: 'Delegate' as const,
      title: 'Delegate',
      badge: 'Urgent, Not Important',
      desc: 'Transfer ownership or automate helper sub-modules.',
      strokeColor: 'border-l-4 border-l-cyan-400',
      bgColor: 'bg-cyan-500/[0.04]',
      badgeStyle: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
      bullet: <span className="w-2.5 h-2.5 rounded-full bg-cyan-455" />,
      avatarSeed: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYz4RDkD8GgCjzBGuovZgLbQaSrMkJhUxX8lICxbsg-MYVsUC1GgLMa0WvPKBhgCPlbO9ck9giszZSRm1AzShwfhxx5tXzqe0TJnPC7ojNE8bbZ1XeH82Pz_I3V-7S96MKZygEfmKyvCvXNcZskzfMiLBdzQ2fcV0cvZmy8GQRaI9KzbUNwWlvnbjJiudqWlVW1vmMTObgdBrKdeaPG5T2RzyUG1HDFncCseVpkmq1U9KKryFW_da8lfB9gRRyfYG9XU1MYRxhkYE'
    },
    {
      id: 'Eliminate' as const,
      title: 'Eliminate',
      badge: 'Trivial Tasks',
      desc: 'Prune temporal wastes, spam records, and low leverage items.',
      strokeColor: 'border-l-4 border-l-slate-500',
      bgColor: 'bg-slate-500/[0.03]',
      badgeStyle: 'bg-slate-700/20 text-slate-400 border border-white/5',
      bullet: <span className="w-2.5 h-2.5 rounded-full bg-slate-500/50" />,
      avatarSeed: ''
    }
  ];

  const handleQuickAddSub = async (id: 'Do Now' | 'Schedule' | 'Delegate' | 'Eliminate', e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTitle[id]?.trim();
    if (!title) return;

    if (!token) {
      const newTask: Task = {
        id: 'demo-task-' + Date.now(),
        userId: 'demo',
        title,
        description: '',
        priority: id === 'Do Now' ? 'High' : id === 'Schedule' ? 'Medium' : 'Low',
        category: id === 'Do Now' ? 'Work' : id === 'Schedule' ? 'Strategy' : 'Internal',
        quadrant: id,
        tags: [],
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const savedTasks = JSON.parse(localStorage.getItem('nexus_demo_tasks') || '[]');
      const updated = [newTask, ...savedTasks];
      localStorage.setItem('nexus_demo_tasks', JSON.stringify(updated));

      setQuickTitle(prev => ({ ...prev, [id]: '' }));
      onTasksUpdated();
      return;
    }

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description: '',
          priority: id === 'Do Now' ? 'High' : id === 'Schedule' ? 'Medium' : 'Low',
          category: id === 'Do Now' ? 'Work' : id === 'Schedule' ? 'Strategy' : 'Internal',
          quadrant: id,
          tags: []
        })
      });

      if (res.ok) {
        setQuickTitle(prev => ({ ...prev, [id]: '' }));
        onTasksUpdated();
      }
    } catch (err) {
      console.error('Core add fails:', err);
    }
  };

  const changeStatus = async (taskId: string) => {
    if (!token) {
      const savedTasks = JSON.parse(localStorage.getItem('nexus_demo_tasks') || '[]');
      const updated = savedTasks.map((t: Task) => t.id === taskId ? { ...t, status: 'Completed', updatedAt: new Date().toISOString() } : t);
      localStorage.setItem('nexus_demo_tasks', JSON.stringify(updated));
      onTasksUpdated();
      return;
    }
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Completed' })
      });
      onTasksUpdated();
    } catch (err) {
      console.error('Err completing:', err);
    }
  };

  const removeTaskLegacy = async (taskId: string) => {
    if (!token) {
      const savedTasks = JSON.parse(localStorage.getItem('nexus_demo_tasks') || '[]');
      const updated = savedTasks.filter((t: Task) => t.id !== taskId);
      localStorage.setItem('nexus_demo_tasks', JSON.stringify(updated));
      onTasksUpdated();
      return;
    }
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      onTasksUpdated();
    } catch (err) {
      console.error('Err deleting:', err);
    }
  };

  const pendingCount = tasks.filter(t => t.status !== 'Completed').length;
  const completedCount = tasks.filter(t => t.status === 'Completed').length;
  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-xl max-w-7xl mx-auto w-full select-text" id="eisenhower_screen">
      
      {/* Header section with Stats counters */}
      <section className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-5">
        <div>
          <p className="text-primary font-mono text-[10px] tracking-[0.25em] uppercase mb-1.5 font-bold">
            Efficiency Matrix
          </p>
          <h3 className="font-headline-xl text-3xl font-black italic tracking-wide text-on-surface">
            Optimize Focus
          </h3>
        </div>

        <div className="flex gap-md select-none w-full sm:w-auto">
          <div 
            className="glass-card px-6 py-4 rounded-xl flex flex-col justify-center min-w-[150px] shadow"
            style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
          >
            <span className="text-on-surface-variant text-[10px] uppercase font-mono font-bold mb-1 tracking-wider text-slate-400">
              Active Tasks
            </span>
            <span className="text-2xl font-black text-primary font-mono">
              {pendingCount}
            </span>
          </div>

          <div 
            className="glass-card px-6 py-4 rounded-xl flex flex-col justify-center min-w-[150px] shadow"
            style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
          >
            <span className="text-on-surface-variant text-[10px] uppercase font-mono font-bold mb-1 tracking-wider text-slate-400">
              Completion Rate
            </span>
            <span className="text-2xl font-black text-secondary font-mono">
              {completionRate}%
            </span>
          </div>
        </div>
      </section>

      {/* 2x2 Bento Matrix grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter min-h-[700px] pb-lg">
        
        {quadrants.map((quad) => {
          const quadTasks = tasks.filter(t => t.quadrant === quad.id && t.status !== 'Completed');

          return (
            <div 
              key={quad.id}
              className={`glass-card rounded-[20px] p-6 flex flex-col justify-between space-y-5 shadow-lg border-t border-r border-b ${quad.strokeColor} ${quad.bgColor}`}
              style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
            >
              
              {/* Quadrant Title Block */}
              <div className="space-y-2 shrink-0">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {quad.bullet}
                    <h4 className="text-base font-black italic tracking-wide text-white">
                      {quad.title}
                    </h4>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase font-mono ${quad.badgeStyle}`}>
                    {quad.badge}
                  </span>
                </div>
                <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                  {quad.desc}
                </p>
              </div>

              {/* Quick Add Input bar */}
              <form 
                onSubmit={(e) => handleQuickAddSub(quad.id, e)}
                className="flex items-center gap-2 bg-[#0F172A]/85 border border-[#334155] p-1 rounded-xl shrink-0"
              >
                <input
                  type="text"
                  placeholder={`Quick add task to ${quad.title}...`}
                  value={quickTitle[quad.id] || ''}
                  onChange={(e) => setQuickTitle(prev => ({ ...prev, [quad.id]: e.target.value }))}
                  className="bg-transparent flex-1 focus:outline-none pl-3 text-xs text-slate-350 placeholder-slate-650 h-8 font-semibold"
                />
                <button 
                  type="submit"
                  className="w-8 h-8 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center cursor-pointer hover:brightness-110 active:scale-95 transition-all shrink-0"
                >
                  <Plus className="w-4 h-4 text-white" />
                </button>
              </form>

              {/* Quadrant scrollable tasks listing */}
              <div className="flex-1 overflow-y-auto max-h-[250px] min-h-[140px] space-y-3 pr-1 custom-scrollbar">
                {quadTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-10 border border-dashed border-[#334155]/40 rounded-xl bg-[#0F172A]/15 text-center">
                    <span className="text-[9px] font-mono text-slate-550 uppercase tracking-widest font-bold">
                      Zero Backlogs
                    </span>
                  </div>
                ) : (
                  <AnimatePresence>
                    {quadTasks.map((t) => (
                      <div 
                        key={t.id}
                        className={`bg-surface-container-high/40 p-3.5 rounded-xl border border-white/5 hover:border-primary/25 transition-all flex flex-col justify-between gap-3 group relative ${
                          quad.id === 'Eliminate' ? 'grayscale opacity-60 hover:opacity-100 hover:grayscale-0' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-xs font-bold text-slate-205 leading-snug">
                            {t.title}
                          </span>
                        </div>

                        {t.description && (
                          <p className="text-slate-450 text-[11px] leading-relaxed line-clamp-2">
                            {t.description}
                          </p>
                        )}

                        <div className="flex justify-between items-center pt-1 border-t border-[#334155]/30">
                          
                          {/* Avatars simulation matching Sarah or Alex Rivera */}
                          <div className="flex items-center gap-1.5 select-none">
                            {quad.avatarSeed ? (
                              <img 
                                src={quad.avatarSeed} 
                                alt="Assignee" 
                                className="w-5 h-5 rounded-full border border-surface shadow-xs" 
                              />
                            ) : (
                              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">ALEX</span>
                            )}
                            {quad.id === 'Delegate' && (
                              <span className="text-[9px] font-mono font-bold text-slate-400">sarah</span>
                            )}
                          </div>

                          <div className="flex items-center space-x-2 shrink-0">
                            
                            {onSelectTask && (
                              <button
                                onClick={() => onSelectTask(t)}
                                className="text-[#06B6D4] hover:text-cyan-405 p-1 transition cursor-pointer"
                                title="Begin Pomodoro block"
                              >
                                <PlayCircle className="w-4.5 h-4.5" />
                              </button>
                            )}

                            <button 
                              onClick={() => changeStatus(t.id)}
                              className="text-emerald-500 hover:text-emerald-450 p-1 transition cursor-pointer font-bold text-xs"
                              title="Resolve task"
                            >
                              ✓
                            </button>

                            <button 
                              onClick={() => removeTaskLegacy(t.id)}
                              className="text-slate-500 hover:text-rose-550 p-1 transition cursor-pointer"
                              title="Delete task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                          </div>

                        </div>

                      </div>
                    ))}
                  </AnimatePresence>
                )}
              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}
