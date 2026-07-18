export type LoanStatus = 'active' | 'completed' | 'overdue' | 'defaulted'

export type PaymentMethod = 'cash' | 'transfer' | 'submission'

export interface VehicleDocument {
  id: string
  label: string
  type: 'photo' | 'pdf' | 'note'
  addedAt: string
  note?: string
}

export interface Vehicle {
  id: string
  make: string
  model: string
  year: number
  plateNumber: string
  vin: string
  color: string
  documents: VehicleDocument[]
}

export interface Guarantor {
  id: string
  name: string
  phone: string
  address: string
  relationship: string
  idType: string
  idNumber: string
}

export interface Borrower {
  id: string
  name: string
  phone: string
  address: string
  idType: string
  idNumber: string
}

export interface Installment {
  id: string
  periodIndex: number
  dueDate: string
  amountDue: number
  amountPaid: number
}

export interface Payment {
  id: string
  loanId: string
  installmentId: string
  amount: number
  date: string
  method: PaymentMethod
  note?: string
}

export interface PaymentSubmission {
  id: string
  loanId: string
  submittedAt: string
  claimedAmount: number
  screenshotLabel: string
  note?: string
  status: 'pending' | 'confirmed' | 'rejected'
}

export interface Message {
  id: string
  loanId: string
  sender: 'lender' | 'borrower'
  text: string
  sentAt: string
}

export interface Loan {
  id: string
  borrowerId: string
  vehicleId: string
  guarantorId: string
  principal: number
  feeOrInterest: number
  totalRepayable: number
  disbursedAt: string
  termPeriods: number
  frequency: 'weekly' | 'monthly'
  installments: Installment[]
  portalPin: string
}

export interface BusinessNote {
  id: string
  title: string
  body: string
  createdAt: string
  tag?: string
}
