import { NavLink, Outlet } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { loanStatus } from '../lib/loan'
import { useState } from 'react'

const navItems = [
  { to: '/', label: 'Overview', end: true },
  { to: '/borrowers', label: 'Borrowers' },
  { to: '/at-risk', label: 'At risk' },
  { to: '/guarantors', label: 'Guarantors' },
  { to: '/submissions', label: 'Submissions' },
  { to: '/notes', label: 'Notes' },
]

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const { loans, submissions } = useApp()
  const overdueCount = loans.filter((l) => {
    const s = loanStatus(l)
    return s === 'overdue' || s === 'defaulted'
  }).length
  const pendingCount = submissions.filter((s) => s.status === 'pending').length

  return (
    <>
      <div className="px-4 py-5">
        <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">Kada Motors</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">Loan tracker</p>
      </div>
      <nav className="flex-1 space-y-1 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`
            }
          >
            <span>{item.label}</span>
            {item.label === 'At risk' && overdueCount > 0 && (
              <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {overdueCount}
              </span>
            )}
            {item.label === 'Submissions' && pendingCount > 0 && (
              <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {pendingCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 text-xs text-slate-400 dark:text-slate-500">Prototype demo · seed data only</div>
    </>
  )
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-56 flex-col border-r border-slate-200 bg-white md:flex dark:border-slate-800 dark:bg-slate-900">
          <NavContent />
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-900">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Kada Motors</p>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700"
            >
              Menu
            </button>
          </header>
          {mobileOpen && (
            <div className="flex flex-col border-b border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-900">
              <NavContent onNavigate={() => setMobileOpen(false)} />
            </div>
          )}
          <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
