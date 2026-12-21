import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, LayoutDashboard, Package, ShieldCheck, Users } from 'lucide-react';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/packages', label: 'Packages Management', icon: Package },
  { to: '/admin/credential-requests', label: 'Credential Approvals', icon: ShieldCheck },
];

export function AdminPageShell({ eyebrow = 'Administration', title, description, children, actions }) {
  return (
    <main className="page-glow min-h-[75vh] px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.16em] text-blue-200">{eyebrow}</p>
            <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{title}</h1>
            {description && <p className="mt-2 max-w-2xl text-sm text-slate-400">{description}</p>}
          </div>
          {actions}
        </div>
        <nav aria-label="Admin sections" className="mb-7 grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[.025] p-2 lg:grid-cols-4">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex items-center gap-2 rounded-xl px-3 py-3 text-xs font-medium transition sm:text-sm ${isActive ? 'bg-blue-500 text-white shadow-lg shadow-blue-950/30' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
              <Icon size={16} /> <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>
        {children}
      </div>
    </main>
  );
}

export function AdminStat({ label, value, hint, icon: Icon }) {
  return <article className="glass-strong rounded-2xl p-5">
    <div className="flex items-center justify-between gap-4"><p className="text-sm text-slate-400">{label}</p>{Icon && <span className="rounded-xl bg-blue-400/10 p-2.5 text-blue-200"><Icon size={18}/></span>}</div>
    <p className="mt-3 font-display text-3xl font-bold text-white">{value}</p>
    {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
  </article>;
}

export function SectionHeading({ title, to, linkLabel = 'View all' }) {
  return <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-lg font-semibold">{title}</h2>{to && <Link to={to} className="inline-flex items-center gap-1 text-sm text-blue-200 hover:text-white">{linkLabel}<ArrowUpRight size={14}/></Link>}</div>;
}

export const cardClass = 'glass-strong rounded-3xl p-5 sm:p-6';
