import React from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { usePlanner } from '../store/plannerStore';
import type { NavPage } from '../types/planner';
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
}[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'krs', label: 'KRS / Pilih Matkul', shortLabel: 'KRS', icon: ClipboardCheck },
  { id: 'schedule', label: 'Jadwal Kuliah', shortLabel: 'Jadwal', icon: CalendarDays },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export const Layout: React.FC<LayoutProps> = ({ currentPage, onNavigate, children }) => {
  const { state, krsStatus, customConflicts, unscheduledCourses, toasts, dismissToast } =
    usePlanner();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8F6F1]">
      {/* ==================== DESKTOP SIDEBAR (ROYAL BLUE + PURE WHITE, NO SEMESTER AKTIF BLOCK) ==================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[280px] lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-white border-r border-[#DFE8F6] px-5 py-6 justify-between">
        <div>
          {/* Rising Graph Brand Header */}
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-3 text-left group cursor-pointer w-full"
          >
            <BrandLogo className="w-11 h-11 shrink-0 group-hover:scale-105 transition" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-lg tracking-tight text-[#0F1F3D]">
                  SaDa KRS
                </span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#1D4ED8] text-white">
                  ITS
                </span>
              </div>
              <p className="text-[11px] text-[#5F7396] font-medium truncate">
                S1 Sains Data • FSAD
              </p>
            </div>
          </button>

          {/* 4 Main Navigation Items */}
          <nav className="mt-8 space-y-2" aria-label="Navigasi utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 rounded-full text-[13px] font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-[#33496E] hover:bg-[#EBF2FF] hover:text-[#0F1F3D]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EBF2FF] text-[#1D4ED8]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </span>

                  {item.id === 'krs' && (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                        krsStatus.isOverLimit || krsStatus.hasRuleViolations
                          ? 'bg-[#DC2626] text-white'
                          : active
                          ? 'bg-white text-[#1D4ED8]'
                          : 'bg-[#EBF2FF] text-[#1D4ED8]'
                      }`}
                    >
                      {krsStatus.totalSks}/{krsStatus.maxSks}
                    </span>
                  )}

                  {item.id === 'schedule' && customConflicts.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#DC2626] text-white shrink-0">
                      <AlertTriangle className="w-3 h-3" />
                      {customConflicts.length}
                    </span>
                  )}

                  {item.id === 'schedule' &&
                    customConflicts.length === 0 &&
                    unscheduledCourses.length > 0 && (
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-[#FAF3E0] text-[#9A6300]'
                        }`}
                        title={`${unscheduledCourses.length} MK terpilih belum diatur jadwalnya`}
                      >
                        {unscheduledCourses.length} atur
                      </span>
                    )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Compact SKS Quota Card (Deep Navy + Royal Blue Accent) */}
        <button
          type="button"
          onClick={() => onNavigate('krs')}
          className="flat-card-navy p-4 text-left hover:border-[#3B82F6] transition cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#BFDBFE]">Kuota SKS KRS</span>
            <span
              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                krsStatus.isOverLimit
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#1D4ED8] text-white'
              }`}
            >
              {krsStatus.usagePercent}%
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-2xl font-extrabold text-white">
              {krsStatus.totalSks}
            </span>
            <span className="text-xs font-semibold text-[#93C5FD]">
              / {krsStatus.maxSks} SKS maks
            </span>
          </div>
          <div className="mt-3 h-2 rounded-full bg-white/15 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                krsStatus.isOverLimit ? 'bg-[#EF4444]' : 'bg-[#60A5FA]'
              }`}
              style={{ width: `${krsStatus.usagePercent}%` }}
            />
          </div>
          <p className="mt-2.5 text-[11px] text-[#BFDBFE]/80 truncate">
            {state.profile.academicYear}
          </p>
        </button>
      </aside>

      {/* ==================== MOBILE TOP BAR (NO SEMESTER AKTIF BLOCK) ==================== */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DFE8F6] px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <BrandLogo className="w-9 h-9 shrink-0" />
          <div className="text-left">
            <p className="font-display font-bold text-base leading-tight text-[#0F1F3D]">
              SaDa KRS
            </p>
            <p className="text-[10px] font-semibold text-[#5F7396]">S1 Sains Data ITS</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('krs')}
          className={`px-3 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
            krsStatus.isOverLimit
              ? 'bg-[#DC2626] text-white'
              : 'bg-[#1D4ED8] text-white'
          }`}
        >
          {krsStatus.totalSks} / {krsStatus.maxSks} SKS
        </button>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 lg:pl-[280px] pb-28 lg:pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">{children}</div>
      </main>

      {/* ==================== MOBILE BOTTOM FLOATING NAV (DEEP NAVY + ROYAL BLUE) ==================== */}
      <nav
        className="lg:hidden fixed bottom-3 inset-x-4 z-30 max-w-md mx-auto"
        aria-label="Navigasi bawah mobile"
      >
        <div className="bg-[#0F1F3D] rounded-full p-1.5 grid grid-cols-4 gap-1 border border-[#1E3A6E] shadow-lg">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex flex-col items-center justify-center py-2 rounded-full transition cursor-pointer ${
                  active ? 'bg-[#1D4ED8] text-white' : 'text-[#BFDBFE]/80 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-extrabold mt-0.5">{item.shortLabel}</span>
                {item.id === 'schedule' && customConflicts.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-[#EF4444] absolute top-1.5 right-4" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ==================== BOTTOM-CENTERED TOAST NOTIFICATIONS ==================== */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-[calc(50%+140px)] z-50 flex flex-col items-center gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none"
          aria-live="polite"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl border-2 text-xs font-bold shadow-md ${
                t.tone === 'error'
                  ? 'bg-[#FEF2F2] border-[#DC2626] text-[#991B1B]'
                  : t.tone === 'info'
                  ? 'bg-white border-[#1D4ED8] text-[#0F1F3D]'
                  : 'bg-[#0F1F3D] border-[#3B82F6] text-white'
              }`}
            >
              {t.tone === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" />
              ) : (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    t.tone === 'success' ? 'text-[#60A5FA]' : 'text-[#1D4ED8]'
                  }`}
                />
              )}
              <span className="flex-1">{t.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="opacity-70 hover:opacity-100 cursor-pointer"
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
