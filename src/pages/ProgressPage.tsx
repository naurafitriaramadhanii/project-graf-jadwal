import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Modal } from '../components/Modal';
import { CORE_CURRICULUM_COURSES } from '../data/itsCurriculum';
import { usePlanner } from '../store/plannerStore';
import type { PastelColorKey, PersonalAchievement } from '../types/planner';
import {
  PASTEL_COLOR_KEYS,
  PASTEL_PALETTE,
  computeWeeklyStudySeries,
  formatIndonesianDate,
  toISODateString,
} from '../utils/academicLogic';

export const ProgressPage: React.FC = () => {
  const {
    state,
    stats,
    semesterSummaries,
    badges,
    addPersonalAchievement,
    deletePersonalAchievement,
  } = usePlanner();

  const [courseListTab, setCourseListTab] = useState<'passed' | 'remaining'>('passed');
  const [achModalOpen, setAchModalOpen] = useState(false);
  const [achTitle, setAchTitle] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [achCategory, setAchCategory] = useState<PersonalAchievement['category']>('Akademik');
  const [achDate, setAchDate] = useState(toISODateString(new Date()));
  const [achColor, setAchColor] = useState<PastelColorKey>('lavender');

  const weeklySeries = useMemo(
    () => computeWeeklyStudySeries(state.studySessions),
    [state.studySessions]
  );

  const semesterChartData = useMemo(
    () =>
      semesterSummaries.map((s) => ({
        name: `Sem ${s.semester}`,
        Lulus: s.passedSks,
        Berjalan: s.inProgressSks,
        Tersisa: Math.max(0, s.totalSks - s.passedSks - s.inProgressSks),
      })),
    [semesterSummaries]
  );

  const coursePieData = useMemo(
    () => [
      { name: 'Passed', value: stats.passedCoursesCount, color: '#25B383' },
      { name: 'In Progress', value: stats.inProgressCoursesCount, color: '#7C5CFA' },
      { name: 'Not Taken', value: stats.notTakenCoursesCount, color: '#E5DCFF' },
    ],
    [stats]
  );

  const passedCourses = useMemo(
    () =>
      CORE_CURRICULUM_COURSES.filter(
        (c) => (state.courseRecords[c.id]?.status ?? 'Not Taken') === 'Passed'
      ),
    [state.courseRecords]
  );

  const remainingCourses = useMemo(
    () =>
      CORE_CURRICULUM_COURSES.filter(
        (c) => (state.courseRecords[c.id]?.status ?? 'Not Taken') !== 'Passed'
      ),
    [state.courseRecords]
  );

  const handleAddAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim()) return;
    addPersonalAchievement({
      title: achTitle.trim(),
      description: achDesc.trim() || 'Pencapaian akademik & pengembangan diri mahasiswa ITS.',
      category: achCategory,
      achievedAt: achDate,
      badgeColor: achColor,
    });
    setAchTitle('');
    setAchDesc('');
    setAchModalOpen(false);
  };

  const renderBadgeIcon = (
    icon: 'flame' | 'award' | 'check' | 'book' | 'sparkles' | 'target'
  ) => {
    switch (icon) {
      case 'flame':
        return <Flame className="w-5 h-5" />;
      case 'award':
        return <Award className="w-5 h-5" />;
      case 'check':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'book':
        return <BookOpen className="w-5 h-5" />;
      case 'target':
        return <Target className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* ==================== HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14815B] bg-[#DCF8EC] px-3 py-1 rounded-full">
            <BarChart3 className="w-3.5 h-3.5" />
            Academic Progress &amp; Achievements
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] mt-2">
            Progress &amp; Achievements
          </h1>
          <p className="text-sm text-[#6E6887] mt-0.5">
            Visualisasi capaian SKS per semester, jam belajar, penyelesaian tugas, learning streak, dan pencapaian personal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAchModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold shadow-sm hover:bg-[#352E52] transition self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Catat Pencapaian Personal
        </button>
      </div>

      {/* ==================== 4 ACHIEVEMENT SUMMARY CARDS ==================== */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="pastel-card rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-2xl bg-[#DCF8EC] text-[#147A57] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </span>
            <span className="text-xs font-extrabold text-[#147A57]">
              {stats.completionPercent}%
            </span>
          </div>
          <p className="text-xs font-semibold text-[#787194] pt-1">SKS Diselesaikan</p>
          <p className="font-display text-2xl font-extrabold text-[#211D33]">
            {stats.completedSks}{' '}
            <span className="text-sm font-semibold text-[#8A83A4]">/ 144 SKS</span>
          </p>
          <p className="text-[11px] text-[#787194]">
            {stats.inProgressSks} SKS sedang berjalan • Sisa {stats.remainingSks} SKS
          </p>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-2xl bg-[#FFE8D6] text-[#C85C16] flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF3E8] text-[#B85614]">
              Aktif
            </span>
          </div>
          <p className="text-xs font-semibold text-[#787194] pt-1">Learning Streak</p>
          <p className="font-display text-2xl font-extrabold text-[#211D33]">
            {stats.learningStreakDays}{' '}
            <span className="text-sm font-semibold text-[#8A83A4]">Hari Berturut-turut</span>
          </p>
          <p className="text-[11px] text-[#787194]">
            Berdasarkan sesi belajar mandiri yang diselesaikan
          </p>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-2xl bg-[#EDE6FF] text-[#6040E8] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F3EEFF] text-[#6040E8]">
              {stats.weeklyStudyHours}j minggu ini
            </span>
          </div>
          <p className="text-xs font-semibold text-[#787194] pt-1">Total Study Hours</p>
          <p className="font-display text-2xl font-extrabold text-[#211D33]">
            {stats.totalStudyHours}{' '}
            <span className="text-sm font-semibold text-[#8A83A4]">Jam</span>
          </p>
          <p className="text-[11px] text-[#787194]">
            {stats.completedStudySessions} dari {stats.totalStudySessions} sesi belajar tuntas
          </p>
        </div>

        <div className="pastel-card rounded-3xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-2xl bg-[#FFE5F0] text-[#CC367D] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </span>
            <span className="text-xs font-extrabold text-[#CC367D]">
              {stats.assignmentCompletionRate}%
            </span>
          </div>
          <p className="text-xs font-semibold text-[#787194] pt-1">Completed Assignments</p>
          <p className="font-display text-2xl font-extrabold text-[#211D33]">
            {stats.completedAssignments}{' '}
            <span className="text-sm font-semibold text-[#8A83A4]">
              / {stats.totalAssignments} Tugas
            </span>
          </p>
          <p className="text-[11px] text-[#787194]">
            Rasio ketuntasan tugas &amp; proyek kuliah
          </p>
        </div>
      </section>

      {/* ==================== ACADEMIC CHARTS ==================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Stacked Bar Chart: SKS per Semester 1-8 */}
        <section className="xl:col-span-7 pastel-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-extrabold text-[#211D33]">
              Progress SKS Setiap Semester (1–8)
            </h2>
            <p className="text-xs text-[#787194]">
              Perbandingan SKS lulus, sedang diambil, dan tersisa berdasarkan Kurikulum 2023–2028
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={semesterChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF8" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#6E6887', fontSize: 11, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#938DA9', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: '1px solid #E5DCFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="Lulus" stackId="a" fill="#25B383" radius={[0, 0, 6, 6]} />
                <Bar dataKey="Berjalan" stackId="a" fill="#7C5CFA" />
                <Bar dataKey="Tersisa" stackId="a" fill="#EAE3F7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Weekly Learning Progress Area Chart */}
        <section className="xl:col-span-5 pastel-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-extrabold text-[#211D33]">
              Weekly Learning Progress
            </h2>
            <p className="text-xs text-[#787194]">
              Tren jam belajar mandiri yang diselesaikan minggu ini (Senin–Minggu)
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklySeries}>
                <defs>
                  <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EC5FA3" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#7C5CFA" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAF8" vertical={false} />
                <XAxis
                  dataKey="dayShort"
                  tick={{ fill: '#6E6887', fontSize: 11, fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#938DA9', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="j"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: '1px solid #FFD0E6',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  name="Jam Selesai"
                  stroke="#EC5FA3"
                  strokeWidth={3}
                  fill="url(#studyGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* ==================== PASSED VS REMAINING COURSES + PIE CHART ==================== */}
      <section className="pastel-card rounded-3xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 flex flex-col items-center">
          <h2 className="font-display text-base font-extrabold text-[#211D33] self-start">
            Distribusi Status Mata Kuliah
          </h2>
          <div className="h-52 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={coursePieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {coursePieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs font-bold">
            <span className="text-[#157A58]">● Lulus ({stats.passedCoursesCount})</span>
            <span className="text-[#6441EC]">● Berjalan ({stats.inProgressCoursesCount})</span>
            <span className="text-[#8E87A8]">● Belum ({stats.notTakenCoursesCount})</span>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-base font-extrabold text-[#211D33]">
              Daftar Mata Kuliah Lulus vs Belum Lulus
            </h3>
            <div className="inline-flex rounded-2xl bg-[#F5F1FF] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setCourseListTab('passed')}
                className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  courseListTab === 'passed'
                    ? 'bg-white text-[#157A58] shadow-2xs'
                    : 'text-[#6E6887]'
                }`}
              >
                Sudah Lulus ({passedCourses.length})
              </button>
              <button
                type="button"
                onClick={() => setCourseListTab('remaining')}
                className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  courseListTab === 'remaining'
                    ? 'bg-white text-[#6441EC] shadow-2xs'
                    : 'text-[#6E6887]'
                }`}
              >
                Belum Lulus ({remainingCourses.length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
            {(courseListTab === 'passed' ? passedCourses : remainingCourses).map((c) => {
              const status = state.courseRecords[c.id]?.status ?? 'Not Taken';
              return (
                <div
                  key={c.id}
                  className="rounded-2xl bg-[#FAF8F4] border border-[#EFE9F7] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold text-[#6441EC]">
                      {c.code} • Sem {c.recommendedSemester}
                    </p>
                    <p className="text-xs font-bold text-[#211D33] truncate">{c.name}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      status === 'Passed'
                        ? 'bg-[#DCF8EC] text-[#147A57]'
                        : status === 'In Progress'
                        ? 'bg-[#EDE6FF] text-[#5D3FE0]'
                        : 'bg-white text-[#787194]'
                    }`}
                  >
                    {c.sks} SKS
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== ACADEMIC ACHIEVEMENTS & PERSONAL MILESTONES ==================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Auto Milestone Badges */}
        <section className="xl:col-span-7 pastel-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#211D33] flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#F2873D]" />
                Academic Badges
              </h2>
              <p className="text-xs text-[#787194]">
                Terbuka otomatis seiring progres SKS, jam belajar, streak, dan tugas selesai
              </p>
            </div>
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#FFF3E8] text-[#C65E18]">
              {badges.filter((b) => b.unlocked).length}/{badges.length} Terbuka
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {badges.map((b) => {
              const pal = PASTEL_PALETTE[b.color];
              return (
                <div
                  key={b.id}
                  className={`rounded-2xl p-4 border transition ${
                    b.unlocked
                      ? `${pal.bg} ${pal.border}`
                      : 'bg-[#FAF8F5] border-[#EFEAF6] opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                        b.unlocked ? `bg-white ${pal.text}` : 'bg-white text-[#A099B8]'
                      }`}
                    >
                      {renderBadgeIcon(b.icon)}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        b.unlocked
                          ? 'bg-white text-[#147A57]'
                          : 'bg-white/80 text-[#787194]'
                      }`}
                    >
                      {b.unlocked ? 'Unlocked ✓' : b.targetLabel}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#211D33] mt-3">{b.title}</h3>
                  <p className="text-[11px] text-[#5B5476] mt-0.5">{b.subtitle}</p>
                  <div className="mt-3 h-1.5 rounded-full bg-white/80 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pal.bar}`}
                      style={{ width: `${b.progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Personal Achievements Log */}
        <section className="xl:col-span-5 pastel-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#211D33]">
                Personal Achievements
              </h2>
              <p className="text-xs text-[#787194]">
                Catatan prestasi, sertifikasi, lomba, atau milestone pribadimu
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAchModalOpen(true)}
              className="p-2 rounded-xl bg-[#F3EEFF] text-[#6441EC] hover:bg-[#E6DCFF] cursor-pointer"
              aria-label="Tambah pencapaian personal"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {state.personalAchievements.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF7F2] border border-dashed border-[#DFD6F3] p-8 text-center">
              <p className="text-sm font-bold text-[#3D3658]">Belum ada pencapaian personal</p>
              <p className="text-xs text-[#787194] mt-1">
                Abadikan kemenangan kecil maupun besar selama kuliah di S1 Sains Data ITS.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.personalAchievements.map((ach) => {
                const pal = PASTEL_PALETTE[ach.badgeColor] ?? PASTEL_PALETTE.lavender;
                return (
                  <article
                    key={ach.id}
                    className={`rounded-2xl p-4 border ${pal.bg} ${pal.border} flex items-start justify-between gap-3`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white/90 ${pal.text}`}
                        >
                          {ach.category}
                        </span>
                        <span className="text-[10px] font-semibold text-[#6E6887]">
                          {formatIndonesianDate(ach.achievedAt)}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-[#211D33] mt-1.5">
                        {ach.title}
                      </h3>
                      <p className="text-xs text-[#5B5476] mt-0.5 leading-relaxed">
                        {ach.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePersonalAchievement(ach.id)}
                      className="p-1.5 rounded-xl bg-white/70 text-[#8A83A4] hover:text-[#C82850] cursor-pointer shrink-0"
                      aria-label={`Hapus ${ach.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ==================== ADD PERSONAL ACHIEVEMENT MODAL ==================== */}
      <Modal
        open={achModalOpen}
        onClose={() => setAchModalOpen(false)}
        title="Catat Pencapaian Personal"
        subtitle="Tambahkan milestone akademik, kompetisi sains data, sertifikasi, atau target pribadi."
      >
        <form onSubmit={handleAddAchievement} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Judul Pencapaian *
            </label>
            <input
              type="text"
              required
              value={achTitle}
              onChange={(e) => setAchTitle(e.target.value)}
              placeholder="Contoh: Finalis Data Mining Competition GEMASTIK"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Kategori</label>
              <select
                value={achCategory}
                onChange={(e) =>
                  setAchCategory(e.target.value as PersonalAchievement['category'])
                }
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none"
              >
                <option value="Akademik">Akademik</option>
                <option value="Proyek">Proyek</option>
                <option value="Belajar">Belajar</option>
                <option value="Personal">Personal</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Tanggal</label>
              <input
                type="date"
                value={achDate}
                onChange={(e) => setAchDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Deskripsi</label>
            <textarea
              rows={2}
              value={achDesc}
              onChange={(e) => setAchDesc(e.target.value)}
              placeholder="Ceritakan singkat dampak atau pelajaran dari pencapaian ini..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PASTEL_COLOR_KEYS.map((key) => {
              const pal = PASTEL_PALETTE[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAchColor(key)}
                  className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold cursor-pointer ${
                    pal.bg
                  } ${pal.text} ${
                    achColor === key ? 'ring-2 ring-[#211D33] border-[#211D33]' : pal.border
                  }`}
                >
                  {pal.name}
                </button>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAF9]">
            <button
              type="button"
              onClick={() => setAchModalOpen(false)}
              className="px-4 py-2.5 rounded-2xl bg-[#F4F0FA] text-[#524B6C] text-xs font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] cursor-pointer"
            >
              Simpan Pencapaian
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
