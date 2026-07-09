import { useGetInteractionsQuery } from '../store/apiSlice'
import { TrendingUp, Users, MessageSquare, Smile } from 'lucide-react'

export default function Dashboard() {
  const { data: interactions = [], isLoading } = useGetInteractionsQuery({ limit: 100 })

  const total = interactions.length
  const positive = interactions.filter((i) => i.sentiment === 'Positive').length
  const uniqueHcps = new Set(interactions.map((i) => i.hcp_name)).size

  const stats = [
    { label: 'Total Interactions', value: total, icon: MessageSquare, color: 'text-brand-600 bg-brand-50 dark:bg-brand-950/40' },
    { label: 'Unique HCPs Engaged', value: uniqueHcps, icon: Users, color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/40' },
    { label: 'Positive Sentiment', value: total ? `${Math.round((positive / total) * 100)}%` : '0%', icon: Smile, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' },
    { label: 'This Month Trend', value: '+12%', icon: TrendingUp, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40' },
  ]

  return (
    <div className="p-6">
      <h1 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">Dashboard</h1>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
              <Icon size={18} />
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
            <p className="text-xs font-medium text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Recent Interactions</h2>
        {isLoading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : interactions.length === 0 ? (
          <p className="text-sm text-slate-400">No interactions logged yet. Head to Interactions → Log to get started.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {interactions.slice(0, 6).map((i) => (
              <div key={i.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{i.hcp_name}</p>
                  <p className="text-xs text-slate-400">{i.interaction_type} · {i.interaction_date}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800">
                  {i.sentiment || 'N/A'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
