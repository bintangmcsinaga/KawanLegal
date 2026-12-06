import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Briefcase,
  CalendarClock,
  MessageSquare,
  FileSignature,
  Users,
  Settings,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Button,
  Input,
  Select,
  Textarea,
  StatusBadge,
  Badge,
  Modal,
  Alert,
} from '../../components/ui';
import {
  ConsultationChatModal,
  AccountSettingsView,
} from '../../components/dashboard/SharedComponents';
import api from '../../api/client';
import { formatIDR, formatDate } from '../../utils/format';

const NAV = [
  { to: '/lawyer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/lawyer/profile', label: 'Profil & Verifikasi', icon: UserCheck },
  { to: '/lawyer/portfolio', label: 'Portofolio', icon: Briefcase },
  { to: '/lawyer/schedule', label: 'Jadwal Ketersediaan', icon: CalendarClock },
  { to: '/lawyer/consultations', label: 'Permintaan Konsultasi', icon: MessageSquare },
  { to: '/lawyer/bookings', label: 'Pesanan Layanan', icon: FileSignature },
  { to: '/lawyer/clients', label: 'Riwayat Klien', icon: Users },
  { to: '/lawyer/settings', label: 'Pengaturan Akun', icon: Settings },
];

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function LawyerOverview() {
  const [consultations, setConsultations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [txs, setTxs] = useState([]);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/lawyers/me/profile'),
      api.get('/consultations'),
      api.get('/bookings'),
      api.get('/transactions'),
    ])
      .then(([p, c, b, t]) => {
        setProfile(p.data.lawyer);
        setConsultations(c.data.consultations || []);
        setBookings(b.data.bookings || []);
        setTxs(t.data.transactions || []);
      })
      .catch(() => {});
  }, []);

  const revenue = txs.filter((t) => t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-6">
      {profile && profile.verificationStatus !== 'approved' && (
        <Alert type="warning">
          Status verifikasi profil Anda saat ini:{' '}
          <strong>{profile.verificationStatus.toUpperCase()}</strong>. Unggah dokumen KTPA dan Berita Acara Sumpah di menu <em>Profil & Verifikasi</em> agar profil dapat dipublikasikan di direktori.
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Konsultasi', value: consultations.length },
          {
            label: 'Menunggu Konfirmasi',
            value: consultations.filter((c) => c.status === 'waiting_confirmation').length,
          },
          { label: 'Pesanan Jasa Masuk', value: bookings.length },
          { label: 'Pendapatan (Lunas)', value: formatIDR(revenue) },
        ].map((m) => (
          <div key={m.label} className="rounded-sm border border-[#E5E5DF] bg-white p-5">
            <p className="text-xs text-[#747B77]">{m.label}</p>
            <p className="mt-2 font-serif-heading text-2xl font-semibold text-[#183B36]">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-sm border border-[#E5E5DF] bg-white p-6">
        <h2 className="font-serif-heading text-lg font-semibold">Jadwal Konsultasi Terdekat</h2>
        {consultations.length === 0 ? (
          <p className="mt-3 text-sm text-[#747B77]">Belum ada konsultasi masuk.</p>
        ) : (
          <div className="mt-4 divide-y divide-[#E5E5DF]">
            {consultations.slice(0, 6).map((c) => (
              <div key={c._id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <p className="font-semibold text-[#252B29]">
                    {c.subject} — {c.customer?.name}
                  </p>
                  <p className="text-[#747B77]">
                    {c.scheduledDate} {c.scheduledTime} WIB
                  </p>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LawyerProfileView() {
  const [lawyer, setLawyer] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [docType, setDocType] = useState('ktpa');
  const [docFile, setDocFile] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = () => {
    Promise.all([api.get('/lawyers/me/profile'), api.get('/lawyers/specializations')])
      .then(([p, s]) => {
        setLawyer(p.data.lawyer);
        setVerifications(p.data.verifications || []);
        setSpecs(s.data.specializations || []);
      })
      .catch(() => {});
  };
  useEffect(load, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      const specIds = (lawyer.specializations || []).map((s) => s._id || s);
      await api.put('/lawyers/me/profile', { ...lawyer, specializations: specIds });
      setMsg({ type: 'success', text: 'Profil profesional berhasil disimpan.' });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal menyimpan profil.' });
    }
  };

  const uploadVerif = async (e) => {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append('document', docFile);
    fd.append('documentType', docType);
    try {
      await api.post('/lawyers/me/verifications', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDocFile(null);
      setMsg({ type: 'success', text: 'Dokumen verifikasi diunggah ke penyimpanan privat.' });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal mengunggah dokumen.' });
    }
  };

  const toggleSpec = (id) => {
    const current = (lawyer.specializations || []).map((s) => s._id || s);
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setLawyer({ ...lawyer, specializations: next });
  };

  if (!lawyer) return <p className="text-sm text-[#747B77]">Memuat profil...</p>;

  const selectedSpecIds = (lawyer.specializations || []).map((s) => s._id || s);

  return (
    <div className="max-w-3xl space-y-6">
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}

      <form onSubmit={saveProfile} className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-heading text-lg font-semibold">Profil Profesional Advokat</h2>
          <StatusBadge status={lawyer.verificationStatus} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama Lengkap"
            value={lawyer.fullName || ''}
            onChange={(e) => setLawyer({ ...lawyer, fullName: e.target.value })}
          />
          <Input
            label="Gelar Profesional"
            value={lawyer.professionalTitle || ''}
            onChange={(e) => setLawyer({ ...lawyer, professionalTitle: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Organisasi Profesi"
            value={lawyer.organization || ''}
            onChange={(e) => setLawyer({ ...lawyer, organization: e.target.value })}
          />
          <Input
            label="Nomor Izin / KTPA"
            value={lawyer.licenseNumber || ''}
            onChange={(e) => setLawyer({ ...lawyer, licenseNumber: e.target.value })}
          />
          <Input
            label="Wilayah Praktik"
            value={lawyer.practiceLocation || ''}
            onChange={(e) => setLawyer({ ...lawyer, practiceLocation: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Pengalaman Praktik (Tahun)"
            type="number"
            value={lawyer.experienceYears || 0}
            onChange={(e) => setLawyer({ ...lawyer, experienceYears: Number(e.target.value) })}
          />
          <Input
            label="Tarif Konsultasi (IDR)"
            type="number"
            value={lawyer.consultationFee || 0}
            onChange={(e) => setLawyer({ ...lawyer, consultationFee: Number(e.target.value) })}
          />
        </div>

        <Textarea
          label="Biografi Profesional"
          rows={4}
          value={lawyer.biography || ''}
          onChange={(e) => setLawyer({ ...lawyer, biography: e.target.value })}
        />

        <div>
          <label className="block text-xs font-medium text-[#252B29] mb-2">Bidang Spesialisasi</label>
          <div className="flex flex-wrap gap-2">
            {specs.map((s) => {
              const active = selectedSpecIds.includes(s._id);
              return (
                <button
                  type="button"
                  key={s._id}
                  onClick={() => toggleSpec(s._id)}
                  className={`rounded-sm border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    active
                      ? 'border-[#183B36] bg-[#183B36] text-white'
                      : 'border-[#E5E5DF] bg-[#F7F6F2] text-[#252B29]'
                  }`}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#252B29] cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(lawyer.isAvailable)}
            onChange={(e) => setLawyer({ ...lawyer, isAvailable: e.target.checked })}
            className="accent-[#183B36]"
          />
          Tersedia menerima permintaan konsultasi baru
        </label>

        <div>
          <Button type="submit">Simpan Profil</Button>
        </div>
      </form>

      {/* Verification Document Upload */}
      <form onSubmit={uploadVerif} className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
        <h2 className="font-serif-heading text-lg font-semibold">Dokumen Verifikasi Profesi (Privat)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Jenis Dokumen" value={docType} onChange={(e) => setDocType(e.target.value)}>
            <option value="ktpa">KTPA (Kartu Tanda Pengenal Advokat)</option>
            <option value="berita_acara_sumpah">Berita Acara Sumpah Pengadilan Tinggi</option>
            <option value="ijazah_sh">Ijazah Sarjana Hukum</option>
            <option value="ktp">KTP</option>
          </Select>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium">File Dokumen (PDF/JPG/PNG)</label>
            <input
              type="file"
              required
              onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              className="w-full rounded-sm border border-[#E5E5DF] px-3 py-2 text-xs"
            />
          </div>
        </div>
        <Button type="submit" variant="secondary" disabled={!docFile}>
          <Upload className="h-4 w-4" /> Unggah Dokumen Verifikasi
        </Button>

        {verifications.length > 0 && (
          <div className="border-t border-[#E5E5DF] pt-4 space-y-2">
            {verifications.map((v) => (
              <div key={v._id} className="flex items-center justify-between text-xs">
                <span>
                  <strong>{v.documentType.toUpperCase()}</strong> — {v.documentName}
                </span>
                <StatusBadge status={v.status} />
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}

function LawyerPortfolioView() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    title: '',
    category: 'Pengalaman Perkara',
    description: '',
    year: new Date().getFullYear(),
    isPublished: true,
  });

  const load = () => {
    api.get('/lawyers/me/profile').then((r) => setItems(r.data.portfolios || [])).catch(() => {});
  };
  useEffect(load, []);

  const addItem = async (e) => {
    e.preventDefault();
    await api.post('/lawyers/me/portfolios', form);
    setForm({
      title: '',
      category: 'Pengalaman Perkara',
      description: '',
      year: new Date().getFullYear(),
      isPublished: true,
    });
    load();
  };

  const removeItem = async (id) => {
    if (!confirm('Hapus item portofolio ini?')) return;
    await api.delete(`/lawyers/me/portfolios/${id}`);
    load();
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form onSubmit={addItem} className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
        <h2 className="font-serif-heading text-lg font-semibold">Tambah Portofolio Profesional</h2>
        <Alert type="info">
          Persyaratan Privasi: Jangan mencantumkan identitas klien, informasi rahasia, atau dokumen perkara tanpa persetujuan sah.
        </Alert>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              label="Judul Portofolio"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <Input
            label="Tahun"
            type="number"
            required
            value={form.year}
            onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
          />
        </div>
        <Select
          label="Kategori"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        >
          {[
            'Pengalaman Perkara',
            'Pendampingan Perusahaan',
            'Litigasi',
            'Non-Litigasi',
            'Seminar & Kegiatan',
            'Publikasi & Artikel',
            'Sertifikasi & Pelatihan',
          ].map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Textarea
          label="Deskripsi Pengalaman"
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <Button type="submit">
          <Plus className="h-4 w-4" /> Tambah Portofolio
        </Button>
      </form>

      <div className="space-y-3">
        {items.map((p) => (
          <div key={p._id} className="flex items-start justify-between gap-4 rounded-sm border border-[#E5E5DF] bg-white p-5">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="gold">{p.category}</Badge>
                <span className="text-xs text-[#747B77]">{p.year}</span>
              </div>
              <h3 className="mt-1.5 font-serif-heading text-base font-semibold">{p.title}</h3>
              <p className="mt-1 text-xs text-[#747B77]">{p.description}</p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => removeItem(p._id)}>
              <Trash2 className="h-4 w-4 text-[#B94B45]" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function LawyerScheduleView() {
  const [schedule, setSchedule] = useState(null);
  const [newOffDate, setNewOffDate] = useState('');
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api.get('/lawyers/me/profile').then((r) => setSchedule(r.data.schedule)).catch(() => {});
  }, []);

  if (!schedule) return <p className="text-sm text-[#747B77]">Memuat jadwal...</p>;

  const updateDay = (dayIdx, field, val) => {
    const existing = schedule.workingDays || [];
    const found = existing.find((d) => d.dayOfWeek === dayIdx);
    let next;
    if (found) {
      next = existing.map((d) => (d.dayOfWeek === dayIdx ? { ...d, [field]: val } : d));
    } else {
      next = [
        ...existing,
        {
          dayOfWeek: dayIdx,
          isActive: true,
          startTime: '09:00',
          endTime: '17:00',
          breakStart: '12:00',
          breakEnd: '13:00',
          [field]: val,
        },
      ];
    }
    setSchedule({ ...schedule, workingDays: next });
  };

  const saveSchedule = async () => {
    await api.put('/lawyers/me/schedule', schedule);
    setMsg({ type: 'success', text: 'Jadwal ketersediaan berhasil disimpan.' });
  };

  return (
    <div className="max-w-3xl space-y-5">
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}
      <div className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-5">
        <h2 className="font-serif-heading text-lg font-semibold">Pengaturan Jadwal & Durasi Sesi</h2>
        <div className="max-w-xs">
          <Select
            label="Durasi per Sesi Konsultasi"
            value={schedule.slotDurationMinutes}
            onChange={(e) =>
              setSchedule({ ...schedule, slotDurationMinutes: Number(e.target.value) })
            }
          >
            <option value={30}>30 Menit</option>
            <option value={45}>45 Menit</option>
            <option value={60}>60 Menit</option>
            <option value={90}>90 Menit</option>
          </Select>
        </div>

        <div className="divide-y divide-[#E5E5DF] border-y border-[#E5E5DF]">
          {DAYS.map((dayName, idx) => {
            const cfg = (schedule.workingDays || []).find((d) => d.dayOfWeek === idx) || {
              dayOfWeek: idx,
              isActive: false,
              startTime: '09:00',
              endTime: '17:00',
            };
            return (
              <div key={dayName} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <label className="flex w-28 items-center gap-2 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(cfg.isActive)}
                    onChange={(e) => updateDay(idx, 'isActive', e.target.checked)}
                    className="accent-[#183B36]"
                  />
                  {dayName}
                </label>
                {cfg.isActive && (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={cfg.startTime}
                      onChange={(e) => updateDay(idx, 'startTime', e.target.value)}
                      className="rounded-sm border border-[#E5E5DF] px-2 py-1"
                    />
                    <span>–</span>
                    <input
                      type="time"
                      value={cfg.endTime}
                      onChange={(e) => updateDay(idx, 'endTime', e.target.value)}
                      className="rounded-sm border border-[#E5E5DF] px-2 py-1"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-medium">Tanggal Tidak Tersedia (Libur/Cuti)</label>
          <div className="flex gap-2 max-w-sm">
            <input
              type="date"
              value={newOffDate}
              onChange={(e) => setNewOffDate(e.target.value)}
              className="flex-1 rounded-sm border border-[#E5E5DF] px-3 py-1.5 text-xs"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (!newOffDate) return;
                const set = new Set([...(schedule.unavailableDates || []), newOffDate]);
                setSchedule({ ...schedule, unavailableDates: [...set] });
                setNewOffDate('');
              }}
            >
              Tambah
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {(schedule.unavailableDates || []).map((d) => (
              <Badge key={d} variant="neutral">
                {d}
                <button
                  onClick={() =>
                    setSchedule({
                      ...schedule,
                      unavailableDates: schedule.unavailableDates.filter((x) => x !== d),
                    })
                  }
                  className="ml-1 text-[#B94B45]"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </div>

        <Button onClick={saveSchedule}>Simpan Jadwal</Button>
      </div>
    </div>
  );
}

function LawyerConsultationsView() {
  const [items, setItems] = useState([]);
  const [chatTarget, setChatTarget] = useState(null);

  const load = () => api.get('/consultations').then((r) => setItems(r.data.consultations || [])).catch(() => {});
  useEffect(load, []);

  const updateStatus = async (id, status) => {
    let reason = '';
    if (status === 'rejected') reason = prompt('Alasan penolakan:') || '';
    await api.patch(`/consultations/${id}/status`, {
      status,
      reason,
      conflictCheckConfirmed: status === 'confirmed' ? true : undefined,
    });
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="font-serif-heading text-xl font-semibold">Permintaan Konsultasi</h2>
      <div className="space-y-4">
        {items.map((c) => (
          <div key={c._id} className="rounded-sm border border-[#E5E5DF] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#747B77]">{c.consultationCode}</span>
                  <StatusBadge status={c.status} />
                </div>
                <h3 className="mt-1 font-serif-heading text-base font-semibold">{c.subject}</h3>
                <p className="text-xs text-[#747B77]">
                  Klien: <strong>{c.customer?.name}</strong> · {c.scheduledDate} {c.scheduledTime} WIB
                </p>
                <p className="mt-2 text-xs text-[#252B29]">{c.chronology}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {c.status === 'waiting_confirmation' && (
                  <>
                    <Button size="sm" onClick={() => updateStatus(c._id, 'confirmed')}>
                      Terima & Konfirmasi
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => updateStatus(c._id, 'rejected')}>
                      Tolak
                    </Button>
                  </>
                )}
                {c.status === 'confirmed' && (
                  <Button size="sm" onClick={() => updateStatus(c._id, 'in_progress')}>
                    Mulai Konsultasi
                  </Button>
                )}
                {['confirmed', 'in_progress'].includes(c.status) && (
                  <Button size="sm" variant="gold" onClick={() => updateStatus(c._id, 'completed')}>
                    Selesaikan
                  </Button>
                )}
                <Button size="sm" variant="secondary" onClick={() => setChatTarget(c)}>
                  <MessageSquare className="h-3.5 w-3.5" /> Chat
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <ConsultationChatModal
        consultation={chatTarget}
        open={Boolean(chatTarget)}
        onClose={() => setChatTarget(null)}
      />
    </div>
  );
}

function LawyerBookingsView() {
  const [bookings, setBookings] = useState([]);
  const [proposalTarget, setProposalTarget] = useState(null);
  const [proposalForm, setProposalForm] = useState({
    scopeOfWork: '',
    deliverables: '',
    estimatedTimeline: '14 hari kerja',
    totalFee: 5000000,
    dpFee: 2500000,
    termsNote: '',
  });
  const [progressTarget, setProgressTarget] = useState(null);
  const [progressForm, setProgressForm] = useState({ title: '', description: '' });

  const load = () => api.get('/bookings').then((r) => setBookings(r.data.bookings || [])).catch(() => {});
  useEffect(load, []);

  const sendProposal = async (e) => {
    e.preventDefault();
    await api.post(`/bookings/${proposalTarget._id}/proposals`, proposalForm);
    setProposalTarget(null);
    load();
  };

  const addProgress = async (e) => {
    e.preventDefault();
    await api.post(`/bookings/${progressTarget._id}/progress`, progressForm);
    setProgressTarget(null);
    setProgressForm({ title: '', description: '' });
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="font-serif-heading text-xl font-semibold">Pesanan Layanan Hukum</h2>
      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b._id} className="rounded-sm border border-[#E5E5DF] bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-[#747B77]">{b.bookingCode}</span>
                  <StatusBadge status={b.status} />
                  <Badge variant="neutral">Urgensi: {b.urgency}</Badge>
                </div>
                <h3 className="mt-1 font-serif-heading text-base font-semibold">{b.title}</h3>
                <p className="text-xs text-[#747B77]">
                  Klien: <strong>{b.customer?.name}</strong>
                  {b.opposingParty ? ` · Pihak Lawan/Terkait: ${b.opposingParty}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['submitted', 'under_review', 'negotiation'].includes(b.status) && (
                  <Button size="sm" onClick={() => setProposalTarget(b)}>
                    Kirim Penawaran
                  </Button>
                )}
                {['in_progress', 'agreement'].includes(b.status) && (
                  <>
                    <Button size="sm" variant="secondary" onClick={() => setProgressTarget(b)}>
                      Update Progres
                    </Button>
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={async () => {
                        await api.patch(`/bookings/${b._id}/status`, { status: 'completed' });
                        load();
                      }}
                    >
                      Tandai Selesai
                    </Button>
                  </>
                )}
              </div>
            </div>
            <p className="text-xs text-[#252B29]">{b.caseDescription}</p>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(proposalTarget)}
        onClose={() => setProposalTarget(null)}
        title={`Kirim Penawaran — ${proposalTarget?.bookingCode || ''}`}
      >
        <form onSubmit={sendProposal} className="space-y-4">
          <Textarea
            label="Ruang Lingkup Pekerjaan"
            required
            value={proposalForm.scopeOfWork}
            onChange={(e) => setProposalForm({ ...proposalForm, scopeOfWork: e.target.value })}
          />
          <Textarea
            label="Hasil Pekerjaan / Deliverables (satu per baris)"
            rows={3}
            value={proposalForm.deliverables}
            onChange={(e) => setProposalForm({ ...proposalForm, deliverables: e.target.value })}
          />
          <Input
            label="Estimasi Timeline"
            required
            value={proposalForm.estimatedTimeline}
            onChange={(e) => setProposalForm({ ...proposalForm, estimatedTimeline: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Total Biaya Jasa (IDR)"
              type="number"
              required
              value={proposalForm.totalFee}
              onChange={(e) => setProposalForm({ ...proposalForm, totalFee: Number(e.target.value) })}
            />
            <Input
              label="Nominal DP (IDR)"
              type="number"
              required
              value={proposalForm.dpFee}
              onChange={(e) => setProposalForm({ ...proposalForm, dpFee: Number(e.target.value) })}
            />
          </div>
          <Textarea
            label="Catatan & Ketentuan"
            rows={2}
            value={proposalForm.termsNote}
            onChange={(e) => setProposalForm({ ...proposalForm, termsNote: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProposalTarget(null)}>
              Batal
            </Button>
            <Button type="submit">Kirim Penawaran</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(progressTarget)}
        onClose={() => setProgressTarget(null)}
        title={`Pembaruan Progres — ${progressTarget?.bookingCode || ''}`}
      >
        <form onSubmit={addProgress} className="space-y-4">
          <Input
            label="Judul Tahapan"
            required
            placeholder="Contoh: Draf revisi kontrak selesai ditelaah"
            value={progressForm.title}
            onChange={(e) => setProgressForm({ ...progressForm, title: e.target.value })}
          />
          <Textarea
            label="Keterangan Progres"
            value={progressForm.description}
            onChange={(e) => setProgressForm({ ...progressForm, description: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setProgressTarget(null)}>
              Batal
            </Button>
            <Button type="submit">Simpan Progres</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function LawyerClientsView() {
  const [consultations, setConsultations] = useState([]);
  useEffect(() => {
    api.get('/consultations').then((r) => setConsultations(r.data.consultations || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="font-serif-heading text-xl font-semibold">Riwayat Klien & Layanan</h2>
      <div className="overflow-x-auto rounded-sm border border-[#E5E5DF] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]">
            <tr>
              <th className="px-4 py-3">Nama Klien</th>
              <th className="px-4 py-3">Subjek</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DF]">
            {consultations.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3 font-medium">{c.customer?.name}</td>
                <td className="px-4 py-3">{c.subject}</td>
                <td className="px-4 py-3">{formatDate(c.createdAt)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={c.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function LawyerDashboard() {
  return (
    <DashboardLayout title="Dashboard Advokat" roleLabel="Lawyer" navItems={NAV}>
      <Routes>
        <Route index element={<LawyerOverview />} />
        <Route path="profile" element={<LawyerProfileView />} />
        <Route path="portfolio" element={<LawyerPortfolioView />} />
        <Route path="schedule" element={<LawyerScheduleView />} />
        <Route path="consultations" element={<LawyerConsultationsView />} />
        <Route path="bookings" element={<LawyerBookingsView />} />
        <Route path="clients" element={<LawyerClientsView />} />
        <Route path="settings" element={<AccountSettingsView />} />
      </Routes>
    </DashboardLayout>
  );
}
