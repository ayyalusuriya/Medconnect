import { useSelector, useDispatch } from 'react-redux'
import { Search, Bell, Sun, Moon, ChevronDown } from 'lucide-react'
import { toggleTheme } from '../store/userSlice'

export default function Navbar() {
  const user = useSelector((state) => state.user)
  const dispatch = useDispatch()

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-slate-200 bg-white px-6 dark:bg-slate-850 dark:border-slate-800">
      <div className="relative w-full max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search doctors, interactions, reports..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm
          text-slate-700 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none
          focus:ring-2 focus:ring-brand-500/20 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={() => dispatch(toggleTheme())}
          className="btn-ghost !px-2.5"
          aria-label="Toggle theme"
          title="Toggle light / dark mode"
        >
          {user.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <button className="btn-ghost relative !px-2.5" aria-label="Notifications">
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-850" />
        </button>

        <div className="mx-1 h-6 w-px bg-slate-200 dark:bg-slate-700" />

        <button className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-900 dark:text-brand-300">
            {user.avatarInitials}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold leading-tight text-slate-800 dark:text-slate-100">{user.name}</p>
            <p className="text-[11px] text-slate-400">{user.role}</p>
          </div>
          <ChevronDown size={14} className="text-slate-400" />
        </button>
      </div>
    </header>
  )
}
