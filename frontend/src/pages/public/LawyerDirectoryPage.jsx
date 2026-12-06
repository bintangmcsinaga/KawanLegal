import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import {
  Breadcrumb,
  Button,
  Input,
  Select,
  LawyerCard,
  Pagination,
  EmptyState,
} from '../../components/ui';
import api from '../../api/client';

export default function LawyerDirectoryPage() {
  const [lawyers, setLawyers] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    specialization: '',
    location: '',
    maxFee: '',
    available: '',
    sort: 'relevance',
    page: 1,
  });

  useEffect(() => {
    api
      .get('/lawyers/specializations')
      .then((res) => setSpecializations(res.data.specializations || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== '' && v !== null)
    );
    api
      .get('/lawyers', { params })
      .then((res) => {
        setLawyers(res.data.lawyers || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => setLawyers([]))
      .finally(() => setLoading(false));
  }, [filters]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: key === 'page' ? value : 1 }));
  };

  return (
    <PublicLayout>
      <section className="border-b border-[#E5E5DF] bg-white py-10">
        <div className="container-editorial">
          <Breadcrumb items={[{ label: 'Beranda', href: '/' }, { label: 'Direktori Pengacara' }]} />
          <h1 className="mt-4 font-serif-heading text-3xl font-semibold text-[#252B29] lg:text-4xl">
            Direktori Pengacara Terverifikasi
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#747B77]">
            Seluruh advokat yang tampil di direktori ini telah melewati verifikasi izin praktik dan dokumen profesi oleh tim Kawan Legal.
          </p>

          {/* Search & Filters */}
          <div className="mt-6 grid gap-3 rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-4 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#747B77]" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Cari nama pengacara atau keahlian..."
                className="w-full rounded-sm border border-[#E5E5DF] bg-white py-2.5 pl-9 pr-3 text-sm focus:border-[#183B36] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <Select
                value={filters.specialization}
                onChange={(e) => updateFilter('specialization', e.target.value)}
              >
                <option value="">Semua Spesialisasi</option>
                {specializations.map((s) => (
                  <option key={s._id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-2">
              <Input
                placeholder="Wilayah (mis. Jakarta)"
                value={filters.location}
                onChange={(e) => updateFilter('location', e.target.value)}
              />
            </div>

            <div className="md:col-span-3">
              <Select value={filters.sort} onChange={(e) => updateFilter('sort', e.target.value)}>
                <option value="relevance">Urutkan: Relevansi</option>
                <option value="experience">Pengalaman Terlama</option>
                <option value="rating">Rating Tertinggi</option>
                <option value="fee_asc">Tarif Terendah</option>
                <option value="fee_desc">Tarif Tertinggi</option>
              </Select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 md:col-span-12">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#747B77]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.available === 'true'}
                    onChange={(e) => updateFilter('available', e.target.checked ? 'true' : '')}
                    className="accent-[#183B36]"
                  />
                  Hanya tampilkan yang tersedia
                </label>
                <div className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Tarif maks:</span>
                  <select
                    value={filters.maxFee}
                    onChange={(e) => updateFilter('maxFee', e.target.value)}
                    className="rounded-sm border border-[#E5E5DF] bg-white px-2 py-1 text-xs"
                  >
                    <option value="">Semua Tarif</option>
                    <option value="250000">≤ Rp 250.000</option>
                    <option value="300000">≤ Rp 300.000</option>
                    <option value="500000">≤ Rp 500.000</option>
                  </select>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setFilters({
                    search: '',
                    specialization: '',
                    location: '',
                    maxFee: '',
                    available: '',
                    sort: 'relevance',
                    page: 1,
                  })
                }
              >
                Reset Filter
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container-editorial">
          <p className="mb-6 text-xs text-[#747B77]">
            Menampilkan <strong className="text-[#252B29]">{lawyers.length}</strong> dari{' '}
            <strong className="text-[#252B29]">{pagination.total}</strong> pengacara terverifikasi
          </p>

          {loading ? (
            <p className="py-12 text-center text-sm text-[#747B77]">Memuat direktori pengacara...</p>
          ) : lawyers.length === 0 ? (
            <EmptyState
              title="Pengacara tidak ditemukan"
              description="Coba ubah kata kunci pencarian atau longgarkan filter spesialisasi dan wilayah."
            />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {lawyers.map((lawyer) => (
                  <LawyerCard key={lawyer._id} lawyer={lawyer} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(p) => updateFilter('page', p)}
              />
            </>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
