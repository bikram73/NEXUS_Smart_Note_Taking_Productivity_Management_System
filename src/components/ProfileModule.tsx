import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  LogIn, 
  UserPlus, 
  Flame, 
  CheckCircle, 
  Clock, 
  LogOut, 
  Key, 
  Mail,
  RefreshCw,
  Cpu,
  KeyRound,
  Trash2,
  Edit2,
  Lock,
  Check,
  X,
  UserCheck,
  ShieldAlert,
  Save,
  CheckCircle2
} from 'lucide-react';
import { User as UserType } from '../types';

interface ProfileModuleProps {
  user: Omit<UserType, 'passwordHash'> | null;
  onLoginSuccess: (user: Omit<UserType, 'passwordHash'>, token: string) => void;
  onLogout: () => void;
  onUpdateProfile: (updatedUser: Omit<UserType, 'passwordHash'>) => void;
  addToast: (message: string, type?: 'info' | 'success' | 'warn') => void;
}

export default function ProfileModule({ 
  user, 
  onLoginSuccess, 
  onLogout, 
  onUpdateProfile,
  addToast 
}: ProfileModuleProps) {
  // Gateway Register & Login Flow State
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Authenticated State Profile Editing
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);

  // Deletion modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Sync profile editing fields upon loading user
  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditEmail(user.email);
      setEditPassword('');
      setUpdateSuccess(null);
      setUpdateError(null);
    }
  }, [user]);

  // Handle gateway login & registration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setLoading(true);

    const path = isRegisterMode ? '/api/auth/register' : '/api/auth/login';
    const payload = isRegisterMode 
      ? { name: nameInput, email: emailInput, password: passwordInput } 
      : { email: emailInput, password: passwordInput };

    try {
      const res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorText(data.error || 'Authentication failure.');
      } else {
        onLoginSuccess(data.user, data.token);
      }
    } catch (err: any) {
      setErrorText('Something went wrong. Is your server running?');
    } finally {
      setLoading(false);
    }
  };

  // Instant Guest Access provisioner
  const handleGuestAccess = async () => {
    setErrorText(null);
    setLoading(true);
    const guestId = Math.random().toString(36).substring(2, 9);
    const guestEmail = `guest_${guestId}@nexus-space.io`;
    const guestPassword = 'guestPassword_123!';
    const guestName = `Guest_${guestId}`;

    try {
      // Register guest account
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: guestName, email: guestEmail, password: guestPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorText(data.error || 'Failed to auto-provision Guest Workspace.');
      } else {
        onLoginSuccess(data.user, data.token);
        addToast('⚡ Loaded dynamic Guest Workspace session!', 'success');
      }
    } catch (err: any) {
      setErrorText('Server configuration error. Run server first.');
    } finally {
      setLoading(false);
    }
  };

  // Handle profile updates
  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateError(null);
    setUpdateSuccess(null);
    setIsUpdating(true);

    const token = localStorage.getItem('nexus_token');
    const payload: any = {
      name: editName,
      email: editEmail,
    };
    if (editPassword.trim().length > 0) {
      payload.password = editPassword;
    }

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        setUpdateError(data.error || 'Failed to save profile changes.');
        addToast(data.error || 'Failed to save profile changes.', 'warn');
      } else {
        setUpdateSuccess('Profile changes initialized and synced successfully!');
        onUpdateProfile(data);
        addToast('✨ Active workspace credentials loaded successfully.', 'success');
        setEditPassword('');
      }
    } catch (err: any) {
      setUpdateError('Network failure saving profile.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle Account Deletion
  const handleAccountDeletion = async () => {
    if (deleteConfirmationText !== 'DELETE') {
      setDeleteError('Please type DELETE to confirm action.');
      return;
    }

    setDeleteError(null);
    setIsDeleting(true);
    const token = localStorage.getItem('nexus_token');

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || 'Failed to permanently delete your workspace account.');
        addToast('Failed to delete workspace account.', 'warn');
      } else {
        addToast('🗑️ Your workspace session has been completely keys-wiped and purged.', 'info');
        setShowDeleteModal(false);
        onLogout();
      }
    } catch (err: any) {
      setDeleteError('Network error executing deletion payload.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (user) {
    // Authenticated Profile Screen
    return (
      <div className="max-w-2xl mx-auto space-y-6" id="profile_screen">
        
        {/* Header summary card */}
        <div className="bg-[#1E293B] border border-[#334155] p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden shadow-lg">
          {/* subtle decoration */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#4F46E5]/5 rounded-bl-[100px]" />
          
          <div className="w-16 h-16 bg-[#4F46E5]/10 border border-[#4F46E5]/20 text-[#06B6D4] rounded-full flex items-center justify-center text-2xl font-black shrink-0 font-sans pointer-events-none">
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>

          <div className="space-y-1.5 flex-1 min-w-0 text-center sm:text-left">
            <h2 className="text-xl font-bold text-white leading-none">{user.name}</h2>
            <p className="text-xs text-slate-400 font-medium">{user.email}</p>
            <p className="text-[10px] text-slate-500 font-mono">ACCOUNT CREATED: {new Date(user.createdAt).toLocaleDateString()}</p>
          </div>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 border border-[#EF4444]/35 hover:bg-[#EF4444]/20 text-[#EF4444] font-bold text-xs px-4 py-2.5 rounded-lg transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>

        {/* Deep user productivity metrics stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div className="bg-[#1E293B] border border-[#334155] p-4 rounded-xl space-y-1 shadow-sm">
            <p className="text-xs font-mono text-slate-400 uppercase font-bold tracking-wider">Completed Activities</p>
            <p className="text-2xl font-bold text-white font-mono">{user.stats?.totalTasksCompleted ?? 0}</p>
            <p className="text-[10px] text-slate-500 font-medium">Total productivity task resolutions</p>
          </div>

          <div className="bg-[#1E293B] border border-[#334155] p-4 rounded-xl space-y-1 shadow-sm">
            <p className="text-xs font-mono text-slate-400 uppercase font-bold tracking-wider">Focus Duration</p>
            <p className="text-2xl font-bold text-white font-mono">{user.stats?.focusTimeMinutes ?? 0} <span className="text-xs text-[#06B6D4]">m</span></p>
            <p className="text-[10px] text-slate-500 font-medium">Time spent in deep workflows</p>
          </div>

          <div className="bg-[#1E293B] border border-[#334155] p-4 rounded-xl space-y-1 shadow-sm">
            <p className="text-xs font-mono text-slate-400 uppercase font-bold tracking-wider">Current Streak</p>
            <p className="text-2xl font-bold text-orange-400 font-mono flex items-center gap-1">
              <Flame className="w-4.5 h-4.5 fill-orange-500/10 text-orange-400" />
              {user.stats?.streakDays ?? 0} days
            </p>
            <p className="text-[10px] text-slate-500 font-medium">Consecutive days of engagement</p>
          </div>

        </div>

        {/* PROFILE EDITOR & PASSWORD CHANGER */}
        <div className="bg-[#1E293B] border border-[#334155] p-6 rounded-2xl shadow-lg space-y-5">
          <div className="flex items-center gap-2">
            <Edit2 className="w-5 h-5 text-[#06B6D4]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Configure Workspace Access Details
            </h3>
          </div>

          {updateError && (
            <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-xl text-xs text-rose-450 font-semibold">
              {updateError}
            </div>
          )}

          {updateSuccess && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-xs text-emerald-400 font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              {updateSuccess}
            </div>
          )}

          <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 font-bold">
                Account Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="Your complete name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-[#4F46E5] transition h-10"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 font-bold">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="mail@domain.com"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-300 focus:outline-none focus:border-[#4F46E5] transition h-10"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 font-bold">
                Update Secure Password <span className="text-slate-500 normal-case font-medium">(leave blank to keep current)</span>
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  placeholder="New secure profile gateway password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl pl-10 pr-10 py-2 text-sm text-slate-300 focus:outline-none focus:border-[#4F46E5] transition h-10"
                />
              </div>
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={isUpdating}
                className="flex items-center gap-1.5 px-5 h-10 rounded-xl bg-[#4F46E5] hover:bg-[#4F46E5]/80 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer"
              >
                {isUpdating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 text-[#06B6D4]" />
                )}
                Save Workspace Configurations
              </button>
            </div>
          </form>
        </div>

        {/* DANGER PURGE ACCORDION/CARD */}
        <div className="bg-[#1E293B]/70 border border-rose-950/50 p-6 rounded-2xl shadow-md space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h3 className="text-sm font-bold text-rose-500 uppercase tracking-wider font-mono">
              Danger Purge Center
            </h3>
          </div>

          <div className="text-xs text-slate-400 space-y-2 font-medium leading-relaxed">
            <p>
              By deleting your Account, you authorize the immediate, irreversible purge of all active notes, lists, timers, streaks, and database records from our sandboxed storage layer.
            </p>
            <p className="font-bold text-rose-300">
              This action cannot be undone. All database synchronization keys will instantly become invalid.
            </p>
          </div>

          <div className="flex justify-start">
            <button
              onClick={() => {
                setDeleteConfirmationText('');
                setDeleteError(null);
                setShowDeleteModal(true);
              }}
              className="flex items-center gap-1.5 px-4 h-10 rounded-xl border border-rose-500/35 hover:bg-rose-500/10 text-rose-450 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4 text-rose-500" />
              Permanently Delete Account
            </button>
          </div>
        </div>

        {/* ACCOUNT DELETION CONFIRMATION MODAL POPUP */}
        <AnimatePresence>
          {showDeleteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Overlay backdrop */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowDeleteModal(false)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />

              {/* Modal Box */}
              <motion.div
                initial={{ scale: 0.95, y: 15, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, y: 15, opacity: 0 }}
                className="bg-[#0F172A] border border-rose-500/35 max-w-md w-full rounded-2xl p-6 relative z-10 space-y-5 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <Trash2 className="w-6 h-6 text-rose-500 stroke-[2.5]" />
                    <h4 className="text-md font-serif font-black tracking-tight text-white uppercase italic">
                      Execute Account Purge?
                    </h4>
                  </div>
                  <button 
                    onClick={() => setShowDeleteModal(false)}
                    className="text-slate-500 hover:text-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-xs text-slate-400 space-y-2 font-medium leading-relaxed">
                  <p>
                    You are initializing a permanent account teardown sequence. Database variables associated with your security Token will be entirely wiped.
                  </p>
                  <p className="font-semibold text-rose-300">
                    To authorize, please type <span className="font-mono text-white bg-rose-950 px-1 py-0.5 rounded">DELETE</span> in the verification input field below.
                  </p>
                </div>

                {deleteError && (
                  <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg text-xs text-rose-450 font-semibold">
                    {deleteError}
                  </div>
                )}

                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Type DELETE to authorize"
                    value={deleteConfirmationText}
                    onChange={(e) => setDeleteConfirmationText(e.target.value)}
                    className="w-full bg-[#1E293B] border border-[#334155] rounded-xl px-4 py-2.5 text-sm text-center text-rose-300 font-mono focus:outline-none focus:border-rose-500 transition h-10"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setShowDeleteModal(false)}
                      className="h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAccountDeletion}
                      disabled={isDeleting || deleteConfirmationText !== 'DELETE'}
                      className="h-10 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      {isDeleting ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                      Purge Account
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    );
  }

  // Registration & Gateway login flow
  return (
    <div className="max-w-md mx-auto space-y-6 pt-12" id="auth_screen">
      
      {/* Brand logo display */}
      <div className="text-center space-y-2 select-none">
        <div className="inline-flex w-12 h-12 bg-[#4F46E5]/10 border border-[#4F46E5]/35 text-[#06B6D4] rounded-2xl items-center justify-center font-extrabold text-2xl font-mono shadow-md">
          N
        </div>
        <div>
          <h1 className="text-2xl font-serif font-black italic text-white tracking-tight">NEXUS ACCESS GATEWAY</h1>
          <p className="text-slate-400 text-xs font-medium">Unlock all-in-one workspaces, Pomodoro tracking and AI minds</p>
        </div>
      </div>

      <div className="bg-[#1E293B] border border-[#334155] p-6 rounded-2xl shadow-xl space-y-4">
        
        {/* Auth error messages */}
        {errorText && (
          <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-lg flex items-start gap-2.5 text-xs text-rose-450">
            <Mail className="w-4 h-4 shrink-0 mt-0.5 text-rose-450" />
            <p className="font-semibold">{errorText}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {isRegisterMode && (
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 font-bold">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full bg-[#0F172A] border border-[#334155] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-350 placeholder-slate-650 focus:outline-none focus:border-[#4F46E5] transition h-10"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 font-bold">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full bg-[#0F172A] border border-[#334155] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-350 placeholder-slate-650 focus:outline-none focus:border-[#4F46E5] transition h-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1 font-bold">Secure Password</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full bg-[#0F172A] border border-[#334155] rounded-xl pl-10 pr-4 py-2 text-sm text-slate-350 placeholder-slate-650 focus:outline-none focus:border-[#4F46E5] transition h-10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#4F46E5] hover:bg-[#4F46E5]/80 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider shadow flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : isRegisterMode ? (
              <>
                <UserPlus className="w-4 h-4 text-[#06B6D4]" /> Register Workspace Account
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-[#06B6D4]" /> Secure Auth Login
              </>
            )}
          </button>

        </form>

        {/* Instant Demo Guest Access buttons */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-[#334155]"></div>
          <span className="flex-shrink mx-4 text-[10px] text-slate-500 uppercase font-bold tracking-wider">OR QUICK TEST</span>
          <div className="flex-grow border-t border-[#334155]"></div>
        </div>

        <button
          onClick={handleGuestAccess}
          disabled={loading}
          className="w-full h-11 rounded-xl border border-[#06B6D4]/35 hover:bg-[#06B6D4]/10 text-[#06B6D4] font-bold text-xs uppercase tracking-wider shadow flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <UserCheck className="w-4 h-4" /> ⚡ Enter Instant Demo Workspace
        </button>

        {/* Mode switches */}
        <div className="text-center pt-2">
          <button
            onClick={() => { setIsRegisterMode(!isRegisterMode); setErrorText(null); }}
            className="text-xs text-indigo-305 hover:text-indigo-400 font-semibold cursor-pointer"
          >
            {isRegisterMode ? 'Already have an account? Sign In' : "Don't have an account? Register Now"}
          </button>
        </div>

      </div>

    </div>
  );
}
