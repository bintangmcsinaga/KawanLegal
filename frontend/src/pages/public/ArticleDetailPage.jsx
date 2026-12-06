import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Share2, Check, ArrowLeft } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { Breadcrumb, Badge, Button } from '../../components/ui';
import api from '../../api/client';
import { formatDate } from '../../utils/format';

export default function ArticleDetailPage() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [related, setRelated] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api
      .get(`/cms/articles/${slug}`)
      .then((res) => {
        setArticle(res.data.article);
        setRelated(res.data.related || []);
      })
      .catch(() => setArticle(null));
  }, [slug]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!article) {
    return (
      <PublicLayout>
        <div className="container-editorial py-20 text-center text-sm text-[#747B77]">
          Memuat artikel...
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <article className="bg-white py-12">
        <div className="container-editorial max-w-4xl">
          <Breadcrumb
            items={[
              { label: 'Beranda', href: '/' },
              { label: 'Artikel', href: '/artikel' },
              { label: article.title },
            ]}
          />

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Badge variant="gold">{article.category?.name || 'Edukasi'}</Badge>
            <span className="text-xs text-[#747B77]">
              {formatDate(article.publishedAt || article.createdAt)}
            </span>
            <span className="text-xs text-[#747B77]">· Oleh {article.authorName}</span>
          </div>

          <h1 className="mt-4 font-serif-heading text-3xl font-semibold leading-tight text-[#252B29] lg:text-4xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-4 border-l-2 border-[#C6A46A] pl-4 text-base italic text-[#747B77]">
              {article.excerpt}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between border-y border-[#E5E5DF] py-3">
            <Link
              to="/artikel"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#183B36] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Daftar Artikel
            </Link>
            <Button variant="outline" size="sm" onClick={handleShare}>
              {copied ? <Check className="h-3.5 w-3.5 text-[#367B58]" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Tautan Disalin' : 'Bagikan Artikel'}
            </Button>
          </div>

          <div className="mt-8 space-y-4 whitespace-pre-line text-[16px] leading-[1.8] text-[#252B29]">
            {article.content}
          </div>

          <div className="mt-10 rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-6">
            <p className="font-serif-heading text-lg font-semibold text-[#252B29]">
              Membutuhkan pendapat hukum untuk kasus spesifik Anda?
            </p>
            <p className="mt-1 text-sm text-[#747B77]">
              Artikel ini bersifat edukatif. Konsultasikan kronologi Anda bersama advokat terverifikasi di Kawan Legal.
            </p>
            <Link to="/pengacara" className="mt-4 inline-block">
              <Button variant="primary" size="sm">
                Cari Advokat Sekarang
              </Button>
            </Link>
          </div>

          {related.length > 0 && (
            <div className="mt-12 border-t border-[#E5E5DF] pt-8">
              <h2 className="font-serif-heading text-xl font-semibold text-[#252B29]">
                Artikel Terkait
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r._id}
                    to={`/artikel/${r.slug}`}
                    className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-4 hover:border-[#183B36]"
                  >
                    <p className="text-[11px] font-semibold text-[#C6A46A]">{r.category?.name}</p>
                    <h3 className="mt-1.5 font-serif-heading text-sm font-semibold text-[#252B29]">
                      {r.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </PublicLayout>
  );
}
