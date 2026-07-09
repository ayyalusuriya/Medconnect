import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Trash2, Plus, Search } from 'lucide-react'
import { useGetInteractionsQuery, useDeleteInteractionMutation } from '../store/apiSlice'

export default function InteractionsList() {
  const [search, setSearch] = useState('')
  const { data: interactions = [], isLoading } = useGetInteractionsQuery({ hcp_name: search || undefined })
  const [deleteInteraction] = useDeleteInteractionMutation()

  const handleDelete = async (id) => {
    try {
      await deleteInteraction(id).unwrap()
      toast.success('Interaction deleted.')
    } catch {
      toast.error('Failed to delete interaction.')
    }
  }

  return (
    <div className="p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Interactions</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">All logged HCP interactions</p>
        </div>
        <Link to="/interactions/log" className="btn-primary">
          <Plus size={16} /> Log New Interaction
        </Link>
      </div>

      <div className="card">
        <div className="border-b border-slate-100 p-4 dark:border-slate-800">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by HCP name..."
              className="field-input pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-400 dark:border-slate-800">
                <th className="px-4 py-3">HCP Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Sentiment</th>
                <th className="px-4 py-3">Summary</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-400">Loading...</td></tr>
              ) : interactions.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-400">No interactions found.</td></tr>
              ) : (
                interactions.map((i) => (
                  <tr key={i.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-semibold text-slate-800 dark:text-slate-100">{i.hcp_name}</td>
                    <td className="px-4 py-3 text-slate-500">{i.interaction_type}</td>
                    <td className="px-4 py-3 text-slate-500">{i.interaction_date}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800">
                        {i.sentiment || 'N/A'}
                      </span>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-500">{i.summary || '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleDelete(i.id)} className="btn-ghost !px-2 text-rose-500 hover:bg-rose-50">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
