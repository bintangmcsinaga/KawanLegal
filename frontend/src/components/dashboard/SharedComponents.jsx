import { useEffect, useState } from 'react';
import { Send, Download, Printer } from 'lucide-react';
import { Modal, Button, Input, Alert, StatusBadge } from '../ui';
import api from '../../api/client';
import { formatIDR, formatDate, formatDateTime } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';

export function ConsultationChatModal({ consultation, open, onClose }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const loadData = () => {
    if (!consultation?._id) return;
    api
      .get(`/consultations/${consultation._id}`)
      .then((res) => {
        setMessages(res.data.messages || []);
        setDocuments(res.data.documents || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (!open || !consultation?._id) return;
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, [open, consultation?._id]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post(`/consultations/${consultation._id}/messages`, {
        content: text,
      });
      setMessages((prev) => [...prev, data.message]);
      setText('');
    } catch {
      // ignore
    } finally {
      setSending(false);
    }
  };

  const openSignedDoc = async (docId) => {
    try {
      const { data } = await api.get(`/documents/${docId}/signed-url`);
      window.open(data.url, '_blank', 'noopener');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal membuka dokumen.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Ruang Konsultasi — ${consultation?.consultationCode || ''}`}
      maxWidth="max-w-2xl"
    >
      {consultation && (
        <div className="space-y-4">
          <div className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-[#252B29]">{consultation.subject}</p>
              <StatusBadge status={consultation.status} />
            </div>
            <p className="mt-1.5 text-[#747B77]">{consultation.chronology}</p>
            {consultation.meetingLink && (
              <p className="mt-2">
                Tautan Video:{' '}
                <a
                  href={consultation.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#183B36] underline"
                >
                  {consultation.meetingLink}
                </a>
              </p>
            )}
          </div>

          {documents.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#252B29]">Dokumen Terkait (Privat)</p>
              <div className="flex flex-wrap gap-2">
                {documents.map((d) => (
                  <button
                    key={d._id}
                    onClick={() => openSignedDoc(d._id)}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5E5DF] bg-white px-2.5 py-1 text-xs text-[#183B36] hover:bg-[#F7F6F2] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {d.originalName}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Feed */}
          <div className="h-72 space-y-3 overflow-y-auto rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-4">
            {messages.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#747B77]">
                Belum ada percakapan. Mulai diskusi dengan mengirim pesan di bawah.
              </p>
            ) : (
              messages.map((m) => {
                const isMine =
                  (m.sender?._id || m.sender)?.toString() === (user?.id || user?._id)?.toString();
                return (
                  <div key={m._id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                    <span className="mb-1 text-[10px] text-[#747B77]">
                      {m.sender?.name} · {formatDateTime(m.createdAt)}
                    </span>
                    <div
                      className={`max-w-[82%] rounded-sm border px-3.5 py-2 text-sm ${
                        isMine
                          ? 'border-[#183B36] bg-[#183B36] text-white'
                          : 'border-[#E5E5DF] bg-white text-[#252B29]'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Tulis pesan konsultasi..."
              className="flex-1 rounded-sm border border-[#E5E5DF] bg-white px-3.5 py-2 text-sm focus:border-[#183B36] focus:outline-none"
            />
            <Button type="submit" disabled={sending || !text.trim()}>
              <Send className="h-4 w-4" /> Kirim
            </Button>
          </form>
        </div>
      )}
    </Modal>
  );
}

export function InvoiceModal({ invoiceId, open, onClose }) {
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    if (!open || !invoiceId) return;
    api
      .get(`/transactions/invoices/${invoiceId}`)
      .then((res) => setInvoice(res.data.invoice))
      .catch(() => setInvoice(null));
  }, [open, invoiceId]);

  return (
    <Modal open={open} onClose={onClose} title="Invoice Transaksi" maxWidth="max-w-xl">
      {!invoice ? (
        <p className="text-sm text-[#747B77]">Memuat invoice...</p>
      ) : (
        <div className="space-y-5 text-sm">
          <div className="flex items-start justify-between border-b border-[#E5E5DF] pb-4">
            <div>
              <p className="font-serif-heading text-xl font-semibold text-[#183B36]">Kawan Legal</p>
              <p className="text-xs text-[#747B77]">Platform Layanan Hukum Digital</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xs font-semibold text-[#252B29]">
                {invoice.invoiceNumber}
              </p>
              <p className="text-xs text-[#747B77]">{formatDate(invoice.issuedAt)}</p>
              <div className="mt-1">
                <StatusBadge status={invoice.status} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="uppercase tracking-wider text-[#747B77]">Ditagihkan Kepada</p>
              <p className="mt-1 font-semibold text-[#252B29]">{invoice.customer?.name}</p>
              <p className="text-[#747B77]">{invoice.customer?.email}</p>
            </div>
            <div>
              <p className="uppercase tracking-wider text-[#747B77]">Advokat / Penyedia</p>
              <p className="mt-1 font-semibold text-[#252B29]">{invoice.lawyer?.fullName}</p>
              <p className="text-[#747B77]">{invoice.lawyer?.professionalTitle}</p>
            </div>
          </div>

          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-y border-[#E5E5DF] bg-[#F7F6F2] text-left">
                <th className="py-2 px-3">Deskripsi Layanan</th>
                <th className="py-2 px-3 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5DF]">
              {(invoice.items || []).map((item, i) => (
                <tr key={i}>
                  <td className="py-2.5 px-3">{item.description}</td>
                  <td className="py-2.5 px-3 text-right">{formatIDR(item.amount)}</td>
                </tr>
              ))}
              <tr>
                <td className="py-2.5 px-3 text-[#747B77]">Biaya Platform</td>
                <td className="py-2.5 px-3 text-right">{formatIDR(invoice.platformFee)}</td>
              </tr>
              <tr className="font-semibold text-[#183B36]">
                <td className="py-3 px-3">Total Pembayaran</td>
                <td className="py-3 px-3 text-right text-sm">{formatIDR(invoice.total)}</td>
              </tr>
            </tbody>
          </table>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-3.5 w-3.5" /> Cetak
            </Button>
            <Button size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function AccountSettingsView() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.city || '',
    address: user?.address || '',
  });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.put('/auth/me', profile);
      await refreshUser();
      setMsg({ type: 'success', text: 'Profil akun berhasil diperbarui.' });
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal memperbarui profil.' });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMsg(null);
    try {
      await api.put('/auth/change-password', pwd);
      setPwd({ currentPassword: '', newPassword: '' });
      setMsg({ type: 'success', text: 'Kata sandi berhasil diperbarui.' });
    } catch (err) {
      setMsg({ type: 'danger', text: err.response?.data?.message || 'Gagal mengganti kata sandi.' });
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      {msg && <Alert type={msg.type}>{msg.text}</Alert>}
      <form onSubmit={saveProfile} className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
        <h2 className="font-serif-heading text-lg font-semibold">Informasi Akun</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nama Lengkap"
            required
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
          <Input label="Email" disabled value={user?.email || ''} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nomor Telepon"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
          <Input
            label="Kota"
            value={profile.city}
            onChange={(e) => setProfile({ ...profile, city: e.target.value })}
          />
        </div>
        <Input
          label="Alamat"
          value={profile.address}
          onChange={(e) => setProfile({ ...profile, address: e.target.value })}
        />
        <Button type="submit">Simpan Perubahan</Button>
      </form>

      <form onSubmit={changePassword} className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
        <h2 className="font-serif-heading text-lg font-semibold">Keamanan & Kata Sandi</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Kata Sandi Saat Ini"
            type="password"
            required
            value={pwd.currentPassword}
            onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })}
          />
          <Input
            label="Kata Sandi Baru (min. 6 karakter)"
            type="password"
            required
            minLength={6}
            value={pwd.newPassword}
            onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })}
          />
        </div>
        <Button type="submit" variant="secondary">
          Perbarui Kata Sandi
        </Button>
      </form>
    </div>
  );
}
