import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import {
  LayoutDashboard,
  FileEdit,
  ShieldCheck,
  Users,
  Briefcase,
  MessageSquare,
  FileSignature,
  Receipt,
  Star,
  Image,
  BarChart3,
  Settings,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Button, Input, Textarea, StatusBadge, Badge, Alert } from '../../components/ui';
import { InvoiceModal } from '../../components/dashboard/SharedComponents';
import { AdminContentManagement, AdminMediaLibrary } from './AdminContentViews';
import api from '../../api/client';
import { formatIDR, formatDate, formatDateTime } from '../../utils/format';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/content', label: 'Content Management', icon: FileEdit },
  { to: '/admin/lawyers', label: 'Lawyer Management', icon: ShieldCheck },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/services', label: 'Service Management', icon: Briefcase },
  { to: '/admin/consultations', label: 'Consultations', icon: MessageSquare },
  { to: '/admin/bookings', label: 'Bookings', icon: FileSignature },
  { to: '/admin/transactions', label: 'Transactions', icon: Receipt },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/media', label: 'Media Library', icon: Image },
  { to: '/admin/reports', label: 'Reports & Audit Logs', icon: BarChart3 },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
];

function AdminDashboardHome() {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setData(r.data)).catch(() => {});
  }, []);

  if (!data) return <p className="text-sm text-[#747B77]">Memuat ringkasan platform...</p>;
  const s = data.stats;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Pengguna (Customer)', value: s.totalUsers },
          { label: 'Total Pengacara', value: s.totalLawyers },
          { label: 'Menunggu Verifikasi', value: s.pendingVerifications },
          { label: 'Total Konsultasi', value: s.totalConsultations },
          { label: 'Konsultasi Aktif', value: s.activeConsultations },
          { label: 'Total Pemesanan Jasa', value: s.totalBookings },
          { label: 'Total Transaksi Lunas', value: formatIDR(s.revenueTotal) },
          { label: 'Pendapatan Fee Platform', value: formatIDR(s.platformFeeTotal) },
        ].map((m) => (
          <div key={m.label} className="rounded-sm border border-[#E5E5DF] bg-white p-5">
            <p className="text-xs text-[#747B77]">{m.label}</p>
            <p className="mt-2 font-serif-heading text-2xl font-semibold text-[#183B36]">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-[#E5E5DF] bg-white p-5">
          <h2 className="font-serif-heading text-lg font-semibold">Transaksi Terbaru</h2>
          <div className="mt-4 divide-y divide-[#E5E5DF] text-xs">
            {(data.recentTransactions || []).map((t) => (
              <div key={t._id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-semibold">{t.transactionCode} — {t.customer?.name}</p>
                  <p className="text-[#747B77]">{t.serviceName} · {formatIDR(t.totalAmount)}</p>
                </div>
                <StatusBadge status={t.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-sm border border-[#E5E5DF] bg-white p-5">
          <h2 className="font-serif-heading text-lg font-semibold">Audit Aktivitas Admin Terbaru</h2>
          <div className="mt-4 divide-y divide-[#E5E5DF] text-xs">
            {(data.recentActivities || []).length === 0 ? (
              <p className="text-[#747B77]">Belum ada aktivitas tercatat.</p>
            ) : (
              data.recentActivities.map((a) => (
                <div key={a._id} className="py-2.5">
                  <p className="font-semibold text-[#252B29]">
                    {a.action} <span className="font-normal text-[#747B77]">({a.targetType})</span>
                  </p>
                  <p className="text-[11px] text-[#747B77]">
                    {a.admin?.name} · {formatDateTime(a.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminLawyersView() {
  const [lawyers, setLawyers] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = () => api.get('/admin/lawyers').then((r) => setLawyers(r.data.lawyers || [])).catch(() => {});
  useEffect(load, []);

  const verify = async (id, verificationStatus) => {
    let adminNotes = '';
    if (verificationStatus === 'rejected') {
      adminNotes = prompt('Catatan penolakan untuk pengacara:') || '';
    }
    await api.patch(`/admin/lawyers/${id}/verify`, {
      verificationStatus,
      adminNotes,
      publish: verificationStatus === 'approved',
    });
    setMsg({ type: 'success', text: `Status verifikasi diperbarui menjadi ${verificationStatus}.` });
    load();
  };

  const toggleFlag = async (id, patch) => {
    try {
      await api.patch(`/admin/lawyers/${id}`, patch);
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal memperbarui pengacara.' });
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-serif-heading text-xl font-semibold">Manajemen & Verifikasi Pengacara</h2>
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}
      <div className="overflow-x-auto rounded-sm border border-[#E5E5DF] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]">
            <tr>
              <th className="px-4 py-3">Pengacara</th>
              <th className="px-4 py-3">Organisasi / Izin</th>
              <th className="px-4 py-3">Verifikasi</th>
              <th className="px-4 py-3">Publikasi / Unggulan</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DF]">
            {lawyers.map((l) => (
              <tr key={l._id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#252B29]">{l.fullName}</p>
                  <p className="text-[#747B77]">{l.practiceLocation} · {formatIDR(l.consultationFee)}</p>
                </td>
                <td className="px-4 py-3">
                  <p>{l.organization}</p>
                  <p className="text-[#747B77]">{l.licenseNumber || '—'} ({l.verifications?.length || 0} dok)</p>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={l.verificationStatus} />
                </td>
                <td className="px-4 py-3 space-x-1.5">
                  <Badge variant={l.isPublished ? 'success' : 'neutral'}>
                    {l.isPublished ? 'Published' : 'Hidden'}
                  </Badge>
                  {l.isFeatured && <Badge variant="gold">Featured</Badge>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {l.verificationStatus !== 'approved' && (
                      <Button size="sm" onClick={() => verify(l._id, 'approved')}>
                        Setujui
                      </Button>
                    )}
                    {l.verificationStatus === 'pending' && (
                      <Button size="sm" variant="danger" onClick={() => verify(l._id, 'rejected')}>
                        Tolak
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleFlag(l._id, { isFeatured: !l.isFeatured })}
                    >
                      {l.isFeatured ? 'Unfeature' : 'Jadikan Unggulan'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleFlag(l._id, { isPublished: !l.isPublished })}
                    >
                      {l.isPublished ? 'Sembunyikan' : 'Publikasikan'}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminUsersView() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const load = () =>
    api
      .get('/admin/users', { params: roleFilter ? { role: roleFilter } : {} })
      .then((r) => setUsers(r.data.users || []))
      .catch(() => {});
  useEffect(load, [roleFilter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif-heading text-xl font-semibold">Manajemen Pengguna</h2>
        <div className="flex gap-2">
          {['', 'customer', 'lawyer', 'admin'].map((r) => (
            <Button
              key={r}
              size="sm"
              variant={roleFilter === r ? 'primary' : 'outline'}
              onClick={() => setRoleFilter(r)}
            >
              {r || 'Semua'}
            </Button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto rounded-sm border border-[#E5E5DF] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DF]">
            {users.map((u) => (
              <tr key={u._id}>
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 uppercase">{u.role}</td>
                <td className="px-4 py-3">
                  <Badge variant={u.isActive ? 'success' : 'danger'}>
                    {u.isActive ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await api.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive });
                      load();
                    }}
                  >
                    {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminServicesView() {
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ name: '', category: '', shortDescription: '', description: '' });
  const load = () =>
    api.get('/services', { params: { includeInactive: 'true' } }).then((r) => setServices(r.data.services || []));
  useEffect(load, []);

  const add = async (e) => {
    e.preventDefault();
    await api.post('/services', form);
    setForm({ name: '', category: '', shortDescription: '', description: '' });
    load();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={add} className="rounded-sm border border-[#E5E5DF] bg-white p-5 space-y-3 lg:col-span-5">
        <h3 className="font-serif-heading text-base font-semibold">Tambah Layanan Hukum</h3>
        <Input label="Nama Layanan" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input label="Kategori" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <Input label="Deskripsi Singkat" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
        <Textarea label="Deskripsi Lengkap" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <Button type="submit" size="sm">Simpan Layanan</Button>
      </form>
      <div className="space-y-3 lg:col-span-7">
        {services.map((s) => (
          <div key={s._id} className="flex items-start justify-between gap-4 rounded-sm border border-[#E5E5DF] bg-white p-4 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="gold">{s.category}</Badge>
                <Badge variant={s.isActive ? 'success' : 'neutral'}>{s.isActive ? 'Aktif' : 'Arsip'}</Badge>
              </div>
              <p className="mt-1 text-sm font-semibold">{s.name}</p>
              <p className="text-[#747B77]">{s.shortDescription}</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await api.put(`/services/${s._id}`, { isActive: !s.isActive });
                load();
              }}
            >
              {s.isActive ? 'Arsipkan' : 'Aktifkan'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminConsultationsView() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/consultations').then((r) => setItems(r.data.consultations || [])).catch(() => {});
  }, []);

  return (
    <div className="overflow-x-auto rounded-sm border border-[#E5E5DF] bg-white">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]">
          <tr>
            <th className="px-4 py-3">Kode</th>
            <th className="px-4 py-3">Klien</th>
            <th className="px-4 py-3">Pengacara</th>
            <th className="px-4 py-3">Jadwal</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E5DF]">
          {items.map((c) => (
            <tr key={c._id}>
              <td className="px-4 py-3 font-mono">{c.consultationCode}</td>
              <td className="px-4 py-3">{c.customer?.name}</td>
              <td className="px-4 py-3">{c.lawyer?.fullName}</td>
              <td className="px-4 py-3">{c.scheduledDate} {c.scheduledTime}</td>
              <td className="px-4 py-3">{formatIDR(c.totalAmount)}</td>
              <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminBookingsView() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/bookings').then((r) => setItems(r.data.bookings || [])).catch(() => {});
  }, []);

  return (
    <div className="overflow-x-auto rounded-sm border border-[#E5E5DF] bg-white">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]">
          <tr>
            <th className="px-4 py-3">Kode</th>
            <th className="px-4 py-3">Judul Kebutuhan</th>
            <th className="px-4 py-3">Klien</th>
            <th className="px-4 py-3">Pengacara</th>
            <th className="px-4 py-3">Nilai Disepakati</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E5DF]">
          {items.map((b) => (
            <tr key={b._id}>
              <td className="px-4 py-3 font-mono">{b.bookingCode}</td>
              <td className="px-4 py-3 font-medium">{b.title}</td>
              <td className="px-4 py-3">{b.customer?.name}</td>
              <td className="px-4 py-3">{b.lawyer?.fullName}</td>
              <td className="px-4 py-3">{b.agreedAmount ? formatIDR(b.agreedAmount) : '—'}</td>
              <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminTransactionsView() {
  const [txs, setTxs] = useState([]);
  const [invoiceId, setInvoiceId] = useState(null);
  const load = () => api.get('/transactions').then((r) => setTxs(r.data.transactions || [])).catch(() => {});
  useEffect(load, []);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-sm border border-[#E5E5DF] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Layanan</th>
              <th className="px-4 py-3">Klien</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DF]">
            {txs.map((t) => (
              <tr key={t._id}>
                <td className="px-4 py-3 font-mono">{t.transactionCode}</td>
                <td className="px-4 py-3">{t.serviceName}</td>
                <td className="px-4 py-3">{t.customer?.name}</td>
                <td className="px-4 py-3 font-semibold">{formatIDR(t.totalAmount)}</td>
                <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                <td className="px-4 py-3 flex gap-1.5">
                  {t.invoice && (
                    <Button size="sm" variant="outline" onClick={() => setInvoiceId(t.invoice._id)}>
                      Invoice
                    </Button>
                  )}
                  {t.status === 'paid' && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={async () => {
                        const reason = prompt('Alasan refund:');
                        if (!reason) return;
                        await api.post(`/transactions/${t._id}/refund`, { reason });
                        load();
                      }}
                    >
                      Refund
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <InvoiceModal invoiceId={invoiceId} open={Boolean(invoiceId)} onClose={() => setInvoiceId(null)} />
    </div>
  );
}

function AdminReviewsView() {
  const [reviews, setReviews] = useState([]);
  const load = () => api.get('/reviews').then((r) => setReviews(r.data.reviews || [])).catch(() => {});
  useEffect(load, []);

  return (
    <div className="space-y-3">
      {reviews.map((r) => (
        <div key={r._id} className="flex items-start justify-between gap-4 rounded-sm border border-[#E5E5DF] bg-white p-4 text-xs">
          <div>
            <p className="font-semibold text-[#252B29]">
              {r.customer?.name} → {r.lawyer?.fullName} ({r.rating}/5)
            </p>
            <p className="mt-1 text-[#747B77]">{r.comment}</p>
            <p className="mt-1 text-[11px] text-[#747B77]">{formatDate(r.createdAt)}</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await api.patch(`/reviews/${r._id}/moderate`, { isVisible: !r.isVisible });
                load();
              }}
            >
              {r.isVisible ? 'Sembunyikan' : 'Tampilkan'}
            </Button>
            <Button
              size="sm"
              variant="gold"
              onClick={async () => {
                await api.post(`/reviews/${r._id}/promote-testimonial`);
                alert('Ulasan dipromosikan menjadi Testimoni Homepage.');
              }}
            >
              Jadikan Testimoni
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminReportsView() {
  const [reports, setReports] = useState(null);
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/admin/reports'), api.get('/admin/logs')])
      .then(([r, l]) => {
        setReports(r.data);
        setLogs(l.data.logs || []);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {reports && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-sm border border-[#E5E5DF] bg-white p-5">
            <h3 className="font-serif-heading text-base font-semibold">Ringkasan Pendapatan per Tipe</h3>
            <div className="mt-3 space-y-2 text-xs">
              {(reports.revenueByType || []).map((r) => (
                <div key={r._id} className="flex justify-between border-b border-[#E5E5DF] pb-2">
                  <span className="uppercase">{r._id} ({r.count} transaksi)</span>
                  <span className="font-semibold">{formatIDR(r.totalAmount)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-sm border border-[#E5E5DF] bg-white p-5">
            <h3 className="font-serif-heading text-base font-semibold">Advokat Rating Tertinggi</h3>
            <div className="mt-3 space-y-2 text-xs">
              {(reports.topLawyers || []).map((l) => (
                <div key={l._id} className="flex justify-between border-b border-[#E5E5DF] pb-2">
                  <span>{l.fullName} ({l.practiceLocation})</span>
                  <span className="font-semibold">{l.ratingAvg?.toFixed(1)} / 5</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-sm border border-[#E5E5DF] bg-white p-5">
        <h3 className="font-serif-heading text-base font-semibold">Audit Log Administrator</h3>
        <div className="mt-3 divide-y divide-[#E5E5DF] text-xs">
          {logs.map((l) => (
            <div key={l._id} className="flex justify-between py-2">
              <span>
                <strong>{l.action}</strong> ({l.targetType}) — {l.admin?.name}
              </span>
              <span className="text-[#747B77]">{formatDateTime(l.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminSettingsView() {
  const [settings, setSettings] = useState(null);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api.get('/cms/settings').then((r) => setSettings(r.data.settings)).catch(() => {});
  }, []);

  if (!settings) return <p className="text-sm text-[#747B77]">Memuat pengaturan...</p>;

  const save = async (e) => {
    e.preventDefault();
    await api.put('/cms/settings', settings);
    setMsg({ type: 'success', text: 'Konfigurasi website berhasil disimpan.' });
  };

  return (
    <form onSubmit={save} className="max-w-3xl space-y-5 rounded-sm border border-[#E5E5DF] bg-white p-6">
      <h2 className="font-serif-heading text-xl font-semibold">Website Settings</h2>
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Nama Website"
          value={settings.siteName || ''}
          onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
        />
        <Input
          label="Platform Fee (%)"
          type="number"
          value={settings.platformFeePercent ?? 5}
          onChange={(e) => setSettings({ ...settings, platformFeePercent: Number(e.target.value) })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Email Kontak"
          value={settings.contactEmail || ''}
          onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
        />
        <Input
          label="Nomor Telepon"
          value={settings.contactPhone || ''}
          onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
        />
      </div>
      <Input
        label="Alamat Kantor"
        value={settings.contactAddress || ''}
        onChange={(e) => setSettings({ ...settings, contactAddress: e.target.value })}
      />
      <Textarea
        label="Kebijakan Pembatalan & Pengembalian Dana"
        value={settings.cancellationPolicy || ''}
        onChange={(e) => setSettings({ ...settings, cancellationPolicy: e.target.value })}
      />

      <div className="space-y-2 border-t border-[#E5E5DF] pt-4">
        <p className="text-xs font-semibold">Jenis Konsultasi Aktif</p>
        <div className="flex flex-wrap gap-4 text-xs">
          {['chat', 'video', 'phone', 'in_person'].map((type) => (
            <label key={type} className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabledConsultationTypes?.[type] !== false}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    enabledConsultationTypes: {
                      ...settings.enabledConsultationTypes,
                      [type]: e.target.checked,
                    },
                  })
                }
                className="accent-[#183B36]"
              />
              {type}
            </label>
          ))}
        </div>
      </div>

      <Button type="submit">Simpan Pengaturan Website</Button>
    </form>
  );
}

export default function AdminCMS() {
  return (
    <DashboardLayout title="Admin CMS & Operasional" roleLabel="Administrator" navItems={NAV}>
      <Routes>
        <Route index element={<AdminDashboardHome />} />
        <Route path="content" element={<AdminContentManagement />} />
        <Route path="lawyers" element={<AdminLawyersView />} />
        <Route path="users" element={<AdminUsersView />} />
        <Route path="services" element={<AdminServicesView />} />
        <Route path="consultations" element={<AdminConsultationsView />} />
        <Route path="bookings" element={<AdminBookingsView />} />
        <Route path="transactions" element={<AdminTransactionsView />} />
        <Route path="reviews" element={<AdminReviewsView />} />
        <Route path="media" element={<AdminMediaLibrary />} />
        <Route path="reports" element={<AdminReportsView />} />
        <Route path="settings" element={<AdminSettingsView />} />
      </Routes>
    </DashboardLayout>
  );
}
