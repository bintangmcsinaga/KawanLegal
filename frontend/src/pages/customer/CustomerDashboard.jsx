import { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Briefcase,
  Receipt,
  FolderLock,
  Bell,
  Settings,
  Download,
  Trash2,
  Upload,
  Star,
  CheckCircle2,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Button,
  StatusBadge,
  Badge,
  Modal,
  Input,
  Select,
  Textarea,
  Alert,
  EmptyState,
} from '../../components/ui';
import {
  ConsultationChatModal,
  InvoiceModal,
  AccountSettingsView,
} from '../../components/dashboard/SharedComponents';
import api from '../../api/client';
import { formatIDR, formatDate, formatDateTime, CONSULTATION_TYPE_LABELS } from '../../utils/format';

const NAV = [
  { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/customer/consultations', label: 'Konsultasi Saya', icon: MessageSquare },
  { to: '/customer/bookings', label: 'Pemesanan Pengacara', icon: Briefcase },
  { to: '/customer/transactions', label: 'Riwayat Transaksi', icon: Receipt },
  { to: '/customer/documents', label: 'Dokumen Saya', icon: FolderLock },
  { to: '/customer/notifications', label: 'Notifikasi', icon: Bell },
  { to: '/customer/settings', label: 'Pengaturan Akun', icon: Settings },
];

function CustomerOverview() {
  const [consultations, setConsultations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/consultations'), api.get('/bookings'), api.get('/transactions')])
      .then(([c, b, t]) => {
        setConsultations(c.data.consultations || []);
        setBookings(b.data.bookings || []);
        setTransactions(t.data.transactions || []);
      })
      .catch(() => {});
  }, []);

  const activeConsults = consultations.filter((c) =>
    ['pending_payment', 'waiting_confirmation', 'confirmed', 'in_progress'].includes(c.status)
  );
  const activeBookings = bookings.filter((b) =>
    ['submitted', 'under_review', 'proposal_sent', 'waiting_payment', 'in_progress'].includes(b.status)
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Konsultasi', value: consultations.length },
          { label: 'Konsultasi Aktif', value: activeConsults.length },
          { label: 'Total Pemesanan', value: bookings.length },
          { label: 'Pesanan Aktif', value: activeBookings.length },
        ].map((m) => (
          <div key={m.label} className="rounded-sm border border-[#E5E5DF] bg-white p-5">
            <p className="text-xs text-[#747B77]">{m.label}</p>
            <p className="mt-2 font-serif-heading text-3xl font-semibold text-[#183B36]">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-[#E5E5DF] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-heading text-lg font-semibold">Jadwal Konsultasi Terdekat</h2>
            <Link to="/customer/consultations" className="text-xs font-semibold text-[#183B36] hover:underline">
              Lihat Semua
            </Link>
          </div>
          {activeConsults.length === 0 ? (
            <p className="mt-4 text-sm text-[#747B77]">
              Belum ada jadwal konsultasi aktif.{' '}
              <Link to="/pengacara" className="font-medium text-[#183B36] underline">
                Cari pengacara
              </Link>
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5E5DF]">
              {activeConsults.slice(0, 4).map((c) => (
                <div key={c._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-[#252B29]">{c.subject}</p>
                    <p className="text-xs text-[#747B77]">
                      {c.lawyer?.fullName} · {c.scheduledDate} {c.scheduledTime}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-sm border border-[#E5E5DF] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-heading text-lg font-semibold">Transaksi Terbaru</h2>
            <Link to="/customer/transactions" className="text-xs font-semibold text-[#183B36] hover:underline">
              Lihat Semua
            </Link>
          </div>
          {transactions.length === 0 ? (
            <p className="mt-4 text-sm text-[#747B77]">Belum ada transaksi.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E5E5DF]">
              {transactions.slice(0, 4).map((t) => (
                <div key={t._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-[#252B29]">{t.serviceName}</p>
                    <p className="text-xs text-[#747B77]">
                      {t.transactionCode} · {formatIDR(t.totalAmount)}
                    </p>
                  </div>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CustomerConsultations() {
  const [items, setItems] = useState([]);
  const [chatTarget, setChatTarget] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [msg, setMsg] = useState(null);

  const load = () => {
    api.get('/consultations').then((r) => setItems(r.data.consultations || [])).catch(() => {});
  };
  useEffect(load, []);

  const confirmLocalPayment = async (txId) => {
    setMsg(null);
    try {
      await api.post(`/transactions/${txId}/pay`, {
        paymentMethod: 'bank_transfer',
        idempotencyKey: `pay-${txId}-${Date.now()}`,
      });
      setMsg({ type: 'success', text: 'Pembayaran berhasil dikonfirmasi. Menunggu konfirmasi pengacara.' });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal memproses pembayaran.' });
    }
  };

  const cancelConsult = async (id) => {
    if (!confirm('Batalkan konsultasi ini?')) return;
    await api.patch(`/consultations/${id}/status`, { status: 'cancelled', reason: 'Dibatalkan oleh klien' });
    load();
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', {
        referenceType: 'consultation',
        referenceId: reviewTarget._id,
        ...reviewForm,
      });
      setReviewTarget(null);
      setReviewForm({ rating: 5, comment: '' });
      setMsg({ type: 'success', text: 'Terima kasih! Ulasan terverifikasi Anda telah diterbitkan.' });
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal mengirim ulasan.' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif-heading text-xl font-semibold">Konsultasi Saya</h2>
        <Link to="/pengacara">
          <Button size="sm">Ajukan Konsultasi Baru</Button>
        </Link>
      </div>
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}

      {items.length === 0 ? (
        <EmptyState
          title="Belum ada konsultasi"
          description="Pilih advokat terverifikasi untuk memulai konsultasi hukum."
          action={
            <Link to="/pengacara">
              <Button>Cari Pengacara</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((c) => (
            <div key={c._id} className="rounded-sm border border-[#E5E5DF] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-[#747B77]">{c.consultationCode}</span>
                    <StatusBadge status={c.status} />
                    <Badge variant="neutral">{CONSULTATION_TYPE_LABELS[c.consultationType]}</Badge>
                  </div>
                  <h3 className="mt-1.5 font-serif-heading text-lg font-semibold text-[#252B29]">
                    {c.subject}
                  </h3>
                  <p className="text-xs text-[#747B77]">
                    Advokat: <strong className="text-[#252B29]">{c.lawyer?.fullName}</strong> · Jadwal:{' '}
                    {c.scheduledDate} pukul {c.scheduledTime} WIB · Total: {formatIDR(c.totalAmount)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.status === 'pending_payment' && c.transaction && (
                    <Button size="sm" onClick={() => confirmLocalPayment(c.transaction._id)}>
                      Konfirmasi Pembayaran
                    </Button>
                  )}
                  {['waiting_confirmation', 'confirmed', 'in_progress', 'completed'].includes(c.status) && (
                    <Button size="sm" variant="secondary" onClick={() => setChatTarget(c)}>
                      <MessageSquare className="h-3.5 w-3.5" /> Ruang Konsultasi
                    </Button>
                  )}
                  {c.status === 'completed' && (
                    <Button size="sm" variant="gold" onClick={() => setReviewTarget(c)}>
                      <Star className="h-3.5 w-3.5" /> Beri Ulasan
                    </Button>
                  )}
                  {['pending_payment', 'waiting_confirmation'].includes(c.status) && (
                    <Button size="sm" variant="outline" onClick={() => cancelConsult(c._id)}>
                      Batalkan
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConsultationChatModal
        consultation={chatTarget}
        open={Boolean(chatTarget)}
        onClose={() => setChatTarget(null)}
      />

      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Beri Ulasan — ${reviewTarget?.lawyer?.fullName || ''}`}
      >
        <form onSubmit={submitReview} className="space-y-4">
          <Select
            label="Rating (1–5)"
            value={reviewForm.rating}
            onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} Bintang
              </option>
            ))}
          </Select>
          <Textarea
            label="Ulasan Anda"
            required
            placeholder="Bagikan pengalaman layanan hukum yang Anda terima..."
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReviewTarget(null)}>
              Batal
            </Button>
            <Button type="submit">Kirim Ulasan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = () => {
    api.get('/bookings').then((r) => setBookings(r.data.bookings || [])).catch(() => {});
  };
  useEffect(load, []);

  const respondProposal = async (bookingId, proposalId, action) => {
    setMsg(null);
    let feedback = '';
    if (action === 'negotiate') {
      feedback = prompt('Masukkan catatan negosiasi untuk pengacara:') || '';
    }
    try {
      await api.patch(`/bookings/${bookingId}/proposals/${proposalId}/respond`, { action, feedback });
      setMsg({
        type: 'success',
        text:
          action === 'accept'
            ? 'Penawaran disetujui! Silakan konfirmasi pembayaran DP untuk memulai pekerjaan.'
            : 'Respon penawaran telah dikirim.',
      });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal merespon penawaran.' });
    }
  };

  const confirmPay = async (txId) => {
    setMsg(null);
    try {
      await api.post(`/transactions/${txId}/pay`, { paymentMethod: 'bank_transfer' });
      setMsg({ type: 'success', text: 'Pembayaran DP dikonfirmasi. Layanan hukum kini berjalan.' });
      load();
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal memproses pembayaran.' });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif-heading text-xl font-semibold">Pemesanan Jasa Pengacara</h2>
        <Link to="/pengacara">
          <Button size="sm">Pesan Jasa Baru</Button>
        </Link>
      </div>
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}

      {bookings.length === 0 ? (
        <EmptyState
          title="Belum ada pemesanan jasa"
          description="Pilih pengacara dan kirim uraian perkara untuk menerima penawaran tertulis."
        />
      ) : (
        <div className="space-y-5">
          {bookings.map((b) => {
            const latestProposal = b.proposals?.[0];
            return (
              <div key={b._id} className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#747B77]">{b.bookingCode}</span>
                      <StatusBadge status={b.status} />
                      <Badge variant="neutral">{b.serviceCategory}</Badge>
                    </div>
                    <h3 className="mt-1.5 font-serif-heading text-lg font-semibold text-[#252B29]">
                      {b.title}
                    </h3>
                    <p className="text-xs text-[#747B77]">
                      Advokat: <strong className="text-[#252B29]">{b.lawyer?.fullName}</strong>
                    </p>
                  </div>
                  {b.status === 'waiting_payment' && b.transaction && (
                    <Button size="sm" onClick={() => confirmPay(b.transaction._id)}>
                      Konfirmasi Pembayaran ({formatIDR(b.transaction.totalAmount)})
                    </Button>
                  )}
                </div>

                <p className="text-sm text-[#747B77]">{b.caseDescription}</p>

                {/* Proposal Box */}
                {latestProposal && (
                  <div className="rounded-sm border border-[#C6A46A]/50 bg-[#F7F6F2] p-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                        Penawaran Pengacara
                      </span>
                      <Badge variant="gold">
                        Total: {formatIDR(latestProposal.totalFee)} · DP: {formatIDR(latestProposal.dpFee)}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#252B29]">
                      <strong>Ruang Lingkup:</strong> {latestProposal.scopeOfWork}
                    </p>
                    <p className="text-xs text-[#747B77]">
                      <strong>Estimasi Timeline:</strong> {latestProposal.estimatedTimeline}
                    </p>
                    {latestProposal.status === 'sent' && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button
                          size="sm"
                          onClick={() => respondProposal(b._id, latestProposal._id, 'accept')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Setujui Penawaran
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => respondProposal(b._id, latestProposal._id, 'negotiate')}
                        >
                          Negosiasi
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => respondProposal(b._id, latestProposal._id, 'reject')}
                        >
                          Tolak
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Progress Timeline */}
                {b.progressUpdates?.length > 0 && (
                  <div className="border-t border-[#E5E5DF] pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                      Progres Pekerjaan
                    </p>
                    <ul className="mt-2.5 space-y-2">
                      {b.progressUpdates.map((p) => (
                        <li key={p._id} className="border-l-2 border-[#367B58] pl-3 text-xs">
                          <p className="font-semibold text-[#252B29]">{p.title}</p>
                          <p className="text-[#747B77]">{p.description}</p>
                          <p className="text-[10px] text-[#747B77]">{formatDateTime(p.createdAt)}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CustomerTransactions() {
  const [txs, setTxs] = useState([]);
  const [invoiceId, setInvoiceId] = useState(null);

  useEffect(() => {
    api.get('/transactions').then((r) => setTxs(r.data.transactions || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h2 className="font-serif-heading text-xl font-semibold">Riwayat Transaksi & Invoice</h2>
      <div className="overflow-x-auto rounded-sm border border-[#E5E5DF] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]">
            <tr>
              <th className="px-4 py-3">ID Transaksi</th>
              <th className="px-4 py-3">Layanan</th>
              <th className="px-4 py-3">Advokat</th>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Invoice</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DF]">
            {txs.map((t) => (
              <tr key={t._id}>
                <td className="px-4 py-3 font-mono">{t.transactionCode}</td>
                <td className="px-4 py-3 font-medium text-[#252B29]">{t.serviceName}</td>
                <td className="px-4 py-3">{t.lawyer?.fullName}</td>
                <td className="px-4 py-3">{formatDate(t.createdAt)}</td>
                <td className="px-4 py-3 font-semibold">{formatIDR(t.totalAmount)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={t.status} />
                </td>
                <td className="px-4 py-3">
                  {t.invoice && (
                    <Button size="sm" variant="outline" onClick={() => setInvoiceId(t.invoice._id)}>
                      Lihat Invoice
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

function CustomerDocuments() {
  const [docs, setDocs] = useState([]);
  const [file, setFile] = useState(null);
  const [label, setLabel] = useState('Dokumen Pendukung');
  const [uploading, setUploading] = useState(false);

  const load = () => api.get('/documents').then((r) => setDocs(r.data.documents || [])).catch(() => {});
  useEffect(load, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('categoryLabel', label);
    fd.append('contextType', 'general');
    try {
      await api.post('/documents/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setFile(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengunggah dokumen.');
    } finally {
      setUploading(false);
    }
  };

  const openSigned = async (id) => {
    const { data } = await api.get(`/documents/${id}/signed-url`);
    window.open(data.url, '_blank', 'noopener');
  };

  const removeDoc = async (id) => {
    if (!confirm('Hapus dokumen ini?')) return;
    await api.delete(`/documents/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleUpload} className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
        <h2 className="font-serif-heading text-lg font-semibold">Unggah Dokumen Privat</h2>
        <p className="text-xs text-[#747B77]">
          Dokumen disimpan pada penyimpanan privat dan hanya dapat diunduh melalui tautan bertanda tangan oleh pihak yang berwenang.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Label Dokumen" value={label} onChange={(e) => setLabel(e.target.value)} />
          <div className="space-y-1.5">
            <label className="block text-xs font-medium">Pilih File (PDF, DOC, JPG, PNG — maks 10MB)</label>
            <input
              type="file"
              required
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-sm border border-[#E5E5DF] bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>
        <Button type="submit" disabled={uploading || !file}>
          <Upload className="h-4 w-4" /> {uploading ? 'Mengunggah...' : 'Unggah Dokumen'}
        </Button>
      </form>

      <div className="rounded-sm border border-[#E5E5DF] bg-white divide-y divide-[#E5E5DF]">
        {docs.length === 0 ? (
          <p className="p-6 text-sm text-[#747B77]">Belum ada dokumen tersimpan.</p>
        ) : (
          docs.map((d) => (
            <div key={d._id} className="flex items-center justify-between gap-4 p-4 text-xs">
              <div>
                <p className="font-semibold text-[#252B29]">{d.originalName}</p>
                <p className="text-[#747B77]">
                  {d.categoryLabel} · {(d.sizeBytes / 1024).toFixed(1)} KB · {formatDate(d.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openSigned(d._id)}>
                  <Download className="h-3.5 w-3.5" /> Unduh
                </Button>
                <Button size="sm" variant="ghost" onClick={() => removeDoc(d._id)}>
                  <Trash2 className="h-3.5 w-3.5 text-[#B94B45]" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CustomerNotifications() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/notifications').then((r) => setItems(r.data.notifications || [])).catch(() => {});
  useEffect(load, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif-heading text-xl font-semibold">Notifikasi</h2>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            await api.patch('/notifications/read-all');
            load();
          }}
        >
          Tandai Semua Dibaca
        </Button>
      </div>
      <div className="divide-y divide-[#E5E5DF] rounded-sm border border-[#E5E5DF] bg-white">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[#747B77]">Tidak ada notifikasi.</p>
        ) : (
          items.map((n) => (
            <div key={n._id} className={`p-4 ${n.isRead ? 'bg-white' : 'bg-[#F7F6F2]'}`}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#252B29]">{n.title}</p>
                <span className="text-[11px] text-[#747B77]">{formatDateTime(n.createdAt)}</span>
              </div>
              <p className="mt-1 text-xs text-[#747B77]">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  return (
    <DashboardLayout title="Dashboard Klien" roleLabel="Customer" navItems={NAV}>
      <Routes>
        <Route index element={<CustomerOverview />} />
        <Route path="consultations" element={<CustomerConsultations />} />
        <Route path="bookings" element={<CustomerBookings />} />
        <Route path="transactions" element={<CustomerTransactions />} />
        <Route path="documents" element={<CustomerDocuments />} />
        <Route path="notifications" element={<CustomerNotifications />} />
        <Route path="settings" element={<AccountSettingsView />} />
      </Routes>
    </DashboardLayout>
  );
}
