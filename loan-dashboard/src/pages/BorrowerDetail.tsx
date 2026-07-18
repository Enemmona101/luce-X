import { Link, useParams } from 'react-router-dom'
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
import StatusBadge from '../components/StatusBadge'
import ProgressBar from '../components/ProgressBar'
import { useState } from 'react'

export default function BorrowerDetail() {
  const { borrowerId } = useParams()
  const { borrowers, loans, guarantors, vehicles, payments, messages, sendMessage } = useApp()
  const [draft, setDraft] = useState('')

  const borrower = borrowers.find((b) => b.id === borrowerId)
  const loan = loans.find((l) => l.borrowerId === borrowerId)

  if (!borrower || !loan) {
    return <p className="text-sm text-slate-500">Borrower not found.</p>
  }

  const guarantor = guarantors.find((g) => g.id === loan.guarantorId)
  const vehicle = vehicles.find((v) => v.id === loan.vehicleId)
  const loanPayments = payments.filter((p) => p.loanId === loan.id).sort((a, b) => b.date.localeCompare(a.date))
  const loanMessages = messages.filter((m) => m.loanId === loan.id).sort((a, b) => a.sentAt.localeCompare(b.sentAt))
  const status = loanStatus(loan)
  const paid = periodsPaid(loan)
  const next = nextDueInstallment(loan)
  const overdue = daysOverdue(loan)
  const portalUrl = `/portal/${loan.id}`

  return (
    <div className="space-y-6">
      <div>
        <Link to="/borrowers" className="text-xs text-slate-500 hover:underline dark:text-slate-400">&larr; Back to borrowers</Link>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{borrower.name}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">{borrower.phone} · {borrower.address}</p>
          </div>
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Progress</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{paid} / {loan.termPeriods}</p>
          <div className="mt-2"><ProgressBar fraction={paid / loan.termPeriods} /></div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Outstanding</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{formatNaira(outstandingBalance(loan))}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Next due</p>
          <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">{next ? formatDate(next.dueDate) : '—'}</p>
          {overdue > 0 && <p className="text-xs text-amber-600 dark:text-amber-400">{overdue} days overdue</p>}
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Frequency</p>
          <p className="mt-1 text-lg font-semibold capitalize text-slate-900 dark:text-slate-100">{loan.frequency}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Loan terms</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Principal" value={formatNaira(loan.principal)} />
            <Row label="Fee / interest" value={formatNaira(loan.feeOrInterest)} />
            <Row label="Total repayable" value={formatNaira(loan.totalRepayable)} />
            <Row label="Disbursed" value={formatDate(loan.disbursedAt)} />
            <Row label="Term" value={`${loan.termPeriods} ${loan.frequency} payments`} />
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Guarantor</h2>
          {guarantor ? (
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Name" value={guarantor.name} />
              <Row label="Relationship" value={guarantor.relationship} />
              <Row label="Phone" value={guarantor.phone} />
              <Row label="Address" value={guarantor.address} />
              <Row label="ID" value={`${guarantor.idType} · ${guarantor.idNumber}`} />
            </dl>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No guarantor on file.</p>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Vehicle</h2>
          {vehicle ? (
            <>
              <dl className="mt-3 space-y-2 text-sm">
                <Row label="Vehicle" value={`${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.color})`} />
                <Row label="Plate number" value={vehicle.plateNumber} />
                <Row label="VIN" value={vehicle.vin} />
              </dl>
              <p className="mt-4 text-xs font-medium uppercase text-slate-500 dark:text-slate-400">Documents</p>
              <ul className="mt-2 space-y-1.5">
                {vehicle.documents.map((doc) => (
                  <li key={doc.id} className="flex items-start justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
                    <div>
                      <p className="font-medium text-slate-700 dark:text-slate-200">{doc.label}</p>
                      {doc.note && <p className="text-slate-500 dark:text-slate-400">{doc.note}</p>}
                    </div>
                    <span className="shrink-0 text-slate-400">{formatDate(doc.addedAt)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No vehicle on file.</p>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Payment history</h2>
          <ul className="mt-3 space-y-2">
            {loanPayments.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="text-slate-700 dark:text-slate-300">{formatNaira(p.amount)}</p>
                  <p className="text-xs capitalize text-slate-400">{p.method}</p>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">{formatDate(p.date)}</span>
              </li>
            ))}
            {loanPayments.length === 0 && <p className="text-sm text-slate-500">No payments recorded yet.</p>}
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Messages</h2>
          <Link to={portalUrl} className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400">
            Open borrower link (PIN {loan.portalPin}) &rarr;
          </Link>
        </div>
        <div className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
          {loanMessages.map((m) => (
            <div key={m.id} className={`flex ${m.sender === 'lender' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs rounded-lg px-3 py-2 text-sm ${
                  m.sender === 'lender'
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <p>{m.text}</p>
                <p className={`mt-1 text-[10px] ${m.sender === 'lender' ? 'text-violet-200' : 'text-slate-400'}`}>{formatDate(m.sentAt)}</p>
              </div>
            </div>
          ))}
          {loanMessages.length === 0 && <p className="text-sm text-slate-500">No messages yet.</p>}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.trim()) return
            sendMessage(loan.id, 'lender', draft.trim())
            setDraft('')
          }}
          className="mt-3 flex gap-2"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Reply to borrower..."
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <button type="submit" className="rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-violet-700">
            Send
          </button>
        </form>
      </section>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right font-medium text-slate-800 dark:text-slate-200">{value}</dd>
    </div>
  )
}
