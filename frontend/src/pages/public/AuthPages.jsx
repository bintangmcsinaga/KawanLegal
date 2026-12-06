import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PublicLayout from '../../components/layout/PublicLayout';
import { Button, Input, Alert } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      const role = data.user.role;
      navigate(role === 'admin' ? '/admin' : role === 'lawyer' ? '/lawyer' : '/customer');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal masuk. Periksa email dan kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (e, p) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <PublicLayout>
      <section className="py-14">
        <div className="container-editorial max-w-md">
          <div className="rounded-sm border border-[#E5E5DF] bg-white p-8">
            <h1 className="font-serif-heading text-2xl font-semibold text-[#252B29]">
              Masuk ke Kawan Legal
            </h1>
            <p className="mt-1.5 text-sm text-[#747B77]">
              Akses dashboard konsultasi, pemesanan jasa, atau pengelolaan CMS.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && <Alert type="danger">{error}</Alert>}
              <Input
                label="Email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
              />
              <Input
                label="Kata Sandi"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Memproses...' : 'Masuk'}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-[#747B77]">
              Belum memiliki akun?{' '}
              <Link to="/register" className="font-semibold text-[#183B36] hover:underline">
                Daftar sekarang
              </Link>
            </p>

            {/* Demo Quick-Login Helper */}
            <div className="mt-6 border-t border-[#E5E5DF] pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#747B77]">
                Akun Pengujian (Seed Data)
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickFill('budi.santoso@email.com', 'Customer123!')}
                  className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] px-2 py-1.5 text-xs font-medium text-[#252B29] hover:border-[#183B36] cursor-pointer"
                >
                  Customer
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('hendra.wijaya@kawanlegal.id', 'Lawyer123!')}
                  className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] px-2 py-1.5 text-xs font-medium text-[#252B29] hover:border-[#183B36] cursor-pointer"
                >
                  Advokat
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('admin@kawanlegal.id', 'Admin123!')}
                  className="rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] px-2 py-1.5 text-xs font-medium text-[#252B29] hover:border-[#183B36] cursor-pointer"
                >
                  Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'lawyer' ? 'lawyer' : 'customer';

  const [form, setForm] = useState({
    role: initialRole,
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    professionalTitle: 'S.H., Advokat',
    organization: 'PERADI',
    practiceLocation: 'Jakarta',
    experienceYears: 2,
    privacyAccepted: true,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await register(form);
      navigate(data.user.role === 'lawyer' ? '/lawyer/profile' : '/customer');
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal mendaftar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="py-12">
        <div className="container-editorial max-w-lg">
          <div className="rounded-sm border border-[#E5E5DF] bg-white p-8">
            <h1 className="font-serif-heading text-2xl font-semibold text-[#252B29]">
              Buat Akun Kawan Legal
            </h1>
            <p className="mt-1.5 text-sm text-[#747B77]">
              Pilih peran Anda untuk memulai layanan hukum digital.
            </p>

            {/* Role Toggle */}
            <div className="mt-5 grid grid-cols-2 gap-2 rounded-sm border border-[#E5E5DF] bg-[#F7F6F2] p-1">
              {[
                { key: 'customer', label: 'Pengguna / Klien' },
                { key: 'lawyer', label: 'Advokat / Pengacara' },
              ].map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => setForm({ ...form, role: r.key })}
                  className={`rounded-sm py-2 text-xs font-semibold cursor-pointer ${
                    form.role === r.key
                      ? 'bg-[#183B36] text-white'
                      : 'text-[#747B77] hover:text-[#252B29]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && <Alert type="danger">{error}</Alert>}
              <Input
                label="Nama Lengkap"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <Input
                  label="Kata Sandi (min. 6 karakter)"
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Nomor Telepon"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  label="Kota Domisili"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>

              {form.role === 'lawyer' && (
                <div className="space-y-4 border-t border-[#E5E5DF] pt-4">
                  <Alert type="info">
                    Profil pengacara akan berstatus <strong>Menunggu Verifikasi</strong> dan tidak dipublikasikan hingga dokumen profesi disetujui administrator.
                  </Alert>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Gelar Profesional"
                      value={form.professionalTitle}
                      onChange={(e) => setForm({ ...form, professionalTitle: e.target.value })}
                    />
                    <Input
                      label="Organisasi Profesi"
                      value={form.organization}
                      onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Wilayah Praktik"
                      value={form.practiceLocation}
                      onChange={(e) => setForm({ ...form, practiceLocation: e.target.value })}
                    />
                    <Input
                      label="Pengalaman Praktik (Tahun)"
                      type="number"
                      min={0}
                      value={form.experienceYears}
                      onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <label className="flex items-start gap-2.5 text-xs text-[#747B77] cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={form.privacyAccepted}
                  onChange={(e) => setForm({ ...form, privacyAccepted: e.target.checked })}
                  className="mt-0.5 accent-[#183B36]"
                />
                <span>
                  Saya telah membaca dan menyetujui{' '}
                  <Link to="/kebijakan-privasi" className="text-[#183B36] underline">
                    Kebijakan Privasi
                  </Link>{' '}
                  serta pemrosesan data pribadi sesuai UU No. 27 Tahun 2022.
                </span>
              </label>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-[#747B77]">
              Sudah punya akun?{' '}
              <Link to="/login" className="font-semibold text-[#183B36] hover:underline">
                Masuk di sini
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
