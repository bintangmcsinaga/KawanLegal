import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Scale, Menu, X, ArrowRight, Mail, Phone, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui';
import api from '../../api/client';

const DEFAULT_NAV = [
  { label: 'Beranda', href: '/' },
  { label: 'Layanan Hukum', href: '/layanan' },
  { label: 'Cari Pengacara', href: '/pengacara' },
  { label: 'Artikel', href: '/artikel' },
  { label: 'Tentang Kami', href: '/tentang-kami' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Kontak', href: '/kontak' },
];

export default function PublicLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api
      .get('/cms/settings')
      .then((res) => setSettings(res.data.settings))
      .catch(() => {});
  }, []);

  const navItems = settings?.navigation?.length ? settings.navigation : DEFAULT_NAV;
  const dashboardPath =
    user?.role === 'admin'
      ? '/admin'
      : user?.role === 'lawyer'
        ? '/lawyer'
        : '/customer';

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#252B29]">
      <header className="sticky top-0 z-40 border-b border-[#E5E5DF] bg-white/95 backdrop-blur-xs">
        <div className="container-editorial flex h-18 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#183B36] text-[#C6A46A]">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-serif-heading text-lg font-semibold leading-none text-[#183B36]">
                {settings?.siteName || 'Kawan Legal'}
              </span>
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#747B77]">
                Legal Service Platform
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium ${
                    isActive
                      ? 'text-[#183B36] underline decoration-[#C6A46A] decoration-2 underline-offset-8'
                      : 'text-[#747B77] hover:text-[#183B36]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            {user ? (
              <>
                <Link to={dashboardPath}>
                  <Button variant="secondary" size="sm">
                    Dashboard ({user.role === 'admin' ? 'Admin' : user.role === 'lawyer' ? 'Advokat' : 'Klien'})
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                >
                  Keluar
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Masuk
                  </Button>
                </Link>
                <Link to="/pengacara">
                  <Button variant="primary" size="sm">
                    Konsultasi Sekarang
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            className="rounded-sm border border-[#E5E5DF] p-2 text-[#183B36] lg:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E5E5DF] bg-white px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-1 text-sm font-medium text-[#252B29] hover:text-[#183B36]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-[#E5E5DF] pt-3">
                {user ? (
                  <Link to={dashboardPath} onClick={() => setMenuOpen(false)}>
                    <Button className="w-full" variant="primary">
                      Buka Dashboard
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMenuOpen(false)}>
                      <Button className="w-full" variant="outline">
                        Masuk
                      </Button>
                    </Link>
                    <Link to="/register" onClick={() => setMenuOpen(false)}>
                      <Button className="w-full" variant="primary">
                        Daftar Akun
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#183B36] bg-[#102B27] text-[#E5E5DF]">
        <div className="container-editorial py-14">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#183B36] text-[#C6A46A]">
                  <Scale className="h-5 w-5" />
                </div>
                <span className="font-serif-heading text-xl font-semibold text-white">
                  {settings?.siteName || 'Kawan Legal'}
                </span>
              </div>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#E5E5DF]/75">
                {settings?.footer?.aboutText ||
                  'Platform layanan hukum digital yang menghubungkan masyarakat dan pelaku usaha dengan advokat profesional terverifikasi secara transparan.'}
              </p>
              <div className="mt-5 space-y-2 text-xs text-[#E5E5DF]/75">
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-[#C6A46A]" />
                  {settings?.contactEmail || 'halo@kawanlegal.id'}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-[#C6A46A]" />
                  {settings?.contactPhone || '+62 21 5088 2400'}
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6A46A]" />
                  {settings?.contactAddress || 'Jl. Jend. Sudirman Kav. 45, Jakarta Selatan'}
                </p>
              </div>
            </div>

            <div className="md:col-span-3">
              <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                Navigasi
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E5E5DF]/80">
                <li><Link to="/layanan" className="hover:text-white">Layanan Hukum</Link></li>
                <li><Link to="/pengacara" className="hover:text-white">Direktori Pengacara</Link></li>
                <li><Link to="/artikel" className="hover:text-white">Artikel & Edukasi</Link></li>
                <li><Link to="/tentang-kami" className="hover:text-white">Tentang Kami</Link></li>
                <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
                <li><Link to="/kontak" className="hover:text-white">Kontak</Link></li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#C6A46A]">
                Akses & Kebijakan
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E5E5DF]/80">
                <li><Link to="/register" className="hover:text-white">Daftar sebagai Klien</Link></li>
                <li><Link to="/register?role=lawyer" className="hover:text-white">Bergabung sebagai Advokat</Link></li>
                <li><Link to="/kebijakan-privasi" className="hover:text-white">Kebijakan Privasi (UU PDP)</Link></li>
              </ul>
              <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#E5E5DF]/60">
                Informasi pada situs ini bersifat edukatif dan tidak secara otomatis membentuk hubungan kuasa hukum sebelum adanya kesepakatan resmi.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#E5E5DF]/60 sm:flex-row">
            <p>{settings?.footer?.copyrightText || '© 2026 Kawan Legal. Seluruh hak cipta dilindungi.'}</p>
            <p>Kepatuhan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
