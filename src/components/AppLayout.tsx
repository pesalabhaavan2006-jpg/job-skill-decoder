import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Compass,
  FileSearch,
  Home,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { computeLearningProgress } from '@shared/types';
import { useAuth } from '@/context/AuthContext';
import { useDecoder } from '@/context/DecoderContext';

const NAV_ITEMS = [
  { to: '/analyze', label: 'Job Analyzer', icon: FileSearch },
  { to: '/results', label: 'Analysis Results', icon: Compass },
  { to: '/roadmap', label: 'Learning Roadmap', icon: BookOpen },
  { to: '/dashboard', label: 'Student Dashboard', icon: BarChart3 },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isFirebaseReady } = useAuth();
  const { activeAnalysis, apiHealth } = useDecoder();
  const navigate = useNavigate();

  const progress = activeAnalysis
    ? computeLearningProgress(
        activeAnalysis.analysis,
        activeAnalysis.completedSkillIds
      )
    : null;

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-navy-950 text-slate-100">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-glow shadow-lg shadow-purple-700/30">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">
                Job Skill Decoder
              </div>
              <div className="text-[11px] font-medium text-indigo-300">
                AI Career Mentor
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5 px-3 py-5">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Home className="h-4 w-4 text-indigo-300" />
            Landing Home
          </Link>

          <div className="px-3.5 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </div>

          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-purple-glow text-white shadow-md shadow-purple-900/40'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {activeAnalysis && progress && (
          <div className="mx-3 mt-2 rounded-2xl border border-indigo-500/20 bg-navy-900/90 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
              Active Target Role
            </div>
            <div className="mt-1 line-clamp-1 text-sm font-semibold text-white">
              {activeAnalysis.analysis.jobTitle}
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
              <span>Roadmap Progress</span>
              <span className="font-semibold text-purple-300">
                {progress.percentage}%
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-purple-glow transition-all duration-500"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400">
              {progress.completedCount} of {progress.totalCount} skills completed
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
              apiHealth?.geminiConfigured
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-amber-500/15 text-amber-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                apiHealth?.geminiConfigured ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {apiHealth?.geminiConfigured ? 'Gemini Connected' : 'Gemini Key Needed'}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
              isFirebaseReady
                ? 'bg-indigo-500/20 text-indigo-200'
                : 'bg-slate-700/80 text-slate-300'
            }`}
          >
            {isFirebaseReady ? 'Firebase Sync' : 'Local Storage Mode'}
          </span>
        </div>

        {user ? (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/30 text-indigo-200">
                <UserCheck className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-white">
                  {user.displayName}
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  {user.isGuest ? 'Guest Workspace' : user.email}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-glow px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
          >
            <LogIn className="h-4 w-4" />
            Sign In / Sign Up
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-glow">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold text-navy-900">
              Job Skill Decoder
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
