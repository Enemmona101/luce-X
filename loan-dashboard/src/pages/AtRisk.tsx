import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { agingBucket, daysOverdue, formatNaira, loanStatus, outstandingBalance } from '../lib/loan'

const buckets = ['0-7', '8-30', '30+'] as const
const bucketLabels: Record<(typeof buckets)[number], string> = {
  '0-7': 'Just overdue (0-7 days)',
  '8-30': 'Falling behind (8-30 days)',
  '30+': 'Seriously overdue (30+ days)',
}

export default function AtRisk() {
  const { loans, borrowers } = useApp()

  const grouped = useMemo(() => {
    const map: Record<string, typeof loans> = { '0-7': [], '8-30': [], '30+': [] }
    for (const loan of loans) {
      const status = loanStatus(loan)
      if (status !== 'overdue' && status !== 'defaulted') continue
      const days = daysOverdue(loan)
      map[agingBucket(days)].push(loan)
    }
    return map
  }, [loans])

  const totalAtRisk = buckets.reduce((sum, b) => sum + grouped[b].length, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">At risk</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {totalAtRisk === 0 ? 'Nothing overdue right now.' : `${totalAtRisk} loan${totalAtRisk === 1 ? '' : 's'} need attention.`}
        </p>
      </div>

      {buckets.map((bucket) => (
        <div key={bucket}>
          <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">{bucketLabels[bucket]}</h2>
          {grouped[bucket].length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400 dark:border-slate-800">
              None in this bucket.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {grouped[bucket].map((loan) => {
                const borrower = borrowers.find((b) => b.id === loan.borrowerId)!
                const days = daysOverdue(loan)
                return (
                  <li key={loan.id}>
                    <Link
                      to={`/borrowers/${borrower.id}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{borrower.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{borrower.phone}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">{days} days overdue</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{formatNaira(outstandingBalance(loan))} outstanding</p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      ))}
    </div>
  )
}
