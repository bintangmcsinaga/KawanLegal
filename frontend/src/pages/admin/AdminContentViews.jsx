import { useEffect, useState } from 'react';
import { Plus, Trash2, Upload, Eye, EyeOff } from 'lucide-react';
import { Button, Input, Select, Textarea, StatusBadge, Badge, Alert } from '../../components/ui';
import api from '../../api/client';
import { formatDate } from '../../utils/format';

export function AdminContentManagement() {
  const [tab, setTab] = useState('homepage');
  const [homepage, setHomepage] = useState(null);
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [msg, setMsg] = useState(null);

  const [articleForm, setArticleForm] = useState({
    title: '',
    category: '',
    excerpt: '',
    content: '',
    status: 'published',
  });
  const [faqForm, setFaqForm] = useState({ question: '', answer: '', category: 'Umum' });

  const loadAll = () => {
    Promise.all([
      api.get('/cms/pages/homepage'),
      api.get('/cms/articles', { params: { status: 'all' } }),
      api.get('/cms/categories'),
      api.get('/cms/faqs', { params: { all: 'true' } }),
      api.get('/cms/testimonials', { params: { all: 'true' } }),
    ])
      .then(([hp, art, cat, fq, ts]) => {
        setHomepage(hp.data.page);
        setArticles(art.data.articles || []);
        setCategories(cat.data.categories || []);
        setFaqs(fq.data.faqs || []);
        setTestimonials(ts.data.testimonials || []);
        if (!articleForm.category && cat.data.categories?.[0]) {
          setArticleForm((f) => ({ ...f, category: cat.data.categories[0]._id }));
        }
      })
      .catch(() => {});
  };
  useEffect(loadAll, []);

  const saveHomepage = async () => {
    await api.put(`/cms/pages/${homepage._id}`, homepage);
    setMsg({ type: 'success', text: 'Susunan blok Homepage berhasil disimpan.' });
  };

  const updateBlock = (idx, field, value) => {
    const next = homepage.blocks.map((b, i) => (i === idx ? { ...b, [field]: value } : b));
    setHomepage({ ...homepage, blocks: next });
  };

  const createArticle = async (e) => {
    e.preventDefault();
    await api.post('/cms/articles', articleForm);
    setArticleForm({
      title: '',
      category: categories[0]?._id || '',
      excerpt: '',
      content: '',
      status: 'published',
    });
    setMsg({ type: 'success', text: 'Artikel berhasil dibuat.' });
    loadAll();
  };

  const createFaq = async (e) => {
    e.preventDefault();
    await api.post('/cms/faqs', faqForm);
    setFaqForm({ question: '', answer: '', category: 'Umum' });
    setMsg({ type: 'success', text: 'FAQ ditambahkan.' });
    loadAll();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2 border-b border-[#E5E5DF] pb-3">
        {[
          { key: 'homepage', label: 'Homepage Builder' },
          { key: 'articles', label: `Artikel (${articles.length})` },
          { key: 'faqs', label: `FAQ (${faqs.length})` },
          { key: 'testimonials', label: `Testimoni (${testimonials.length})` },
        ].map((t) => (
          <Button
            key={t.key}
            size="sm"
            variant={tab === t.key ? 'primary' : 'outline'}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {msg && <Alert type={msg.type}>{msg.text}</Alert>}

      {tab === 'homepage' && homepage && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#747B77]">
              Atur judul, deskripsi, CTA, dan visibilitas predefined content blocks pada Homepage tanpa mengubah kode.
            </p>
            <Button size="sm" onClick={saveHomepage}>
              Simpan Homepage
            </Button>
          </div>
          <div className="space-y-3">
            {(homepage.blocks || []).map((b, idx) => (
              <div key={idx} className="rounded-sm border border-[#E5E5DF] bg-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="gold">Section: {b.type}</Badge>
                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={b.visible !== false}
                      onChange={(e) => updateBlock(idx, 'visible', e.target.checked)}
                      className="accent-[#183B36]"
                    />
                    Tampilkan Section
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Judul Section"
                    value={b.title || ''}
                    onChange={(e) => updateBlock(idx, 'title', e.target.value)}
                  />
                  <Input
                    label="Subjudul / Deskripsi"
                    value={b.subtitle || ''}
                    onChange={(e) => updateBlock(idx, 'subtitle', e.target.value)}
                  />
                </div>
                {b.type === 'hero' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Label CTA Utama"
                      value={b.ctaLabel || ''}
                      onChange={(e) => updateBlock(idx, 'ctaLabel', e.target.value)}
                    />
                    <Input
                      label="Tautan CTA Utama"
                      value={b.ctaHref || ''}
                      onChange={(e) => updateBlock(idx, 'ctaHref', e.target.value)}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'articles' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={createArticle}
            className="rounded-sm border border-[#E5E5DF] bg-white p-5 space-y-3 lg:col-span-5"
          >
            <h3 className="font-serif-heading text-base font-semibold">Tulis Artikel Baru</h3>
            <Input
              label="Judul Artikel"
              required
              value={articleForm.title}
              onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Kategori"
                value={articleForm.category}
                onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Select
                label="Status"
                value={articleForm.status}
                onChange={(e) => setArticleForm({ ...articleForm, status: e.target.value })}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </Select>
            </div>
            <Input
              label="Ringkasan (Excerpt)"
              value={articleForm.excerpt}
              onChange={(e) => setArticleForm({ ...articleForm, excerpt: e.target.value })}
            />
            <Textarea
              label="Isi Artikel"
              required
              rows={6}
              value={articleForm.content}
              onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
            />
            <Button type="submit" size="sm">
              <Plus className="h-3.5 w-3.5" /> Simpan Artikel
            </Button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {articles.map((a) => (
              <div
                key={a._id}
                className="flex items-start justify-between gap-3 rounded-sm border border-[#E5E5DF] bg-white p-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={a.status} />
                    <Badge variant="neutral">{a.category?.name}</Badge>
                    <span className="text-[#747B77]">{formatDate(a.createdAt)}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#252B29]">{a.title}</p>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await api.put(`/cms/articles/${a._id}`, {
                        status: a.status === 'published' ? 'draft' : 'published',
                      });
                      loadAll();
                    }}
                  >
                    {a.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={async () => {
                      if (!confirm('Hapus artikel?')) return;
                      await api.delete(`/cms/articles/${a._id}`);
                      loadAll();
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[#B94B45]" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'faqs' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={createFaq}
            className="rounded-sm border border-[#E5E5DF] bg-white p-5 space-y-3 lg:col-span-5"
          >
            <h3 className="font-serif-heading text-base font-semibold">Tambah FAQ</h3>
            <Input
              label="Kategori"
              value={faqForm.category}
              onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
            />
            <Input
              label="Pertanyaan"
              required
              value={faqForm.question}
              onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
            />
            <Textarea
              label="Jawaban"
              required
              value={faqForm.answer}
              onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
            />
            <Button type="submit" size="sm">
              Tambah FAQ
            </Button>
          </form>
          <div className="space-y-3 lg:col-span-7">
            {faqs.map((f) => (
              <div
                key={f._id}
                className="flex items-start justify-between gap-3 rounded-sm border border-[#E5E5DF] bg-white p-4 text-xs"
              >
                <div>
                  <Badge variant="neutral">{f.category}</Badge>
                  <p className="mt-1 font-semibold text-[#252B29]">{f.question}</p>
                  <p className="mt-1 text-[#747B77]">{f.answer}</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await api.delete(`/cms/faqs/${f._id}`);
                    loadAll();
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#B94B45]" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'testimonials' && (
        <div className="space-y-3">
          {testimonials.map((t) => (
            <div
              key={t._id}
              className="flex items-start justify-between gap-4 rounded-sm border border-[#E5E5DF] bg-white p-4 text-xs"
            >
              <div>
                <p className="font-semibold text-[#252B29]">
                  {t.clientName} ({t.clientRole}) — {t.serviceUsed}
                </p>
                <p className="mt-1 text-[#747B77]">“{t.content}”</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={async () => {
                  await api.delete(`/cms/testimonials/${t._id}`);
                  loadAll();
                }}
              >
                <Trash2 className="h-3.5 w-3.5 text-[#B94B45]" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminMediaLibrary() {
  const [items, setItems] = useState([]);
  const [file, setFile] = useState(null);
  const [altText, setAltText] = useState('');

  const load = () => api.get('/cms/media').then((r) => setItems(r.data.media || [])).catch(() => {});
  useEffect(load, []);

  const upload = async (e) => {
    e.preventDefault();
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('altText', altText);
    await api.post('/cms/media', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setFile(null);
    setAltText('');
    load();
  };

  return (
    <div className="space-y-6">
      <Alert type="info">
        Media Library hanya untuk aset publik website (banner, thumbnail artikel, logo). Dokumen perkara dan identitas pengacara disimpan terpisah di penyimpanan privat.
      </Alert>
      <form onSubmit={upload} className="rounded-sm border border-[#E5E5DF] bg-white p-5 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium mb-1">File Gambar Publik (JPG/PNG/WebP/SVG)</label>
          <input
            type="file"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full rounded-sm border border-[#E5E5DF] px-3 py-2 text-xs"
          />
        </div>
        <div className="flex-1 min-w-[180px]">
          <Input label="Alt Text" value={altText} onChange={(e) => setAltText(e.target.value)} />
        </div>
        <Button type="submit" disabled={!file}>
          <Upload className="h-4 w-4" /> Unggah
        </Button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((m) => (
          <div key={m._id} className="rounded-sm border border-[#E5E5DF] bg-white p-3 space-y-2 text-xs">
            <img src={m.url} alt={m.altText || m.filename} className="h-32 w-full rounded-sm object-cover bg-[#F7F6F2]" />
            <p className="truncate font-medium">{m.filename}</p>
            <p className="text-[11px] text-[#747B77]">{(m.sizeBytes / 1024).toFixed(1)} KB</p>
            <div className="flex justify-between">
              <button
                onClick={() => navigator.clipboard?.writeText(m.url)}
                className="text-[#183B36] underline cursor-pointer"
              >
                Salin URL
              </button>
              <button
                onClick={async () => {
                  await api.delete(`/cms/media/${m._id}`);
                  load();
                }}
                className="text-[#B94B45] cursor-pointer"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
