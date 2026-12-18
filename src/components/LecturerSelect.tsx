import React, { useMemo, useState } from 'react';
import { ExternalLink, Search, UserCheck, UserPen, X } from 'lucide-react';
import { ITS_LECTURERS, getLecturerById } from '../data/itsLecturers';

interface LecturerSelectProps {
  lecturerId?: string;
  lecturerName: string;
  onChange: (selection: { lecturerId?: string; lecturerName: string }) => void;
  label?: string;
}

export const LecturerSelect: React.FC<LecturerSelectProps> = ({
  lecturerId,
  lecturerName,
  onChange,
  label = 'Dosen Pengampu (Opsional — Direktori ITS / Manual)',
}) => {
  const [mode, setMode] = useState<'directory' | 'manual'>(
    lecturerId || !lecturerName ? 'directory' : 'manual'
  );
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const selectedLecturer = getLecturerById(lecturerId);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITS_LECTURERS;
    return ITS_LECTURERS.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.lab.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-[#433D5E]">{label}</label>
        <div className="inline-flex rounded-xl bg-[#F3EEFF] p-0.5 text-[11px] font-medium shrink-0">
          <button
            type="button"
            onClick={() => setMode('directory')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
              mode === 'directory'
                ? 'bg-white text-[#5D3FE0] shadow-xs'
                : 'text-[#6E6887] hover:text-[#211D33]'
            }`}
          >
            <UserCheck className="w-3 h-3 shrink-0" />
            Direktori ITS
          </button>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
              mode === 'manual'
                ? 'bg-white text-[#5D3FE0] shadow-xs'
                : 'text-[#6E6887] hover:text-[#211D33]'
            }`}
          >
            <UserPen className="w-3 h-3 shrink-0" />
            Input Manual
          </button>
        </div>
      </div>

      {mode === 'directory' ? (
        <div className="relative">
          {selectedLecturer ? (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F5F1FF] border border-[#D8CBFF]">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#211D33] truncate">
                  {selectedLecturer.name}
                </p>
                <p className="text-[11px] text-[#6E6887] truncate">{selectedLecturer.lab}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <a
                  href={selectedLecturer.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-1.5 rounded-xl text-[#6441EC] hover:bg-white transition"
                  title="Lihat profil resmi di its.ac.id"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onChange({ lecturerId: undefined, lecturerName: '' });
                    setQuery('');
                  }}
                  className="p-1.5 rounded-xl text-[#6E6887] hover:bg-white hover:text-[#D13B66] transition cursor-pointer"
                  title="Hapus pilihan dosen"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="relative">
                <Search className="w-4 h-4 text-[#938DA9] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Cari 38 dosen resmi Departemen Statistika ITS..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm text-[#211D33] placeholder:text-[#9D97B3] focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40 focus:border-[#8E73FF]"
                />
              </div>

              {dropdownOpen && (
                <div className="mt-1.5 max-h-48 overflow-y-auto rounded-2xl bg-white border border-[#E4DCF7] shadow-lg divide-y divide-[#F4EFFB]">
                  {filtered.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-[#6E6887]">
                      Dosen tidak ditemukan di Departemen Statistika ITS. Gunakan tab{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('manual');
                          onChange({ lecturerId: undefined, lecturerName: query });
                        }}
                        className="font-semibold text-[#6441EC] underline cursor-pointer"
                      >
                        Input Manual
                      </button>{' '}
                      untuk dosen luar departemen (misal MKU/Biologi/Fisika).
                    </div>
                  ) : (
                    filtered.map((lect) => (
                      <button
                        key={lect.id}
                        type="button"
                        onClick={() => {
                          onChange({ lecturerId: lect.id, lecturerName: lect.name });
                          setDropdownOpen(false);
                          setQuery('');
                        }}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-[#F6F2FF] transition flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#211D33] truncate">
                            {lect.name}
                          </p>
                          <p className="text-[11px] text-[#7A7492] truncate">{lect.lab}</p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFE9FF] text-[#6441EC] shrink-0">
                          {lect.code}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <input
          type="text"
          value={lecturerName}
          onChange={(e) => onChange({ lecturerId: undefined, lecturerName: e.target.value })}
          placeholder="Ketik nama dosen secara manual (mis. dosen MKU/Fakultas lain)"
          className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#E4DCF7] text-sm text-[#211D33] placeholder:text-[#9D97B3] focus:outline-none focus:ring-2 focus:ring-[#9E85FF]/40 focus:border-[#8E73FF]"
        />
      )}
    </div>
  );
};
