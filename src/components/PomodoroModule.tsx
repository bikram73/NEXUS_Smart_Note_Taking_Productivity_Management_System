import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  CheckCircle, 
  Zap, 
  AlertCircle, 
  Volume2, 
  Flame, 
  Folder,
  XCircle,
  Sparkles
} from 'lucide-react';
import { Task } from '../types';

interface PomodoroModuleProps {
  token: string | null;
  activeTask: Task | null;
  onClearActiveTask: () => void;
  onSessionLogged: () => void;
}

type Mode = 'Focus' | 'ShortBreak' | 'LongBreak';

const MODE_CONFIGS = {
  Focus: { label: 'Focus Time', duration: 25 * 60, themeColor: 'text-indigo-405', strokeColor: '#4F46E5' },
  ShortBreak: { label: 'Short Break', duration: 5 * 60, themeColor: 'text-emerald-505', strokeColor: '#06B6D4' },
  LongBreak: { label: 'Long Break', duration: 15 * 60, themeColor: 'text-sky-505', strokeColor: '#38BDF8' }
};

export default function PomodoroModule({ token, activeTask, onClearActiveTask, onSessionLogged }: PomodoroModuleProps) {
  const [mode, setMode] = useState<Mode>('Focus');
  const [timeLeft, setTimeLeft] = useState(MODE_CONFIGS.Focus.duration);
  const [isActive, setIsActive] = useState(false);
  const [sessionsLoggedCount, setSessionsLoggedCount] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Play synthetic focus complete notification chime with Web Audio API
  const playAlarmSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      // Sequence: double tone high chime
      const playTone = (frequency: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(frequency, startTime);
        
        gain.gain.setValueAtTime(0.2, startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      playTone(523.25, ctx.currentTime, 0.4); // C5 note
      playTone(659.25, ctx.currentTime + 0.15, 0.5); // E5 note
      playTone(783.99, ctx.currentTime + 0.3, 0.8); // G5 note
    } catch (err) {
      console.warn('Web Audio Playback failed:', err);
    }
  };

  useEffect(() => {
    setTimeLeft(MODE_CONFIGS[mode].duration);
    setIsActive(false);
  }, [mode]);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerFinish();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const handleTimerFinish = async () => {
    setIsActive(false);
    playAlarmSound();

    if (!token) {
      setSessionsLoggedCount(prev => prev + 1);
      onSessionLogged(); // Refresh local stats dashboards

      setToast(`🎉 ${MODE_CONFIGS[mode].label} complete! [DEMO MODE] Your focusing minutes were logged into local tracking.`);
      setTimeout(() => setToast(null), 8500);
      
      // Auto toggle over to Break mode if Focus completed, and vice-versa
      setMode(prev => prev === 'Focus' ? 'ShortBreak' : 'Focus');
      return;
    }

    // Save Completed session towards backend metrics
    try {
      const minutesCompleted = Math.round(MODE_CONFIGS[mode].duration / 60);
      const res = await fetch('/api/pomodoro/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          taskId: activeTask?.id || null,
          durationMinutes: minutesCompleted,
          type: mode
        })
      });

      if (res.ok) {
        setSessionsLoggedCount(prev => prev + 1);
        onSessionLogged(); // Refresh stats dashboards
        
        setToast(`🎉 ${MODE_CONFIGS[mode].label} complete! Your focus score was recalculated.`);
        setTimeout(() => setToast(null), 8500);
        // Toggle over to Break mode if focus completed, etc.
        setMode(prev => prev === 'Focus'?'ShortBreak':'Focus');
      }
    } catch (err) {
      console.error('Error logging completed session:', err);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(MODE_CONFIGS[mode].duration);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentConfig = MODE_CONFIGS[mode];
  const totalDuration = currentConfig.duration;
  const elapsedPercent = ((totalDuration - timeLeft) / totalDuration) * 100;

  // Circle Gauge ring calculations
  const r = 85;
  const circ = 2 * Math.PI * r;
  const strokeOffset = circ - (elapsedPercent / 100) * circ;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full items-stretch" id="pomodoro_screen">
      
      {/* LEFT SECTION - Timer Circle (7 Columns) */}
      <div className="lg:col-span-7 bg-[#1E293B] border border-[#334155] rounded-2xl p-6 flex flex-col items-center justify-center space-y-6 min-h-[500px] shadow-lg">
        
        {/* On-screen Toast Banner */}
        {toast && (
          <div 
            className="bg-[#0F172A] border border-[#06B6D4]/30 text-cyan-300 text-xs px-4 py-2.5 rounded-xl flex items-center justify-between w-full max-w-sm shadow-xl"
          >
            <span className="font-medium">{toast}</span>
            <button onClick={() => setToast(null)} className="text-slate-500 hover:text-white ml-2 text-xs font-bold font-mono p-1">×</button>
          </div>
        )}

        {/* Play mode filters */}
        <div className="flex space-x-1.5 border border-[#334155] p-1 rounded-xl bg-[#0F172A]">
          {(Object.keys(MODE_CONFIGS) as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                mode === m 
                  ? 'bg-[#4F46E5] text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {m === 'Focus' ? 'Focus Block' : m === 'ShortBreak' ? 'Short Break' : 'Long Break'}
            </button>
          ))}
        </div>

        {/* Large visual circle ring container */}
        <div className="relative w-56 h-56 flex items-center justify-center">
          
          <svg className="w-full h-full transform -rotate-90">
            {/* Base grey track */}
            <circle
              cx="112"
              cy="112"
              r={r}
              stroke="#0F172A"
              strokeWidth="8"
              fill="transparent"
            />
            {/* Color elapsed bar */}
            <circle
              cx="112"
              cy="112"
              r={r}
              stroke={currentConfig.strokeColor}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={circ}
              strokeDashoffset={strokeOffset}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          </svg>

          {/* Core Text numbers */}
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-1 select-none">
            <h2 className="text-4xl font-extrabold font-mono tracking-tighter text-white">
              {formatTime(timeLeft)}
            </h2>
            <span className="text-[10px] font-mono tracking-widest font-bold text-[#06B6D4] uppercase">
              {currentConfig.label}
            </span>
          </div>

        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-3 pb-2">
          
          <button
            onClick={handleReset}
            className="w-10 h-10 border border-[#334155] hover:border-slate-500 bg-[#0F172A]/40 text-slate-400 hover:text-white rounded-lg flex items-center justify-center transition cursor-pointer"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsActive(!isActive)}
            className={`px-8 h-12 rounded-xl text-sm font-extrabold uppercase tracking-widest flex items-center gap-2 shadow-lg transition cursor-pointer ${
              isActive 
                ? 'bg-[#1E293B] border border-[#334155] text-indigo-400 font-bold' 
                : 'bg-[#4F46E5] hover:bg-[#4F46E5]/80 text-white'
            }`}
          >
            {isActive ? (
              <>
                <Pause className="w-4.5 h-4.5 fill-indigo-400" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4.5 h-4.5 fill-white" />
                Begin
              </>
            )}
          </button>

          {/* Simple synthesized sound debug */}
          <button
            onClick={playAlarmSound}
            className="w-10 h-10 border border-[#334155] hover:border-slate-500 bg-[#0F172A]/40 text-slate-400 hover:text-white rounded-lg flex items-center justify-center transition cursor-pointer"
            title="Sound Test Chime"
          >
            <Volume2 className="w-4.5 h-4.5" />
          </button>

        </div>

      </div>

      {/* RIGHT SECTION - Task Associations & Stats info (5 Columns) */}
      <div className="lg:col-span-5 bg-[#1E293B] border border-[#334155] rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-lg">
        
        {/* Active Focus Goal Association binder */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 font-mono">Bound Action Target</h3>
            <p className="text-xs text-slate-400 font-medium">Lock a pending goal in order to associate metrics with it.</p>
          </div>

          <AnimatePresence mode="wait">
            {activeTask ? (
              <div
                className="bg-[#0F172A]/40 border border-[#334155] p-4 rounded-xl space-y-3 relative overflow-hidden"
              >
                {/* Abstract corner highlight */}
                <div className="absolute top-0 right-0 w-12 h-12 bg-[#4F46E5]/10 rounded-bl-3xl"></div>

                <div className="flex items-start justify-between gap-3 relative z-10">
                  <div className="space-y-1 min-w-0">
                    <span className="flex items-center gap-1 text-[9px] font-bold text-indigo-400 uppercase tracking-widest font-mono">
                      <Zap className="w-3.5 h-3.5 text-[#06B6D4]" />
                      Active Engagement Target
                    </span>
                    <h4 className="text-sm font-bold text-white truncate pr-1">{activeTask.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-1">{activeTask.description || 'No notes added.'}</p>
                  </div>

                  <button
                    onClick={onClearActiveTask}
                    className="text-slate-500 hover:text-[#EF4444] p-1 self-start cursor-pointer transition"
                    title="Disconnect task"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between border-t border-[#334155]/50 pt-2.5">
                  <span>CATEGORY: {activeTask.category}</span>
                  <span className="uppercase text-indigo-400 font-bold">{activeTask.priority} Priority</span>
                </div>
              </div>
            ) : (
              <div className="border border-dashed border-[#334155] p-6 rounded-xl text-center space-y-2 bg-[#0F172A]/20">
                <Clock className="w-6 h-6 text-slate-600 mx-auto" />
                <h4 className="text-xs text-slate-500">Unassociated Timer</h4>
                <p className="text-[10px] text-slate-650 max-w-xs mx-auto font-medium">Click 'Pomodoro Link' inside Task Center or Eisenhower boards to lock focused goals here.</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick Tips */}
        <div className="space-y-4">
          <div className="space-y-1.5 pb-2 border-b border-[#334155]/50">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">Focus Churn stats</h4>
            <div className="flex items-center justify-between text-xs font-medium text-slate-300">
              <span>Completed in this runtime:</span>
              <span className="font-mono text-white font-bold">{sessionsLoggedCount} sessions</span>
            </div>
          </div>

          <div className="bg-[#0F172A] p-4 rounded-xl border border-[#334155] flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-450 leading-relaxed font-medium">
              Focus is a habit. Working in 25-minute sprints allows your prefrontal cortex to conserve key cognitive endurance, maintaining clear energy levels across tasks.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
