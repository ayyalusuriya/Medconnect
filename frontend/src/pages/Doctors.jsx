import { useMemo } from 'react'
import { useGetInteractionsQuery } from '../store/apiSlice'
import { Stethoscope } from 'lucide-react'

export default function Doctors() {
  const { data: interactions = [] } = useGetInteractionsQuery({ limit: 200 })

  const doctors = useMemo(() => {
    const map = new Map()
    interactions.forEach((i) => {
      if (!map.has(i.hcp_name)) {
        map.set(i.hcp_name, { name: i.hcp_name, count: 0, lastDate: i.interaction_date })
      }
      const entry = map.get(i.hcp_name)
      entry.count += 1
      if (i.interaction_date > entry.lastDate) entry.lastDate = i.interaction_date
    })
    return Array.from(map.values())
  }, [interactions])

  return (
    <div className="p-6">
      <h1 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">Doctors</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {doctors.length === 0 && (
          <p className="col-span-full text-sm text-slate-400">No HCPs on file yet — log an interaction to add one.</p>
        )}
        {doctors.map((d) => (
          <div key={d.name} className="card flex items-center gap-3 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-950/40">
              <Stethoscope size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{d.name}</p>
              <p className="text-xs text-slate-400">{d.count} interaction(s) · last {d.lastDate}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
