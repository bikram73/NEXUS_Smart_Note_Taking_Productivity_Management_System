import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Trash2, 
  CheckCircle, 
  Clock, 
  Calendar, 
  Flag, 
  Folder,
  Circle,
  CheckCircle2,
  ListTodo,
  Sparkles,
  PlayCircle
} from 'lucide-react';
import { Task } from '../types';

interface TasksModuleProps {
  token: string | null;
  tasks: Task[];
  onTasksUpdated: () => void;
  onSelectTask?: (task: Task) => void;
}

const CATEGORIES = ['Work', 'Personal', 'Study', 'Coding', 'Fitness', 'General'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const QUADRANTS = ['Do Now', 'Schedule', 'Delegate', 'Eliminate'];

export default function TasksModule({ token, tasks, onTasksUpdated, onSelectTask }: TasksModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom quick filters
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  // Creator state
  const [showCreator, setShowCreator] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newCategory, setNewCategory] = useState('General');
  const [newDueDate, setNewDueDate] = useState('');
  const [newQuadrant, setNewQuadrant] = useState<'Do Now' | 'Schedule' | 'Delegate' | 'Eliminate'>('Do Now');
  const [newTagsInput, setNewTagsInput] = useState('');

  const createTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const tagsArray = newTagsInput.split(',').map(t => t.trim().toLowerCase()).filter(t => t.length > 0);
    
    if (!token) {
      const newTaskPost: Task = {
        id: 'demo-task-' + Date.now(),
        userId: 'demo',
        title: newTitle,
        description: newDesc,
        priority: newPriority,
        category: newCategory,
        dueDate: newDueDate,
        quadrant: newQuadrant,
        tags: tagsArray,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const savedTasks = JSON.parse(localStorage.getItem('nexus_demo_tasks') || '[]');
      const updated = [newTaskPost, ...savedTasks];
      localStorage.setItem('nexus_demo_tasks', JSON.stringify(updated));
      
      setNewTitle('');
      setNewDesc('');
      setNewPriority('Medium');
      setNewCategory('General');
      setNewDueDate('');
      setNewQuadrant('Do Now');
      setNewTagsInput('');
      setShowCreator(false);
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
          title: newTitle,
          description: newDesc,
          priority: newPriority,
          category: newCategory,
          dueDate: newDueDate,
          quadrant: newQuadrant,
          tags: tagsArray
        })
      });

      if (res.ok) {
        setNewTitle('');
        setNewDesc('');
        setNewPriority('Medium');
        setNewCategory('General');
        setNewDueDate('');
        setNewQuadrant('Do Now');
        setNewTagsInput('');
        setShowCreator(false);
        onTasksUpdated();
      }
    } catch (err) {
      console.error('Failed creating task:', err);
    }
  };

  const updateTaskStatus = async (id: string, currentStatus: string) => {
    let nextStatus: 'Pending' | 'In Progress' | 'Completed' = 'Pending';
    if (currentStatus === 'Pending') nextStatus = 'In Progress';
    else if (currentStatus === 'In Progress') nextStatus = 'Completed';
    else if (currentStatus === 'Completed') nextStatus = 'Pending';

    if (!token) {
      const savedTasks = JSON.parse(localStorage.getItem('nexus_demo_tasks') || '[]');
      const updated = savedTasks.map((t: Task) => t.id === id ? { ...t, status: nextStatus, updatedAt: new Date().toISOString() } : t);
      localStorage.setItem('nexus_demo_tasks', JSON.stringify(updated));
      onTasksUpdated();
      return;
    }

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
        onTasksUpdated();
      }
    } catch (err) {
      console.error('Failed to change task status:', err);
    }
  };

  const updateTaskQuadrant = async (id: string, nextQuadrant: string) => {
    if (!token) {
      const savedTasks = JSON.parse(localStorage.getItem('nexus_demo_tasks') || '[]');
      const updated = savedTasks.map((t: Task) => t.id === id ? { ...t, quadrant: nextQuadrant, updatedAt: new Date().toISOString() } : t);
      localStorage.setItem('nexus_demo_tasks', JSON.stringify(updated));
      onTasksUpdated();
      return;
    }
    try {
      await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ quadrant: nextQuadrant })
      });
      onTasksUpdated();
    } catch (err) {
      console.error('Failed task quadrant shift:', err);
    }
  };

  const deleteTask = async (id: string) => {
    if (!token) {
      const savedTasks = JSON.parse(localStorage.getItem('nexus_demo_tasks') || '[]');
      const updated = savedTasks.filter((t: Task) => t.id !== id);
      localStorage.setItem('nexus_demo_tasks', JSON.stringify(updated));
      onTasksUpdated();
      return;
    }
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        onTasksUpdated();
      }
    } catch (err) {
      console.error('Failed task removal:', err);
    }
  };

  // Filters logic
  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (t.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory ? t.category === selectedCategory : true;
    const matchesPrio = selectedPriority ? t.priority === selectedPriority : true;
    const matchesStatus = selectedStatus ? t.status === selectedStatus : true;
    return matchesSearch && matchesCat && matchesPrio && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full select-text text-left" id="tasks_screen">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="font-headline-xl text-3xl font-black italic text-white flex items-center gap-2">
            Task Center
          </h1>
          <p className="text-[#c7c4d8] text-xs font-medium mt-1">Maintain your roadmap, prioritize with parameters, and link directly to timers.</p>
        </div>

        <button
          onClick={() => setShowCreator(!showCreator)}
          className="flex items-center gap-1.5 bg-[#4F46E5] hover:bg-[#4F46E5]/80 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg transition cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          Create Task
        </button>
      </div>

      {/* Creator panel */}
      <AnimatePresence>
        {showCreator && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={createTask}
            className="bg-[#1E293B] border border-white/10 p-6 rounded-[20px] space-y-4 shadow-xl overflow-hidden"
            style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
          >
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#06B6D4] font-mono leading-none flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Core Mission Setup
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">Task Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Design app database architecture..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-[#0F172A] border border-white/5 rounded-xl px-4 py-2.5 text-slate-305 placeholder-slate-600 focus:outline-none focus:border-primary/50 transition text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">Description</label>
                  <textarea
                    placeholder="Additional context or deliverables..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-[#0F172A] border border-white/5 rounded-xl px-4 py-2.5 text-slate-305 placeholder-slate-600 focus:outline-none focus:border-primary/50 transition text-xs font-medium h-20 resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 self-start">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-[#0F172A] border border-white/5 rounded-xl px-3 py-2 text-slate-305 focus:outline-none focus:ring-0 transition text-xs h-10 cursor-pointer font-bold"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full bg-[#0F172A] border border-white/5 rounded-xl px-3 py-2 text-slate-305 focus:outline-none focus:ring-0 transition text-xs h-10 cursor-pointer font-bold"
                  >
                    {PRIORITIES.map(prio => <option key={prio} value={prio}>{prio}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">Matrix Quadrant</label>
                  <select
                    value={newQuadrant}
                    onChange={(e) => setNewQuadrant(e.target.value as any)}
                    className="w-full bg-[#0F172A] border border-white/5 rounded-xl px-3 py-2 text-slate-350 focus:outline-none focus:ring-0 transition text-xs h-10 cursor-pointer font-bold"
                  >
                    {QUADRANTS.map(quad => <option key={quad} value={quad}>{quad}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full bg-[#0F172A] border border-white/5 rounded-xl px-3 py-2.5 text-slate-350 focus:outline-none focus:border-primary/50 transition text-xs h-10 cursor-pointer font-medium"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">Tags (comma values)</label>
                  <input
                    type="text"
                    placeholder="e.g. cloud, database, build"
                    value={newTagsInput}
                    onChange={(e) => setNewTagsInput(e.target.value)}
                    className="w-full bg-[#0F172A] border border-white/5 rounded-xl px-3 py-2 text-slate-350 placeholder-slate-650 focus:outline-none focus:border-primary/50 transition text-xs h-10"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 select-none">
              <button
                type="button"
                onClick={() => setShowCreator(false)}
                className="bg-transparent hover:bg-white/5 text-slate-400 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#4F46E5] hover:bg-[#4F46E5]/80 text-white px-5 py-2 rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/10 cursor-pointer"
              >
                Assemble Task
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Filters dashboard */}
      <div 
        className="bg-[#1E293B] border border-white/10 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between shadow-md select-none"
        style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
      >
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2 w-4 h-4 text-slate-550" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-[#0F172A] border border-white/5 rounded-xl text-slate-300 placeholder-slate-600 text-xs focus:outline-none focus:border-indigo-405 transition font-semibold"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-1.5">
            <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">Category:</span>
            <select
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value || null)}
              className="bg-[#0F172A] text-xs border border-white/5 px-2.5 py-1 rounded-lg text-slate-350 focus:outline-none font-bold h-8 cursor-pointer"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">Priority:</span>
            <select
              value={selectedPriority || ''}
              onChange={(e) => setSelectedPriority(e.target.value || null)}
              className="bg-[#0F172A] text-xs border border-white/5 px-2.5 py-1 rounded-lg text-slate-350 focus:outline-none font-bold h-8 cursor-pointer"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map(prio => <option key={prio} value={prio}>{prio}</option>)}
            </select>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className="text-[10px] font-mono uppercase text-slate-500 font-bold">Status:</span>
            <select
              value={selectedStatus || ''}
              onChange={(e) => setSelectedStatus(e.target.value || null)}
              className="bg-[#0F172A] text-xs border border-white/5 px-2.5 py-1 rounded-lg text-slate-350 focus:outline-none font-bold h-8 cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Task Cards or Tables */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="p-16 text-center border border-dashed border-white/5 rounded-2xl bg-white/[0.01]">
            <ListTodo className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-500 uppercase tracking-widest font-mono font-bold">Zero records recovered</p>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div
              key={task.id}
              className={`p-4 rounded-xl border bg-[#1E293B] hover:bg-white/[0.04] transition-all flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-sm ${
                task.status === 'Completed' ? 'border-[#334155]/40 opacity-55' : 'border-[#334155]'
              }`}
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => updateTaskStatus(task.id, task.status)}
                  className="mt-0.5 shrink-0 hover:scale-110 transition cursor-pointer select-none"
                >
                  {task.status === 'Completed' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/10" />
                  ) : task.status === 'In Progress' ? (
                    <Clock className="w-5 h-5 text-indigo-400 animate-pulse" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-550" />
                  )}
                </button>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className={`text-xs font-extrabold tracking-tight ${
                      task.status === 'Completed' ? 'line-through text-slate-500' : 'text-slate-200'
                    }`}>
                      {task.title}
                    </h4>
                  </div>

                  {task.description && (
                    <p className={`text-[11px] ${task.status === 'Completed' ? 'line-through text-slate-550' : 'text-slate-400'} line-clamp-1`}>
                      {task.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 pt-1 text-[10px] font-mono text-slate-500 font-bold select-none">
                    <span className="flex items-center gap-1">
                      <Folder className="w-3.5 h-3.5 text-slate-650" />
                      {task.category}
                    </span>

                    {task.dueDate && (
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-slate-650" />
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}

                    <span className="flex items-center gap-1 uppercase">
                      <Flag className={`w-3.5 h-3.5 ${
                        task.priority === 'High' ? 'text-rose-500' :
                        task.priority === 'Medium' ? 'text-amber-500' : 'text-slate-650'
                      }`} />
                      {task.priority || 'Medium'} Prio
                    </span>

                    <span className="bg-[#0F172A] border border-white/5 text-primary text-[9px] px-1.5 py-0.5 rounded uppercase">
                      {task.quadrant}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions row */}
              <div className="flex items-center justify-end space-x-3 shrink-0 border-t border-white/5 pt-3 sm:pt-0 sm:border-none">
                <div className="flex items-center space-x-1.5 select-none">
                  <span className="text-[9px] font-mono text-slate-550 font-bold">SHIFT MATRIX:</span>
                  <select
                    value={task.quadrant}
                    onChange={(e) => updateTaskQuadrant(task.id, e.target.value)}
                    className="bg-[#0F172A] font-mono text-[9px] border border-white/5 px-2 py-0.5 rounded text-indigo-350 focus:outline-none cursor-pointer"
                  >
                    {QUADRANTS.map(quad => <option key={quad} value={quad}>{quad}</option>)}
                  </select>
                </div>

                {onSelectTask && task.status !== 'Completed' && (
                  <button
                    onClick={() => onSelectTask(task)}
                    className="bg-[#4F46E5]/10 hover:bg-[#4F46E5] border border-white/5 text-indigo-350 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer"
                  >
                    Pomodoro
                  </button>
                )}

                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-slate-550 hover:text-rose-550 p-1.5 rounded bg-[#0F172A]/45 border border-white/5 hover:border-rose-500/30 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
