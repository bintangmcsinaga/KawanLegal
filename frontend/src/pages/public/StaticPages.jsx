import { useEffect, useState } from 'react';
import { ChevronDown, Mail, Phone, MapPin, Clock } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { Breadcrumb, Button, Input, Textarea, Alert } from '../../components/ui';
import api from '../../api/client';

export function AboutPage() {
  const [page, setPage] = useState(null);
  useEffect(() => {
    api.get('/cms/pages/tentang-kami').then((r) => setPage(r.data.page)).catch(() => {});
  }, []);

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-12">
        <div className="container-editorial max-w-4xl">
          <Breadcrumb items={[{ label: 'Beranda', href: '/' }, { label: 'Tentang Kami' }]} />
          <h1 className="mt-4 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-4xl">
            {page?.title || 'Tentang Kawan Legal'}
          </h1>
          <p className="mt-3 text-base text-[#747B77]">
            {page?.subtitle ||
              'Menjembatani akses keadilan melalui layanan hukum digital yang transparan.'}
          </p>
        </div>
      </section>
      <section className="py-12">
        <div className="container-editorial max-w-4xl">
          <div className="rounded-sm border border-[#E5E5DF] bg-white p-8">
            <div className="whitespace-pre-line text-[15px] leading-[1.85] text-[#252B29]">
              {page?.content ||
                'Kawan Legal adalah platform layanan hukum digital yang menghubungkan masyarakat dengan advokat profesional terverifikasi.'}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function PrivacyPage() {
  const [page, setPage] = useState(null);
  useEffect(() => {
    api.get('/cms/pages/kebijakan-privasi').then((r) => setPage(r.data.page)).catch(() => {});
  }, []);

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-12">
        <div className="container-editorial max-w-4xl">
          <Breadcrumb items={[{ label: 'Beranda', href: '/' }, { label: 'Kebijakan Privasi' }]} />
          <h1 className="mt-4 font-serif-heading text-3xl font-semibold text-[#252B29]">
            {page?.title || 'Kebijakan Privasi & Pelindungan Data Pribadi'}
          </h1>
          <p className="mt-2 text-sm text-[#747B77]">{page?.subtitle}</p>
        </div>
      </section>
      <section className="py-12">
        <div className="container-editorial max-w-4xl">
          <div className="rounded-sm border border-[#E5E5DF] bg-white p-8 whitespace-pre-line text-sm leading-relaxed text-[#252B29]">
            {page?.content ||
              'Kawan Legal menerapkan perlindungan data sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi.'}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function FaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [openIdx, setOpenIdx] = useState(0);

  useEffect(() => {
    api.get('/cms/faqs').then((r) => setFaqs(r.data.faqs || [])).catch(() => {});
  }, []);

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-12">
        <div className="container-editorial max-w-4xl">
          <Breadcrumb items={[{ label: 'Beranda', href: '/' }, { label: 'FAQ' }]} />
          <h1 className="mt-4 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-4xl">
            Pertanyaan yang Sering Diajukan
          </h1>
          <p className="mt-2 text-sm text-[#747B77]">
            Penjelasan mengenai alur konsultasi, pemesanan jasa, verifikasi pengacara, dan keamanan dokumen.
          </p>
        </div>
      </section>
      <section className="py-12">
        <div className="container-editorial max-w-4xl">
          <div className="divide-y divide-[#E5E5DF] rounded-sm border border-[#E5E5DF] bg-white px-6">
            {faqs.map((f, idx) => (
              <div key={f._id} className="py-5">
                <button
                  onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C6A46A]">
                      {f.category}
                    </span>
                    <h2 className="mt-1 font-serif-heading text-base font-semibold text-[#252B29]">
                      {f.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#747B77] ${openIdx === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {openIdx === idx && (
                  <p className="mt-3 text-sm leading-relaxed text-[#747B77]">{f.answer}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function ContactPage() {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api.get('/cms/settings').then((r) => setSettings(r.data.settings)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      const { data } = await api.post('/cms/contact', form);
      setStatus({ type: 'success', text: data.message });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus({ type: 'danger', text: err.response?.data?.message || 'Gagal mengirim pesan.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-12">
        <div className="container-editorial">
          <Breadcrumb items={[{ label: 'Beranda', href: '/' }, { label: 'Kontak' }]} />
          <h1 className="mt-4 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-4xl">
            Hubungi Kawan Legal
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#747B77]">
            Sampaikan pertanyaan operasional, kerja sama, atau bantuan teknis kepada tim kami.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container-editorial grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-sm border border-[#E5E5DF] bg-white p-6 space-y-4">
              <h2 className="font-serif-heading text-xl font-semibold text-[#252B29]">
                Informasi Kontak
              </h2>
              <div className="space-y-3 text-sm text-[#747B77]">
                <p className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-[#C6A46A]" />
                  <span>{settings?.contactEmail || 'halo@kawanlegal.id'}</span>
                </p>
                <p className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-[#C6A46A]" />
                  <span>{settings?.contactPhone || '+62 21 5088 2400'}</span>
                </p>
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A46A]" />
                  <span>
                    {settings?.contactAddress ||
                      'Gedung Graha Hukum Lt. 8, Jl. Jend. Sudirman Kav. 45, Jakarta Selatan'}
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 text-[#C6A46A]" />
                  <span>{settings?.operatingHours || 'Senin – Jumat, 08.30 – 17.30 WIB'}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-[#E5E5DF] bg-white p-7 lg:col-span-7">
            <h2 className="font-serif-heading text-xl font-semibold text-[#252B29]">Kirim Pesan</h2>
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {status && <Alert type={status.type}>{status.text}</Alert>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nama Lengkap"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <Input
                  label="Email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nomor Telepon (Opsional)"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  label="Subjek"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
              <Textarea
                label="Pesan"
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <Button type="submit" disabled={sending}>
                {sending ? 'Mengirim...' : 'Kirim Pesan'}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
