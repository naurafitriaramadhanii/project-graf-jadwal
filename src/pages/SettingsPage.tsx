import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  RefreshCcw,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { AGAMA_OPTIONS, OFFICIAL_CURRICULUM_LINKS } from '../data/itsCurriculum';
import { validateImportedJson } from '../services/storage';
import { usePlanner } from '../store/plannerStore';
import type { StudentTrackPreference } from '../types/planner';

export const SettingsPage: React.FC = () => {
  const {
    state,
    updateProfile,
    resetToSampleData,
    clearPersonalData,
    replaceAllState,
    pushToast,
  } = usePlanner();

  const [name, setName] = useState(state.profile.name);
  const [nrp, setNrp] = useState(state.profile.nrp);
  const [activeSemester, setActiveSemester] = useState(state.profile.activeSemester);
  const [targetTrack, setTargetTrack] = useState<StudentTrackPreference>(
    state.profile.targetTrack
  );
  const [selectedAgamaId, setSelectedAgamaId] = useState(state.profile.selectedAgamaId);
  const [weeklyStudyGoalHours, setWeeklyStudyGoalHours] = useState(
    state.profile.weeklyStudyGoalHours
  );
  const [reminderLeadHours, setReminderLeadHours] = useState(state.profile.reminderLeadHours);
  const [motto, setMotto] = useState(state.profile.motto);

  const [importError, setImportError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    setName(state.profile.name);
    setNrp(state.profile.nrp);
    setActiveSemester(state.profile.activeSemester);
    setTargetTrack(state.profile.targetTrack);
    setSelectedAgamaId(state.profile.selectedAgamaId);
    setWeeklyStudyGoalHours(state.profile.weeklyStudyGoalHours);
    setReminderLeadHours(state.profile.reminderLeadHours);
    setMotto(state.profile.motto);
  }, [state.profile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Mahasiswa Sains Data ITS',
      nrp: nrp.trim(),
      activeSemester,
      targetTrack,
      selectedAgamaId,
      weeklyStudyGoalHours: Math.max(1, Math.min(80, Number(weeklyStudyGoalHours) || 12)),
      reminderLeadHours: Math.max(6, Math.min(336, Number(reminderLeadHours) || 48)),
      motto: motto.trim(),
    });
    pushToast('Profil & preferensi akademik tersimpan!');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sada-plan-its-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup JSON berhasil diunduh', 'info');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const result = validateImportedJson(content);
      if (!result.ok) {
        setImportError(result.error);
        return;
      }
      replaceAllState(result.state);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* ==================== HEADER ==================== */}
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#594E6E] bg-[#F3ECE0] px-3 py-1 rounded-full">
          <SettingsIcon className="w-3.5 h-3.5" />
          Pengaturan Profil, Kurikulum &amp; Data
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#211D33] mt-2">
          Settings
        </h1>
        <p className="text-sm text-[#6E6887] mt-0.5">
          Sesuaikan profil mahasiswa, semester aktif, jalur pilihan, target belajar, dan pencadangan data personal.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* ==================== PROFILE & PREFERENCES FORM ==================== */}
        <section className="xl:col-span-7 pastel-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-3 mb-5">
            <span className="w-10 h-10 rounded-2xl bg-[#EDE6FF] text-[#6441EC] flex items-center justify-center">
              <User className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#211D33]">
                Profil Mahasiswa &amp; Preferensi
              </h2>
              <p className="text-xs text-[#787194]">
                Fleksibel untuk semua semester (1–8) tanpa perlu login atau akun terpisah.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  Nama Mahasiswa
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap atau panggilan"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  NRP (Opsional)
                </label>
                <input
                  type="text"
                  value={nrp}
                  onChange={(e) => setNrp(e.target.value)}
                  placeholder="500325XXXX"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  Semester Aktif
                </label>
                <select
                  value={activeSemester}
                  onChange={(e) => setActiveSemester(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  Jalur Mata Kuliah Pilihan
                </label>
                <select
                  value={targetTrack}
                  onChange={(e) => setTargetTrack(e.target.value as StudentTrackPreference)}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                >
                  <option value="Belum Dipilih">Belum Dipilih</option>
                  <option value="Data Scientist">Data Scientist</option>
                  <option value="Business Intelligence & Data Analyst">
                    Business Intelligence &amp; Data Analyst
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  MK Agama (Sem 7)
                </label>
                <select
                  value={selectedAgamaId}
                  onChange={(e) => setSelectedAgamaId(e.target.value)}
                  className="w-full h-[42px] px-3 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                >
                  {AGAMA_OPTIONS.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name} ({ag.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  Target Belajar / Minggu (Jam)
                </label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={weeklyStudyGoalHours}
                  onChange={(e) => setWeeklyStudyGoalHours(Number(e.target.value))}
                  className="w-full h-[42px] px-3.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                  Pengingat Deadline
                </label>
                <select
                  value={reminderLeadHours}
                  onChange={(e) => setReminderLeadHours(Number(e.target.value))}
                  className="w-full h-[42px] px-3 rounded-2xl bg-white border border-[#E4DCF7] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
                >
                  <option value={24}>24 Jam (1 Hari)</option>
                  <option value={48}>48 Jam (2 Hari)</option>
                  <option value={72}>72 Jam (3 Hari)</option>
                  <option value={168}>168 Jam (1 Minggu)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433D5E] mb-1.5">
                Motto / Catatan Penyemangat di Dashboard
              </label>
              <input
                type="text"
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                placeholder="Tulis kalimat motivasimu..."
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#7C5CFA] text-white text-xs font-bold shadow-sm hover:bg-[#6441EC] transition cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Pengaturan
              </button>
            </div>
          </form>
        </section>

        {/* ==================== DATA STORAGE, BACKUP & OFFICIAL REFERENCES ==================== */}
        <div className="xl:col-span-5 space-y-6">
          <section className="pastel-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-[#DCF8EC] text-[#147A57] flex items-center justify-center">
                <Database className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-[#211D33]">
                  Penyimpanan &amp; Pemisahan Data
                </h2>
                <p className="text-xs text-[#787194]">
                  Data tersimpan persisten di browser (localStorage) &amp; terpisah dari Master ITS.
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F6FBF9] border border-[#CBEFDC] p-3.5 text-xs text-[#2B5A49] space-y-1.5">
              <p className="font-bold flex items-center gap-1.5 text-[#147A57]">
                <ShieldCheck className="w-4 h-4" /> Arsitektur Data Terpisah
              </p>
              <p>
                • <strong>Data Master Resmi ITS (Read-Only):</strong> 45 MK Inti/Slot (144 SKS), 11
                MK Pilihan (BI &amp; Data Scientist), 6 MK Agama, &amp; 38 Dosen Departemen Statistika.
              </p>
              <p>
                • <strong>Data Personal Anda (Persisten):</strong> Profil, jadwal, penugasan dosen
                manual, tugas, sesi belajar, dan rencana semester.
              </p>
            </div>

            {importError && (
              <div className="rounded-2xl bg-[#FFF0F3] border border-[#FFBCD0] px-4 py-2.5 text-xs font-semibold text-[#B52148]">
                {importError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#F3EEFF] text-[#5D3FE0] text-xs font-bold hover:bg-[#E7DFFF] transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Ekspor Backup JSON
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#EBFBF4] text-[#147A57] text-xs font-bold hover:bg-[#D5F5E7] transition cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Impor Backup JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            <div className="pt-2 border-t border-[#EFEAF8] space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  resetToSampleData();
                  setConfirmClear(false);
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#FAF6EF] text-[#5B5476] border border-[#EAE0D0] text-xs font-bold hover:bg-[#F2E9DB] transition cursor-pointer"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                Pulihkan Initial Sample Data
              </button>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#FFF0F3] text-[#C82850] text-xs font-bold hover:bg-[#FFE0E8] transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Semua Data Personal (Mulai Kosong)
                </button>
              ) : (
                <div className="rounded-2xl bg-[#FFF0F3] border border-[#FFB8CB] p-3.5 space-y-2.5">
                  <p className="text-xs font-bold text-[#9C1D3D]">
                    Yakin hapus seluruh jadwal, tugas, &amp; sesi belajar personal? (Master Kurikulum ITS tetap utuh.)
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        clearPersonalData();
                        setConfirmClear(false);
                      }}
                      className="flex-1 py-2 rounded-xl bg-[#D93860] text-white text-xs font-bold cursor-pointer"
                    >
                      Ya, Bersihkan
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="flex-1 py-2 rounded-xl bg-white text-[#524B6C] text-xs font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Official ITS Links */}
          <section className="pastel-card rounded-3xl p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-base font-extrabold text-[#211D33] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#25B383]" />
              Referensi Resmi S1 Sains Data ITS
            </h2>
            <div className="space-y-2">
              {[
                {
                  label: 'Kurikulum 2023–2028 S1 Sains Data ITS',
                  url: OFFICIAL_CURRICULUM_LINKS.curriculumPage,
                },
                {
                  label: 'Direktori Dosen Departemen Statistika ITS',
                  url: OFFICIAL_CURRICULUM_LINKS.lecturerDirectory,
                },
                {
                  label: 'Matriks CPL & Mata Kuliah (PDF)',
                  url: OFFICIAL_CURRICULUM_LINKS.cplMatrixPdf,
                },
                {
                  label: 'Daftar Mata Kuliah Pengayaan ITS 2023 (PDF)',
                  url: OFFICIAL_CURRICULUM_LINKS.pengayaanListPdf,
                },
                {
                  label: 'SOP MBKM Prodi S1 Sains Data (PDF)',
                  url: OFFICIAL_CURRICULUM_LINKS.mbkmSopPdf,
                },
              ].map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#FAF8F4] hover:bg-[#F3EEFF] text-xs font-semibold text-[#433D5E] hover:text-[#5D3FE0] transition"
                >
                  <span className="truncate">{link.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
