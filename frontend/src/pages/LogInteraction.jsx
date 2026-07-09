import InteractionForm from '../components/InteractionForm'
import ChatAssistant from '../components/ChatAssistant'

export default function LogInteraction() {
  return (
    <div className="flex h-full flex-col p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Log HCP Interaction</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Record a new interaction using the structured form or the AI Chat Assistant — both save to the same record.
        </p>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-6 overflow-hidden lg:grid-cols-2">
        <InteractionForm />
        <ChatAssistant />
      </div>
    </div>
  )
}
