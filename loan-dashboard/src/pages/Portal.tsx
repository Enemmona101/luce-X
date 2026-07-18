import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useApp } from '../store/AppContext'
import {
  daysOverdue,
  formatDate,
  formatNaira,
  loanStatus,
  nextDueInstallment,
  outstandingBalance,
  periodsPaid,
} from '../lib/loan'
import ProgressBar from '../components/ProgressBar'
import StatusBadge from '../components/StatusBadge'

export default function Portal() {
  const { loanId } = useParams()
  const { loans, borrowers, vehicles, messages, sendMessage, addSubmission, submissions } = useApp()
  const [pin, setPin] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState('')
  const [claimAmount, setClaimAmount] = useState('')
  const [fileLabel, setFileLabel] = useState('')
  const [sent, setSent] = useState(false)

  const loan = loans.find((l) => l.id === loanId)
  const borrower = loan ? borrowers.find((b) => b.id === loan.borrowerId) : undefined
  const vehicle = loan ? vehicles.find((v) => v.id === loan.vehicleId) : undefined

  if (!loan || !borrower) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <p className="text-sm text-slate-500">This link isn't valid.</p>
      </div>
    )
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (pin === loan.portalPin) {
              setUnlocked(true)
              setError('')
            } else {
              setError('Wrong PIN, try again.')
            }
          }}
          className="w-full max-w-xs rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900"
        >
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">Kada Motors</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Enter your PIN to view your loan</p>
          <input
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            autoFocus
            className="mt-4 w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-lg tracking-widest dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
          <button type="submit" className="mt-4 w-full rounded-lg bg-violet-600 py-2 text-sm font-medium text-white hover:bg-violet-700">
            Unlock
          </button>
        </form>
      </div>
    )
  }

  const status = loanStatus(loan)
  const paid = periodsPaid(loan)
  const next = nextDueInstallment(loan)
  const overdue = daysOverdue(loan)
  const loanMessages = messages.filter((m) => m.loanId === loan.id).sort((a, b) => a.sentAt.localeCompare(b.sentAt))
  const myPendingSubmissions = submissions.filter((s) => s.loanId === loan.id && s.status === 'pending')

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mx-auto max-w-md space-y-4 px-4 py-6">
        <div>
          <p className="text-xs text-slate-400">Kada Motors · your loan</p>
          <div className="mt-1 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Hi {borrower.name.split(' ')[0]}</h1>
            <StatusBadge status={status} />
          </div>
          {vehicle && <p className="text-sm text-slate-500 dark:text-slate-400">{vehicle.year} {vehicle.make} {vehicle.model} · {vehicle.plateNumber}</p>}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Progress</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{paid} of {loan.termPeriods} payments done</p>
          <div className="mt-2"><ProgressBar fraction={paid / loan.termPeriods} /></div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-slate-400">Balance left</p>
              <p className="font-medium text-slate-800 dark:text-slate-200">{formatNaira(outstandingBalance(loan))}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Next due</p>
              <p className="font-medium text-slate-800 dark:text-slate-200">{next ? formatDate(next.dueDate) : 'All done'}</p>
              {overdue > 0 && <p className="text-xs text-amber-600 dark:text-amber-400">{overdue} days overdue</p>}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Send payment proof</p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Upload a screenshot and how much you sent — it'll be reviewed and confirmed.</p>
          {myPendingSubmissions.length > 0 && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
              You have {myPendingSubmissions.length} submission{myPendingSubmissions.length === 1 ? '' : 's'} awaiting confirmation.
            </p>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const amount = Number(claimAmount)
              if (!amount || !fileLabel) return
              addSubmission(loan.id, amount, fileLabel)
              setClaimAmount('')
              setFileLabel('')
              setSent(true)
              setTimeout(() => setSent(false), 3000)
            }}
            className="mt-3 space-y-2"
          >
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFileLabel(e.target.files?.[0]?.name ?? '')}
              className="w-full text-xs text-slate-500 file:mr-2 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium dark:text-slate-400 dark:file:bg-slate-800 dark:file:text-slate-200"
            />
            <input
              value={claimAmount}
              onChange={(e) => setClaimAmount(e.target.value)}
              type="number"
              placeholder="Amount sent (₦)"
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button type="submit" className="w-full rounded-lg bg-violet-600 py-2 text-sm font-medium text-white hover:bg-violet-700">
              Submit payment
            </button>
            {sent && <p className="text-center text-xs text-emerald-600 dark:text-emerald-400">Sent — waiting for confirmation.</p>}
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Messages</p>
          <div className="mt-2 max-h-56 space-y-2 overflow-y-auto pr-1">
            {loanMessages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === 'borrower' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                    m.sender === 'borrower'
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <p>{m.text}</p>
                </div>
              </div>
            ))}
            {loanMessages.length === 0 && <p className="text-sm text-slate-500">No messages yet.</p>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!draft.trim()) return
              sendMessage(loan.id, 'borrower', draft.trim())
              setDraft('')
            }}
            className="mt-2 flex gap-2"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button type="submit" className="rounded-lg bg-slate-800 px-3 py-1.5 text-sm font-medium text-white dark:bg-slate-700">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
