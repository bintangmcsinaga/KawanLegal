export function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const STATUS_MAP = {
  // Consultation
  pending_payment: { label: 'Menunggu Pembayaran', variant: 'warning' },
  waiting_confirmation: { label: 'Menunggu Konfirmasi', variant: 'warning' },
  confirmed: { label: 'Dikonfirmasi', variant: 'success' },
  rescheduling: { label: 'Perubahan Jadwal', variant: 'warning' },
  in_progress: { label: 'Berlangsung', variant: 'primary' },
  completed: { label: 'Selesai', variant: 'success' },
  rejected: { label: 'Ditolak', variant: 'danger' },
  cancelled: { label: 'Dibatalkan', variant: 'danger' },
  refunded: { label: 'Dana Dikembalikan', variant: 'neutral' },
  // Booking
  submitted: { label: 'Terkirim', variant: 'neutral' },
  under_review: { label: 'Sedang Ditinjau', variant: 'warning' },
  need_information: { label: 'Perlu Info Tambahan', variant: 'warning' },
  proposal_sent: { label: 'Penawaran Dikirim', variant: 'primary' },
  negotiation: { label: 'Negosiasi', variant: 'warning' },
  waiting_payment: { label: 'Menunggu Pembayaran', variant: 'warning' },
  agreement: { label: 'Kesepakatan Tercapai', variant: 'success' },
  // Verification & Payment
  pending: { label: 'Menunggu', variant: 'warning' },
  approved: { label: 'Terverifikasi', variant: 'success' },
  paid: { label: 'Lunas', variant: 'success' },
  unpaid: { label: 'Belum Dibayar', variant: 'warning' },
  failed: { label: 'Gagal', variant: 'danger' },
  draft: { label: 'Draft', variant: 'neutral' },
  published: { label: 'Dipublikasikan', variant: 'success' },
};

export const CONSULTATION_TYPE_LABELS = {
  chat: 'Chat Konsultasi',
  video: 'Video Call',
  phone: 'Panggilan Suara',
  in_person: 'Tatap Muka',
};

export function getStatusInfo(status) {
  return STATUS_MAP[status] || { label: status || '—', variant: 'neutral' };
}
