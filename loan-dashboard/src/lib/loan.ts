import type { Installment, Loan, LoanStatus } from '../types'

// Fixed reference date so the seeded demo data reads consistently
// regardless of when it's actually opened.
export const TODAY = new Date('2026-07-18T00:00:00')

export function addPeriod(date: Date, frequency: 'weekly' | 'monthly', count = 1): Date {
  const d = new Date(date)
  if (frequency === 'weekly') {
    d.setDate(d.getDate() + 7 * count)
  } else {
    d.setMonth(d.getMonth() + count)
  }
  return d
}

export function generateSchedule(
  disbursedAt: string,
  termPeriods: number,
  frequency: 'weekly' | 'monthly',
  totalRepayable: number,
): Omit<Installment, 'id' | 'amountPaid'>[] {
  const base = Math.floor((totalRepayable / termPeriods) * 100) / 100
  const schedule: Omit<Installment, 'id' | 'amountPaid'>[] = []
  let runningTotal = 0
  for (let i = 0; i < termPeriods; i++) {
    const dueDate = addPeriod(new Date(disbursedAt), frequency, i + 1)
    const isLast = i === termPeriods - 1
    const amountDue = isLast ? Math.round((totalRepayable - runningTotal) * 100) / 100 : base
    runningTotal += amountDue
    schedule.push({
      periodIndex: i + 1,
      dueDate: dueDate.toISOString().slice(0, 10),
      amountDue,
    })
  }
  return schedule
}

export function outstandingBalance(loan: Loan): number {
  const paid = loan.installments.reduce((sum, i) => sum + i.amountPaid, 0)
  return Math.round((loan.totalRepayable - paid) * 100) / 100
}

export function periodsPaid(loan: Loan): number {
  return loan.installments.filter((i) => i.amountPaid >= i.amountDue - 0.01).length
}

export function nextDueInstallment(loan: Loan): Installment | undefined {
  return loan.installments.find((i) => i.amountPaid < i.amountDue - 0.01)
}

export function daysOverdue(loan: Loan, today: Date = TODAY): number {
  const next = nextDueInstallment(loan)
  if (!next) return 0
  const due = new Date(next.dueDate)
  const diff = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(0, diff)
}

export function loanStatus(loan: Loan, today: Date = TODAY): LoanStatus {
  const next = nextDueInstallment(loan)
  if (!next) return 'completed'
  const overdueDays = daysOverdue(loan, today)
  if (overdueDays > 60) return 'defaulted'
  if (overdueDays > 0) return 'overdue'
  return 'active'
}

export function agingBucket(days: number): '0-7' | '8-30' | '30+' {
  if (days <= 7) return '0-7'
  if (days <= 30) return '8-30'
  return '30+'
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG', { maximumFractionDigits: 0 })}`
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
