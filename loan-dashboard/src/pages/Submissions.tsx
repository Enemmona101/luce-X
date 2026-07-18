import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import { formatDate, formatNaira } from '../lib/loan'

export default function Submissions() {
  const { submissions, loans, borrowers, confirmSubmission, rejectSubmission } = useApp()

  const rows = useMemo(
    () =>
      submissions
        .map((s) => {
          const loan = loans.find((l) => l.id === s.loanId)
          const borrower = loan ? borrowers.find((b) => b.id === loan.borrowerId) : undefined
          return { submission: s, loan, borrower }
        })
        .sort((a, b) => {
          if (a.submission.status === 'pending' && b.submission.status !== 'pending') return -1
          if (a.submission.status !== 'pending' && b.submission.status === 'pending') return 1
          return b.submission.submittedAt.localeCompare(a.submission.submittedAt)
        }),
    [submissions, loans, borrowers],
  )

  const pendingCount = submissions.filter((s) => s.status === 'pending').length

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Payment submissions</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Screenshots borrowers sent through their link. Confirming updates the ledger — nothing posts automatically.
          {pendingCount > 0 && ` ${pendingCount} waiting on you.`}
        </p>
      </div>

      <ul className="space-y-3">
        {rows.map(({ submission, loan, borrower }) => (
          <li key={submission.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                {borrower && (
                  <Link to={`/borrowers/${borrower.id}`} className="text-sm font-semibold text-slate-900 hover:underline dark:text-slate-100">
                    {borrower.name}
                  </Link>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400">Submitted {formatDate(submission.submittedAt)}</p>
                <div className="mt-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                  <span aria-hidden>🖼️</span>
                  <span>{submission.screenshotLabel}</span>
                </div>
                {submission.note && <p className="mt-2 text-sm italic text-slate-500 dark:text-slate-400">"{submission.note}"</p>}
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{formatNaira(submission.claimedAmount)}</p>
                <StatusPill status={submission.status} />
              </div>
            </div>
            {submission.status === 'pending' && (
              <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  onClick={() => confirmSubmission(submission.id)}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Confirm payment
                </button>
                <button
                  onClick={() => rejectSubmission(submission.id)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Reject
                </button>
              </div>
            )}
            {loan && <p className="mt-2 text-xs text-slate-400">Loan {loan.id}</p>}
          </li>
        ))}
        {rows.length === 0 && <p className="text-sm text-slate-500">No submissions yet.</p>}
      </ul>
    </div>
  )
}

function StatusPill({ status }: { status: 'pending' | 'confirmed' | 'rejected' }) {
  const styles = {
    pending: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/30',
    confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/30',
    rejected: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/30',
  }[status]
  return (
    <span className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${styles}`}>
      {status}
    </span>
  )
}
