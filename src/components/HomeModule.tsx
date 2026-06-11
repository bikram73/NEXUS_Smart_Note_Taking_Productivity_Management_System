import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  LayoutDashboard, 
  BookOpen, 
  ListTodo, 
  CalendarRange, 
  Clock, 
  UserCircle,
  ArrowRight,
  Cpu,
  PlayCircle,
  Zap,
  LineChart,
  MoreHorizontal,
  Plus,
  Play,
  Pause,
  RotateCcw,
  Share2,
  Globe,
  CheckCircle2,
  CheckCircle,
  Bell,
  Terminal
} from 'lucide-react';

interface HomeModuleProps {
  token: string | null;
  onNavigate: (tab: string) => void;
  currentUser: { name: string; email: string } | null;
}

export default function HomeModule({ token, onNavigate, currentUser }: HomeModuleProps) {
  // Live states for Mockup Interactive Timer
  const [mockTimeLeft, setMockTimeLeft] = useState<number>(25 * 60);
  const [isMockRunning, setIsMockRunning] = useState<boolean>(false);
  const totalMockTime = 25 * 60;

  // Active user count simulation
  const [simulatedUsers, setSimulatedUsers] = useState<number>(512480);
  const [localNotification, setLocalNotification] = useState<{message: string; type: 'info' | 'success'} | null>(null);

  // Sandbox project state database
  const sandboxProjects = [
    {
      id: 'alpha',
      name: 'Ecosystem Alpha',
      resolution: '94.2%',
      trend: '+18.5%',
      color: '#c3c0ff',
      svgPath: 'M0 80 Q 20 40, 40 60 T 80 20 T 120 50 T 160 10 T 200 40 T 240 20 L 280 90 L 0 90 Z',
    },
    {
      id: 'beta',
      name: 'Design Sprint',
      resolution: '81.0%',
      trend: '+12.3%',
      color: '#4cd7f6',
      svgPath: 'M0 70 Q 30 20, 60 50 T 120 30 T 180 80 T 240 10 T 280 90 L 0 90 Z',
    },
    {
      id: 'gamma',
      name: 'Personal Dev',
      resolution: '98.8%',
      trend: '+24.1%',
      color: '#adc6ff',
      svgPath: 'M0 50 Q 40 10, 80 60 T 160 20 T 240 80 T 280 90 L 0 90 Z',
    }
  ];

  const [selectedSandboxProjId, setSelectedSandboxProjId] = useState<string>('alpha');
  const [sandboxTasks, setSandboxTasks] = useState<Record<string, { id: number; title: string; done: boolean }[]>>({
    alpha: [
      { id: 1, title: 'Auditing security blueprints', done: false },
      { id: 2, title: 'Optimizing fiber route paths', done: true },
      { id: 3, title: 'Polishing glassmorphic sidebar', done: false }
    ],
    beta: [
      { id: 1, title: 'Mock typography specs', done: true },
      { id: 2, title: 'Framer motion testbed', done: false },
      { id: 3, title: 'Final design board audit', done: false }
    ],
    gamma: [
      { id: 1, title: 'Learn Rust Async patterns', done: false },
      { id: 2, title: 'Configure NeoVim plugins', done: true },
      { id: 3, title: 'Refactoring state logic', done: true }
    ]
  });

  const toggleSandboxTask = (projId: string, taskId: number) => {
    setSandboxTasks(prev => {
      const updated = prev[projId].map(t => t.id === taskId ? { ...t, done: !t.done } : t);
      const completedTask = updated.find(t => t.id === taskId);
      if (completedTask && completedTask.done) {
        setLocalNotification({
          message: `🎉 Sandbox Milestone: Checked off "${completedTask.title}" inside Demo!`,
          type: 'success'
        });
      }
      return { ...prev, [projId]: updated };
    });
  };

  const activeSandboxProj = sandboxProjects.find(p => p.id === selectedSandboxProjId) || {
    id: 'alpha',
    name: 'Ecosystem Alpha',
    resolution: '94.2%',
    trend: '+18.5%',
    color: '#c3c0ff',
    svgPath: 'M0 80 Q 20 40, 40 60 T 80 20 T 120 50 T 160 10 T 200 40 T 240 20 L 280 90 L 0 90 Z',
  };
  const activeSandboxTasks = sandboxTasks[selectedSandboxProjId] || [];

  useEffect(() => {
    if (localNotification) {
      const timer = setTimeout(() => {
        setLocalNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [localNotification]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isMockRunning) {
      interval = setInterval(() => {
        setMockTimeLeft((prev) => {
          if (prev <= 1) {
            setIsMockRunning(false);
            return totalMockTime;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMockRunning]);

  // Simulate slowly increasing user stats
  useEffect(() => {
    const userInterval = setInterval(() => {
      setSimulatedUsers((prev) => prev + Math.floor(Math.random() * 3) + 1);
    }, 4500);
    return () => clearInterval(userInterval);
  }, []);

  const formatMockTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleMockTimer = () => {
    setIsMockRunning(!isMockRunning);
  };

  const handleResetMockTimer = () => {
    setIsMockRunning(false);
    setMockTimeLeft(totalMockTime);
  };

  const progressOffset = (mockTimeLeft / totalMockTime) * 301.59;

  return (
    <>
      {/* Top Professional Sticky Navigation Bar */}
      <nav className="w-full sticky top-0 z-40 bg-surface/85 backdrop-blur-xl border-b border-white/10 shadow-sm">
        <div className="flex justify-between items-center w-full px-6 py-3 max-w-7xl mx-auto animate-fade-in">
          <div className="flex items-center gap-8">
            <span className="font-sans text-xl font-extrabold tracking-tighter text-primary cursor-pointer select-none" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              NEXUS
            </span>
            <div className="hidden md:flex items-center gap-6">
              <button 
                onClick={() => document.getElementById('unified_feature_stack')?.scrollIntoView({ behavior: 'smooth' })} 
                className="text-primary font-bold border-b-2 border-primary pb-0.5 text-xs tracking-wider uppercase transition-all"
              >
                Features
              </button>
              <button 
                onClick={() => document.getElementById('unified_feature_stack')?.scrollIntoView({ behavior: 'smooth' })} 
                className="text-on-surface-variant font-semibold hover:bg-surface-container-highest/50 text-xs tracking-wider uppercase transition-colors duration-200 px-3 py-1.5 rounded"
              >
                Solutions
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setLocalNotification({
                  message: "Connecting to Nexus Support Hub... Our developer help desk is available inside 'Workspace Profile'!",
                  type: 'info'
                });
              }}
              className="hidden md:block text-on-surface-variant font-semibold hover:bg-surface-container-highest/50 text-xs tracking-wider uppercase transition-colors duration-200 px-3 py-1.5 rounded cursor-pointer"
            >
              Support
            </button>
            <button 
              onClick={() => onNavigate(token ? 'dashboard' : 'profile')} 
              className="bg-primary-container hover:bg-primary-container/80 text-white px-4 py-2 rounded-lg font-bold text-xs tracking-wider uppercase transition-transform active:scale-95"
            >
              {token ? 'Go to Hub' : 'Start for Free'}
            </button>
          </div>
        </div>

        {/* Local Animated Notification Banner */}
        {localNotification && (
          <div className="w-full bg-surface-container-high border-b border-primary/20 py-2 px-6 flex items-center justify-between z-50">
            <div className="max-w-7xl mx-auto w-full flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${localNotification.type === 'success' ? 'bg-emerald-400' : 'bg-primary'}`}></span>
                <span className="text-on-surface font-medium">{localNotification.message}</span>
              </div>
              <button onClick={() => setLocalNotification(null)} className="text-on-surface-variant hover:text-white font-bold ml-4">
                Dismiss
              </button>
            </div>
          </div>
        )}
      </nav>

      <div className="space-y-16 max-w-7xl mx-auto text-on-surface px-4 py-12 animate-fade-in" id="home_screen">
      
      {/* Hero Section */}
      <section className="relative pt-6 pb-4 overflow-hidden text-center">
        {/* Ambient Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[140px] -z-10 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[300px] bg-tertiary/5 rounded-full blur-[125px] -z-10 pointer-events-none"></div>

        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container border border-white/5 mb-4 animate-bounce">
            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-tertiary">
              New Release: Multi-Agent Workspace v2.4
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight max-w-4xl mx-auto">
            Productivity at the speed of <span className="bg-gradient-to-r from-primary to-tertiary bg-clip-text text-transparent">thought.</span>
          </h1>

          <p className="text-base md:text-lg text-on-surface-variant max-w-3xl mx-auto leading-relaxed">
            The ultimate performance framework for professionals. Integrated markdown notebooks, agile roadmap logs, priority matrices, and interactive Pomodoro focus chambers in a single unified workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {token ? (
              <button
                onClick={() => onNavigate('dashboard')}
                className="w-full sm:w-auto px-8 py-4 bg-primary-container text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-650/20 hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                Go to Workspace Hub
                <ArrowRight className="w-4 h-4 text-tertiary" />
              </button>
            ) : (
              <button
                onClick={() => onNavigate('profile')}
                className="w-full sm:w-auto px-8 py-4 bg-primary-container text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-650/20 hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4 text-tertiary" />
              </button>
            )}
            
            <button
              onClick={() => {
                const element = document.getElementById('unified_feature_stack');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-8 py-4 glass-card text-on-surface font-semibold text-sm rounded-xl hover:bg-surface-container-high transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <PlayCircle className="w-5 h-5 text-primary" />
              Explore Unified Stack
            </button>
          </div>
        </div>

        {/* Hero Interactive App Mockup (Real Interactive Sandbox!) */}
        <div className="relative max-w-6xl mx-auto mt-16 px-2 select-none">
          <div className="glass-card rounded-[32px] p-4 sm:p-6 border border-white/10 shadow-2xl relative">
            <div className="flex justify-between items-center pb-4 mb-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-rose-500/85"></span>
                <span className="w-3.5 h-3.5 rounded-full bg-amber-500/85"></span>
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-500/85"></span>
                <span className="text-xs text-on-surface-variant font-mono pl-2">nexus_desktop_agent.os</span>
              </div>
              <div className="bg-[#000000]/40 border border-white/5 py-1 px-3 rounded-full text-[10px] text-tertiary font-mono">
                LIVE DEMO WORKSPACE
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
              
              {/* Mockup Left Sidebar Menu */}
              <div className="lg:col-span-3 hidden lg:flex flex-col space-y-5 bg-surface-container-low rounded-2xl p-4 border border-white/5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-extrabold tracking-tight text-white text-base">NEXUS OS</span>
                </div>

                <div className="space-y-1">
                  <div 
                    onClick={() => onNavigate('dashboard')}
                    className="flex items-center justify-between bg-primary-container/10 text-primary border-l-4 border-primary px-3 py-2 rounded-r-md cursor-pointer hover:bg-primary-container/15 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" />
                      <span className="text-xs font-bold">Dashboard</span>
                    </div>
                    <span className="text-[9px] bg-primary/20 text-primary px-1.5 py-0.5 rounded uppercase">Core</span>
                  </div>

                  <div 
                    onClick={() => onNavigate('notes')}
                    className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest/40 px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span className="text-xs font-semibold">Notes</span>
                  </div>

                  <div 
                    onClick={() => onNavigate('tasks')}
                    className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest/40 px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-semibold">Tasks</span>
                  </div>

                  <div 
                    onClick={() => onNavigate('eisenhower')}
                    className="flex items-center gap-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest/40 px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
                  >
                    <CalendarRange className="w-4 h-4" />
                    <span className="text-xs font-semibold">Matrix</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5 space-y-3 text-left">
                  <span className="text-[9px] uppercase tracking-widest text-[#c7c4d8] font-bold opacity-60">ACTIVE PROJECTS</span>
                  <div className="space-y-1 select-none">
                    {sandboxProjects.map(proj => {
                      const isProjActive = selectedSandboxProjId === proj.id;
                      return (
                        <button
                          key={proj.id}
                          onClick={() => setSelectedSandboxProjId(proj.id)}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all text-left cursor-pointer ${
                            isProjActive 
                              ? 'bg-white/5 text-white border border-white/10' 
                              : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: proj.color }} />
                            <span className="truncate">{proj.name}</span>
                          </div>
                          {isProjActive && <span className="text-[8px] font-mono opacity-80 text-primary shrink-0">ACTIVE</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 text-[10px] text-on-surface-variant space-y-1">
                  <p className="font-semibold text-white">Interactive Sandbox</p>
                  <p className="leading-relaxed">Toggle sandbox projects to live-filter statistics or checklists instantly!</p>
                </div>
              </div>

              {/* Mockup Central Main Area */}
              <div className="lg:col-span-9 space-y-6">
                <div className="flex flex-wrap justify-between items-center gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">Welcome, Productive Maker</h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Viewing Sandbox: <span className="text-primary font-bold">{activeSandboxProj.name}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-black tracking-wider">ALL MODULES SYNCED</span>
                  </div>
                </div>

                {/* Mobile / General Project Selector horizontal list */}
                <div className="flex lg:hidden flex-wrap gap-2 py-1 select-none">
                  {sandboxProjects.map(proj => {
                    const isProjActive = selectedSandboxProjId === proj.id;
                    return (
                      <button
                        key={proj.id}
                        onClick={() => setSelectedSandboxProjId(proj.id)}
                        className={`flex items-center gap-1.5 text-[10px] font-bold px-3 py-2 rounded-full border transition-all cursor-pointer ${
                          isProjActive 
                            ? 'bg-primary-container text-white border-transparent shadow' 
                            : 'bg-white/5 text-on-surface-variant border-white/10 hover:text-white'
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: proj.color }} />
                        {proj.name}
                      </button>
                    );
                  })}
                </div>

                {/* Internal Mini Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                   {/* Mock Trends Module Card */}
                  <div className="md:col-span-7 bg-[#1E293B]/70 border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-[270px] hover:border-primary/20 transition-all">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: activeSandboxProj.color }}></span>
                        <span className="text-[10px] font-mono font-bold text-tertiary uppercase tracking-wider">
                          {activeSandboxProj.name} Metrics
                        </span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                        {activeSandboxProj.resolution} Resolution
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 my-2 flex-grow items-center">
                      {/* Left: Interactive SVGs */}
                      <div className="sm:col-span-5 h-24 bg-[#0F172A]/80 border border-white/5 rounded-lg relative overflow-hidden flex items-end">
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/10 to-transparent h-4/5"></div>
                        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                          <path d={activeSandboxProj.svgPath} fill="none" stroke={activeSandboxProj.color} strokeWidth="2" />
                        </svg>
                        <div className="absolute top-1.5 left-2 text-[8px] font-mono text-on-surface-variant font-bold">Trend Velocity</div>
                      </div>

                      {/* Right: Live Project Tasks checklist */}
                      <div className="sm:col-span-7 flex flex-col justify-center space-y-1.5 pl-1.5">
                        <span className="text-[9px] font-mono font-bold text-on-surface-variant/75 uppercase tracking-widest block mb-1">Project Roadmap Log</span>
                        {activeSandboxTasks.map((t) => (
                          <div 
                            key={t.id} 
                            onClick={() => toggleSandboxTask(activeSandboxProj.id, t.id)}
                            className="flex items-center gap-2 text-xs font-semibold cursor-pointer group hover:text-white transition-colors"
                          >
                            <span className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                              t.done 
                                ? 'bg-[#4cd7f6]/20 border-[#4cd7f6] text-[#4cd7f6]' 
                                : 'border-white/20 group-hover:border-white/40'
                            }`}>
                              {t.done && <span className="text-[10px]">✓</span>}
                            </span>
                            <span className={`truncate text-xs ${t.done ? 'line-through text-on-surface-variant/50' : 'text-on-surface'}`}>
                              {t.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-on-surface-variant font-mono pt-2 border-t border-white/5">
                      <span>Mon - Fri Active Analysis</span>
                      <span className="text-white font-bold">{activeSandboxProj.trend} Week Over Week</span>
                    </div>
                  </div>

                  {/* Real Working Interactive Pomodoro Card */}
                  <div className="md:col-span-5 bg-[#1E293B]/70 border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-[270px] hover:border-primary/20 transition-all items-stretch relative overflow-hidden">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-mono font-bold text-primary uppercase tracking-widest flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-primary animate-spin" style={{ animationDuration: '10s' }} />
                        SANDBOX TIMER
                      </span>
                      <div className="flex gap-2">
                        <button 
                          onClick={handleResetMockTimer}
                          title="Reset Timer"
                          className="p-1 hover:bg-white/5 rounded text-on-surface-variant hover:text-white transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-6 my-1">
                      {/* Live Timer progress dial SVG representation */}
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="4" />
                          <circle cx="50" cy="50" r="45" fill="none" stroke="#4F46E5" strokeWidth="4" strokeDasharray="282.7" strokeDashoffset={282.7 - (mockTimeLeft / totalMockTime) * 282.7} strokeLinecap="round" className="transition-all duration-1000 ease-linear" />
                        </svg>
                        <span className="text-xl font-bold font-mono tracking-tighter text-white z-10">
                          {formatMockTime(mockTimeLeft)}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-bold text-white">Focus Chamber</p>
                        <p className="text-[10px] text-on-surface-variant font-medium">Test our real timer mechanics by clicking the toggle below.</p>
                      </div>
                    </div>

                    <button 
                      onClick={handleToggleMockTimer}
                      className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        isMockRunning 
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                          : 'bg-primary-container text-white border border-transparent hover:brightness-115'
                      }`}
                    >
                      {isMockRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isMockRunning ? 'Pause Live Demo Timer' : 'Try Focus Session'}
                    </button>
                  </div>

                </div>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section (Bento Grid Layout) */}
      <section className="py-8 space-y-8" id="unified_feature_stack">
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <h2 className="text-3xl font-bold text-white tracking-tight">The Unified Productivity Stack</h2>
          <p className="text-sm text-on-surface-variant">
            Every professional tool you need to organize your digital workspace, tightly coupled by engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Bento Notes Card */}
          <div 
            onClick={() => onNavigate('notes')}
            className="lg:col-span-4 bg-[#1E293B]/70 border border-white/5 hover:border-primary/20 rounded-3xl p-6 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 cursor-pointer group"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-white group-hover:text-primary transition-colors">Contextual Notes</h4>
                <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                  Dual-panel Markdown syntax renderer. Capture plans, index documents, search tags, format content, and draw immediate AI insights.
                </p>
              </div>
            </div>

            {/* Simulated UI component within card */}
            <div className="bg-[#0F172A] border border-white/5 rounded-2xl p-4 mt-6 space-y-3">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-[10px] font-mono text-primary">meeting_minutes.md</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              </div>
              <div className="font-mono text-[10px] text-on-surface-variant space-y-1.5">
                <p className="text-primary font-bold"># Goals for Nexus OS</p>
                <p>- Implemented glassmorphic sandbox widgets</p>
                <p>- Synced reactive stats tracking</p>
              </div>
            </div>
          </div>

          {/* Bento Tasks & Matrix Quad Card */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 font-sans">
            
            {/* Unified Task Board */}
            <div 
              onClick={() => onNavigate('tasks')}
              className="bg-[#1E293B]/70 border border-white/5 hover:border-primary/20 rounded-3xl p-6 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 cursor-pointer group"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-tertiary/10 flex items-center justify-center text-tertiary group-hover:scale-110 transition-transform">
                  <ListTodo className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white group-hover:text-tertiary transition-colors">Smart Agile Roadmap</h4>
                  <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                    Custom roadmap checklist mapping tasks, setting critical filters, prioritizations, deadlines, and tracking completions.
                  </p>
                </div>
              </div>

              {/* Progress visual in bento card */}
              <div className="bg-surface-container-low border border-white/5 rounded-2xl p-4 mt-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-white">Sprint progress rate</span>
                  <span className="text-xs font-mono text-tertiary">78%</span>
                </div>
                <div className="w-full bg-[#0F172A] rounded-full h-2.5 overflow-hidden">
                  <div className="bg-gradient-to-r from-primary to-tertiary h-full rounded-full" style={{ width: '78%' }}></div>
                </div>
              </div>
            </div>

            {/* Priority Matrix quadrant preview */}
            <div 
              onClick={() => onNavigate('eisenhower')}
              className="bg-[#1E293B]/70 border border-white/5 hover:border-primary/20 rounded-3xl p-6 flex flex-col justify-between hover:translate-y-[-4px] transition-all duration-300 cursor-pointer group"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-400/10 flex items-center justify-center text-amber-300 group-hover:scale-110 transition-transform">
                  <CalendarRange className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">Eisenhower Matrix Matrix</h4>
                  <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                    Organize your tasks into Do first, Schedule, Delegate and Eliminate. A beautiful four-quadrant productivity matrix.
                  </p>
                </div>
              </div>

              {/* Matrix Layout representation */}
              <div className="grid grid-cols-2 gap-2 mt-6">
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-2 rounded-xl text-[10px] font-bold text-center">
                  Do Now (Urgent)
                </div>
                <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 p-2 rounded-xl text-[10px] font-bold text-center">
                  Schedule (Important)
                </div>
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-2 rounded-xl text-[10px] font-bold text-center">
                  Delegate
                </div>
                <div className="bg-slate-500/10 border border-slate-500/20 text-slate-450 p-2 rounded-xl text-[10px] font-bold text-center">
                  Eliminate
                </div>
              </div>
            </div>

          </div>

          {/* Additional Features: Deep Metrics and Auth security row */}
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div 
              onClick={() => onNavigate('dashboard')}
              className="bg-[#1E293B]/70 border border-white/5 p-6 rounded-3xl space-y-4 hover:border-primary/20 hover:translate-y-[-4px] transition-all cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-405 group-hover:scale-110 transition-transform">
                <LineChart className="w-5 h-5 text-indigo-400" />
              </div>
              <h4 className="font-bold text-white">Live Workspace Analytics</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Unlock daily streak trends, task completion logs, and focus times calculated dynamically through SVG visualization charts.
              </p>
            </div>

            <div 
              onClick={() => onNavigate('pomodoro')}
              className="bg-[#1E293B]/70 border border-white/5 p-6 rounded-3xl space-y-4 hover:border-primary/20 hover:translate-y-[-4px] transition-all cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-455 group-hover:scale-110 transition-transform">
                <Clock className="w-5 h-5 text-rose-400" />
              </div>
              <h4 className="font-bold text-white">Deep Pomodoro Sprints</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Maximize output in clean 25-minute sprints. Bound active roadmap items, listen to finish alert sound bytes, and preserve productivity streams.
              </p>
            </div>

            <div 
              onClick={() => onNavigate('profile')}
              className="bg-[#1E293B]/70 border border-white/5 p-6 rounded-3xl space-y-4 hover:border-primary/20 hover:translate-y-[-4px] transition-all cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-405 group-hover:scale-110 transition-transform">
                <Cpu className="w-5 h-5 text-cyan-400" />
              </div>
              <h4 className="font-bold text-white">Secure Local Identity Nodes</h4>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Create offline partitions, sync persistent databases locally, customize developer user profiles, and unlock persistent features safely.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Social Proof / Metrics Stats Section */}
      <section className="py-12 bg-[#1E293B]/40 border border-white/5 rounded-[32px] p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[90px] pointer-events-none"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center relative z-10">
          <div className="space-y-1">
            <div className="text-3xl md:text-4xl font-extrabold text-white font-mono">
              {(simulatedUsers / 1000).toFixed(1)}k+
            </div>
            <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider font-bold">
              Active OS Nodes
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl md:text-4xl font-extrabold text-[#4cd7f6] font-mono">
              99.99%
            </div>
            <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider font-bold">
              Uptime Availability
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl md:text-4xl font-extrabold text-[#c3c0ff] font-mono">
              24 / 7
            </div>
            <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider font-bold">
              Dynamic Support
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl md:text-4xl font-extrabold text-indigo-400 font-mono">
              100%
            </div>
            <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-wider font-bold">
              Sandbox Offline Persistence
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Callout Page */}
      <section className="py-8">
        <div className="relative glass-card rounded-[40px] p-8 md:p-20 overflow-hidden text-center border border-primary/20 shadow-2xl">
          {/* Decorative Glow */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/10 rounded-full blur-[80px]"></div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-tertiary/10 rounded-full blur-[80px]"></div>

          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
              Ready to reach <span className="text-tertiary">Flow State?</span>
            </h2>
            <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed max-w-xl mx-auto font-medium">
              Join thousands of developers, researchers, and creators who have supercharged their focus with NEXUS. No credentials forced, offline-compatible workspace ready in seconds.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              {token ? (
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="w-full sm:w-auto px-8 py-3.5 bg-primary text-background font-black text-xs rounded-xl hover:brightness-110 active:scale-95 transition-all shadow-[0_0_30px_rgba(195,192,255,0.25)] cursor-pointer"
                >
                  Enter Command Hub
                </button>
              ) : (
                <button
                  onClick={() => onNavigate('profile')}
                  className="w-full sm:w-auto px-8 py-3.5 bg-primary text-background font-black text-xs rounded-xl hover:brightness-110 active:scale-95 transition-all shadow-[0_0_30px_rgba(195,192,255,0.25)] cursor-pointer"
                >
                  Create Secure Session
                </button>
              )}
              <button
                onClick={() => {
                  const element = document.getElementById('unified_feature_stack');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-8 py-3.5 glass-card text-white font-semibold text-xs rounded-xl hover:bg-surface-container-high transition-all cursor-pointer"
              >
                Learn More
              </button>
            </div>
            <p className="text-[10px] text-on-surface-variant/50">Free sandbox database configured on launch. No license keys required.</p>
          </div>
        </div>
      </section>

      {/* Styled Footer Block */}
      <footer className="py-12 border-t border-white/5 font-sans relative z-10 text-xs text-on-surface-variant space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <span className="font-black text-lg tracking-wider text-primary">NEXUS</span>
            <p className="leading-relaxed font-semibold">
              Precision-engineered productivity suite configured for active task board management, markdown logs, matrices, and focus cycles in dark glassmorphism.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-white mb-4 text-sm tracking-wider uppercase">Active Modules</h5>
            <ul className="space-y-2 font-medium">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-primary transition-colors cursor-pointer text-left">
                  Workspace Analytics
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('notes')} className="hover:text-primary transition-colors cursor-pointer text-left">
                  Markdown Notebooks
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('tasks')} className="hover:text-primary transition-colors cursor-pointer text-left">
                  Roadmap Agile Boards
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('eisenhower')} className="hover:text-primary transition-colors cursor-pointer text-left">
                  Eisenhower Matrix Matrix
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-4 text-sm tracking-wider uppercase">Resources</h5>
            <ul className="space-y-2 font-medium">
              <li>
                <a href="#home_screen" className="hover:text-primary transition-colors text-left block">
                  Workspace OS Manual
                </a>
              </li>
              <li>
                <a href="#unified_feature_stack" className="hover:text-primary transition-colors text-left block">
                  Productivity Blueprint
                </a>
              </li>
              <li>
                <a href="#home_screen" className="hover:text-primary transition-colors text-left block">
                  Secure Identity Sandbox
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-4 text-sm tracking-wider uppercase">Architecture</h5>
            <div className="p-3 bg-surface-container-low rounded-xl border border-white/5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Active Core Cluster</span>
              </div>
              <p className="text-[10px] leading-relaxed font-semibold">
                React 18 Engine paired with Tailwind CSS, utilizing client-side hashing hashes for security.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 gap-4">
          <p className="text-[11px] font-medium">
            © 2026 NEXUS Productivity Suite. Built with React and dark glassmorphic engineering. All rights reserved.
          </p>
          <div className="flex gap-6 text-on-surface-variant">
            <Globe className="w-4 h-4 cursor-pointer hover:text-primary transition-colors" />
          </div>
        </div>
      </footer>

    </div>
    </>
  );
}
