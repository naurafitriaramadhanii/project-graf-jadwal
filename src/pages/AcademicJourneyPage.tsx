import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  GitBranch,
  GraduationCap,
  Lock,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
  OFFICIAL_CURRICULUM_LINKS,
  TOTAL_GRADUATION_SKS,
} from '../data/itsCurriculum';
import { ITS_LECTURERS, ITS_LECTURER_LABS } from '../data/itsLecturers';
import { usePlanner } from '../store/plannerStore';
import type { CourseStatus, MasterCourse } from '../types/planner';
import {
  checkPrerequisites,
  getDependentCourses,
  getPrerequisiteGraphData,
} from '../utils/academicLogic';

type JourneyTab = 'roadmap' | 'graph' | 'planner' | 'lecturers';

export const AcademicJourneyPage: React.FC = () => {
  const {
    state,
    stats,
    semesterSummaries,
    updateCourseRecord,
    updateProfile,
    toggleNextSemesterCourse,
    setNextSemesterPlan,
    pushToast,
  } = usePlanner();

  const [activeTab, setActiveTab] = useState<JourneyTab>('roadmap');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('SD234405'); // Data Mining hub
  const [plannerTargetSem, setPlannerTargetSem] = useState<number>(
    Math.min(8, state.profile.activeSemester + 1)
  );
  const [lecturerSearch, setLecturerSearch] = useState('');
  const [selectedLab, setSelectedLab] = useState<string>('ALL');

  const graphData = useMemo(() => getPrerequisiteGraphData(), []);

  // Build clean column-based DAG coordinates (Semesters 1..6)
  const dagLayout = useMemo(() => {
    const semesters = [1, 2, 3, 4, 5, 6];
    const colWidth = 215;
    const nodeW = 176;
    const nodeH = 66;
    const padX = 26;
    const padY = 56;
    const gapY = 22;

    const positions: Record<string, { x: number; y: number; course: MasterCourse }> = {};
    let maxRows = 1;

    semesters.forEach((sem, colIdx) => {
      const colNodes = graphData.nodes.filter((n) => n.recommendedSemester === sem);
      maxRows = Math.max(maxRows, colNodes.length);
      colNodes.forEach((node, rowIdx) => {
        positions[node.id] = {
          x: padX + colIdx * colWidth,
          y: padY + rowIdx * (nodeH + gapY),
          course: node,
        };
      });
    });

    const width = padX * 2 + (semesters.length - 1) * colWidth + nodeW;
    const height = padY + maxRows * (nodeH + gapY) + 24;

    return { positions, width, height, nodeW, nodeH, semesters, colWidth, padX };
  }, [graphData]);

  const selectedCourse = MASTER_COURSE_MAP[selectedNodeId] ?? CORE_CURRICULUM_COURSES[0];
  const selectedPrereqs = checkPrerequisites(selectedCourse, state.courseRecords);
  const selectedDependents = getDependentCourses(selectedCourse.id);

  // Ancestors & descendants of selected node for graph highlighting
  const highlightedIds = useMemo(() => {
    const set = new Set<string>([selectedNodeId]);
    // Upstream walk
    const upQueue = [selectedNodeId];
    while (upQueue.length > 0) {
      const curr = upQueue.shift()!;
      const c = MASTER_COURSE_MAP[curr];
      if (!c) continue;
      for (const p of c.prerequisites) {
        if (!set.has(p)) {
          set.add(p);
          upQueue.push(p);
        }
      }
    }
    // Downstream walk
    const downQueue = [selectedNodeId];
    while (downQueue.length > 0) {
      const curr = downQueue.shift()!;
      for (const dep of getDependentCourses(curr)) {
        if (!set.has(dep.id)) {
          set.add(dep.id);
          downQueue.push(dep.id);
        }
      }
    }
    return set;
  }, [selectedNodeId]);

  // Next Semester Planner Calculations
  const plannedCourses = useMemo(
    () =>
      state.nextSemesterPlan
        .map((id) => MASTER_COURSE_MAP[id])
        .filter((c): c is MasterCourse => Boolean(c)),
    [state.nextSemesterPlan]
  );

  const plannedTotalSks = plannedCourses.reduce((sum, c) => sum + c.sks, 0);

  const candidateCoursesForPlanner = useMemo(() => {
    const core = CORE_CURRICULUM_COURSES.filter(
      (c) => !c.isElectiveSlot && c.recommendedSemester === plannerTargetSem
    );
    const electives =
      plannerTargetSem >= 6
        ? ELECTIVE_COURSES.filter((e) =>
            state.profile.targetTrack === 'Belum Dipilih'
              ? true
              : e.track === state.profile.targetTrack
          )
        : [];
    const remainingEarlier = CORE_CURRICULUM_COURSES.filter((c) => {
      if (c.isElectiveSlot || c.recommendedSemester >= plannerTargetSem) return false;
      const st = state.courseRecords[c.id]?.status ?? 'Not Taken';
      return st === 'Not Taken';
    });
    return { core, electives, remainingEarlier };
  }, [plannerTargetSem, state.courseRecords, state.profile.targetTrack]);

  const filteredLecturers = useMemo(() => {
    const q = lecturerSearch.trim().toLowerCase();
    return ITS_LECTURERS.filter((l) => {
      if (selectedLab !== 'ALL' && l.lab !== selectedLab) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.lab.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
      );
    });
  }, [lecturerSearch, selectedLab]);

  const cycleCourseStatus = (courseId: string) => {
    const current = state.courseRecords[courseId]?.status ?? 'Not Taken';
    const next: CourseStatus =
      current === 'Not Taken' ? 'In Progress' : current === 'In Progress' ? 'Passed' : 'Not Taken';
    updateCourseRecord(courseId, { status: next });
  };

  return (
    <div className="space-y-6">
      {/* ==================== HEADER ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7C37BE] bg-[#F3E7FF] px-3 py-1 rounded-full">
            <Compass className="w-3.5 h-3.5" />
            Kurikulum Resmi S1 Sains Data ITS 2023–2028
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] mt-2">
            Academic Journey &amp; Curriculum
          </h1>
          <p className="text-sm text-[#6E6887] mt-0.5">
            Peta perjalanan Semester 1–8, graf prasyarat mata kuliah, perencanaan semester berikutnya, dan direktori 38 dosen resmi Departemen Statistika ITS.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={OFFICIAL_CURRICULUM_LINKS.curriculumPage}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-bold text-[#5D3FE0] hover:bg-[#F5F1FF] transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Kurikulum Resmi ITS
          </a>
          <a
            href={OFFICIAL_CURRICULUM_LINKS.cplMatrixPdf}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-bold text-[#433D5E] hover:bg-[#FAF6EF] transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Matriks CPL
          </a>
          <a
            href={OFFICIAL_CURRICULUM_LINKS.academicTimelinePdf}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-bold text-[#157A58] hover:bg-[#EBFBF4] transition"
          >
            <FileText className="w-3.5 h-3.5" />
            Linimasa Akademik
          </a>
        </div>
      </div>

      {/* ==================== CURRICULUM CREDIT OVERVIEW BANNER ==================== */}
      <section className="soft-gradient-hero rounded-3xl p-5 sm:p-6 border border-[#E7DCFF] grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-white text-[#5D3FE0]">
              Total Kelulusan: {TOTAL_GRADUATION_SKS} SKS
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#DCF8EC] text-[#147A57]">
              Lulus: {stats.completedSks} SKS
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EDE6FF] text-[#6441EC]">
              Sedang Diambil: {stats.inProgressSks} SKS
            </span>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FFF0E0] text-[#B85614]">
              Sisa: {stats.remainingSks} SKS
            </span>
          </div>

          <div className="h-3.5 rounded-full bg-white/90 overflow-hidden p-0.5 border border-[#E6DCFA]">
            <div className="h-full flex rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#25B383] to-[#5EEAD4] transition-all duration-500"
                style={{ width: `${(stats.completedSks / TOTAL_GRADUATION_SKS) * 100}%` }}
                title={`Lulus: ${stats.completedSks} SKS`}
              />
              <div
                className="bg-gradient-to-r from-[#7C5CFA] to-[#B49EFF] transition-all duration-500"
                style={{ width: `${(stats.inProgressSks / TOTAL_GRADUATION_SKS) * 100}%` }}
                title={`Sedang diambil: ${stats.inProgressSks} SKS`}
              />
            </div>
          </div>

          <p className="text-xs text-[#595175]">
            Struktur resmi: <strong>132 SKS Wajib, MKU &amp; Pengayaan</strong> +{' '}
            <strong>12 SKS Mata Kuliah Pilihan</strong> (4 slot: Semester 6 &amp; Semester 7).
          </p>
        </div>

        {/* Career Track Selector */}
        <div className="lg:col-span-5 rounded-2xl bg-white/85 border border-[#EAE1FB] p-4 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#787194]">
            Jalur Peminatan Pilihan S1 Sains Data ITS
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(
              ['Data Scientist', 'Business Intelligence & Data Analyst'] as const
            ).map((track) => {
              const selected = state.profile.targetTrack === track;
              return (
                <button
                  key={track}
                  type="button"
                  onClick={() => {
                    updateProfile({ targetTrack: track });
                    pushToast(`Jalur peminatan diset ke ${track}`, 'info');
                  }}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    selected
                      ? 'bg-[#211D33] text-white border-[#211D33]'
                      : 'bg-[#FAF8F4] text-[#433D5E] border-[#EAE2F7] hover:bg-[#F4F0FF]'
                  }`}
                >
                  <p className="text-xs font-extrabold leading-tight">{track}</p>
                  <p
                    className={`text-[10px] mt-0.5 ${
                      selected ? 'text-white/75' : 'text-[#787194]'
                    }`}
                  >
                    {track === 'Data Scientist' ? '5 MK Pilihan resmi' : '6 MK Pilihan resmi'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SUB-NAVIGATION TABS ==================== */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'roadmap', label: 'Roadmap Semester 1–8', icon: GraduationCap },
            { id: 'graph', label: 'Graf Prasyarat MK', icon: GitBranch },
            { id: 'planner', label: 'Rencana Semester Depan', icon: CalendarPlus },
            { id: 'lecturers', label: 'Direktori Dosen ITS (38)', icon: Users },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#211D33] text-white shadow-sm'
                  : 'bg-white border border-[#E5DDF7] text-[#524B6C] hover:bg-[#F5F1FF]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: ROADMAP SEMESTER 1–8 ==================== */}
      {activeTab === 'roadmap' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {semesterSummaries.map((sum) => {
              const courses = CORE_CURRICULUM_COURSES.filter(
                (c) => c.recommendedSemester === sum.semester
              );
              const isCurrent = state.profile.activeSemester === sum.semester;

              return (
                <section
                  key={sum.semester}
                  className={`pastel-card rounded-3xl p-5 space-y-4 ${
                    isCurrent ? 'ring-2 ring-[#7C5CFA]/45 border-[#C4B2FF]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display text-lg font-extrabold text-[#211D33]">
                          Semester {sum.semester}
                        </h2>
                        {isCurrent && (
                          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#7C5CFA] text-white">
                            Aktif
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#787194]">
                        {sum.passedSks}/{sum.totalSks} SKS lulus • {sum.totalCourses} mata kuliah
                      </p>
                    </div>
                    <span className="font-display text-base font-extrabold text-[#6441EC]">
                      {sum.completionPercent}%
                    </span>
                  </div>

                  <div className="h-2 rounded-full bg-[#F1EDF9] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#25B383] to-[#7C5CFA] transition-all duration-500"
                      style={{ width: `${sum.completionPercent}%` }}
                    />
                  </div>

                  <div className="space-y-2">
                    {courses.map((course) => {
                      const rec = state.courseRecords[course.id];
                      const status = rec?.status ?? 'Not Taken';
                      const prereq = checkPrerequisites(course, state.courseRecords);
                      const assignedElective = rec?.assignedElectiveId
                        ? MASTER_COURSE_MAP[rec.assignedElectiveId]
                        : undefined;

                      const dotStyle =
                        status === 'Passed'
                          ? 'bg-[#DCF8EC] text-[#147A57] border-[#B4ECD5]'
                          : status === 'In Progress'
                          ? 'bg-[#EDE6FF] text-[#5D3FE0] border-[#D3C4FF]'
                          : 'bg-[#FAF7F2] text-[#7D7696] border-[#ECE5F6]';

                      return (
                        <div
                          key={course.id}
                          className="rounded-2xl bg-[#FCFBF9] border border-[#EFEAF9] px-3.5 py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-extrabold text-[#6441EC]">
                                {assignedElective ? assignedElective.code : course.code}
                              </span>
                              <span className="text-[10px] font-bold text-[#8E87A8]">
                                {course.sks} SKS
                              </span>
                              {!prereq.isEligible && status === 'Not Taken' && (
                                <span
                                  className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#FFF3E6] text-[#B85614]"
                                  title={`Butuh: ${prereq.missingCourses.map((m) => m.name).join(', ')}`}
                                >
                                  <Lock className="w-2.5 h-2.5" /> Prasyarat
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold text-[#211D33] truncate mt-0.5">
                              {assignedElective
                                ? `${course.name}: ${assignedElective.name}`
                                : course.name}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {course.rpsUrl && (
                              <a
                                href={course.rpsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded-lg text-[#787194] hover:text-[#6441EC] hover:bg-[#F3EEFF] transition"
                                title="Buka RPS / Handbook Resmi ITS"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => cycleCourseStatus(course.id)}
                              className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border transition cursor-pointer ${dotStyle}`}
                              title="Klik untuk mengganti status (Not Taken → In Progress → Passed)"
                            >
                              {status}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Official Elective Tracks Showcase */}
          <section className="pastel-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#211D33] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#EC5FA3]" />
                  Jalur Mata Kuliah Pilihan Resmi S1 Sains Data ITS
                </h2>
                <p className="text-xs text-[#787194] mt-0.5">
                  Pilih total 4 mata kuliah pilihan (12 SKS) pada Semester 6 &amp; 7 sesuai profil lulusan.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  {
                    track: 'Business Intelligence & Data Analyst' as const,
                    bg: 'bg-[#FFF5FA] border-[#FFD6E8]',
                    badge: 'bg-[#FFE0EE] text-[#BD2F73]',
                  },
                  {
                    track: 'Data Scientist' as const,
                    bg: 'bg-[#F2F8FF] border-[#CFE6FF]',
                    badge: 'bg-[#DCEEFF] text-[#1C63AA]',
                  },
                ] as const
              ).map((group) => {
                const items = ELECTIVE_COURSES.filter((c) => c.track === group.track);
                return (
                  <div
                    key={group.track}
                    className={`rounded-3xl p-4 sm:p-5 border ${group.bg} space-y-3`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-extrabold text-[#211D33]">
                        {group.track}
                      </h3>
                      <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${group.badge}`}>
                        {items.length} Mata Kuliah
                      </span>
                    </div>
                    <div className="space-y-2">
                      {items.map((el) => (
                        <div
                          key={el.id}
                          className="rounded-2xl bg-white/90 px-3.5 py-2.5 border border-white flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-extrabold text-[#6441EC]">
                              {el.code} • Rekomendasi Sem {el.recommendedSemester}
                            </p>
                            <p className="text-xs font-bold text-[#211D33] truncate">{el.name}</p>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF6EF] text-[#5B5476] shrink-0">
                            {el.sks} SKS
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: INTERACTIVE PREREQUISITE GRAPH (DAG) ==================== */}
      {activeTab === 'graph' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-8 pastel-card rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#211D33]">
                  Visualisasi Graf Prasyarat (DAG)
                </h2>
                <p className="text-xs text-[#787194]">
                  Klik simpul mata kuliah untuk menyorot jalur prasyarat hulu &amp; mata kuliah lanjutan yang terbuka.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCF8EC] text-[#147A57]">
                  <span className="w-2 h-2 rounded-full bg-[#25B383]" /> Passed
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EDE6FF] text-[#5D3FE0]">
                  <span className="w-2 h-2 rounded-full bg-[#7C5CFA]" /> In Progress
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF7E6] text-[#9A690A]">
                  <span className="w-2 h-2 rounded-full bg-[#E4A825]" /> Siap Diambil
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF0F3] text-[#C2224B]">
                  <span className="w-2 h-2 rounded-full bg-[#E6557B]" /> Terkunci
                </span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl bg-[#FCFBF9] border border-[#EFEAF8] p-2">
              <svg
                width={dagLayout.width}
                height={dagLayout.height}
                viewBox={`0 0 ${dagLayout.width} ${dagLayout.height}`}
                className="block"
                role="img"
                aria-label="Graf prasyarat mata kuliah S1 Sains Data ITS"
              >
                <defs>
                  <marker
                    id="arrow-active"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#7C5CFA" />
                  </marker>
                  <marker
                    id="arrow-muted"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#D5CCE9" />
                  </marker>
                </defs>

                {/* Semester Column Headers */}
                {dagLayout.semesters.map((sem, idx) => (
                  <g key={sem}>
                    <rect
                      x={dagLayout.padX + idx * dagLayout.colWidth}
                      y={12}
                      width={dagLayout.nodeW}
                      height={28}
                      rx={12}
                      fill="#F3EEFF"
                    />
                    <text
                      x={dagLayout.padX + idx * dagLayout.colWidth + dagLayout.nodeW / 2}
                      y={30}
                      textAnchor="middle"
                      fill="#5D3FE0"
                      fontSize="11"
                      fontWeight="800"
                    >
                      Semester {sem}
                    </text>
                  </g>
                ))}

                {/* Directed Prerequisite Edges */}
                {graphData.edges.map((edge) => {
                  const from = dagLayout.positions[edge.from];
                  const to = dagLayout.positions[edge.to];
                  if (!from || !to) return null;

                  const x1 = from.x + dagLayout.nodeW;
                  const y1 = from.y + dagLayout.nodeH / 2;
                  const x2 = to.x - 4;
                  const y2 = to.y + dagLayout.nodeH / 2;
                  const midX = (x1 + x2) / 2;

                  const isHighlighted =
                    highlightedIds.has(edge.from) && highlightedIds.has(edge.to);

                  return (
                    <path
                      key={`${edge.from}->${edge.to}`}
                      d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                      fill="none"
                      stroke={isHighlighted ? '#7C5CFA' : '#DCD4EE'}
                      strokeWidth={isHighlighted ? 2.6 : 1.5}
                      strokeOpacity={isHighlighted ? 1 : 0.65}
                      markerEnd={isHighlighted ? 'url(#arrow-active)' : 'url(#arrow-muted)'}
                    />
                  );
                })}

                {/* Course Nodes */}
                {Object.values(dagLayout.positions).map(({ x, y, course }) => {
                  const status = state.courseRecords[course.id]?.status ?? 'Not Taken';
                  const prereq = checkPrerequisites(course, state.courseRecords);
                  const isSelected = selectedNodeId === course.id;
                  const isRelated = highlightedIds.has(course.id);

                  let fill = '#FFF9E8';
                  let stroke = '#F6D68B';
                  let textColor = '#7C530A';

                  if (status === 'Passed') {
                    fill = '#EBFBF4';
                    stroke = '#76D9B2';
                    textColor = '#116B4C';
                  } else if (status === 'In Progress') {
                    fill = '#F2EDFF';
                    stroke = '#A48BFF';
                    textColor = '#4D32C2';
                  } else if (!prereq.isEligible) {
                    fill = '#FFF1F4';
                    stroke = '#F5A5B9';
                    textColor = '#A82348';
                  }

                  const shortTitle =
                    course.name.length > 23 ? `${course.name.slice(0, 22)}…` : course.name;

                  return (
                    <g
                      key={course.id}
                      transform={`translate(${x}, ${y})`}
                      onClick={() => setSelectedNodeId(course.id)}
                      className="cursor-pointer"
                      opacity={isRelated ? 1 : 0.35}
                    >
                      <rect
                        width={dagLayout.nodeW}
                        height={dagLayout.nodeH}
                        rx={16}
                        fill={fill}
                        stroke={isSelected ? '#211D33' : stroke}
                        strokeWidth={isSelected ? 2.8 : 1.6}
                      />
                      <text x={12} y={21} fill={textColor} fontSize="10" fontWeight="800">
                        {course.code} • {course.sks} SKS
                      </text>
                      <text x={12} y={40} fill="#211D33" fontSize="11.5" fontWeight="700">
                        {shortTitle}
                      </text>
                      <text x={12} y={55} fill="#6E6887" fontSize="9.5" fontWeight="600">
                        {status === 'Not Taken'
                          ? prereq.isEligible
                            ? 'Siap Diambil'
                            : 'Terkunci Prasyarat'
                          : status}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Inspector Sidebar */}
          <aside className="xl:col-span-4 pastel-card rounded-3xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#211D33] text-white">
                    {selectedCourse.code}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F3EEFF] text-[#6441EC]">
                    Sem {selectedCourse.recommendedSemester} • {selectedCourse.sks} SKS
                  </span>
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#211D33] mt-2">
                  {selectedCourse.name}
                </h3>
                <p className="text-xs text-[#6E6887] mt-1 leading-relaxed">
                  {selectedCourse.description}
                </p>
              </div>

              {/* Status quick switcher */}
              <div className="rounded-2xl bg-[#FAF7F2] p-3.5 border border-[#EFE9F7] space-y-2">
                <p className="text-[11px] font-bold text-[#787194]">Status Mata Kuliah Ini:</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Not Taken', 'In Progress', 'Passed'] as const).map((st) => {
                    const active =
                      (state.courseRecords[selectedCourse.id]?.status ?? 'Not Taken') === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateCourseRecord(selectedCourse.id, { status: st })}
                        className={`py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                          active
                            ? 'bg-[#7C5CFA] text-white'
                            : 'bg-white text-[#5B5476] hover:bg-[#F3EEFF]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Upstream Prerequisites */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#211D33]">
                  Prasyarat yang Dibutuhkan ({selectedCourse.prerequisites.length})
                </p>
                {selectedCourse.prerequisites.length === 0 ? (
                  <p className="text-xs text-[#787194] bg-[#F7F4FC] rounded-2xl px-3.5 py-2.5">
                    Tidak ada mata kuliah prasyarat (mata kuliah fondasi).
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {selectedCourse.prerequisites.map((pid) => {
                      const pc = MASTER_COURSE_MAP[pid];
                      if (!pc) return null;
                      const st = state.courseRecords[pid]?.status ?? 'Not Taken';
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => setSelectedNodeId(pid)}
                          className="w-full text-left rounded-2xl px-3.5 py-2.5 bg-white border border-[#EAE2F7] hover:border-[#C2B0FF] transition flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#211D33] truncate">{pc.name}</p>
                            <p className="text-[10px] text-[#787194]">
                              {pc.code} • Sem {pc.recommendedSemester}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              st === 'Passed'
                                ? 'bg-[#DCF8EC] text-[#147A57]'
                                : 'bg-[#FFF0F3] text-[#C2224B]'
                            }`}
                          >
                            {st}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Downstream Dependents */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#211D33]">
                  Membuka Mata Kuliah Lanjutan ({selectedDependents.length})
                </p>
                {selectedDependents.length === 0 ? (
                  <p className="text-xs text-[#787194] bg-[#F7F4FC] rounded-2xl px-3.5 py-2.5">
                    Mata kuliah tingkat lanjut (tidak menjadi prasyarat MK lain).
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {selectedDependents.map((dep) => (
                      <button
                        key={dep.id}
                        type="button"
                        onClick={() => setSelectedNodeId(dep.id)}
                        className="w-full text-left rounded-2xl px-3.5 py-2 bg-[#F6F2FF] hover:bg-[#ECE4FF] transition flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="text-xs font-bold text-[#4C32BF] truncate">
                          {dep.name}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#7C5CFA] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {selectedCourse.rpsUrl && (
              <a
                href={selectedCourse.rpsUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold hover:bg-[#352E52] transition"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Buka RPS Resmi ITS (PDF)
              </a>
            )}

            {!selectedPrereqs.isEligible && (
              <div className="rounded-2xl bg-[#FFF3E8] border border-[#FFCCA0] p-3 text-[11px] text-[#9A480D] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Luluskan{' '}
                  <strong>{selectedPrereqs.missingCourses.map((c) => c.name).join(', ')}</strong>{' '}
                  terlebih dahulu untuk memenuhi prasyarat resmi.
                </span>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ==================== TAB 3: NEXT SEMESTER PLANNER ==================== */}
      {activeTab === 'planner' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-8 pastel-card rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#211D33]">
                  Simulasi Perencanaan Semester Berikutnya (KRS)
                </h2>
                <p className="text-xs text-[#787194]">
                  Pilih target semester dan klik mata kuliah untuk memasukkannya ke keranjang rencana studi.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={plannerTargetSem}
                  onChange={(e) => setPlannerTargetSem(Number(e.target.value))}
                  aria-label="Target semester perencanaan"
                  className="px-3.5 py-2 rounded-2xl bg-[#F4F0FF] text-xs font-bold text-[#5D3FE0] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Target Semester {s}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const recommendedIds = candidateCoursesForPlanner.core.map((c) => c.id);
                    setNextSemesterPlan(recommendedIds);
                    pushToast(`Paket rekomendasi Semester ${plannerTargetSem} dimuat`, 'info');
                  }}
                  className="px-3.5 py-2 rounded-2xl bg-[#DCF8EC] text-[#147A57] text-xs font-bold hover:bg-[#C6F2DF] transition cursor-pointer"
                >
                  Isi Paket Sem {plannerTargetSem}
                </button>
              </div>
            </div>

            {/* Recommended Core Courses */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#787194]">
                Mata Kuliah Wajib Rekomendasi Semester {plannerTargetSem}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {candidateCoursesForPlanner.core.map((c) => {
                  const selected = state.nextSemesterPlan.includes(c.id);
                  const prereq = checkPrerequisites(c, state.courseRecords);
                  const allPrereqInProgressOrPassed = c.prerequisites.every((pid) => {
                    const st = state.courseRecords[pid]?.status;
                    return st === 'Passed' || st === 'In Progress';
                  });

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleNextSemesterCourse(c.id)}
                      className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                        selected
                          ? 'bg-[#F3EEFF] border-[#8B70FA] ring-2 ring-[#8B70FA]/20'
                          : 'bg-white border-[#ECE5F8] hover:border-[#D3C4FF]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-[#6441EC]">
                          {c.code} • {c.sks} SKS
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            selected
                              ? 'bg-[#7C5CFA] text-white'
                              : 'bg-[#FAF6EF] text-[#6E6887]'
                          }`}
                        >
                          {selected ? 'Dipilih ✓' : '+ Pilih'}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#211D33] mt-1">{c.name}</p>
                      <div className="mt-2">
                        {prereq.isEligible ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#157A58]">
                            <CheckCircle2 className="w-3 h-3" /> Prasyarat terpenuhi
                          </span>
                        ) : allPrereqInProgressOrPassed ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6441EC]">
                            <Sparkles className="w-3 h-3" /> Prasyarat sedang ditempuh semester ini
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#C2224B]">
                            <Lock className="w-3 h-3" /> Butuh:{' '}
                            {prereq.missingCourses.map((m) => m.name).join(', ')}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Electives (for Sem 6-8) */}
            {candidateCoursesForPlanner.electives.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#B83274]">
                  Mata Kuliah Pilihan ({state.profile.targetTrack})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {candidateCoursesForPlanner.electives.map((c) => {
                    const selected = state.nextSemesterPlan.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleNextSemesterCourse(c.id)}
                        className={`text-left rounded-2xl p-3.5 border transition cursor-pointer ${
                          selected
                            ? 'bg-[#FFF0F6] border-[#EC5FA3]'
                            : 'bg-white border-[#F2E6EE] hover:border-[#FFB8D9]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-[#C23278]">
                            {c.code} • {c.sks} SKS
                          </span>
                          <span className="text-[10px] font-bold text-[#787194]">
                            {selected ? 'Dipilih ✓' : '+ Tambah'}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-[#211D33] mt-1">{c.name}</p>
                        <p className="text-[10px] text-[#787194] mt-0.5">{c.track}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Untaken Earlier Courses */}
            {candidateCoursesForPlanner.remainingEarlier.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#B85614]">
                  MK Semester Sebelumnya yang Belum Diambil ({candidateCoursesForPlanner.remainingEarlier.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {candidateCoursesForPlanner.remainingEarlier.map((c) => {
                    const selected = state.nextSemesterPlan.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleNextSemesterCourse(c.id)}
                        className={`px-3 py-2 rounded-2xl border text-xs font-bold transition cursor-pointer ${
                          selected
                            ? 'bg-[#FFF3E8] border-[#F2873D] text-[#A84D0E]'
                            : 'bg-white border-[#EFE6DC] text-[#5B5476]'
                        }`}
                      >
                        {c.code} {c.name} ({c.sks} SKS) {selected ? '✓' : '+'}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* KRS Summary Cart */}
          <aside className="xl:col-span-4 pastel-card rounded-3xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-[#6441EC]">Keranjang Rencana Studi</p>
                <h3 className="font-display text-xl font-extrabold text-[#211D33]">
                  {plannedTotalSks} / 24 SKS
                </h3>
                <div className="mt-2 h-2.5 rounded-full bg-[#F1EDF9] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      plannedTotalSks > 24
                        ? 'bg-[#D93860]'
                        : plannedTotalSks >= 18
                        ? 'bg-gradient-to-r from-[#25B383] to-[#7C5CFA]'
                        : 'bg-[#F2873D]'
                    }`}
                    style={{ width: `${Math.min(100, (plannedTotalSks / 24) * 100)}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#787194] mt-1.5">
                  {plannedTotalSks > 24
                    ? 'Melebihi batas maksimum 24 SKS per semester.'
                    : plannedTotalSks >= 18
                    ? 'Beban SKS ideal untuk semester reguler ITS.'
                    : 'Anda masih memiliki ruang SKS untuk mata kuliah tambahan.'}
                </p>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {plannedCourses.length === 0 ? (
                  <p className="text-xs text-[#787194] bg-[#FAF7F2] rounded-2xl p-4 text-center">
                    Belum ada mata kuliah dipilih. Klik kartu mata kuliah di samping kiri.
                  </p>
                ) : (
                  plannedCourses.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl bg-[#FAF8F4] border border-[#EDE7F7] px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#211D33] truncate">{c.name}</p>
                        <p className="text-[10px] text-[#787194]">
                          {c.code} • {c.sks} SKS
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleNextSemesterCourse(c.id)}
                        className="text-[11px] font-bold text-[#C82850] hover:underline shrink-0 cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {plannedCourses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setNextSemesterPlan([]);
                  pushToast('Keranjang rencana semester dibersihkan', 'info');
                }}
                className="w-full py-2.5 rounded-2xl bg-[#FFF0F3] text-[#C82850] text-xs font-bold hover:bg-[#FFE0E8] transition cursor-pointer"
              >
                Kosongkan Rencana
              </button>
            )}
          </aside>
        </div>
      )}

      {/* ==================== TAB 4: OFFICIAL ITS LECTURER DIRECTORY ==================== */}
      {activeTab === 'lecturers' && (
        <section className="space-y-4">
          <div className="pastel-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#211D33]">
                  Direktori Resmi Dosen Departemen Statistika ITS
                </h2>
                <p className="text-xs text-[#787194]">
                  Sumber resmi:{' '}
                  <a
                    href={OFFICIAL_CURRICULUM_LINKS.lecturerDirectory}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#6441EC] font-semibold underline"
                  >
                    its.ac.id/statistika/dosen-staff/daftar-dosen
                  </a>{' '}
                  • Penugasan dosen ke mata kuliah diatur manual oleh mahasiswa.
                </p>
              </div>
              <span className="text-xs font-extrabold px-3 py-1.5 rounded-2xl bg-[#F3EEFF] text-[#6441EC] self-start md:self-auto">
                {filteredLecturers.length} dari {ITS_LECTURERS.length} Dosen
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#938DA9] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={lecturerSearch}
                  onChange={(e) => setLecturerSearch(e.target.value)}
                  placeholder="Cari nama dosen, inisial (mis. NI, KF), atau laboratorium..."
                  className="w-full pl-10 pr-4 py-2 rounded-2xl bg-[#FAF7F2] border border-[#EAE2F7] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/35"
                />
              </div>

              <select
                value={selectedLab}
                onChange={(e) => setSelectedLab(e.target.value)}
                aria-label="Filter laboratorium dosen"
                className="px-3.5 py-2 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-bold text-[#433D5E] focus:outline-none"
              >
                <option value="ALL">Semua Laboratorium (6)</option>
                {ITS_LECTURER_LABS.map((lab) => (
                  <option key={lab} value={lab}>
                    {lab}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredLecturers.map((lect) => (
              <article
                key={lect.id}
                className="pastel-card pastel-card-hover rounded-3xl p-4 flex items-center gap-3.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#EDE6FF] via-[#FFE4F0] to-[#FFEAD6] text-[#5D3FE0] font-display font-extrabold text-sm flex items-center justify-center shrink-0 border border-white shadow-2xs">
                  {lect.code}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs font-extrabold text-[#211D33] leading-snug">
                    {lect.name}
                  </h3>
                  <p className="text-[11px] text-[#787194] truncate mt-0.5">{lect.lab}</p>
                  <a
                    href={lect.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6441EC] hover:underline mt-1"
                  >
                    Profil Resmi ITS <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
