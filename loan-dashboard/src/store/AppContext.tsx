import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  borrowers as seedBorrowers,
  guarantors as seedGuarantors,
  vehicles as seedVehicles,
  loans as seedLoans,
  payments as seedPayments,
  paymentSubmissions as seedSubmissions,
  messages as seedMessages,
  businessNotes as seedNotes,
} from '../data/seed'
import type {
  Borrower,
  BusinessNote,
  Guarantor,
  Loan,
  Message,
  Payment,
  PaymentSubmission,
  Vehicle,
} from '../types'

interface AppState {
  borrowers: Borrower[]
  guarantors: Guarantor[]
  vehicles: Vehicle[]
  loans: Loan[]
  payments: Payment[]
  submissions: PaymentSubmission[]
  messages: Message[]
  notes: BusinessNote[]
  confirmSubmission: (id: string) => void
  rejectSubmission: (id: string) => void
  addNote: (note: Omit<BusinessNote, 'id' | 'createdAt'>) => void
  sendMessage: (loanId: string, sender: 'lender' | 'borrower', text: string) => void
  addSubmission: (loanId: string, claimedAmount: number, screenshotLabel: string, note?: string) => void
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [loans, setLoans] = useState<Loan[]>(seedLoans)
  const [payments, setPayments] = useState<Payment[]>(seedPayments)
  const [submissions, setSubmissions] = useState<PaymentSubmission[]>(seedSubmissions)
  const [messages, setMessages] = useState<Message[]>(seedMessages)
  const [notes, setNotes] = useState<BusinessNote[]>(seedNotes)

  const confirmSubmission = (id: string) => {
    setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'confirmed' } : s)))
    const submission = submissions.find((s) => s.id === id)
    if (!submission) return

    setLoans((prev) =>
      prev.map((loan) => {
        if (loan.id !== submission.loanId) return loan
        let remaining = submission.claimedAmount
        const installments = loan.installments.map((inst) => {
          if (remaining <= 0) return inst
          const owed = inst.amountDue - inst.amountPaid
          if (owed <= 0) return inst
          const applied = Math.min(owed, remaining)
          remaining -= applied
          return { ...inst, amountPaid: inst.amountPaid + applied }
        })
        return { ...loan, installments }
      }),
    )

    setPayments((prev) => [
      ...prev,
      {
        id: `pay-${Date.now()}`,
        loanId: submission.loanId,
        installmentId: '',
        amount: submission.claimedAmount,
        date: submission.submittedAt,
        method: 'submission',
        note: submission.note,
      },
    ])
  }

  const rejectSubmission = (id: string) => {
    setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'rejected' } : s)))
  }

  const addNote = (note: Omit<BusinessNote, 'id' | 'createdAt'>) => {
    setNotes((prev) => [
      { ...note, id: `note-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
      ...prev,
    ])
  }

  const sendMessage = (loanId: string, sender: 'lender' | 'borrower', text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}`, loanId, sender, text, sentAt: new Date().toISOString().slice(0, 10) },
    ])
  }

  const addSubmission = (loanId: string, claimedAmount: number, screenshotLabel: string, note?: string) => {
    setSubmissions((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}`,
        loanId,
        submittedAt: new Date().toISOString().slice(0, 10),
        claimedAmount,
        screenshotLabel,
        note,
        status: 'pending',
      },
    ])
  }

  const value = useMemo<AppState>(
    () => ({
      borrowers: seedBorrowers,
      guarantors: seedGuarantors,
      vehicles: seedVehicles,
      loans,
      payments,
      submissions,
      messages,
      notes,
      confirmSubmission,
      rejectSubmission,
      addNote,
      sendMessage,
      addSubmission,
    }),
    [loans, payments, submissions, messages, notes],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
