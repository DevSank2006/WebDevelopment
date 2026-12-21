import { NavLink } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const adminSections = [
  { label: 'Dashboard', to: '/admin/dashboard', end: true },
  { label: 'Users', to: '/admin/users' },
  { label: 'Packages', to: '/admin/packages' },
  { label: 'Credential approvals', to: '/admin/credential-requests' },
];

export function AdminPageLayout({ title, description, actions, children }) {
  return (
    <main className="page-glow min-h-[75vh] px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-blue-200">
              Administration
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              {title}
            </h1>
            {description && (
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                {description}
              </p>
            )}
          </div>
          {actions || (
            <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-200 sm:self-auto">
              <ShieldCheck size={16} /> Admin access
            </div>
          )}
        </div>

        <nav
          aria-label="Admin pages"
          className="mb-7 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[.025] p-2 lg:grid-cols-4"
        >
          {adminSections.map(({ label, to, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `rounded-xl px-3 py-3 text-center text-xs font-medium transition sm:text-sm ${
                  isActive
                    ? 'bg-blue-500 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {children}
      </div>
    </main>
  );
}

export function AdminStatCard({ label, value, detail, icon: Icon }) {
  return (
    <article className="glass-strong rounded-2xl p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{label}</p>
        {Icon && (
          <span className="rounded-xl bg-blue-400/10 p-2.5 text-blue-200">
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-white">{value}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </article>
  );
}

export function AdminStatusBadge({ status }) {
  const normalizedStatus = String(status || 'ACTIVE').toUpperCase();
  const color =
    normalizedStatus === 'ACTIVE' || normalizedStatus === 'APPROVED'
      ? 'bg-emerald-300/10 text-emerald-200'
      : normalizedStatus === 'PENDING' ||
      normalizedStatus=="REJECTED" ||
      normalizedStatus=="BLOCKED"
        ? 'bg-amber-300/10 text-red-200'
        : 'bg-green-300/10 text-green-200';

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${color}`}>
      {normalizedStatus.charAt(0) + normalizedStatus.slice(1).toLowerCase()}
    </span>
  );
}

export const adminCardClass = 'glass-strong rounded-3xl p-5 sm:p-6';
export const adminInputClass =
  'mt-2 w-full rounded-xl border border-white/10 bg-[#080d20]/80 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-400/50';
