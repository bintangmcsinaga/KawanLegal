import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  FileText,
  Scale,
  Clock,
  ChevronDown,
  Quote,
  BookOpen,
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { Button, Badge, LawyerCard } from '../../components/ui';
import api from '../../api/client';
import { formatDate } from '../../utils/format';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    api
      .get('/cms/homepage')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const blocks = (data?.homepage?.blocks || [])
    .filter((b) => b.visible !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const getBlock = (type) => blocks.find((b) => b.type === type);
  const hero = getBlock('hero') || {
    title: 'Setiap Masalah Hukum Punya Jalan Keluar.',
    subtitle:
      'Temukan bantuan hukum yang tepat bersama pengacara profesional. Konsultasikan kebutuhan Anda dan dapatkan pendampingan hukum melalui Kawan Legal.',
    ctaLabel: 'Konsultasi Sekarang',
    ctaHref: '/pengacara',
    secondaryCtaLabel: 'Temukan Pengacara',
    secondaryCtaHref: '/layanan',
  };
  const servicesBlock = getBlock('services');
  const lawyersBlock = getBlock('featured_lawyers');
  const howBlock = getBlock('how_it_works');
  const whyBlock = getBlock('why_us');
  const articlesBlock = getBlock('articles');
  const testimonialsBlock = getBlock('testimonials');
  const faqBlock = getBlock('faq');

  const services = data?.services || [];
  const featuredLawyers = data?.featuredLawyers || [];
  const articles = data?.articles || [];
  const testimonials = data?.testimonials || [];
  const faqs = data?.faqs || [];

  return (
    <PublicLayout>
      {/* Editorial Hero Section */}
      <section className="border-b border-[#E5E5DF] bg-white">
        <div className="container-editorial py-16 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 border-b border-[#C6A46A] pb-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#183B36]">
                <Scale className="h-3.5 w-3.5 text-[#C6A46A]" />
                Platform Layanan Hukum Digital Indonesia
              </div>
              <h1 className="mt-6 font-serif-heading text-4xl font-semibold leading-[1.15] text-[#252B29] sm:text-5xl lg:text-[54px]">
                {hero.title}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#747B77] lg:text-[17px]">
                {hero.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={hero.ctaHref || '/pengacara'}>
                  <Button size="lg" variant="primary">
                    {hero.ctaLabel || 'Konsultasi Sekarang'}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to={hero.secondaryCtaHref || '/layanan'}>
                  <Button size="lg" variant="secondary">
                    {hero.secondaryCtaLabel || 'Lihat Layanan Hukum'}
                  </Button>
                </Link>
              </div>
              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#E5E5DF] pt-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                    Advokat Terverifikasi
                  </p>
                  <p className="mt-1 text-xs text-[#747B77]">
                    Izin praktik KTPA & sumpah ditinjau manual
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                    Dokumen Privat
                  </p>
                  <p className="mt-1 text-xs text-[#747B77]">
                    Akses terbatas klien & kuasa hukum terkait
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                    Biaya Transparan
                  </p>
                  <p className="mt-1 text-xs text-[#747B77]">
                    Tarif konsultasi & penawaran tertulis jelas
                  </p>
                </div>
              </div>
            </div>

            {/* Editorial Process Panel (Right Column) */}
            <div className="lg:col-span-5">
              <div className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-7 lg:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#747B77]">
                  Mulai Langkah Hukum Anda
                </p>
                <h2 className="mt-2 font-serif-heading text-2xl font-semibold text-[#252B29]">
                  Dua Jalur Layanan Sesuai Kebutuhan
                </h2>

                <div className="mt-6 space-y-4">
                  <div className="rounded-sm border border-[#E5E5DF] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                        01 · Konsultasi Hukum
                      </span>
                      <Clock className="h-4 w-4 text-[#C6A46A]" />
                    </div>
                    <p className="mt-2 text-sm text-[#747B77]">
                      Diskusi terstruktur melalui chat, video, telepon, atau tatap muka dengan tarif dan jadwal pasti.
                    </p>
                    <Link
                      to="/pengacara"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#183B36] hover:underline"
                    >
                      Pilih pengacara & jadwal <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>

                  <div className="rounded-sm border border-[#E5E5DF] bg-white p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                        02 · Pemesanan Jasa Pengacara
                      </span>
                      <FileText className="h-4 w-4 text-[#C6A46A]" />
                    </div>
                    <p className="mt-2 text-sm text-[#747B77]">
                      Pendampingan perkara, penyusunan kontrak, atau litigasi melalui peninjauan perkara, penawaran biaya, dan pemantauan progres.
                    </p>
                    <Link
                      to="/layanan"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#183B36] hover:underline"
                    >
                      Pelajari ruang lingkup layanan <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Services Section (Editorial List Grid) */}
      {(servicesBlock || services.length > 0) && (
        <section className="border-b border-[#E5E5DF] py-16 lg:py-20">
          <div className="container-editorial">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                  Bidang Praktik
                </p>
                <h2 className="mt-2 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-[38px]">
                  {servicesBlock?.title || 'Bidang Layanan Hukum'}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#747B77]">
                  {servicesBlock?.subtitle ||
                    'Pilih bidang hukum yang sesuai dengan kebutuhan pribadi maupun perusahaan Anda.'}
                </p>
              </div>
              <Link to="/layanan">
                <Button variant="outline" size="sm">
                  Semua Layanan <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            {loading ? (
              <p className="mt-8 text-sm text-[#747B77]">Memuat layanan hukum...</p>
            ) : (
              <div className="mt-10 grid gap-px border border-[#E5E5DF] bg-[#E5E5DF] sm:grid-cols-2 lg:grid-cols-4">
                {services.map((svc, idx) => (
                  <Link
                    key={svc._id}
                    to={`/layanan#${svc.slug}`}
                    className="group flex flex-col justify-between bg-white p-6 hover:bg-[#F7F6F2]"
                  >
                    <div>
                      <span className="text-xs font-medium text-[#C6A46A]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-3 font-serif-heading text-lg font-semibold text-[#252B29] group-hover:text-[#183B36]">
                        {svc.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#747B77]">
                        {svc.shortDescription}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#183B36]">
                      Lihat detail <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Featured Lawyers */}
      {(lawyersBlock || featuredLawyers.length > 0) && (
        <section className="border-b border-[#E5E5DF] bg-white py-16 lg:py-20">
          <div className="container-editorial">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                  Direktori Profesional
                </p>
                <h2 className="mt-2 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-[38px]">
                  {lawyersBlock?.title || 'Advokat Terverifikasi Pilihan'}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#747B77]">
                  {lawyersBlock?.subtitle ||
                    'Kenali profil, spesialisasi, pengalaman, serta portofolio profesional sebelum berkonsultasi.'}
                </p>
              </div>
              <Link to="/pengacara">
                <Button variant="primary" size="sm">
                  Lihat Direktori Pengacara <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredLawyers.map((lawyer) => (
                <LawyerCard key={lawyer._id} lawyer={lawyer} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works (Editorial Numbered Strip) */}
      {howBlock && (
        <section className="border-b border-[#E5E5DF] py-16 lg:py-20">
          <div className="container-editorial">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                Alur Layanan
              </p>
              <h2 className="mt-2 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-[38px]">
                {howBlock.title}
              </h2>
              <p className="mt-2 text-sm text-[#747B77]">{howBlock.subtitle}</p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {(howBlock.items || []).map((item) => (
                <div key={item.step} className="border-t-2 border-[#183B36] pt-5">
                  <span className="font-serif-heading text-2xl font-semibold text-[#C6A46A]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 font-serif-heading text-lg font-semibold text-[#252B29]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#747B77]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why Kawan Legal (Deep Forest Band) */}
      {whyBlock && (
        <section className="bg-[#183B36] py-16 text-white lg:py-20">
          <div className="container-editorial">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                  Standar Kawan Legal
                </p>
                <h2 className="mt-3 font-serif-heading text-3xl font-semibold text-white lg:text-[38px]">
                  {whyBlock.title}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-white/75">{whyBlock.subtitle}</p>
                <div className="mt-8">
                  <Link to="/register">
                    <Button variant="gold" size="lg">
                      Buat Akun Kawan Legal
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
                {(whyBlock.items || []).map((item, idx) => (
                  <div key={idx} className="border-l border-[#C6A46A]/60 pl-5">
                    <ShieldCheck className="h-5 w-5 text-[#C6A46A]" />
                    <h3 className="mt-3 font-serif-heading text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Legal Articles */}
      {(articlesBlock || articles.length > 0) && (
        <section className="border-b border-[#E5E5DF] bg-white py-16 lg:py-20">
          <div className="container-editorial">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                  Edukasi Hukum
                </p>
                <h2 className="mt-2 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-[38px]">
                  {articlesBlock?.title || 'Artikel & Edukasi Hukum Terbaru'}
                </h2>
              </div>
              <Link to="/artikel">
                <Button variant="outline" size="sm">
                  Semua Artikel <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {articles.map((article) => (
                <article
                  key={article._id}
                  className="flex flex-col justify-between border-t border-[#E5E5DF] pt-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#747B77]">
                      <Badge variant="gold">{article.category?.name || 'Edukasi'}</Badge>
                      <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                    </div>
                    <Link to={`/artikel/${article.slug}`}>
                      <h3 className="mt-3 font-serif-heading text-lg font-semibold leading-snug text-[#252B29] hover:text-[#183B36]">
                        {article.title}
                      </h3>
                    </Link>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#747B77]">
                      {article.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs text-[#747B77]">
                    <span className="truncate">{article.authorName}</span>
                    <Link
                      to={`/artikel/${article.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#183B36] hover:underline"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> Baca
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="border-b border-[#E5E5DF] py-16 lg:py-20">
          <div className="container-editorial">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
              Testimoni Terverifikasi
            </p>
            <h2 className="mt-2 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-[38px]">
              {testimonialsBlock?.title || 'Pengalaman Klien Kawan Legal'}
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t._id}
                  className="flex flex-col justify-between rounded-sm border border-[#E5E5DF] bg-white p-6"
                >
                  <div>
                    <Quote className="h-5 w-5 text-[#C6A46A]" />
                    <p className="mt-4 text-sm leading-relaxed text-[#252B29]">“{t.content}”</p>
                  </div>
                  <footer className="mt-6 border-t border-[#E5E5DF] pt-4">
                    <p className="text-sm font-semibold text-[#252B29]">{t.clientName}</p>
                    <p className="text-xs text-[#747B77]">
                      {t.clientRole} · {t.serviceUsed}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <section className="bg-white py-16 lg:py-20">
          <div className="container-editorial">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                  Informasi Umum
                </p>
                <h2 className="mt-2 font-serif-heading text-3xl font-semibold text-[#252B29]">
                  {faqBlock?.title || 'Pertanyaan Umum'}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#747B77]">
                  {faqBlock?.subtitle ||
                    'Temukan jawaban mengenai verifikasi advokat, keamanan dokumen, dan alur layanan.'}
                </p>
                <Link to="/faq" className="mt-5 inline-block">
                  <Button variant="outline" size="sm">
                    Lihat Semua FAQ
                  </Button>
                </Link>
              </div>

              <div className="divide-y divide-[#E5E5DF] border-y border-[#E5E5DF] lg:col-span-8">
                {faqs.map((f, idx) => (
                  <div key={f._id} className="py-4">
                    <button
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="font-serif-heading text-base font-semibold text-[#252B29]">
                        {f.question}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#747B77] transition-transform ${
                          openFaq === idx ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {openFaq === idx && (
                      <p className="mt-3 pr-8 text-sm leading-relaxed text-[#747B77]">{f.answer}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
