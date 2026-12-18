import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Compass,
  Flame,
  LayoutDashboard,
  Menu,
  Settings,
  Sparkles,
  Timer,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/plannerStore';
import type { NavPage } from '../types/planner';
import { getDeadlineUrgency } from '../utils/academicLogic';
import { BrandLogo } from './Illustrations';

interface LayoutProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  children: React.ReactNode;
}

export const NAV_ITEMS: {
  id: NavPage;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
  accentBg: string;
  accentText: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    icon: LayoutDashboard,
    accentBg: 'bg-[#EDE6FF]',
    accentText: 'text-[#6040E8]',
  },
  {
    id: 'schedule',
    label: 'My Schedule',
    shortLabel: 'Schedule',
    icon: CalendarDays,
    accentBg: 'bg-[#FFE5F0]',
    accentText: 'text-[#CC367D]',
  },
  {
    id: 'courses',
    label: 'My Courses',
    shortLabel: 'Courses',
    icon: BookOpen,
    accentBg: 'bg-[#DCF8EC]',
    accentText: 'text-[#14815B]',
  },
  {
    id: 'assignments',
    label: 'Assignments',
    shortLabel: 'Tasks',
    icon: ClipboardList,
    accentBg: 'bg-[#FFEBD9]',
    accentText: 'text-[#C65E18]',
  },
  {
    id: 'study',
    label: 'Study Planner',
    shortLabel: 'Study',
    icon: Timer,
    accentBg: 'bg-[#E3F2FF]',
    accentText: 'text-[#1D67B2]',
  },
  {
    id: 'journey',
    label: 'Academic Journey',
    shortLabel: 'Journey',
    icon: Compass,
    accentBg: 'bg-[#F3E7FF]',
    accentText: 'text-[#7C37BE]',
  },
  {
    id: 'progress',
    label: 'Progress',
    shortLabel: 'Progress',
    icon: BarChart3,
    accentBg: 'bg-[#DCF8EC]',
    accentText: 'text-[#14815B]',
  },
  {
    id: 'settings',
    label: 'Settings',
    shortLabel: 'Settings',
    icon: Settings,
    accentBg: 'bg-[#F3ECE0]',
    accentText: 'text-[#594E6E]',
  },
];

export const Layout: React.FC<LayoutProps> = ({ currentPage, onNavigate, children }) => {
  const { state, stats, activeConflicts, setActiveSemester, toasts, dismissToast } = usePlanner();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const urgentAssignmentsCount = state.assignments.filter((a) => {
    const { urgency } = getDeadlineUrgency(a, state.profile.reminderLeadHours);
    return urgency === 'overdue' || urgency === 'urgent';
  }).length;

  const mobilePrimaryPages: NavPage[] = ['dashboard', 'schedule', 'courses', 'assignments'];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* ==================== DESKTOP SIDEBAR ==================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[272px] lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-white/80 backdrop-blur-xl border-r border-[#EAE3F7] px-5 py-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <BrandLogo className="w-11 h-11 shrink-0 shadow-sm group-hover:scale-105 transition" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-lg tracking-tight text-[#211D33]">
                SaDa Plan
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFE9FF] text-[#6441EC]">
                ITS
              </span>
            </div>
            <p className="text-[11px] text-[#787194] font-medium">
              S1 Sains Data • Kurikulum 2023
            </p>
          </div>
        </button>

        {/* Flexible Quick Semester Switcher (1-8) */}
        <div className="mt-6 p-3.5 rounded-2xl bg-gradient-to-br from-[#F5F1FF] via-[#FFF3F8] to-[#FFF6EB] border border-[#E8DFFA]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#665C84]">
              Semester Aktif
            </span>
            <span className="text-[11px] font-bold text-[#6441EC]">
              {stats.activeSemesterSks} SKS
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Pilih semester aktif">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
              const isActive = state.profile.activeSemester === sem;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => setActiveSemester(sem)}
                  className={`py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#7C5CFA] text-white shadow-sm shadow-[#7C5CFA]/30'
                      : 'bg-white/80 text-[#5B5476] hover:bg-white hover:text-[#6441EC]'
                  }`}
                >
                  S{sem}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto pr-1" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#211D33] text-white shadow-md shadow-[#211D33]/15'
                    : 'text-[#524B6C] hover:bg-[#F5F1FF] hover:text-[#211D33]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition ${
                      active ? 'bg-white/15 text-white' : `${item.accentBg} ${item.accentText}`
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span>{item.label}</span>
                </span>

                {item.id === 'schedule' && activeConflicts.length > 0 && (
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFE0E6] text-[#C82850]"
                    title={`${activeConflicts.length} jadwal bentrok`}
                  >
                    <AlertTriangle className="w-3 h-3" />
                    {activeConflicts.length}
                  </span>
                )}
                {item.id === 'assignments' && urgentAssignmentsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFE4CC] text-[#B85210]">
                    {urgentAssignmentsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Academic Progress Mini Card */}
        <button
          type="button"
          onClick={() => onNavigate('progress')}
          className="mt-4 p-4 rounded-2xl bg-gradient-to-br from-[#ECFDF6] to-[#F3EEFF] border border-[#D4F3E5] text-left hover:shadow-sm transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#147A57]">
              <Flame className="w-3.5 h-3.5 text-[#F2873D]" />
              {stats.learningStreakDays} Hari Streak
            </span>
            <span className="text-xs font-extrabold text-[#5D3FE0]">
              {stats.completionPercent}%
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-white/90 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7C5CFA] via-[#EC5FA3] to-[#25B383] transition-all duration-500"
              style={{ width: `${stats.completionPercent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-[#5B5476] font-medium">
            {stats.completedSks} / {stats.totalGraduationSks} SKS lulus • Sisa {stats.remainingSks}{' '}
            SKS
          </p>
        </button>
      </aside>

      {/* ==================== MOBILE TOP BAR ==================== */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-[#EAE3F7] px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <BrandLogo className="w-9 h-9" />
          <div className="text-left">
            <p className="font-display font-bold text-base leading-tight text-[#211D33]">
              SaDa Plan
            </p>
            <p className="text-[10px] font-medium text-[#787194]">S1 Sains Data ITS</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="mobile-sem-select">
            Semester Aktif
          </label>
          <select
            id="mobile-sem-select"
            value={state.profile.activeSemester}
            onChange={(e) => setActiveSemester(Number(e.target.value))}
            className="px-3 py-1.5 rounded-xl bg-[#F3EEFF] border border-[#DDD1FF] text-xs font-bold text-[#5D3FE0] focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl bg-[#FAF6EF] border border-[#EAE2D3] text-[#433D5E]"
            aria-label="Buka semua menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 lg:pl-[272px] pb-24 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {children}
        </div>
      </main>

      {/* ==================== MOBILE BOTTOM NAV ==================== */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/92 backdrop-blur-xl border-t border-[#EAE3F7] px-2 py-2"
        aria-label="Navigasi bawah mobile"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {mobilePrimaryPages.map((pageId) => {
            const item = NAV_ITEMS.find((n) => n.id === pageId)!;
            const Icon = item.icon;
            const active = currentPage === pageId;
            return (
              <button
                key={pageId}
                type="button"
                onClick={() => onNavigate(pageId)}
                className={`relative flex flex-col items-center justify-center py-1.5 rounded-2xl transition cursor-pointer ${
                  active ? 'bg-[#F1ECFF] text-[#6040E8]' : 'text-[#787194]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-semibold mt-1">{item.shortLabel}</span>
                {pageId === 'schedule' && activeConflicts.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#E63963] absolute top-1.5 right-3" />
                )}
                {pageId === 'assignments' && urgentAssignmentsCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#F2873D] absolute top-1.5 right-3" />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition cursor-pointer ${
              !mobilePrimaryPages.includes(currentPage)
                ? 'bg-[#F1ECFF] text-[#6040E8]'
                : 'text-[#787194]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] font-semibold mt-1">Lainnya</span>
          </button>
        </div>
      </nav>

      {/* ==================== MOBILE SLIDE-UP DRAWER ==================== */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#211D33]/40 backdrop-blur-xs flex items-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-[#FDFBF8] border-t border-[#E6DDF9] p-5 pb-8 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-[#211D33]">Semua Menu</h3>
                <p className="text-xs text-[#787194]">
                  Semester {state.profile.activeSemester} • {stats.completedSks}/144 SKS
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-2xl bg-[#F4F0FC] text-[#524B6C]"
                aria-label="Tutup menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition cursor-pointer ${
                      active
                        ? 'bg-[#211D33] text-white border-[#211D33]'
                        : 'bg-white border-[#EAE2F7] text-[#352F4D]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-white/15 text-white' : `${item.accentBg} ${item.accentText}`
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-bold leading-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TOAST NOTIFICATIONS ==================== */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 max-w-sm"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-xs font-semibold backdrop-blur-xl ${
                t.tone === 'warning'
                  ? 'bg-[#FFF3E8]/95 border-[#FFCCA0] text-[#9E460D]'
                  : t.tone === 'info'
                  ? 'bg-[#F2EDFF]/95 border-[#D5C6FF] text-[#4E33BA]'
                  : 'bg-[#EBFBF4]/95 border-[#AEEBD1] text-[#11694B]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="flex-1">{t.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="opacity-60 hover:opacity-100 cursor-pointer"
                aria-label="Tutup notifikasi"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
