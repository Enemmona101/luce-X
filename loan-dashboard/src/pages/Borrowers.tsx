import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { formatNaira, loanStatus, nextDueInstallment, outstandingBalance, periodsPaid } from '../lib/loan'
import StatusBadge from '../components/StatusBadge'
import ProgressBar from '../components/ProgressBar'
import type { LoanStatus } from '../types'

export default function Borrowers() {
  const { loans, borrowers } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<LoanStatus | 'all'>('all')

  const rows = useMemo(() => {
    return loans
      .map((loan) => {
        const borrower = borrowers.find((b) => b.id === loan.borrowerId)!
        const status = loanStatus(loan)
        const next = nextDueInstallment(loan)
        return { loan, borrower, status, next, paid: periodsPaid(loan) }
      })
      .filter((r) => (filter === 'all' ? true : r.status === filter))
      .filter((r) => r.borrower.name.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => a.borrower.name.localeCompare(b.borrower.name))
  }, [loans, borrowers, query, filter])

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Borrowers</h1>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:w-56 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as LoanStatus | 'all')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="overdue">Overdue</option>
            <option value="defaulted">Defaulted</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr className="text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <th className="px-4 py-2.5">Borrower</th>
                <th className="px-4 py-2.5">Progress</th>
                <th className="px-4 py-2.5">Outstanding</th>
                <th className="px-4 py-2.5">Next due</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map(({ loan, borrower, status, next, paid }) => (
                <tr key={loan.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3">
                    <Link to={`/borrowers/${borrower.id}`} className="text-sm font-medium text-slate-900 hover:underline dark:text-slate-100">
                      {borrower.name}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{borrower.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="mb-1 text-xs text-slate-500 dark:text-slate-400">{paid} / {loan.termPeriods} periods</p>
                    <div className="w-32"><ProgressBar fraction={paid / loan.termPeriods} /></div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">{formatNaira(outstandingBalance(loan))}</td>
                  <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
                    {next ? new Date(next.dueDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }) : '—'}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={status} /></td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No borrowers match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
