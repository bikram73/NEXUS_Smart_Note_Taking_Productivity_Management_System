import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Sparkles, 
  CheckSquare, 
  Square,
  Archive, 
  FolderClosed,
  ChevronRight,
  Eye,
  Calendar,
  Users,
  Settings,
  HelpCircle,
  Hash,
  PenTool,
  Bookmark
} from 'lucide-react';
import { Note } from '../types';

interface NotesModuleProps {
  token: string | null;
}

export default function NotesModule({ token }: NotesModuleProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'archived'>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Edit controls
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editTagsInput, setEditTagsInput] = useState('');

  // AI assistant outcome loading states
  const [summarizing, setSummarizing] = useState(false);
  const [aiResult, setAiResult] = useState<{ summary?: string; actionItems?: string[]; isMock?: boolean } | null>(null);
  const [completedActions, setCompletedActions] = useState<Record<string, boolean>>({});

  const fetchNotes = async () => {
    if (!token) {
      const saved = localStorage.getItem('nexus_demo_notes');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setNotes(parsed);
            if (!selectedNote) {
              setSelectedNote(parsed[0]);
              setEditTitle(parsed[0].title);
              setEditContent(parsed[0].content);
              setEditTagsInput(parsed[0].tags.join(', '));
              setAiResult(parsed[0].summary ? { summary: parsed[0].summary, actionItems: parsed[0].actionItems } : null);
            }
            setLoading(false);
            return;
          }
        } catch (e) {
          console.error('Failed parsing saved demo notes:', e);
        }
      }
      const demoNote: Note = {
        id: 'demo-note-1',
        userId: 'demo',
        title: 'Architecture Overview',
        content: 'The NEXUS ecosystem is built upon three fundamental pillars of performance: focus, flow, and future-readiness.\n\n## 1. Conceptual Integrity\nWe treat every interface element as a physical layer. By utilizing Glassmorphism, we establish a natural spatial hierarchy. Level 1 elements represent the bedrock of the application, while Level 2 cards contain active task contexts.\n\n## 2. Component Modularity\n- Atomic Structuring: Small components are bundled into functional atoms.\n- Universal Tokens: Colors and spacing values are synchronized.\n- Adaptive Resilience: UI pivots seamlessly between layouts.',
        tags: ['project', 'architecture'],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setNotes([demoNote]);
      setSelectedNote(demoNote);
      setEditTitle(demoNote.title);
      setEditContent(demoNote.content);
      setEditTagsInput(demoNote.tags.join(', '));
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/notes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotes(data);
        if (data.length > 0 && !selectedNote) {
          selectNote(data[0]);
        }
      }
    } catch (err) {
      console.error('Error fetching notes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [token]);

  const selectNote = (note: Note) => {
    setSelectedNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setEditTagsInput(note.tags.join(', '));
    setAiResult(note.summary ? { summary: note.summary, actionItems: note.actionItems } : null);
    setCompletedActions({});
  };

  const createNote = async () => {
    const defaultTitle = 'Untitled Notebook Page';
    const defaultContent = 'New draft content written on ' + new Date().toLocaleDateString() + '.\n\n## Next Milestones\n- Outline requirements and visual constraints\n- Test dynamic sandbox interactive parameters';
    const defaultTags = ['general'];

    if (!token) {
      const newNote: Note = {
        id: 'demo-note-' + Date.now(),
        userId: 'demo',
        title: defaultTitle,
        content: defaultContent,
        tags: defaultTags,
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const updatedNotes = [newNote, ...notes];
      setNotes(updatedNotes);
      localStorage.setItem('nexus_demo_notes', JSON.stringify(updatedNotes));
      setSelectedNote(newNote);
      setEditTitle(newNote.title);
      setEditContent(newNote.content);
      setEditTagsInput(newNote.tags.join(', '));
      setAiResult(null);
      setCompletedActions({});
      return;
    }

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: defaultTitle,
          content: defaultContent,
          tags: defaultTags
        })
      });

      if (res.ok) {
        const newNote = await res.json();
        setNotes([newNote, ...notes]);
        selectNote(newNote);
      }
    } catch (err) {
      console.error('Failed to create note:', err);
    }
  };

  const saveNote = async () => {
    if (!selectedNote) return;

    const tagsArray = editTagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const updatedNote: Note = {
      ...selectedNote,
      title: editTitle,
      content: editContent,
      tags: tagsArray,
      updatedAt: new Date().toISOString()
    };

    if (!token) {
      const updatedNotes = notes.map(n => n.id === selectedNote.id ? updatedNote : n);
      setNotes(updatedNotes);
      localStorage.setItem('nexus_demo_notes', JSON.stringify(updatedNotes));
      setSelectedNote(updatedNote);
      return;
    }

    try {
      const res = await fetch(`/api/notes/${selectedNote.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editTitle,
          content: editContent,
          tags: tagsArray
        })
      });

      if (res.ok) {
        const updated = await res.json();
        setNotes(notes.map(n => n.id === updated.id ? updated : n));
        setSelectedNote(updated);
      }
    } catch (err) {
      console.error('Error saving note:', err);
    }
  };

  const deleteNote = async (id: string) => {
    if (!token) {
      const remaining = notes.filter(n => n.id !== id);
      setNotes(remaining);
      localStorage.setItem('nexus_demo_notes', JSON.stringify(remaining));
      if (selectedNote?.id === id) {
        if (remaining.length > 0) {
          selectNote(remaining[0]);
        } else {
          setSelectedNote(null);
          setEditTitle('');
          setEditContent('');
          setEditTagsInput('');
          setAiResult(null);
        }
      }
      return;
    }

    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const remaining = notes.filter(n => n.id !== id);
        setNotes(remaining);
        if (selectedNote?.id === id) {
          if (remaining.length > 0) {
            selectNote(remaining[0]);
          } else {
            setSelectedNote(null);
            setEditTitle('');
            setEditContent('');
            setEditTagsInput('');
            setAiResult(null);
          }
        }
      }
    } catch (err) {
      console.error('Failed to delete note:', err);
    }
  };

  const triggerAiSummarize = async () => {
    if (!selectedNote) return;
    setSummarizing(true);

    if (!token) {
      // Create high-fidelity client-side interactive AI simulation
      await new Promise(resolve => setTimeout(resolve, 850));
      const content = editContent || '';
      const title = editTitle || 'this draft';
      
      const summary = `Executive Summary [DEMO MODE]: Evaluated "${title}" content, focusing on key elements specified in active guidelines. Resolved architectural frameworks and outlined immediate project tasks to track workflow acceleration.`;
      
      const actionItems: string[] = [];
      const lines = content.split('\n').map(l => l.trim());
      for (const line of lines) {
        if (line.startsWith('-') || line.startsWith('*')) {
          const item = line.replace(/^[\s\-*]+/, '').trim();
          if (item.length > 5) {
            actionItems.push(item);
          }
        }
      }
      
      if (actionItems.length === 0) {
        actionItems.push(
          `Review general elements inside "${title}".`,
          `Refactor and tidy related workspace codes.`,
          `Deploy production build to ensure active sync.`
        );
      } else {
        if (actionItems.length < 3) {
          actionItems.push(`Verify interface rendering layouts.`);
          actionItems.push(`Commit files into local roadmap log.`);
        }
        if (actionItems.length > 5) {
          actionItems.length = 5;
        }
      }

      const updatedNote: Note = {
        ...selectedNote,
        summary,
        actionItems,
        updatedAt: new Date().toISOString()
      };
      
      const updatedNotes = notes.map(n => n.id === selectedNote.id ? updatedNote : n);
      setNotes(updatedNotes);
      localStorage.setItem('nexus_demo_notes', JSON.stringify(updatedNotes));
      setSelectedNote(updatedNote);
      setAiResult({ summary, actionItems, isMock: true });
      setSummarizing(false);
      return;
    }

    try {
      const res = await fetch(`/api/notes/${selectedNote.id}/ai-summarize`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAiResult(data);
        setNotes(notes.map(n => n.id === selectedNote.id ? { ...n, summary: data.summary, actionItems: data.actionItems } : n));
      }
    } catch (err) {
      console.error('AI Summary failed:', err);
    } finally {
      setSummarizing(false);
    }
  };

  // Inline formatting helper for toolbar clicks
  const injectFormat = (syntax: string) => {
    const area = document.getElementById('note-writing-textarea') as HTMLTextAreaElement;
    if (!area) return;
    const start = area.selectionStart;
    const end = area.selectionEnd;
    const text = area.value;
    const selected = text.substring(start, end);
    const replacement = syntax + selected + (syntax === '## ' || syntax === '- ' ? '' : syntax);
    const newContent = text.substring(0, start) + replacement + text.substring(end);
    setEditContent(newContent);
    setTimeout(() => {
      area.focus();
      area.setSelectionRange(start + syntax.length, start + syntax.length + selected.length);
    }, 50);
  };

  // HTML renderer fallback
  const parseMarkdown = (text: string) => {
    if (!text) return '';
    let parsed = text
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-bold tracking-tight text-white mt-6 mb-2">$1</h2>')
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-bold text-slate-200 mt-4 mb-2">$1</h3>')
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-black italic tracking-wide text-white mt-7 mb-3">$1</h1>')
      .replace(/\*\*(.*)\*\*/gim, '<strong class="font-extrabold text-primary">$1</strong>')
      .replace(/\*(.*)\*/gim, '<em class="italic text-slate-350">$1</em>')
      .replace(/^\> (.*$)/gim, '<blockquote class="border-l-4 border-primary pl-4 font-serif italic text-slate-400 my-4 bg-white/5 p-3 rounded-r-xl">$1</blockquote>')
      .replace(/^\s*\-\s(.*$)/gim, '<li class="list-disc list-inside text-slate-300 ml-4 py-1">$1</li>')
      .replace(/\n$/gim, '<br />')
      .replace(/\n/gim, '<br />');

    return parsed;
  };

  const allTags = Array.from(new Set(notes.flatMap(n => n.tags)));

  const filteredNotes = notes.filter(n => {
    const isArchiveMatch = activeTab === 'all' ? !n.isArchived : n.isArchived;
    const isSearchMatch = (
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const isTagMatch = selectedTag ? n.tags.includes(selectedTag) : true;
    return isArchiveMatch && isSearchMatch && isTagMatch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[720px] items-stretch overflow-hidden select-text" id="notes_screen">
      
      {/* 1. LEFT RECENT NOTES list column (4 columns) */}
      <div 
        className="lg:col-span-4 bg-[#1E293B] border border-white/10 rounded-[20px] p-5 flex flex-col space-y-4 h-full overflow-hidden shadow-xl"
        style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
      >
        <div className="flex justify-between items-center shrink-0">
          <span className="font-headline-md text-lg font-black italic text-on-surface">
            Recent Notes
          </span>
          <button 
            onClick={createNote}
            className="p-2 bg-primary-container text-white rounded-lg cursor-pointer hover:opacity-90 flex items-center gap-1 text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            New
          </button>
        </div>

        {/* Global notes search bar */}
        <div className="relative shrink-0 select-none">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search within folders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0F172A] border border-white/5 rounded-xl text-slate-300 placeholder-slate-600 text-xs focus:outline-none focus:border-primary/50 transition h-9 font-medium"
          />
        </div>

        {/* Tag Filters list */}
        {allTags.length > 0 && (
          <div className="flex gap-1.5 py-1 border-b border-white/5 overflow-x-auto shrink-0 select-none scrollbar-none">
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`flex items-center gap-1 text-[9px] uppercase font-mono font-bold tracking-wider px-2 py-1 rounded-md cursor-pointer transition shrink-0 ${
                  selectedTag === tag 
                    ? 'bg-[#4f46e5]/25 text-indigo-300 border border-[#4f46e5]/40' 
                    : 'bg-[#0F172A] text-slate-500 border border-transparent hover:text-slate-350'
                }`}
              >
                <Hash className="w-2.5 h-2.5" />
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Document items lists */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center pt-24 space-y-2">
              <div className="w-6 h-6 border-2 border-[#06B6D4] border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-500">Loading notes...</p>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="text-center pt-24 space-y-2">
              <Eye className="w-8 h-8 text-slate-700 mx-auto" />
              <p className="text-xs text-slate-500">No matching documents catalogued.</p>
            </div>
          ) : (
            filteredNotes.map(n => (
              <div
                key={n.id}
                onClick={() => selectNote(n)}
                className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left relative ${
                  selectedNote?.id === n.id 
                    ? 'bg-[#0F172A] border-primary/45 shadow shadow-primary/10' 
                    : 'bg-[#0F172A]/40 border-white/5 hover:bg-[#0F172A]/85'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <h3 className="text-xs font-black text-slate-200 truncate leading-snug">
                    {n.title || 'Untitled Note'}
                  </h3>
                  <div className="flex items-center space-x-1 border-l border-white/5 pl-2 shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteNote(n.id); }}
                      className="text-slate-655 hover:text-rose-450 p-0.5 transition cursor-pointer"
                      title="Delete Permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-slate-500 hover:text-rose-500" />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                  {(n.content || '').replace(/[#*>\-`\n]/g, ' ')}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5">
                  <span className="px-2 py-0.5 bg-primary/10 text-primary text-[9px] rounded font-bold uppercase tracking-wider font-mono">
                    {n.tags[0] || 'general'}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500 font-bold">
                    {new Date(n.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Collections structural folders inside side shell */}
        <div className="pt-2 border-t border-white/5 shrink-0 select-none text-left">
          <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold px-1.5 opacity-60">
            Collections
          </span>
          <div className="mt-2 space-y-1">
            <div className="group flex items-center justify-between text-on-surface-variant hover:text-on-surface px-2.5 py-1.5 rounded-lg cursor-pointer hover:bg-white/5 transition-all text-xs font-semibold">
              <div className="flex items-center gap-2">
                <FolderClosed className="w-4 h-4 text-slate-550" />
                <span>Strategy 2024</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="group flex items-center justify-between text-on-surface-variant hover:text-on-surface px-2.5 py-1.5 rounded-lg cursor-pointer hover:bg-white/5 transition-all text-xs font-semibold">
              <div className="flex items-center gap-2">
                <FolderClosed className="w-4 h-4 text-slate-550" />
                <span>UI/UX Research</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>

      </div>

      {/* 2. RIGHT WRITING SPACE & AI mind layout (8 columns) */}
      <div 
        className="lg:col-span-8 bg-[#1E293B] border border-white/10 rounded-[20px] h-full overflow-hidden flex flex-col shadow-xl"
        style={{ background: 'rgba(30, 41, 59, 0.85)', backdropFilter: 'blur(24px)' }}
      >
        {selectedNote ? (
          <div className="flex flex-col h-full overflow-hidden relative">
            
            {/* Split Markdown Input vs Render Preview Screen */}
            <div className="flex-1 flex flex-col overflow-hidden">
              
              {/* Floating Toolbar matching mockup visual top list */}
              <div className="shrink-0 flex items-center justify-center p-2.5 border-b border-white/5 bg-[#0F172A]/70 select-none">
                <div className="flex items-center gap-1 bg-white/5 border border-white/10 p-1.5 rounded-full shadow-lg">
                  <button 
                    onClick={() => injectFormat('## ')}
                    className="p-1.5 hover:bg-white/10 text-slate-350 hover:text-white rounded-full transition cursor-pointer text-xs font-bold font-mono px-2.5"
                    title="Header 2"
                  >
                    H2
                  </button>
                  <button 
                    onClick={() => injectFormat('**')}
                    className="p-1.5 hover:bg-white/10 text-slate-350 hover:text-white rounded-full transition cursor-pointer text-xs font-black font-serif px-2.5"
                    title="Bold"
                  >
                    B
                  </button>
                  <button 
                    onClick={() => injectFormat('*')}
                    className="p-1.5 hover:bg-white/10 text-slate-350 hover:text-white rounded-full transition cursor-pointer text-xs italic font-serif px-2.5"
                    title="Italic"
                  >
                    I
                  </button>
                  <div className="w-[1px] h-4 bg-white/10 mx-1" />
                  <button 
                    onClick={() => injectFormat('- ')}
                    className="p-1.5 hover:bg-white/10 text-slate-350 hover:text-white rounded-full transition cursor-pointer text-xs font-bold px-2"
                    title="Bullet list"
                  >
                    • list
                  </button>
                  <div className="w-[1px] h-4 bg-white/10 mx-1" />
                  <button 
                    onClick={triggerAiSummarize}
                    disabled={summarizing}
                    className="p-1.5 hover:bg-white/10 text-tertiary rounded-full transition cursor-pointer flex items-center justify-center"
                    title="AI Assistant Organize"
                  >
                    <Sparkles className="w-4 h-4 animate-pulse text-[#06B6D4]" />
                  </button>
                </div>
              </div>

              {/* Main edit scroll space */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 text-left">
                
                {/* Immersive fluid silk-like abstract topcover illustration */}
                <div className="relative mb-6 select-none shrink-0 border border-white/5 rounded-2xl overflow-hidden shadow-lg h-36">
                  <img 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDTGC_wYQo2iBbQ8FIPF-c-ey-KYe-hEsC6ZXI_rueua3Uxh_FacJJFac3_7bSTc9RIJM-FxVXU6NXE_NXD8Xvhh8NaeutO3vTJ6ZcwLT5Iz_SZUXpGmYrzmAiTSophCfeGrql37BAm-tNTYiqfBvFLZj0voLOEac7_QJJ3luL2J_-pMxjf5CAhOhufdWHnVQfoI-7A4iojrUo6hpwGdUK9POt25XkLmAN4Xojf361zaeiL3Wb0LPMDob2wLPzQ3NOferPu9W6tvso" 
                    alt="Cover Art" 
                    className="w-full h-full object-cover opacity-60" 
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A] to-transparent p-4 flex items-end">
                    <span className="text-[11px] font-mono tracking-widest text-[#06B6D4] font-bold">NEXUS ATMOSPHERIC COVER</span>
                  </div>
                </div>

                {/* Date stamp & users headcount summary indicators row */}
                <div className="flex items-center gap-1.5 select-none shrink-0">
                  <PenTool className="w-5 h-5 text-primary shrink-0" />
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                </div>

                {/* Editable Title input */}
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => { setEditTitle(e.target.value); saveNote(); }}
                  onBlur={saveNote}
                  placeholder="Note Title"
                  className="w-full bg-transparent border-none text-2xl font-black italic tracking-wide text-white focus:outline-none placeholder-slate-600 focus:ring-0 p-0"
                />

                {/* Subtitle details */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] font-mono font-bold text-slate-500 select-none border-b border-white/5 pb-3">
                  <span className="flex items-center gap-1 leading-none">
                    <Calendar className="w-3.5 h-3.5" />
                    Updated 2 minutes ago
                  </span>
                  <span className="flex items-center gap-1 leading-none">
                    <Users className="w-3.5 h-3.5" />
                    Shared with 4 people
                  </span>
                </div>

                {/* Raw content editor area with side-by-side read layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 items-stretch">
                  
                  {/* Editor */}
                  <div className="flex flex-col space-y-2">
                    <span className="text-[9px] uppercase font-mono tracking-wider font-extrabold text-[#c7c4d8] tracking-widest select-none">
                      Editor Workspace
                    </span>
                    <textarea
                      id="note-writing-textarea"
                      value={editContent}
                      onChange={(e) => { setEditContent(e.target.value); saveNote(); }}
                      onBlur={saveNote}
                      placeholder="Input note content or use floating toolbar metrics..."
                      className="w-full h-80 bg-transparent border-none text-xs text-slate-300 leading-relaxed focus:outline-none resize-none overflow-y-auto custom-scrollbar pt-1 font-mono focus:ring-0 p-0"
                    />
                  </div>

                  {/* Render HTML markup preview page */}
                  <div className="flex flex-col space-y-2 border-l border-white/5 pl-4 bg-slate-900/10 p-2.5 rounded-r-xl">
                    <span className="text-[9px] uppercase font-mono tracking-wider font-extrabold text-[#06B6D4] tracking-widest flex items-center gap-1 select-none">
                      <Eye className="w-3.5 h-3.5" /> Live Render Preview
                    </span>
                    <div 
                      className="w-full h-80 overflow-y-auto custom-scrollbar text-xs text-slate-350 pt-1 leading-relaxed break-words"
                      dangerouslySetInnerHTML={{ __html: parseMarkdown(editContent) || '<p class="text-slate-600 italic">No notes created.</p>' }}
                    />
                  </div>

                </div>

              </div>

            </div>

            {/* Smart executive summary panel section */}
            {aiResult && (
              <div 
                className="bg-indigo-950/20 border-t border-primary/30 p-5 grow-0 shrink-0 select-text outline-none relative text-left"
                style={{ background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(32px)' }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 space-y-1.5">
                    <h5 className="text-[10px] font-black tracking-widest uppercase text-tertiary font-mono flex items-center gap-1.5 select-none leading-none">
                      <Sparkles className="w-3.5 h-3.5 text-[#06B6D4]" />
                      Executive Summary
                    </h5>
                    <p className="text-slate-300 text-[11px] leading-relaxed italic pr-2 font-medium">
                      {aiResult.summary || 'Summary compiled.'}
                    </p>
                  </div>

                  <div className="lg:col-span-7 space-y-2 lg:border-l border-white/5 lg:pl-5">
                    <h5 className="text-[10px] font-black tracking-widest uppercase text-tertiary font-mono flex items-center gap-1.5 select-none leading-none">
                      <CheckSquare className="w-3.5 h-3.5 text-[#06B6D4]" />
                      Task Action Checklist
                    </h5>
                    
                    <div className="space-y-1.5 max-h-[100px] overflow-y-auto custom-scrollbar pr-1">
                      {aiResult.actionItems && aiResult.actionItems.length > 0 ? (
                        aiResult.actionItems.map((action, idx) => (
                          <div 
                            key={idx} 
                            onClick={() => setCompletedActions(prev => ({ ...prev, [idx]: !prev[idx] }))}
                            className="flex items-start gap-2.5 text-xs text-slate-300 hover:text-white cursor-pointer select-none"
                          >
                            <span className="mt-0.5 shrink-0 text-[#06B6D4] transition-all">
                              {completedActions[idx] ? (
                                <CheckSquare className="w-4 h-4 text-emerald-550 fill-emerald-550/10" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-500" />
                              )}
                            </span>
                            <span className={`leading-relaxed text-[11px] font-medium ${completedActions[idx] ? 'line-through text-slate-500 line decoration-slate-500' : ''}`}>
                              {action}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-550 text-[10px] italic">No actions recovered.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 p-8">
            <Bookmark className="w-12 h-12 text-[#4f46e5]/40" />
            <h3 className="text-base font-black text-slate-400">Select notebook page</h3>
            <p className="text-xs text-slate-550 max-w-sm font-semibold leading-relaxed">Choose a document from the papers list or tap below to initiate a focused draft.</p>
            <button 
              onClick={createNote}
              className="bg-primary-container text-white px-5 py-2.5 rounded-xl font-bold text-xs"
            >
              Start Writing
            </button>
          </div>
        )}
      </div>

    </div>
  );
}
