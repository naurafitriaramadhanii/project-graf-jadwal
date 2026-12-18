import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  RotateCcw,
  Save,
  Search,
  Settings as SettingsIcon,
  Users,
} from 'lucide-react';
import { ACADEMIC_YEARS } from '../data/courseOfferings';
import { OFFICIAL_CURRICULUM_LINKS } from '../data/itsCurriculum';
import { ITS_LECTURERS } from '../data/itsLecturers';
import { usePlanner } from '../store/plannerStore';
import type { AcademicYearId } from '../types/planner';
import {
  IPS_SKS_RULES,
  clampIps,
  formatIpsId,
  getMaxSksFromIps,
  getSemesterParity,
} from '../utils/academicLogic';

export const SettingsPage: React.FC = () => {
  const { state, krsStatus, updateProfile, resetToDefault, pushToast } = usePlanner();

  const [name, setName] = useState(state.profile.name);
  const [activeSemester, setActiveSemester] = useState(state.profile.activeSemester);
  const [ipsInput, setIpsInput] = useState(state.profile.previousIps.toFixed(2));
  const [academicYear, setAcademicYear] = useState<AcademicYearId>(state.profile.academicYear);
  const [lecturerQuery, setLecturerQuery] = useState('');

  React.useEffect(() => {
    setName(state.profile.name);
    setActiveSemester(state.profile.activeSemester);
    setIpsInput(state.profile.previousIps.toFixed(2));
    setAcademicYear(state.profile.academicYear);
  }, [state.profile]);

  const parsedIps = useMemo(() => {
    const normalized = ipsInput.replace(',', '.');
    const n = Number.parseFloat(normalized);
    return Number.isNaN(n) ? 0 : clampIps(n);
  }, [ipsInput]);

  const previewMaxSks = getMaxSksFromIps(parsedIps);
  const willExceedLimit = krsStatus.totalSks > previewMaxSks;

  const filteredLecturers = useMemo(() => {
    const q = lecturerQuery.trim().toLowerCase();
    if (!q) return ITS_LECTURERS.slice(0, 12);
    return ITS_LECTURERS.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.lab.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [lecturerQuery]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const safeIps = parsedIps;
    updateProfile({
      name: name.trim() || 'Mahasiswa Sains Data ITS',
      activeSemester,
      previousIps: safeIps,
      academicYear,
    });
    setIpsInput(safeIps.toFixed(2));
    pushToast(
      `Pengaturan disimpan! Batas KRS Anda: ${getMaxSksFromIps(safeIps)} SKS (${academicYear}).`,
      'success'
    );
  };

  return (
    <div className="space-y-6">
      {/* ==================== PAGE HEADER ==================== */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1 rounded-full bg-[#1D4ED8] text-white">
          <SettingsIcon className="w-3.5 h-3.5" />
          Pengaturan Akademik Mahasiswa
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F1F3D] mt-2">
          Settings
        </h1>
        <p className="text-sm text-[#475B7D] mt-0.5">
          Atur nama mahasiswa, semester aktif, IPS semester sebelumnya untuk menentukan batas SKS,
          serta tahun akademik.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ==================== LEFT (7 cols): 4 REQUIRED SETTINGS FIELDS ==================== */}
        <section className="lg:col-span-7 flat-card p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label
                htmlFor="settings-name"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#475B7D] mb-2"
              >
                Nama Mahasiswa
              </label>
              <input
                id="settings-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap Anda"
                className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F0] border-2 border-[#E7E0D2] text-sm font-bold text-[#0F1F3D] focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="settings-semester"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#475B7D] mb-2"
                >
                  Semester Aktif ({getSemesterParity(activeSemester)})
                </label>
                <select
                  id="settings-semester"
                  value={activeSemester}
                  onChange={(e) => {
                    const nextSem = Number(e.target.value);
                    setActiveSemester(nextSem);
                    const nextParity = getSemesterParity(nextSem);
                    const currentYearObj = ACADEMIC_YEARS.find((y) => y.id === academicYear);
                    const yearIsGanjil = currentYearObj?.parity === 'Gasal';
                    if (nextParity === 'Ganjil' && !yearIsGanjil) {
                      setAcademicYear('2026/2027 Gasal');
                    } else if (nextParity === 'Genap' && yearIsGanjil) {
                      setAcademicYear('2025/2026 Genap');
                    }
                  }}
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F0] border-2 border-[#E7E0D2] text-sm font-bold text-[#0F1F3D] focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem} ({getSemesterParity(sem)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-year"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#475B7D] mb-2"
                >
                  Tahun Akademik
                </label>
                <select
                  id="settings-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value as AcademicYearId)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#FAF7F0] border-2 border-[#E7E0D2] text-sm font-bold text-[#0F1F3D] focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
                >
                  {ACADEMIC_YEARS.map((y) => (
                    <option key={y.id} value={y.id}>
                      {y.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* IPS Semester Sebelumnya (BUKAN IPK!) */}
            <div className="rounded-[22px] bg-[#0F1F3D] text-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="settings-ips"
                  className="text-xs font-extrabold uppercase tracking-wider text-[#BFDBFE]"
                >
                  IPS Semester Sebelumnya (0,00 – 4,00)
                </label>
                <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-[#1D4ED8] text-white">
                  Maksimal: {previewMaxSks} SKS
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <input
                  id="settings-ips"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  required
                  value={ipsInput}
                  onChange={(e) => setIpsInput(e.target.value)}
                  className="sm:w-44 px-4 py-3 rounded-2xl bg-white text-[#0F1F3D] font-display text-xl font-extrabold focus:outline-none ring-2 ring-[#60A5FA]"
                />
                <p className="text-xs text-[#BFDBFE]/85 leading-relaxed">
                  Batas SKS dihitung berdasarkan <strong className="text-white">IPS semester lalu</strong>{' '}
                  (bukan IPK). Pratinjau saat ini: IPS{' '}
                  <strong className="text-[#93C5FD]">{formatIpsId(parsedIps)}</strong> → kuota{' '}
                  <strong className="text-[#93C5FD]">{previewMaxSks} SKS</strong>.
                </p>
              </div>

              {willExceedLimit && (
                <div className="rounded-xl bg-[#451319] border border-[#EF4444] px-3.5 py-2.5 text-xs text-[#FECACA] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
                  <span>
                    Perhatian: KRS Anda saat ini berisi {krsStatus.totalSks} SKS. Jika disimpan,
                    tombol Submit KRS akan terkunci hingga Anda mengurangi mata kuliah menjadi ≤{' '}
                    {previewMaxSks} SKS.
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={resetToDefault}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-[#FAF7F0] border border-[#E2DACE] text-[#33496E] text-xs font-bold hover:border-[#0F1F3D] transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Default
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D4ED8] text-white text-xs font-extrabold hover:bg-[#1E40AF] transition cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Pengaturan
              </button>
            </div>
          </form>
        </section>

        {/* ==================== RIGHT (5 cols): IPS SKS TABLE & OFFICIAL ITS REFERENCES ==================== */}
        <div className="lg:col-span-5 space-y-6">
          {/* Aturan Batas SKS (Cream Card) */}
          <section className="flat-card-cream p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold text-[#0F1F3D]">
              Tabel Batas SKS Berdasarkan IPS
            </h2>
            <div className="space-y-2">
              {IPS_SKS_RULES.map((rule) => {
                const isActive = rule.maxSks === previewMaxSks;
                return (
                  <div
                    key={rule.id}
                    className={`rounded-2xl px-4 py-2.5 flex items-center justify-between text-xs font-bold ${
                      isActive
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-white text-[#33496E] border border-[#E9E3D7]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {isActive && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      {rule.label}
                    </span>
                    <span className="font-extrabold">{rule.maxSks} SKS</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Official ITS Links */}
          <section className="flat-card p-5 space-y-3">
            <h2 className="font-display text-base font-extrabold text-[#0F1F3D]">
              Sumber Database Resmi ITS
            </h2>
            <p className="text-xs text-[#5F7396]">
              Data kurikulum, dosen pengampu, dan jadwal paket resmi bersumber dari Departemen
              Statistika FSAD ITS.
            </p>
            <div className="space-y-2">
              {[
                {
                  label: 'Kurikulum 2023–2028 S1 Sains Data ITS',
                  url: OFFICIAL_CURRICULUM_LINKS.curriculumPage,
                },
                {
                  label: 'Daftar Dosen Departemen Statistika ITS',
                  url: OFFICIAL_CURRICULUM_LINKS.lecturerDirectory,
                },
                {
                  label: 'Jadwal Kuliah Resmi Departemen Statistika ITS',
                  url: 'https://www.its.ac.id/statistika/jadwal-kuliah/',
                },
              ].map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#EBF2FF] hover:bg-[#DCE8FF] text-xs font-bold text-[#0F1F3D] transition"
                >
                  <span className="truncate">{item.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#1D4ED8]" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* ==================== READ-ONLY OFFICIAL ITS LECTURER DIRECTORY REFERENCE ==================== */}
      <section className="flat-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#0F1F3D] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1D4ED8]" />
              Referensi Direktori Dosen Departemen Statistika ITS ({ITS_LECTURERS.length} Dosen)
            </h2>
            <p className="text-xs text-[#5F7396] mt-0.5">
              Hanya-baca (read-only). Penugasan dosen per mata kuliah mengikuti jadwal resmi
              departemen.
            </p>
          </div>
          <div className="relative sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#627494] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lecturerQuery}
              onChange={(e) => setLecturerQuery(e.target.value)}
              placeholder="Cari nama dosen atau lab..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-[#FAF7F0] border border-[#E5DFD2] text-xs font-semibold text-[#0F1F3D] focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredLecturers.map((l) => (
            <div
              key={l.id}
              className="rounded-2xl bg-[#FAF7F0] border border-[#E7E0D2] p-3.5 flex items-center gap-3"
            >
              <span className="w-10 h-10 rounded-full bg-[#1D4ED8] text-white font-display text-xs font-extrabold flex items-center justify-center shrink-0">
                {l.code}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#0F1F3D] truncate">{l.name}</p>
                <p className="text-[10px] font-semibold text-[#5F7396] truncate">{l.lab}</p>
              </div>
              <a
                href={l.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-full bg-white text-[#1D4ED8] border border-[#D4E2F7] hover:bg-[#1D4ED8] hover:text-white transition shrink-0"
                title={`Profil ${l.name}`}
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
        {!lecturerQuery && (
          <p className="text-[11px] font-semibold text-[#5F7396] text-center">
            Menampilkan 12 dari {ITS_LECTURERS.length} dosen resmi ITS — ketik di kotak pencarian
            untuk melihat seluruh dosen.
          </p>
        )}
      </section>
    </div>
  );
};
