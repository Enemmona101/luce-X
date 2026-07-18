import { useMemo } from 'react'
import { useApp } from '../store/AppContext'
import { formatNaira, loanStatus, outstandingBalance, TODAY } from '../lib/loan'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import ProgressBar from '../components/ProgressBar'
import { Link } from 'react-router-dom'

export default function Overview() {
  const { loans, borrowers, payments } = useApp()

  const stats = useMemo(() => {
    const totalDisbursed = loans.reduce((sum, l) => sum + l.principal, 0)
    const totalOutstanding = loans.reduce((sum, l) => sum + outstandingBalance(l), 0)
    const totalCollected = loans.reduce((sum, l) => sum + (l.totalRepayable - outstandingBalance(l)), 0)

    const monthStart = new Date(TODAY)
    monthStart.setDate(1)
    const collectedThisMonth = payments
      .filter((p) => new Date(p.date) >= monthStart && new Date(p.date) <= TODAY)
      .reduce((sum, p) => sum + p.amount, 0)

    const counts = { active: 0, completed: 0, overdue: 0, defaulted: 0 }
    for (const loan of loans) counts[loanStatus(loan)]++

    return { totalDisbursed, totalOutstanding, totalCollected, collectedThisMonth, counts }
  }, [loans, payments])

  const recentLoans = [...loans]
    .sort((a, b) => new Date(b.disbursedAt).getTime() - new Date(a.disbursedAt).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Portfolio overview</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Snapshot as of {TODAY.toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Total disbursed" value={formatNaira(stats.totalDisbursed)} sub={`${loans.length} loans`} />
        <StatCard label="Outstanding" value={formatNaira(stats.totalOutstanding)} tone="warn" />
        <StatCard label="Collected (all-time)" value={formatNaira(stats.totalCollected)} tone="good" />
        <StatCard label="Collected this month" value={formatNaira(stats.collectedThisMonth)} tone="good" />
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Active" value={String(stats.counts.active)} />
        <StatCard label="Overdue" value={String(stats.counts.overdue)} tone={stats.counts.overdue ? 'warn' : 'default'} />
        <StatCard label="Defaulted" value={String(stats.counts.defaulted)} tone={stats.counts.defaulted ? 'warn' : 'default'} />
        <StatCard label="Completed" value={String(stats.counts.completed)} tone="good" />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recent loans</h2>
          <Link to="/borrowers" className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400">
            View all borrowers
          </Link>
        </div>
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {recentLoans.map((loan) => {
            const borrower = borrowers.find((b) => b.id === loan.borrowerId)
            const paid = loan.installments.filter((i) => i.amountPaid >= i.amountDue - 0.01).length
            return (
              <li key={loan.id}>
                <Link
                  to={`/borrowers/${loan.borrowerId}`}
                  className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{borrower?.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatNaira(loan.principal)} · disbursed {new Date(loan.disbursedAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <div className="mt-2 w-40">
                      <ProgressBar fraction={paid / loan.termPeriods} />
                    </div>
                  </div>
                  <StatusBadge status={loanStatus(loan)} />
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
