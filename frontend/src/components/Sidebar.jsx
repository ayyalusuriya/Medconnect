import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Stethoscope, MessagesSquare, BarChart3, Settings as SettingsIcon, Activity } from 'lucide-react'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/interactions/log', label: 'Interactions', icon: MessagesSquare },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

export default function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:bg-slate-850 dark:border-slate-800 md:flex">
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
          <Activity size={18} strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-sm font-bold leading-tight text-slate-900 dark:text-white">MedConnect</p>
          <p className="text-[11px] font-medium text-slate-400">CRM for HCPs</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
            }
          >
            <Icon size={18} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="m-3 rounded-xl2 bg-gradient-to-br from-brand-600 to-brand-800 p-4 text-white">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-100">AI Assistant</p>
        <p className="mt-1 text-sm font-medium leading-snug">Log visits in seconds by just typing or speaking.</p>
      </div>
    </aside>
  )
}
