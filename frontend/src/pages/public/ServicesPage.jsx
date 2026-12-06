import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, FileText, Clock, ArrowRight } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { Breadcrumb, Badge, Button } from '../../components/ui';
import api from '../../api/client';
import { formatIDR } from '../../utils/format';

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/services')
      .then((res) => setServices(res.data.services || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-12">
        <div className="container-editorial">
          <Breadcrumb items={[{ label: 'Beranda', href: '/' }, { label: 'Layanan Hukum' }]} />
          <h1 className="mt-4 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-4xl">
            Layanan Hukum Kawan Legal
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#747B77]">
            Setiap kategori layanan dilengkapi ruang lingkup kerja, daftar dokumen awal yang perlu disiapkan, serta akses ke advokat berpengalaman di bidangnya.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container-editorial space-y-6">
          {loading ? (
            <p className="text-sm text-[#747B77]">Memuat layanan hukum...</p>
          ) : (
            services.map((svc) => (
              <article
                id={svc.slug}
                key={svc._id}
                className="rounded-sm border border-[#E5E5DF] bg-white p-7"
              >
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <Badge variant="gold">{svc.category}</Badge>
                    <h2 className="mt-3 font-serif-heading text-2xl font-semibold text-[#252B29]">
                      {svc.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#747B77]">{svc.description}</p>

                    <div className="mt-5 grid gap-6 sm:grid-cols-2">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                          Ruang Lingkup
                        </h3>
                        <ul className="mt-2.5 space-y-1.5 text-sm text-[#252B29]">
                          {(svc.scope || []).map((item, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#367B58]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#183B36]">
                          Persyaratan Dokumen Awal
                        </h3>
                        <ul className="mt-2.5 space-y-1.5 text-sm text-[#747B77]">
                          {(svc.requiredDocuments || []).map((doc, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A46A]" />
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-5 lg:col-span-5">
                    <div className="space-y-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-[#747B77]">
                          Estimasi Proses
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-[#252B29]">
                          <Clock className="h-4 w-4 text-[#C6A46A]" />
                          {svc.estimatedProcess}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-[#747B77]">
                          Mekanisme Biaya
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#183B36]">
                          {svc.priceMin > 0
                            ? `${formatIDR(svc.priceMin)} – ${formatIDR(svc.priceMax || svc.priceMin)}`
                            : 'Berdasarkan Penawaran Advokat'}
                        </p>
                        <p className="text-[11px] text-[#747B77]">
                          Biaya final ditentukan melalui penawaran tertulis setelah peninjauan perkara.
                        </p>
                      </div>

                      {svc.lawyers?.length > 0 && (
                        <div className="border-t border-[#E5E5DF] pt-3">
                          <p className="text-[11px] uppercase tracking-wider text-[#747B77]">
                            Advokat Terkait
                          </p>
                          <div className="mt-2 space-y-1.5">
                            {svc.lawyers.map((l) => (
                              <Link
                                key={l._id}
                                to={`/pengacara/${l.slug}`}
                                className="flex items-center justify-between text-xs font-medium text-[#183B36] hover:underline"
                              >
                                <span>
                                  {l.fullName}, {l.professionalTitle}
                                </span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-5">
                      <Link to={`/pengacara?specialization=${encodeURIComponent(svc.category)}`}>
                        <Button className="w-full" variant="primary" size="sm">
                          Cari Advokat {svc.name}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
