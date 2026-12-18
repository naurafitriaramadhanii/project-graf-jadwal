import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  Layers,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { LecturerSelect } from '../components/LecturerSelect';
import { Modal } from '../components/Modal';
import {
  AGAMA_OPTIONS,
  CORE_CURRICULUM_COURSES,
  ELECTIVE_COURSES,
  MASTER_COURSE_MAP,
  OFFICIAL_CURRICULUM_LINKS,
} from '../data/itsCurriculum';
import { getLecturerById } from '../data/itsLecturers';
import { usePlanner } from '../store/plannerStore';
import type { CourseStatus, MasterCourse } from '../types/planner';
import { checkPrerequisites, getDayLabel } from '../utils/academicLogic';

type CourseTab = 'all' | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 'electives';

export const CoursesPage: React.FC = () => {
  const {
    state,
    updateCourseRecord,
    bulkMarkSemesterStatus,
    addCustomCourse,
    deleteCustomCourse,
    pushToast,
  } = usePlanner();

  const [tab, setTab] = useState<CourseTab>(state.profile.activeSemester as CourseTab);
  const [statusFilter, setStatusFilter] = useState<'ALL' | CourseStatus>('ALL');
  const [search, setSearch] = useState('');

  // Course edit modal state
  const [editingCourse, setEditingCourse] = useState<MasterCourse | null>(null);
  const [editStatus, setEditStatus] = useState<CourseStatus>('Not Taken');
  const [editProgress, setEditProgress] = useState(0);
  const [editLecturerId, setEditLecturerId] = useState<string | undefined>(undefined);
  const [editCustomLecturer, setEditCustomLecturer] = useState('');
  const [editClassSection, setEditClassSection] = useState('');
  const [editRoom, setEditRoom] = useState('');
  const [editElectiveId, setEditElectiveId] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Custom course modal
  const [customOpen, setCustomOpen] = useState(false);
  const [customCode, setCustomCode] = useState('');
  const [customName, setCustomName] = useState('');
  const [customSks, setCustomSks] = useState(3);
  const [customSem, setCustomSem] = useState(state.profile.activeSemester);
  const [customDesc, setCustomDesc] = useState('');

  React.useEffect(() => {
    setTab(state.profile.activeSemester as CourseTab);
  }, [state.profile.activeSemester]);

  const selectedAgama =
    AGAMA_OPTIONS.find((a) => a.id === state.profile.selectedAgamaId) ?? AGAMA_OPTIONS[0];

  const displayedCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list: MasterCourse[] = [];

    if (tab === 'electives') {
      list = ELECTIVE_COURSES;
    } else if (tab === 'all') {
      list = [...CORE_CURRICULUM_COURSES, ...state.customCourses];
    } else {
      list = [...CORE_CURRICULUM_COURSES, ...state.customCourses].filter((c) => {
        const rec = state.courseRecords[c.id];
        return (rec?.takenSemester ?? c.recommendedSemester) === tab;
      });
    }

    return list.filter((c) => {
      const rec = state.courseRecords[c.id];
      const st = rec?.status ?? 'Not Taken';
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (!q) return true;
      const assignedElective = rec?.assignedElectiveId
        ? MASTER_COURSE_MAP[rec.assignedElectiveId]?.name ?? ''
        : '';
      return (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        assignedElective.toLowerCase().includes(q)
      );
    });
  }, [tab, statusFilter, search, state.courseRecords, state.customCourses]);

  const openEdit = (course: MasterCourse) => {
    const rec = state.courseRecords[course.id];
    const lectObj = getLecturerById(rec?.lecturerId);
    setEditingCourse(course);
    setEditStatus(rec?.status ?? 'Not Taken');
    setEditProgress(rec?.progress ?? 0);
    setEditLecturerId(rec?.lecturerId);
    setEditCustomLecturer(lectObj ? lectObj.name : rec?.customLecturer ?? '');
    setEditClassSection(rec?.classSection ?? '');
    setEditRoom(rec?.room ?? '');
    setEditElectiveId(rec?.assignedElectiveId ?? '');
    setEditNotes(rec?.notes ?? '');
  };

  const handleSaveCourseEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    updateCourseRecord(editingCourse.id, {
      status: editStatus,
      progress: editStatus === 'Passed' ? 100 : editStatus === 'Not Taken' ? 0 : editProgress,
      lecturerId: editLecturerId,
      customLecturer: editLecturerId ? undefined : editCustomLecturer.trim() || undefined,
      classSection: editClassSection.trim() || undefined,
      room: editRoom.trim() || undefined,
      assignedElectiveId: editElectiveId || undefined,
      notes: editNotes.trim() || undefined,
    });
    pushToast(`Detail "${editingCourse.name}" tersimpan`);
    setEditingCourse(null);
  };

  const handleAddCustomCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const id = `CUSTOM-${Date.now().toString(36).toUpperCase()}`;
    addCustomCourse({
      id,
      code: customCode.trim() || 'MK-KUSTOM',
      name: customName.trim(),
      sks: Math.min(6, Math.max(1, Number(customSks) || 2)),
      recommendedSemester: customSem,
      category: 'Pengayaan',
      prerequisites: [],
      description:
        customDesc.trim() || 'Mata kuliah pengayaan / MBKM / lintas departemen tambahan.',
    });
    setCustomCode('');
    setCustomName('');
    setCustomSks(3);
    setCustomDesc('');
    setCustomOpen(false);
  };

  const totalDisplayedSks = displayedCourses.reduce((sum, c) => sum + c.sks, 0);

  return (
    <div className="space-y-6">
      {/* ==================== HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14815B] bg-[#DCF8EC] px-3 py-1 rounded-full">
            <BookOpen className="w-3.5 h-3.5" />
            Kurikulum Resmi S1 Sains Data ITS 2023–2028
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] mt-2">
            My Courses
          </h1>
          <p className="text-sm text-[#6E6887] mt-0.5">
            Atur status kelulusan, dosen pengampu manual, kelas, ruangan, progres belajar, serta akses Silabus &amp; RPS resmi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCustomSem(typeof tab === 'number' ? tab : state.profile.activeSemester);
            setCustomOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold shadow-sm hover:bg-[#352E52] transition self-start md:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah MK Pengayaan / Kustom
        </button>
      </div>

      {/* ==================== SEMESTER & CATALOG TABS ==================== */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setTab('all')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition shrink-0 cursor-pointer ${
            tab === 'all'
              ? 'bg-[#211D33] text-white'
              : 'bg-white border border-[#E6DDF9] text-[#5B5476] hover:bg-[#F5F1FF]'
          }`}
        >
          Semua (1–8)
        </button>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
          <button
            key={sem}
            type="button"
            onClick={() => setTab(sem as CourseTab)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition shrink-0 cursor-pointer ${
              tab === sem
                ? 'bg-[#7C5CFA] text-white shadow-xs'
                : 'bg-white border border-[#E6DDF9] text-[#5B5476] hover:bg-[#F5F1FF]'
            }`}
          >
            Sem {sem}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setTab('electives')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
            tab === 'electives'
              ? 'bg-[#EC5FA3] text-white shadow-xs'
              : 'bg-[#FFF0F6] border border-[#FFD1E6] text-[#B83274] hover:bg-[#FFE3F0]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Katalog Pilihan (11 MK)
        </button>
      </div>

      {/* ==================== SEARCH, FILTER & QUICK SEMESTER ACTIONS ==================== */}
      <div className="pastel-card rounded-3xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#938DA9] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode MK, nama mata kuliah, atau topik..."
              className="w-full pl-10 pr-4 py-2 rounded-2xl bg-[#FAF7F2] border border-[#EAE2F7] text-xs font-medium text-[#211D33] placeholder:text-[#9892AE] focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/35"
            />
          </div>

          <div className="inline-flex rounded-2xl bg-[#F5F1FF] p-1 text-xs font-bold self-start">
            {(['ALL', 'In Progress', 'Passed', 'Not Taken'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#6441EC] shadow-2xs'
                    : 'text-[#6E6887] hover:text-[#211D33]'
                }`}
              >
                {st === 'ALL' ? 'Semua' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-[#524B6C] px-3 py-1.5 rounded-xl bg-[#FAF6EF]">
            {displayedCourses.length} MK • {totalDisplayedSks} SKS
          </span>
          {typeof tab === 'number' && (
            <>
              <button
                type="button"
                onClick={() => bulkMarkSemesterStatus(tab, 'Passed')}
                className="px-3 py-1.5 rounded-xl bg-[#EBFBF4] text-[#147A57] font-bold hover:bg-[#D5F5E7] transition cursor-pointer"
              >
                Tandai Sem {tab} Lulus
              </button>
              <button
                type="button"
                onClick={() => bulkMarkSemesterStatus(tab, 'In Progress')}
                className="px-3 py-1.5 rounded-xl bg-[#F2EDFF] text-[#6040E8] font-bold hover:bg-[#E4DBFF] transition cursor-pointer"
              >
                Sedang Diambil
              </button>
            </>
          )}
        </div>
      </div>

      {/* ==================== COURSE CARDS GRID ==================== */}
      {displayedCourses.length === 0 ? (
        <div className="pastel-card rounded-3xl py-12 px-6 text-center">
          <p className="text-sm font-bold text-[#211D33]">Tidak ada mata kuliah yang cocok</p>
          <p className="text-xs text-[#787194] mt-1">
            Coba ubah kata kunci pencarian atau filter status di atas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedCourses.map((course) => {
            const rec = state.courseRecords[course.id];
            const status: CourseStatus = rec?.status ?? 'Not Taken';
            const progress = rec?.progress ?? 0;
            const prereqCheck = checkPrerequisites(course, state.courseRecords);

            const linkedElective = rec?.assignedElectiveId
              ? MASTER_COURSE_MAP[rec.assignedElectiveId]
              : undefined;

            // Agama dynamic variant resolution
            const displayCourse = course.isAgamaSlot ? selectedAgama : course;
            const lecturerObj = getLecturerById(rec?.lecturerId);
            const lecturerDisplay = lecturerObj?.name ?? rec?.customLecturer ?? '';

            // Pull linked schedule slots for this course
            const linkedSchedules = state.schedules.filter(
              (s) => s.courseId === course.id || s.courseCode === course.code
            );

            const isCustom = course.id.startsWith('CUSTOM-');

            const statusBadge =
              status === 'Passed'
                ? 'bg-[#DCF8EC] text-[#137956] border-[#B6EED7]'
                : status === 'In Progress'
                ? 'bg-[#EDE6FF] text-[#5D3FE0] border-[#D6C7FF]'
                : 'bg-[#F5F2F8] text-[#736C8C] border-[#E7E1F2]';

            return (
              <article
                key={course.id}
                className="pastel-card pastel-card-hover rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#211D33] text-white">
                        {linkedElective ? linkedElective.code : displayCourse.code}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF3E8] text-[#B85614]">
                        {course.sks} SKS
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F1FF] text-[#6441EC]">
                        Sem {course.recommendedSemester}
                      </span>
                      {course.track && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            course.track === 'Data Scientist'
                              ? 'bg-[#E3F2FF] text-[#1D67B2]'
                              : 'bg-[#FFE5F0] text-[#B83274]'
                          }`}
                        >
                          {course.track === 'Data Scientist' ? 'Data Scientist' : 'BI & Data Analyst'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEdit(course)}
                        className="p-1.5 rounded-xl bg-[#F5F1FF] text-[#6441EC] hover:bg-[#E7DFFF] transition cursor-pointer"
                        title="Atur dosen, ruangan, kelas & progres"
                        aria-label={`Edit ${course.name}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => deleteCustomCourse(course.id)}
                          className="p-1.5 rounded-xl bg-[#FFF0F3] text-[#C82850] hover:bg-[#FFE0E8] transition cursor-pointer"
                          title="Hapus mata kuliah kustom"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Course Title & Description */}
                  <div>
                    <h3 className="font-display text-base font-bold text-[#211D33] leading-snug">
                      {linkedElective ? `${course.name}: ${linkedElective.name}` : displayCourse.name}
                    </h3>
                    <p className="text-xs text-[#6E6887] mt-1 line-clamp-2 leading-relaxed">
                      {linkedElective ? linkedElective.description : displayCourse.description}
                    </p>
                  </div>

                  {/* Prerequisites Badge */}
                  {course.prerequisites.length > 0 && (
                    <div
                      className={`rounded-2xl px-3 py-2 text-[11px] font-semibold flex items-start gap-2 ${
                        prereqCheck.isEligible
                          ? 'bg-[#EBFBF4] text-[#157A58]'
                          : 'bg-[#FFF5E9] text-[#B25412]'
                      }`}
                    >
                      {prereqCheck.isEligible ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                      <span>
                        Prasyarat:{' '}
                        {course.prerequisites
                          .map((pid) => MASTER_COURSE_MAP[pid]?.name ?? pid)
                          .join(', ')}
                      </span>
                    </div>
                  )}

                  {/* Metadata (Lecturer, Room, Class, Schedule) */}
                  <div className="space-y-1.5 text-xs text-[#5B5476] pt-1">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-[#7C5CFA] shrink-0" />
                      <span className="truncate">
                        {lecturerDisplay ? (
                          <span className="font-semibold text-[#211D33]">{lecturerDisplay}</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openEdit(course)}
                            className="text-[#8E87A8] hover:text-[#6441EC] underline decoration-dotted cursor-pointer"
                          >
                            Dosen belum diatur (pilih manual)
                          </button>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#EC5FA3] shrink-0" />
                      <span className="truncate">
                        {rec?.room || linkedSchedules[0]?.room || 'Ruangan belum diatur'}
                        {(rec?.classSection || linkedSchedules[0]?.classSection) &&
                          ` • Kelas ${rec?.classSection || linkedSchedules[0]?.classSection}`}
                      </span>
                    </div>
                    {linkedSchedules.length > 0 && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#25B383] shrink-0" />
                        <span className="truncate">
                          {linkedSchedules
                            .map((s) => `${getDayLabel(s.day)} ${s.startTime}–${s.endTime}`)
                            .join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer: Status Quick Toggle + Progress Bar + Official PDFs */}
                <div className="space-y-3 pt-3 border-t border-[#F1ECF9]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-semibold text-[#787194]">Progres Belajar</span>
                      <span className="font-extrabold text-[#211D33]">{progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#F2EEF9] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          status === 'Passed'
                            ? 'bg-gradient-to-r from-[#25B383] to-[#6EE7B7]'
                            : 'bg-gradient-to-r from-[#7C5CFA] to-[#EC5FA3]'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={status}
                      onChange={(e) =>
                        updateCourseRecord(course.id, { status: e.target.value as CourseStatus })
                      }
                      aria-label={`Status ${course.name}`}
                      className={`text-[11px] font-bold px-2.5 py-1.5 rounded-xl border focus:outline-none cursor-pointer ${statusBadge}`}
                    >
                      <option value="Not Taken">Not Taken</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Passed">Passed</option>
                    </select>

                    <div className="flex items-center gap-1.5">
                      {displayCourse.silabusUrl && (
                        <a
                          href={displayCourse.silabusUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF6EF] text-[#5B5476] hover:bg-[#EFE8DA] text-[10px] font-bold transition"
                          title="Buka Silabus Resmi ITS (PDF)"
                        >
                          <FileText className="w-3 h-3" />
                          Silabus
                        </a>
                      )}
                      {displayCourse.rpsUrl ? (
                        <a
                          href={displayCourse.rpsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F3EEFF] text-[#6441EC] hover:bg-[#E5DCFF] text-[10px] font-bold transition"
                          title="Buka RPS / Module Handbook Resmi ITS (PDF)"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {displayCourse.handbookLabel ?? 'RPS'}
                        </a>
                      ) : (
                        <a
                          href={OFFICIAL_CURRICULUM_LINKS.curriculumPage}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF6EF] text-[#5B5476] hover:bg-[#EFE8DA] text-[10px] font-bold transition"
                          title="Lihat halaman Kurikulum Resmi ITS"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Kurikulum ITS
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ==================== EDIT COURSE DETAIL MODAL ==================== */}
      <Modal
        open={Boolean(editingCourse)}
        onClose={() => setEditingCourse(null)}
        title={editingCourse ? `${editingCourse.code} — ${editingCourse.name}` : 'Edit Mata Kuliah'}
        subtitle="Konfigurasi personal (tersimpan terpisah dari data master Kurikulum ITS)."
        maxWidthClass="max-w-lg"
      >
        {editingCourse && (
          <form onSubmit={handleSaveCourseEdit} className="space-y-4">
            {/* Elective slot assignment */}
            {editingCourse.isElectiveSlot && (
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  Pilih Mata Kuliah Pilihan Resmi ITS untuk Slot Ini
                </label>
                <select
                  value={editElectiveId}
                  onChange={(e) => setEditElectiveId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                >
                  <option value="">-- Belum memilih mata kuliah pilihan --</option>
                  <optgroup label="Jalur Business Intelligence & Data Analyst">
                    {ELECTIVE_COURSES.filter(
                      (c) => c.track === 'Business Intelligence & Data Analyst'
                    ).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name} ({c.sks} SKS)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Jalur Data Scientist">
                    {ELECTIVE_COURSES.filter((c) => c.track === 'Data Scientist').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name} ({c.sks} SKS)
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => {
                    const next = e.target.value as CourseStatus;
                    setEditStatus(next);
                    if (next === 'Passed') setEditProgress(100);
                    if (next === 'Not Taken') setEditProgress(0);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                >
                  <option value="Not Taken">Not Taken</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Passed">Passed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  Progres ({editProgress}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={editProgress}
                  onChange={(e) => setEditProgress(Number(e.target.value))}
                  className="w-full accent-[#7C5CFA] mt-2.5 cursor-pointer"
                />
              </div>
            </div>

            <LecturerSelect
              lecturerId={editLecturerId}
              lecturerName={editCustomLecturer}
              onChange={({ lecturerId, lecturerName }) => {
                setEditLecturerId(lecturerId);
                setEditCustomLecturer(lecturerName);
              }}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Kelas</label>
                <input
                  type="text"
                  value={editClassSection}
                  onChange={(e) => setEditClassSection(e.target.value)}
                  placeholder="Contoh: A / B"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Ruangan</label>
                <input
                  type="text"
                  value={editRoom}
                  onChange={(e) => setEditRoom(e.target.value)}
                  placeholder="Contoh: S-102"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Catatan Mata Kuliah
              </label>
              <textarea
                rows={2}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Link classroom, bobot penilaian, atau target nilai..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAF9]">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="px-4 py-2.5 rounded-2xl bg-[#F4F0FA] text-[#524B6C] text-xs font-bold hover:bg-[#E9E2F6] transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] transition cursor-pointer"
              >
                Simpan Detail MK
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* ==================== ADD CUSTOM / PENGAYAAN COURSE MODAL ==================== */}
      <Modal
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        title="Tambah Mata Kuliah Pengayaan / Kustom"
        subtitle="Tambahkan mata kuliah pengayaan ITS, MBKM, atau lintas departemen secara manual."
      >
        <form onSubmit={handleAddCustomCourse} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Nama Mata Kuliah *
              </label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Contoh: Inovasi Sosial Berbasis Data"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Kode MK</label>
              <input
                type="text"
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="UG234XXX"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">SKS</label>
              <input
                type="number"
                min={1}
                max={6}
                value={customSks}
                onChange={(e) => setCustomSks(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Semester Diambil
              </label>
              <select
                value={customSem}
                onChange={(e) => setCustomSem(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Deskripsi Singkat
            </label>
            <textarea
              rows={2}
              value={customDesc}
              onChange={(e) => setCustomDesc(e.target.value)}
              placeholder="Deskripsi atau catatan mengenai mata kuliah ini..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#EFEAF9]">
            <span className="inline-flex items-center gap-1 text-[11px] text-[#787194]">
              <Layers className="w-3.5 h-3.5" /> Tersimpan di data personal
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCustomOpen(false)}
                className="px-4 py-2.5 rounded-2xl bg-[#F4F0FA] text-[#524B6C] text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] cursor-pointer"
              >
                Tambahkan MK
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
