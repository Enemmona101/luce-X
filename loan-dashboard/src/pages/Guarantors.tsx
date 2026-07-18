import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import StatusBadge from '../components/StatusBadge'
import { loanStatus } from '../lib/loan'

export default function Guarantors() {
  const { guarantors, loans, borrowers } = useApp()
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    return guarantors
      .filter((g) => g.name.toLowerCase().includes(query.toLowerCase()))
      .map((g) => ({
        guarantor: g,
        backedLoans: loans.filter((l) => l.guarantorId === g.id),
      }))
  }, [guarantors, loans, query])

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Guarantors</h1>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:w-56 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="space-y-3">
        {rows.map(({ guarantor, backedLoans }) => (
          <div key={guarantor.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{guarantor.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{guarantor.relationship} · {guarantor.phone}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{guarantor.address}</p>
                <p className="text-xs text-slate-400">{guarantor.idType} · {guarantor.idNumber}</p>
              </div>
              <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                Backing {backedLoans.length} loan{backedLoans.length === 1 ? '' : 's'}
              </div>
            </div>
            {backedLoans.length > 0 && (
              <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
                {backedLoans.map((loan) => {
                  const borrower = borrowers.find((b) => b.id === loan.borrowerId)
                  return (
                    <li key={loan.id} className="flex items-center justify-between">
                      <Link to={`/borrowers/${loan.borrowerId}`} className="text-sm text-violet-600 hover:underline dark:text-violet-400">
                        {borrower?.name}
                      </Link>
                      <StatusBadge status={loanStatus(loan)} />
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-slate-500">No guarantors match your search.</p>}
      </div>
    </div>
  )
}
