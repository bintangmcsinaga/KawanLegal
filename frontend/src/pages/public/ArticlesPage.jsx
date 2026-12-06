import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, ArrowRight } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { Breadcrumb, Badge, Select, EmptyState } from '../../components/ui';
import api from '../../api/client';
import { formatDate } from '../../utils/format';

export default function ArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('latest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/cms/categories').then((r) => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/cms/articles', { params: { search, category, sort, status: 'published' } })
      .then((res) => setArticles(res.data.articles || []))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, [search, category, sort]);

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-10">
        <div className="container-editorial">
          <Breadcrumb items={[{ label: 'Beranda', href: '/' }, { label: 'Artikel & Edukasi Hukum' }]} />
          <h1 className="mt-4 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-4xl">
            Artikel & Edukasi Hukum
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#747B77]">
            Panduan hukum praktis, analisis regulasi, dan edukasi hak warga negara yang ditulis secara ringkas dan mudah dipahami.
          </p>

          <div className="mt-6 grid gap-3 rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-4 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#747B77]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari topik atau judul artikel..."
                className="w-full rounded-sm border border-[#E5E5DF] bg-white py-2.5 pl-9 pr-3 text-sm focus:border-[#183B36] focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-3">
              <Select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="latest">Artikel Terbaru</option>
                <option value="popular">Artikel Populer</option>
              </Select>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container-editorial">
          {loading ? (
            <p className="text-sm text-[#747B77]">Memuat artikel...</p>
          ) : articles.length === 0 ? (
            <EmptyState
              title="Artikel tidak ditemukan"
              description="Coba kata kunci atau kategori lain."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <article
                  key={a._id}
                  className="flex flex-col justify-between rounded-sm border border-[#E5E5DF] bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#747B77]">
                      <Badge variant="gold">{a.category?.name || 'Edukasi'}</Badge>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> {a.viewsCount || 0}
                      </span>
                    </div>
                    <Link to={`/artikel/${a.slug}`}>
                      <h2 className="mt-3 font-serif-heading text-xl font-semibold leading-snug text-[#252B29] hover:text-[#183B36]">
                        {a.title}
                      </h2>
                    </Link>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#747B77]">
                      {a.excerpt}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#E5E5DF] pt-4 text-xs text-[#747B77]">
                    <div>
                      <p className="font-medium text-[#252B29]">{a.authorName}</p>
                      <p>{formatDate(a.publishedAt || a.createdAt)}</p>
                    </div>
                    <Link
                      to={`/artikel/${a.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#183B36] hover:underline"
                    >
                      Baca <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
