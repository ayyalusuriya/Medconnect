import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import LogInteraction from './pages/LogInteraction'
import Dashboard from './pages/Dashboard'
import Doctors from './pages/Doctors'
import InteractionsList from './pages/InteractionsList'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

export default function App() {
  const theme = useSelector((state) => state.user.theme)

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-925 text-slate-900 dark:text-slate-100">
        <Sidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Navbar />
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Navigate to="/interactions/log" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/interactions" element={<InteractionsList />} />
              <Route path="/interactions/log" element={<LogInteraction />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  )
}
