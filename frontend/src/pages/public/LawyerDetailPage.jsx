import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  MapPin,
  Briefcase,
  GraduationCap,
  Shield,
  Star,
  Calendar,
  FileText,
  MessageSquare,
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import {
  AvatarInitials,
  Badge,
  Breadcrumb,
  Button,
  Modal,
  Input,
  Select,
  Textarea,
  Alert,
} from '../../components/ui';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatIDR, formatDate, CONSULTATION_TYPE_LABELS } from '../../utils/format';

export default function LawyerDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const [consultOpen, setConsultOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  // Consultation form state
  const [consultForm, setConsultForm] = useState({
    consultationType: 'chat',
    category: '',
    subject: '',
    chronology: '',
    scheduledDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    scheduledTime: '',
  });
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Booking form state
  const [bookingForm, setBookingForm] = useState({
    serviceCategory: '',
    title: '',
    caseDescription: '',
    urgency: 'normal',
    opposingParty: '',
  });

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get(`/lawyers/${slug}`), api.get('/cms/settings')])
      .then(([lawyerRes, setRes]) => {
        setData(lawyerRes.data);
        setSettings(setRes.data.settings);
        const firstSpec = lawyerRes.data.lawyer.specializationNames?.[0] || 'Hukum Perdata';
        setConsultForm((f) => ({ ...f, category: firstSpec }));
        setBookingForm((f) => ({ ...f, serviceCategory: firstSpec }));
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!consultOpen || !data?.lawyer?._id || !consultForm.scheduledDate) return;
    setSlotsLoading(true);
    api
      .get(`/lawyers/${data.lawyer._id}/slots`, { params: { date: consultForm.scheduledDate } })
      .then((res) => {
        setSlots(res.data.slots || []);
        const firstAvail = (res.data.slots || []).find((s) => s.available);
        setConsultForm((f) => ({ ...f, scheduledTime: firstAvail ? firstAvail.time : '' }));
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [consultOpen, consultForm.scheduledDate, data?.lawyer?._id]);

  const handleConsultSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.post('/consultations', {
        lawyerId: data.lawyer._id,
        ...consultForm,
      });
      setConsultOpen(false);
      navigate('/customer/consultations');
    } catch (err) {
      setFeedback({ type: 'danger', text: err.response?.data?.message || 'Gagal mengajukan konsultasi.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmitting(true);
    setFeedback(null);
    try {
      await api.post('/bookings', {
        lawyerId: data.lawyer._id,
        ...bookingForm,
      });
      setBookingOpen(false);
      navigate('/customer/bookings');
    } catch (err) {
      setFeedback({ type: 'danger', text: err.response?.data?.message || 'Gagal mengajukan pemesanan.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="container-editorial py-20 text-center text-sm text-[#747B77]">
          Memuat profil pengacara...
        </div>
      </PublicLayout>
    );
  }

  if (!data?.lawyer) {
    return (
      <PublicLayout>
        <div className="container-editorial py-20 text-center">
          <h1 className="font-serif-heading text-2xl font-semibold">Profil tidak ditemukan</h1>
          <Link to="/pengacara" className="mt-4 inline-block">
            <Button variant="primary">Kembali ke Direktori</Button>
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const { lawyer, portfolios = [], reviews = [] } = data;
  const enabledTypes = settings?.enabledConsultationTypes || {
    chat: true,
    video: true,
    phone: true,
    in_person: true,
  };

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-10">
        <div className="container-editorial">
          <Breadcrumb
            items={[
              { label: 'Beranda', href: '/' },
              { label: 'Direktori Pengacara', href: '/pengacara' },
              { label: lawyer.fullName },
            ]}
          />

          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <AvatarInitials name={lawyer.fullName} photoUrl={lawyer.profilePhoto} size="xl" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-serif-heading text-3xl font-semibold text-[#252B29]">
                      {lawyer.fullName}
                    </h1>
                    {lawyer.licenseVerified && (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Advokat Terverifikasi
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#747B77]">
                    {lawyer.professionalTitle}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#747B77]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#C6A46A]" />
                      {lawyer.practiceLocation}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Briefcase className="h-4 w-4 text-[#C6A46A]" />
                      {lawyer.experienceYears} tahun pengalaman praktik
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Shield className="h-4 w-4 text-[#C6A46A]" />
                      {lawyer.organization} {lawyer.licenseNumber ? `· ${lawyer.licenseNumber}` : ''}
                    </span>
                    {lawyer.ratingAvg > 0 && (
                      <span className="inline-flex items-center gap-1 font-medium text-[#252B29]">
                        <Star className="h-4 w-4 fill-[#C6A46A] text-[#C6A46A]" />
                        {lawyer.ratingAvg.toFixed(1)} ({lawyer.reviewCount} ulasan)
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(lawyer.specializationNames || []).map((spec) => (
                      <Badge key={spec} variant="primary">
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Box */}
            <div className="lg:col-span-4">
              <div className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-wider text-[#747B77]">
                    Tarif Konsultasi
                  </span>
                  <Badge variant={lawyer.isAvailable ? 'success' : 'neutral'}>
                    {lawyer.isAvailable ? 'Tersedia' : 'Tidak Tersedia'}
                  </Badge>
                </div>
                <p className="mt-1 font-serif-heading text-2xl font-semibold text-[#183B36]">
                  {formatIDR(lawyer.consultationFee)}
                  <span className="font-sans text-xs font-normal text-[#747B77]"> / sesi</span>
                </p>

                <div className="mt-5 space-y-2.5">
                  <Button
                    className="w-full"
                    size="lg"
                    variant="primary"
                    disabled={!lawyer.isAvailable}
                    onClick={() => {
                      if (!user) return navigate('/login');
                      if (user.role !== 'customer') {
                        return alert('Silakan masuk dengan akun Customer untuk mengajukan konsultasi.');
                      }
                      setFeedback(null);
                      setConsultOpen(true);
                    }}
                  >
                    <MessageSquare className="h-4 w-4" />
                    Konsultasi dengan Pengacara Ini
                  </Button>
                  <Button
                    className="w-full"
                    size="lg"
                    variant="secondary"
                    onClick={() => {
                      if (!user) return navigate('/login');
                      if (user.role !== 'customer') {
                        return alert('Silakan masuk dengan akun Customer untuk memesan jasa.');
                      }
                      setFeedback(null);
                      setBookingOpen(true);
                    }}
                  >
                    <FileText className="h-4 w-4" />
                    Pesan Jasa Pengacara
                  </Button>
                </div>
                <p className="mt-4 text-[11px] leading-relaxed text-[#747B77]">
                  Pengajuan konsultasi/booking tidak otomatis membentuk hubungan kuasa hukum sebelum pemeriksaan konflik kepentingan dan kesepakatan tertulis.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Detail Body */}
      <section className="py-12">
        <div className="container-editorial grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {/* Biography */}
            <div className="rounded-sm border border-[#E5E5DF] bg-white p-7">
              <h2 className="font-serif-heading text-xl font-semibold text-[#252B29]">
                Biografi Profesional
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#252B29]/90">
                {lawyer.biography || 'Belum ada biografi.'}
              </p>
            </div>

            {/* Portfolio */}
            <div className="rounded-sm border border-[#E5E5DF] bg-white p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-heading text-xl font-semibold text-[#252B29]">
                  Portofolio & Rekam Profesional
                </h2>
                <span className="text-xs text-[#747B77]">{portfolios.length} entri</span>
              </div>
              <p className="mt-1 text-xs text-[#747B77]">
                Seluruh entri portofolio menjaga kerahasiaan identitas klien sesuai kode etik advokat.
              </p>

              {portfolios.length === 0 ? (
                <p className="mt-6 text-sm text-[#747B77]">Belum ada portofolio yang dipublikasikan.</p>
              ) : (
                <div className="mt-6 divide-y divide-[#E5E5DF]">
                  {portfolios.map((p) => (
                    <div key={p._id} className="py-5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="gold">{p.category}</Badge>
                        <span className="text-xs font-medium text-[#747B77]">{p.year}</span>
                        {p.isVerifiedByAdmin && (
                          <Badge variant="success">Terverifikasi</Badge>
                        )}
                      </div>
                      <h3 className="mt-2 font-serif-heading text-base font-semibold text-[#252B29]">
                        {p.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#747B77]">{p.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Verified Reviews */}
            <div className="rounded-sm border border-[#E5E5DF] bg-white p-7">
              <h2 className="font-serif-heading text-xl font-semibold text-[#252B29]">
                Ulasan Klien Terverifikasi ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="mt-4 text-sm text-[#747B77]">Belum ada ulasan untuk advokat ini.</p>
              ) : (
                <div className="mt-5 divide-y divide-[#E5E5DF]">
                  {reviews.map((r) => (
                    <div key={r._id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#252B29]">{r.customer?.name}</p>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#183B36]">
                          <Star className="h-3.5 w-3.5 fill-[#C6A46A] text-[#C6A46A]" />
                          {r.rating}/5
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#747B77]">{r.comment}</p>
                      <p className="mt-1.5 text-[11px] text-[#747B77]">{formatDate(r.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar: Education & Consultation Modes */}
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-sm border border-[#E5E5DF] bg-white p-6">
              <h3 className="flex items-center gap-2 font-serif-heading text-lg font-semibold text-[#252B29]">
                <GraduationCap className="h-5 w-5 text-[#C6A46A]" />
                Riwayat Pendidikan
              </h3>
              <ul className="mt-4 space-y-3">
                {(lawyer.education || []).map((ed, idx) => (
                  <li key={idx} className="border-l-2 border-[#E5E5DF] pl-3">
                    <p className="text-sm font-semibold text-[#252B29]">{ed.institution}</p>
                    <p className="text-xs text-[#747B77]">
                      {ed.degree} {ed.year ? `(${ed.year})` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-[#E5E5DF] bg-white p-6">
              <h3 className="flex items-center gap-2 font-serif-heading text-lg font-semibold text-[#252B29]">
                <Calendar className="h-5 w-5 text-[#C6A46A]" />
                Metode Konsultasi
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {(lawyer.consultationTypes || []).map((t) => (
                  <Badge key={t} variant="neutral">
                    {CONSULTATION_TYPE_LABELS[t] || t}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Request Modal */}
      <Modal
        open={consultOpen}
        onClose={() => setConsultOpen(false)}
        title={`Ajukan Konsultasi — ${lawyer.fullName}`}
      >
        <form onSubmit={handleConsultSubmit} className="space-y-4">
          {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Jenis Konsultasi"
              value={consultForm.consultationType}
              onChange={(e) => setConsultForm({ ...consultForm, consultationType: e.target.value })}
            >
              {(lawyer.consultationTypes || ['chat'])
                .filter((t) => enabledTypes[t] !== false)
                .map((t) => (
                  <option key={t} value={t}>
                    {CONSULTATION_TYPE_LABELS[t] || t}
                  </option>
                ))}
            </Select>
            <Input
              label="Bidang / Kategori Masalah"
              required
              value={consultForm.category}
              onChange={(e) => setConsultForm({ ...consultForm, category: e.target.value })}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Tanggal Konsultasi"
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={consultForm.scheduledDate}
              onChange={(e) => setConsultForm({ ...consultForm, scheduledDate: e.target.value })}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#252B29]">Slot Waktu Tersedia</label>
              {slotsLoading ? (
                <p className="py-2 text-xs text-[#747B77]">Memeriksa jadwal...</p>
              ) : slots.length === 0 ? (
                <p className="py-2 text-xs text-[#B94B45]">Tidak ada slot pada tanggal ini.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {slots.map((s) => (
                    <button
                      type="button"
                      key={s.time}
                      disabled={!s.available}
                      onClick={() => setConsultForm({ ...consultForm, scheduledTime: s.time })}
                      className={`rounded-sm border px-2.5 py-1.5 text-xs font-medium ${
                        !s.available
                          ? 'cursor-not-allowed border-[#E5E5DF] bg-[#F7F6F2] text-[#747B77]/50 line-through'
                          : consultForm.scheduledTime === s.time
                            ? 'border-[#183B36] bg-[#183B36] text-white'
                            : 'border-[#E5E5DF] bg-white text-[#252B29] hover:border-[#183B36]'
                      }`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <Input
            label="Subjek Permasalahan"
            required
            placeholder="Contoh: Telaah perjanjian kerja sama distributor"
            value={consultForm.subject}
            onChange={(e) => setConsultForm({ ...consultForm, subject: e.target.value })}
          />
          <Textarea
            label="Kronologi Singkat"
            required
            placeholder="Jelaskan duduk perkara secara ringkas agar pengacara dapat mempersiapkan konsultasi..."
            value={consultForm.chronology}
            onChange={(e) => setConsultForm({ ...consultForm, chronology: e.target.value })}
          />

          <div className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#747B77]">Tarif Konsultasi</span>
              <span className="font-medium">{formatIDR(lawyer.consultationFee)}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="text-[#747B77]">
                Biaya Platform ({settings?.platformFeePercent ?? 5}%)
              </span>
              <span className="font-medium">
                {formatIDR(Math.round((lawyer.consultationFee * (settings?.platformFeePercent ?? 5)) / 100))}
              </span>
            </div>
            <p className="mt-3 border-t border-[#E5E5DF] pt-2 text-[11px] text-[#747B77]">
              {settings?.cancellationPolicy ||
                'Pembatalan minimal 24 jam sebelum jadwal dapat mengajukan pengembalian dana penuh.'}
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConsultOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting || !consultForm.scheduledTime}>
              {submitting ? 'Memproses...' : 'Ajukan & Lanjut Pembayaran'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Booking Request Modal */}
      <Modal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        title={`Pesan Jasa Hukum — ${lawyer.fullName}`}
      >
        <form onSubmit={handleBookingSubmit} className="space-y-4">
          {feedback && <Alert type={feedback.type}>{feedback.text}</Alert>}
          <Alert type="info">
            Pemesanan jasa akan ditinjau terlebih dahulu oleh advokat (termasuk pemeriksaan konflik kepentingan) sebelum penawaran biaya dan ruang lingkup dikirimkan.
          </Alert>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Kategori Layanan Hukum"
              required
              value={bookingForm.serviceCategory}
              onChange={(e) => setBookingForm({ ...bookingForm, serviceCategory: e.target.value })}
            />
            <Select
              label="Tingkat Urgensi"
              value={bookingForm.urgency}
              onChange={(e) => setBookingForm({ ...bookingForm, urgency: e.target.value })}
            >
              <option value="normal">Normal</option>
              <option value="segera">Segera</option>
              <option value="mendesak">Mendesak</option>
            </Select>
          </div>
          <Input
            label="Judul Kebutuhan Jasa"
            required
            placeholder="Contoh: Pendampingan penyusunan kontrak kerja sama"
            value={bookingForm.title}
            onChange={(e) => setBookingForm({ ...bookingForm, title: e.target.value })}
          />
          <Input
            label="Nama Pihak Lawan / Mitra Terkait (untuk Pemeriksaan Konflik Kepentingan)"
            placeholder="Opsional — misal nama perusahaan/pihak terkait"
            value={bookingForm.opposingParty}
            onChange={(e) => setBookingForm({ ...bookingForm, opposingParty: e.target.value })}
          />
          <Textarea
            label="Uraian Kebutuhan & Kronologi Perkara"
            required
            rows={5}
            placeholder="Jelaskan kebutuhan pendampingan hukum Anda secara lengkap..."
            value={bookingForm.caseDescription}
            onChange={(e) => setBookingForm({ ...bookingForm, caseDescription: e.target.value })}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBookingOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Mengirim...' : 'Kirim Permintaan Jasa'}
            </Button>
          </div>
        </form>
      </Modal>
    </PublicLayout>
  );
}
