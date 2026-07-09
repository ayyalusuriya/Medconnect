import { useMemo } from 'react'
import { useGetInteractionsQuery } from '../store/apiSlice'

export default function Reports() {
  const { data: interactions = [] } = useGetInteractionsQuery({ limit: 200 })

  const bySentiment = useMemo(() => {
    const counts = { Positive: 0, Neutral: 0, Negative: 0 }
    interactions.forEach((i) => { if (i.sentiment) counts[i.sentiment] = (counts[i.sentiment] || 0) + 1 })
    return counts
  }, [interactions])

  const byType = useMemo(() => {
    const counts = {}
    interactions.forEach((i) => { counts[i.interaction_type] = (counts[i.interaction_type] || 0) + 1 })
    return counts
  }, [interactions])

  const maxSentiment = Math.max(1, ...Object.values(bySentiment))
  const maxType = Math.max(1, ...Object.values(byType))

  return (
    <div className="p-6">
      <h1 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">Reports</h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Sentiment Breakdown</h2>
          <div className="space-y-3">
            {Object.entries(bySentiment).map(([label, value]) => (
              <div key={label}>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-500">
                  <span>{label}</span><span>{value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-2 rounded-full bg-brand-500" style={{ width: `${(value / maxSentiment) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Interactions by Type</h2>
          <div className="space-y-3">
            {Object.entries(byType).map(([label, value]) => (
              <div key={label}>
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-500">
                  <span>{label}</span><span>{value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div className="h-2 rounded-full bg-violet-500" style={{ width: `${(value / maxType) * 100}%` }} />
                </div>
              </div>
            ))}
            {Object.keys(byType).length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
