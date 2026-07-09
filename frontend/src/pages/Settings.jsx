import { useSelector, useDispatch } from 'react-redux'
import { toggleTheme } from '../store/userSlice'

export default function Settings() {
  const user = useSelector((state) => state.user)
  const dispatch = useDispatch()

  return (
    <div className="p-6">
      <h1 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">Settings</h1>
      <div className="card max-w-lg p-5">
        <h2 className="mb-4 text-sm font-bold text-slate-900 dark:text-white">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Dark Mode</p>
            <p className="text-xs text-slate-400">Toggle between light and dark theme</p>
          </div>
          <button
            onClick={() => dispatch(toggleTheme())}
            className={`h-6 w-11 rounded-full transition ${user.theme === 'dark' ? 'bg-brand-600' : 'bg-slate-300'}`}
          >
            <span className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${user.theme === 'dark' ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>
    </div>
  )
}
