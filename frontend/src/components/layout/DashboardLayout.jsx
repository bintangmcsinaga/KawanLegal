import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Scale, Bell, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';

export default function DashboardLayout({ title, roleLabel, navItems, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api
      .get('/notifications')
      .then((res) => setUnreadCount(res.data.unreadCount || 0))
      .catch(() => {});
  }, []);

  const notifPath =
    user?.role === 'customer'
      ? '/customer/notifications'
      : user?.role === 'lawyer'
        ? '/lawyer'
        : '/admin';

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#102B27] text-[#E5E5DF]">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#183B36] text-[#C6A46A]">
            <Scale className="h-4 w-4" />
          </div>
          <div>
            <span className="block font-serif-heading text-sm font-semibold text-white">
              Kawan Legal
            </span>
            <span className="text-[10px] uppercase tracking-widest text-[#C6A46A]">{roleLabel}</span>
          </div>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="text-white/70 lg:hidden"
          aria-label="Tutup sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium ${
                  isActive
                    ? 'bg-[#183B36] text-white border-l-2 border-[#C6A46A]'
                    : 'text-[#E5E5DF]/75 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" />}
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-sm px-3 py-2 text-xs text-[#E5E5DF]/75 hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Lihat Website Publik
        </Link>
        <button
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
          className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-xs text-[#E5E5DF]/75 hover:bg-white/5 hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar ({user?.name?.split(' ')[0]})
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F6F2]">
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64">{SidebarContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5E5DF] bg-white px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-sm border border-[#E5E5DF] p-2 text-[#183B36] lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-sans text-base font-semibold text-[#252B29]">{title}</h1>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to={notifPath}
              className="relative rounded-sm p-2 text-[#747B77] hover:bg-[#F7F6F2] hover:text-[#183B36]"
              title="Notifikasi"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B94B45] px-1 text-[10px] font-semibold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-[#252B29]">{user?.name}</p>
              <p className="text-[11px] text-[#747B77]">{user?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
