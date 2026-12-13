import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen, LayoutDashboard, PlusCircle, Layers, HelpCircle, BarChart2,
  BookMarked, Menu, X, GraduationCap, PenLine, LogIn, LogOut, Cloud, Loader2
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { isDue } from '../utils/spacedRepetition';
import { supabase } from '../lib/supabase';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/words', icon: BookMarked, label: 'My Words' },
  { to: '/words/add', icon: PlusCircle, label: 'Add Word' },
  { to: '/flashcards', icon: Layers, label: 'Flashcards' },
  { to: '/quiz', icon: HelpCircle, label: 'Quiz' },
  { to: '/practice', icon: PenLine, label: 'Writing' },
  { to: '/stats', icon: BarChart2, label: 'Statistics' },
  { to: '/ielts', icon: GraduationCap, label: 'IELTS Tips' },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { words, user, syncing, signOut, streakDays, reviewedToday, recordStudyActivity } = useStore();
  const dueCount = words.filter((w) => w.status === 'learning' && isDue(w)).length;
  const navigate = useNavigate();

  useEffect(() => { recordStudyActivity(); }, []);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-64 flex flex-col bg-white border-r border-gray-200
          transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-gray-100">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <BookOpen size={16} className="text-white" />
          </div>
          <span className="font-bold text-gray-900 text-lg tracking-tight">Lexara</span>
          <button
            className="ml-auto lg:hidden text-gray-400 hover:text-gray-600"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={17} />
              <span>{label}</span>
              {label === 'Flashcards' && dueCount > 0 && (
                <span className="ml-auto px-1.5 py-0.5 text-xs font-semibold bg-primary-600 text-white rounded-full">
                  {dueCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer — sync / account */}
        <div className="px-4 py-3 border-t border-gray-100 space-y-2">
          {supabase ? (
            user ? (
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {syncing
                      ? <Loader2 size={12} className="text-primary-500 animate-spin" />
                      : <Cloud size={12} className="text-emerald-500" />
                    }
                    <span className="text-xs text-gray-500 truncate">{user.email}</span>
                  </div>
                </div>
                <button
                  onClick={() => { signOut(); setSidebarOpen(false); }}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  title="Sign out"
                >
                  <LogOut size={13} />
                </button>
              </div>
            ) : (
              <button
                onClick={() => { navigate('/auth'); setSidebarOpen(false); }}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-gray-500 hover:bg-gray-50 hover:text-primary-700 transition-colors border border-dashed border-gray-200"
              >
                <LogIn size={13} />
                Sign in to sync
              </button>
            )
          ) : null}
          {streakDays > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-base leading-none">🔥</span>
                <span className="text-xs font-semibold text-orange-600">
                  {streakDays}-day streak
                </span>
              </div>
              {reviewedToday > 0 && (
                <span className="text-xs text-gray-400">{reviewedToday} reviewed today</span>
              )}
            </div>
          )}
          <p className="text-xs text-gray-400">
            {words.length} words · {words.filter(w => w.status === 'learned').length} learned
          </p>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-200">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary-600 rounded-md flex items-center justify-center">
              <BookOpen size={12} className="text-white" />
            </div>
            <span className="font-bold text-gray-900">Lexara</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
