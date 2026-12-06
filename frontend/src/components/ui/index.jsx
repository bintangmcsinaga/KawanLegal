import { Link } from 'react-router-dom';
import { X, MapPin, Briefcase, Star, CheckCircle2, ChevronRight } from 'lucide-react';
import { formatIDR, getStatusInfo } from '../../utils/format';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#183B36]/30';
  const variants = {
    primary: 'bg-[#183B36] text-white hover:bg-[#102B27] border border-[#183B36]',
    secondary: 'bg-white text-[#183B36] hover:bg-[#F7F6F2] border border-[#183B36]',
    outline: 'bg-white text-[#252B29] hover:bg-[#F7F6F2] border border-[#E5E5DF]',
    gold: 'bg-[#C6A46A] text-[#102B27] hover:bg-[#b59359] border border-[#C6A46A]',
    danger: 'bg-[#B94B45] text-white hover:bg-[#9c3d38] border border-[#B94B45]',
    ghost: 'bg-transparent text-[#252B29] hover:bg-[#E5E5DF]/50 border border-transparent',
  };
  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2.5',
    lg: 'text-sm px-6 py-3',
  };
  return (
    <button
      type={type}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-[#252B29]">{label}</label>}
      <input
        className={`w-full rounded-sm border border-[#E5E5DF] bg-white px-3.5 py-2.5 text-sm text-[#252B29] placeholder:text-[#747B77]/70 focus:border-[#183B36] focus:outline-none ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#B94B45]">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-[#252B29]">{label}</label>}
      <select
        className={`w-full rounded-sm border border-[#E5E5DF] bg-white px-3.5 py-2.5 text-sm text-[#252B29] focus:border-[#183B36] focus:outline-none ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-[#B94B45]">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, className = '', rows = 4, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-medium text-[#252B29]">{label}</label>}
      <textarea
        rows={rows}
        className={`w-full rounded-sm border border-[#E5E5DF] bg-white px-3.5 py-2.5 text-sm text-[#252B29] placeholder:text-[#747B77]/70 focus:border-[#183B36] focus:outline-none ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-[#B94B45]">{error}</p>}
    </div>
  );
}

export function Badge({ children, variant = 'neutral', className = '' }) {
  const styles = {
    primary: 'bg-[#183B36]/10 text-[#183B36] border-[#183B36]/20',
    success: 'bg-[#367B58]/10 text-[#367B58] border-[#367B58]/25',
    warning: 'bg-[#B98538]/12 text-[#8F6525] border-[#B98538]/30',
    danger: 'bg-[#B94B45]/10 text-[#B94B45] border-[#B94B45]/25',
    gold: 'bg-[#C6A46A]/18 text-[#7C5F2C] border-[#C6A46A]/40',
    neutral: 'bg-[#F7F6F2] text-[#747B77] border-[#E5E5DF]',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-xs font-medium ${styles[variant] || styles.neutral} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const info = getStatusInfo(status);
  return <Badge variant={info.variant}>{info.label}</Badge>;
}

export function Modal({ open, onClose, title, children, maxWidth = 'max-w-xl' }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B27]/50 p-4">
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-sm border border-[#E5E5DF] bg-white`}
      >
        <div className="flex items-center justify-between border-b border-[#E5E5DF] px-6 py-4">
          <h3 className="font-serif-heading text-lg font-semibold text-[#252B29]">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-sm p-1 text-[#747B77] hover:bg-[#F7F6F2] hover:text-[#252B29]"
            aria-label="Tutup"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function AvatarInitials({ name = 'KL', photoUrl = '', size = 'md' }) {
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();
  const sizes = {
    sm: 'h-9 w-9 text-xs',
    md: 'h-12 w-12 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={name}
        className={`${sizes[size]} rounded-sm border border-[#E5E5DF] object-cover`}
      />
    );
  }
  return (
    <div
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-sm border border-[#183B36]/20 bg-[#183B36] font-serif-heading font-semibold text-[#F7F6F2]`}
    >
      {initials}
    </div>
  );
}

export function Breadcrumb({ items }) {
  return (
    <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[#747B77]">
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5">
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5" />}
          {item.href ? (
            <Link to={item.href} className="hover:text-[#183B36]">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-[#252B29]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Alert({ type = 'info', children }) {
  const styles = {
    info: 'border-[#183B36]/25 bg-[#183B36]/5 text-[#183B36]',
    success: 'border-[#367B58]/30 bg-[#367B58]/10 text-[#25593E]',
    warning: 'border-[#B98538]/30 bg-[#B98538]/10 text-[#7F5A20]',
    danger: 'border-[#B94B45]/30 bg-[#B94B45]/10 text-[#963833]',
  };
  return <div className={`rounded-sm border px-4 py-3 text-sm ${styles[type]}`}>{children}</div>;
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-sm border border-dashed border-[#E5E5DF] bg-white px-6 py-12 text-center">
      <p className="font-serif-heading text-lg font-medium text-[#252B29]">{title}</p>
      {description && <p className="mx-auto mt-1.5 max-w-md text-sm text-[#747B77]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LawyerCard({ lawyer }) {
  return (
    <article className="flex flex-col justify-between rounded-sm border border-[#E5E5DF] bg-white p-6 transition-colors hover:border-[#183B36]/40">
      <div>
        <div className="flex items-start gap-4">
          <AvatarInitials name={lawyer.fullName} photoUrl={lawyer.profilePhoto} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate font-serif-heading text-lg font-semibold text-[#252B29]">
                {lawyer.fullName}
              </h3>
              {lawyer.licenseVerified && (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#367B58]" title="Izin Terverifikasi" />
              )}
            </div>
            <p className="text-xs font-medium text-[#747B77]">{lawyer.professionalTitle}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#747B77]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#C6A46A]" />
                {lawyer.practiceLocation}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5 text-[#C6A46A]" />
                {lawyer.experienceYears} thn pengalaman
              </span>
              {lawyer.ratingAvg > 0 && (
                <span className="inline-flex items-center gap-1 text-[#252B29]">
                  <Star className="h-3.5 w-3.5 fill-[#C6A46A] text-[#C6A46A]" />
                  {lawyer.ratingAvg.toFixed(1)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {(lawyer.specializationNames || []).slice(0, 3).map((spec) => (
            <Badge key={spec} variant="neutral">
              {spec}
            </Badge>
          ))}
        </div>

        {lawyer.biography && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#747B77]">
            {lawyer.biography}
          </p>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[#E5E5DF] pt-4">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-[#747B77]">Konsultasi mulai</p>
          <p className="text-sm font-semibold text-[#183B36]">{formatIDR(lawyer.consultationFee)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={lawyer.isAvailable ? 'success' : 'neutral'}>
            {lawyer.isAvailable ? 'Tersedia' : 'Penuh'}
          </Badge>
          <Link to={`/pengacara/${lawyer.slug}`}>
            <Button size="sm" variant="primary">
              Lihat Profil
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Sebelumnya
      </Button>
      <span className="px-3 text-xs text-[#747B77]">
        Halaman {page} dari {totalPages}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Berikutnya
      </Button>
    </div>
  );
}
