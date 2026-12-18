import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Kanban,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { EmptyStateIllustration } from '../components/Illustrations';
import { Modal } from '../components/Modal';
import { ALL_MASTER_COURSES } from '../data/itsCurriculum';
import { usePlanner } from '../store/plannerStore';
import type {
  AssignmentItem,
  AssignmentPriority,
  AssignmentStatus,
} from '../types/planner';
import {
  formatIndonesianDate,
  getDeadlineUrgency,
  toISODateString,
} from '../utils/academicLogic';

interface AssignmentForm {
  id?: string;
  title: string;
  courseId: string;
  courseCode: string;
  courseName: string;
  deadline: string;
  priority: AssignmentPriority;
  status: AssignmentStatus;
  description: string;
  semester: number;
}

const PRIORITY_STYLES: Record<AssignmentPriority, string> = {
  Urgent: 'bg-[#FFE0E8] text-[#C2224B] border-[#FFBACD]',
  High: 'bg-[#FFE8D4] text-[#BA5511] border-[#FFCCA0]',
  Medium: 'bg-[#EFE9FF] text-[#5D3FE0] border-[#D8CBFF]',
  Low: 'bg-[#E8FAF2] text-[#157A58] border-[#B6EED7]',
};

const STATUS_COLUMNS: { id: AssignmentStatus; label: string; dot: string; bg: string }[] = [
  { id: 'To Do', label: 'To Do', dot: 'bg-[#F2873D]', bg: 'bg-[#FFF7F0]' },
  { id: 'In Progress', label: 'In Progress', dot: 'bg-[#7C5CFA]', bg: 'bg-[#F6F2FF]' },
  { id: 'Completed', label: 'Completed', dot: 'bg-[#25B383]', bg: 'bg-[#EEFCF5]' },
];

export const AssignmentsPage: React.FC = () => {
  const { state, addAssignment, updateAssignment, deleteAssignment } = usePlanner();

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AssignmentStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | AssignmentPriority>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState<AssignmentForm>({
    title: '',
    courseId: '',
    courseCode: '',
    courseName: '',
    deadline: `${toISODateString(new Date(Date.now() + 86400000 * 2))}T23:59`,
    priority: 'Medium',
    status: 'To Do',
    description: '',
    semester: state.profile.activeSemester,
  });

  const allCourses = useMemo(
    () => [...ALL_MASTER_COURSES, ...state.customCourses].filter((c) => !c.isElectiveSlot),
    [state.customCourses]
  );

  const urgentAlerts = useMemo(() => {
    return state.assignments
      .filter((a) => {
        const { urgency } = getDeadlineUrgency(a, state.profile.reminderLeadHours);
        return urgency === 'overdue' || urgency === 'urgent' || urgency === 'soon';
      })
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [state.assignments, state.profile.reminderLeadHours]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.assignments]
      .filter((a) => {
        if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
        if (priorityFilter !== 'ALL' && a.priority !== priorityFilter) return false;
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.courseName.toLowerCase().includes(q) ||
          a.courseCode.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
  }, [state.assignments, statusFilter, priorityFilter, search]);

  const openAdd = (presetStatus: AssignmentStatus = 'To Do') => {
    setFormError('');
    const defaultDate = toISODateString(new Date(Date.now() + 86400000 * 3));
    setForm({
      title: '',
      courseId: '',
      courseCode: '',
      courseName: '',
      deadline: `${defaultDate}T23:59`,
      priority: 'Medium',
      status: presetStatus,
      description: '',
      semester: state.profile.activeSemester,
    });
    setModalOpen(true);
  };

  const openEdit = (item: AssignmentItem) => {
    setFormError('');
    setForm({
      id: item.id,
      title: item.title,
      courseId: item.courseId ?? '',
      courseCode: item.courseCode,
      courseName: item.courseName,
      deadline: item.deadline.slice(0, 16),
      priority: item.priority,
      status: item.status,
      description: item.description,
      semester: item.semester,
    });
    setModalOpen(true);
  };

  const handleSelectCourse = (courseId: string) => {
    const found = allCourses.find((c) => c.id === courseId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        courseId: found.id,
        courseCode: found.code,
        courseName: found.name,
      }));
    } else {
      setForm((prev) => ({ ...prev, courseId: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Judul tugas wajib diisi.');
      return;
    }
    if (!form.courseName.trim()) {
      setFormError('Pilih atau tulis nama mata kuliah.');
      return;
    }
    if (!form.deadline) {
      setFormError('Deadline tugas wajib ditentukan.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      courseId: form.courseId || undefined,
      courseCode: form.courseCode.trim() || 'MK',
      courseName: form.courseName.trim(),
      deadline: form.deadline,
      priority: form.priority,
      status: form.status,
      description: form.description.trim(),
      semester: form.semester,
    };

    if (form.id) {
      updateAssignment(form.id, payload);
    } else {
      addAssignment(payload);
    }
    setModalOpen(false);
  };

  const renderTaskCard = (task: AssignmentItem) => {
    const { urgency, label } = getDeadlineUrgency(task, state.profile.reminderLeadHours);
    const urgencyClass =
      urgency === 'completed'
        ? 'bg-[#DCF8EC] text-[#147A57]'
        : urgency === 'overdue'
        ? 'bg-[#D93860] text-white'
        : urgency === 'urgent'
        ? 'bg-[#FFE0E8] text-[#C2224B]'
        : urgency === 'soon'
        ? 'bg-[#FFE7CF] text-[#B85410]'
        : 'bg-[#F3EEFF] text-[#5D3FE0]';

    return (
      <article
        key={task.id}
        className={`rounded-2xl bg-white p-4 border shadow-2xs transition hover:shadow-md space-y-3 ${
          urgency === 'overdue' || urgency === 'urgent'
            ? 'border-[#FFB5C8]'
            : 'border-[#ECE5F9]'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#F4F0FF] text-[#6441EC]">
              {task.courseCode}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                PRIORITY_STYLES[task.priority]
              }`}
            >
              {task.priority}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => openEdit(task)}
              className="p-1.5 rounded-lg text-[#787194] hover:bg-[#F4F0FF] hover:text-[#6441EC] transition cursor-pointer"
              aria-label={`Edit ${task.title}`}
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => deleteAssignment(task.id)}
              className="p-1.5 rounded-lg text-[#787194] hover:bg-[#FFF0F3] hover:text-[#C82850] transition cursor-pointer"
              aria-label={`Hapus ${task.title}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div>
          <h3
            className={`text-sm font-bold leading-snug ${
              task.status === 'Completed'
                ? 'line-through text-[#8D86A6]'
                : 'text-[#211D33]'
            }`}
          >
            {task.title}
          </h3>
          <p className="text-[11px] font-semibold text-[#787194] mt-0.5">{task.courseName}</p>
          {task.description && (
            <p className="text-xs text-[#6E6887] mt-1.5 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F3EFFB]">
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full ${urgencyClass}`}
            title={formatIndonesianDate(task.deadline, true)}
          >
            <Clock className="w-3 h-3" />
            {label}
          </span>

          <select
            value={task.status}
            onChange={(e) =>
              updateAssignment(task.id, { status: e.target.value as AssignmentStatus })
            }
            aria-label={`Ubah status ${task.title}`}
            className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-[#FAF7F2] border border-[#E7E0F3] text-[#433D5E] focus:outline-none cursor-pointer"
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* ==================== HEADER ==================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C65E18] bg-[#FFEBD9] px-3 py-1 rounded-full">
            <BellRing className="w-3.5 h-3.5" />
            Assignment Tracker &amp; Pengingat Deadline
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] mt-2">
            Assignments
          </h1>
          <p className="text-sm text-[#6E6887] mt-0.5">
            Pantau seluruh tugas, prioritas, status pengerjaan, dan tenggat waktu mendesak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-2xl bg-white p-1 border border-[#E4DCF7]">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-[#7C5CFA] text-white'
                  : 'text-[#6E6887] hover:text-[#211D33]'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#7C5CFA] text-white'
                  : 'text-[#6E6887] hover:text-[#211D33]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>

          <button
            type="button"
            onClick={() => openAdd('To Do')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#211D33] text-white text-xs font-bold shadow-sm hover:bg-[#352E52] transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Tugas
          </button>
        </div>
      </div>

      {/* ==================== URGENT DEADLINE REMINDER BANNER ==================== */}
      {urgentAlerts.length > 0 && (
        <section className="rounded-3xl bg-gradient-to-r from-[#FFF0F4] via-[#FFF4E9] to-[#FFF9EE] border border-[#FFD1C2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#FFE0D1] text-[#C85012] flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-sm font-extrabold text-[#9A3A0A]">
                Pengingat Deadline: {urgentAlerts.length} tugas mendekati tenggat (&le;{' '}
                {state.profile.reminderLeadHours} jam)
              </h2>
              <p className="text-xs text-[#8D553A] mt-0.5">
                Terdekat:{' '}
                <span className="font-bold text-[#211D33]">{urgentAlerts[0].title}</span> (
                {urgentAlerts[0].courseName} —{' '}
                {formatIndonesianDate(urgentAlerts[0].deadline, true)})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateAssignment(urgentAlerts[0].id, { status: 'Completed' })}
            className="px-4 py-2 rounded-xl bg-white text-[#157A58] border border-[#BDEED9] text-xs font-bold hover:bg-[#EBFBF4] transition shrink-0 cursor-pointer"
          >
            Tandai Terdekat Selesai
          </button>
        </section>
      )}

      {/* ==================== FILTERS ==================== */}
      <div className="pastel-card rounded-3xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#938DA9] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul tugas, mata kuliah, atau deskripsi..."
            className="w-full pl-10 pr-4 py-2 rounded-2xl bg-[#FAF7F2] border border-[#EAE2F7] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/35"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AssignmentStatus)}
            aria-label="Filter status tugas"
            className="px-3 py-2 rounded-2xl bg-[#F5F1FF] text-xs font-bold text-[#524B6C] focus:outline-none"
          >
            <option value="ALL">Semua Status</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | AssignmentPriority)}
            aria-label="Filter prioritas tugas"
            className="px-3 py-2 rounded-2xl bg-[#FFF3E8] text-xs font-bold text-[#9C4911] focus:outline-none"
          >
            <option value="ALL">Semua Prioritas</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* ==================== BOARD / LIST CONTENT ==================== */}
      {filtered.length === 0 ? (
        <section className="pastel-card rounded-3xl py-14 px-6 flex flex-col items-center text-center">
          <EmptyStateIllustration className="w-32 h-28" />
          <h3 className="font-display text-lg font-bold text-[#211D33] mt-2">
            Belum ada tugas yang ditampilkan
          </h3>
          <p className="text-xs text-[#787194] mt-1 max-w-sm">
            Tambahkan tugas kuliah, kuis, proyek praktikum, atau ubah filter pencarian di atas.
          </p>
          <button
            type="button"
            onClick={() => openAdd('To Do')}
            className="mt-4 px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] transition cursor-pointer"
          >
            + Tambah Tugas Baru
          </button>
        </section>
      ) : viewMode === 'board' ? (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {STATUS_COLUMNS.map((col) => {
            const colItems = filtered.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className={`rounded-3xl p-4 border border-[#ECE4FA] ${col.bg} flex flex-col gap-3 min-h-[280px]`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                    <h2 className="font-display text-sm font-extrabold text-[#211D33]">
                      {col.label}
                    </h2>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-[#5B5476]">
                      {colItems.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAdd(col.id)}
                    className="p-1.5 rounded-xl bg-white/80 text-[#5B5476] hover:bg-white hover:text-[#6441EC] transition cursor-pointer"
                    title={`Tambah ke ${col.label}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {colItems.length === 0 ? (
                  <div className="flex-1 rounded-2xl border border-dashed border-[#DDD3F3] flex items-center justify-center p-6 text-center text-xs text-[#8D86A6]">
                    Belum ada tugas di kolom {col.label}
                  </div>
                ) : (
                  <div className="space-y-3">{colItems.map(renderTaskCard)}</div>
                )}
              </div>
            );
          })}
        </section>
      ) : (
        <section className="pastel-card rounded-3xl divide-y divide-[#F1ECF9] overflow-hidden">
          {filtered.map((task) => {
            const { urgency, label } = getDeadlineUrgency(task, state.profile.reminderLeadHours);
            const isDone = task.status === 'Completed';
            return (
              <div
                key={task.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8FE] transition"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateAssignment(task.id, { status: isDone ? 'To Do' : 'Completed' })
                    }
                    className={`mt-0.5 shrink-0 cursor-pointer transition ${
                      isDone ? 'text-[#25B383]' : 'text-[#A69FC2] hover:text-[#25B383]'
                    }`}
                    aria-label={`Toggle selesai ${task.title}`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-extrabold text-[#6441EC]">
                        {task.courseCode}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          PRIORITY_STYLES[task.priority]
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="text-[10px] font-semibold text-[#787194]">
                        • {task.courseName}
                      </span>
                    </div>
                    <p
                      className={`text-sm font-bold mt-0.5 ${
                        isDone ? 'line-through text-[#8D86A6]' : 'text-[#211D33]'
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-[#787194] mt-0.5 line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      urgency === 'overdue' || urgency === 'urgent'
                        ? 'bg-[#FFE0E8] text-[#C2224B]'
                        : urgency === 'completed'
                        ? 'bg-[#DCF8EC] text-[#147A57]'
                        : 'bg-[#F3EEFF] text-[#5D3FE0]'
                    }`}
                  >
                    {label} • {formatIndonesianDate(task.deadline)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEdit(task)}
                    className="p-2 rounded-xl bg-[#F4F0FF] text-[#6441EC] hover:bg-[#E7DFFF] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAssignment(task.id)}
                    className="p-2 rounded-xl bg-[#FFF0F3] text-[#C82850] hover:bg-[#FFE0E8] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* ==================== ADD / EDIT ASSIGNMENT MODAL ==================== */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Tugas' : 'Tambah Tugas Baru'}
        subtitle="Hubungkan tugas dengan mata kuliah ITS, atur prioritas, dan pengingat deadline."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-2xl bg-[#FFF0F3] border border-[#FFC0D2] px-4 py-2.5 text-xs font-semibold text-[#B52148]">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Judul Tugas *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Contoh: Laporan Analisis Regresi Berganda"
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Pilih Mata Kuliah (Kurikulum S1 Sains Data ITS)
            </label>
            <select
              value={form.courseId}
              onChange={(e) => handleSelectCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            >
              <option value="">-- Pilih MK resmi ITS atau tulis manual di bawah --</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <optgroup key={sem} label={`Semester ${sem}`}>
                  {allCourses
                    .filter((c) => c.recommendedSemester === sem)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Nama Mata Kuliah *
              </label>
              <input
                type="text"
                required
                value={form.courseName}
                onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                placeholder="Pemodelan Statistika"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Kode MK</label>
              <input
                type="text"
                value={form.courseCode}
                onChange={(e) => setForm({ ...form, courseCode: e.target.value })}
                placeholder="SD234306"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Deadline *
              </label>
              <input
                type="datetime-local"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-3 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Prioritas
              </label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as AssignmentPriority })
                }
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as AssignmentStatus })
                }
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
              Deskripsi Tugas
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Detail instruksi, format pengumpulan, atau checklist pengerjaan..."
              className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#EFEAF9]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2.5 rounded-2xl bg-[#F4F0FA] text-[#524B6C] text-xs font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold hover:bg-[#6441EC] cursor-pointer"
            >
              {form.id ? 'Simpan Perubahan' : 'Tambahkan Tugas'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
