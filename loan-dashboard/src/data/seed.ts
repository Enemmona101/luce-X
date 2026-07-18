import type {
  Borrower,
  BusinessNote,
  Guarantor,
  Installment,
  Loan,
  Message,
  Payment,
  PaymentSubmission,
  Vehicle,
} from '../types'
import { generateSchedule, TODAY } from '../lib/loan'

function monthsAgo(n: number): string {
  const d = new Date(TODAY)
  d.setMonth(d.getMonth() - n)
  return d.toISOString().slice(0, 10)
}

function weeksAgo(n: number): string {
  const d = new Date(TODAY)
  d.setDate(d.getDate() - n * 7)
  return d.toISOString().slice(0, 10)
}

let idCounter = 1
function nextId(prefix: string): string {
  return `${prefix}-${idCounter++}`
}

export const borrowers: Borrower[] = [
  { id: 'b1', name: 'Amaka Obi', phone: '0803 221 4456', address: '14 Ogui Road, Enugu', idType: "Voter's Card", idNumber: 'VC-88213' },
  { id: 'b2', name: 'Chuka Nweke', phone: '0706 512 9982', address: '5 Aba Road, Port Harcourt', idType: 'NIN', idNumber: 'NIN-4471023' },
  { id: 'b3', name: 'Ifeanyi Bassey', phone: '0812 774 3301', address: '22 Ndidem Usang Iso, Calabar', idType: "Driver's License", idNumber: 'DL-902817' },
  { id: 'b4', name: 'Blessing Eze', phone: '0905 330 1187', address: '9 Zik Avenue, Awka', idType: 'NIN', idNumber: 'NIN-5512890' },
  { id: 'b5', name: 'Tunde Balogun', phone: '0701 883 0022', address: '31 Allen Avenue, Ikeja', idType: "Voter's Card", idNumber: 'VC-77401' },
  { id: 'b6', name: 'Grace Okon', phone: '0813 209 4471', address: '2 Marian Road, Uyo', idType: 'NIN', idNumber: 'NIN-3390211' },
  { id: 'b7', name: 'Emeka Uche', phone: '0909 445 2210', address: '17 New Market Road, Onitsha', idType: "Driver's License", idNumber: 'DL-661532' },
]

export const guarantors: Guarantor[] = [
  { id: 'g1', name: 'Ngozi Obi', phone: '0803 221 9900', address: '14 Ogui Road, Enugu', relationship: 'Sister', idType: 'NIN', idNumber: 'NIN-1120983' },
  { id: 'g2', name: 'Peter Nweke', phone: '0706 100 2231', address: '5 Aba Road, Port Harcourt', relationship: 'Brother', idType: "Voter's Card", idNumber: 'VC-33210' },
  { id: 'g3', name: 'Uduak Bassey', phone: '0812 990 1123', address: '22 Ndidem Usang Iso, Calabar', relationship: 'Spouse', idType: 'NIN', idNumber: 'NIN-8871022' },
  { id: 'g4', name: 'Chidi Eze', phone: '0905 771 4400', address: '9 Zik Avenue, Awka', relationship: 'Cousin', idType: "Driver's License", idNumber: 'DL-220198' },
  { id: 'g5', name: 'Funke Balogun', phone: '0701 992 8871', address: '31 Allen Avenue, Ikeja', relationship: 'Spouse', idType: 'NIN', idNumber: 'NIN-6690312' },
  { id: 'g2b', name: 'Peter Nweke', phone: '0706 100 2231', address: '5 Aba Road, Port Harcourt', relationship: 'Brother', idType: "Voter's Card", idNumber: 'VC-33210' },
  { id: 'g6', name: 'Mfon Okon', phone: '0813 552 0091', address: '2 Marian Road, Uyo', relationship: 'Brother', idType: 'NIN', idNumber: 'NIN-4471900' },
  { id: 'g7', name: 'Amaka Uche', phone: '0909 118 8832', address: '17 New Market Road, Onitsha', relationship: 'Spouse', idType: 'NIN', idNumber: 'NIN-2200871' },
]

export const vehicles: Vehicle[] = [
  {
    id: 'v1', make: 'Toyota', model: 'Corolla', year: 2014, plateNumber: 'ENU-442-KJA', vin: 'JT2BF28K0X0123456', color: 'Silver',
    documents: [
      { id: 'vd1', label: 'Proof of ownership (transfer papers)', type: 'pdf', addedAt: monthsAgo(10) },
      { id: 'vd2', label: 'Handover condition photos', type: 'photo', addedAt: monthsAgo(10), note: 'Minor scratch on rear bumper, noted at handover' },
      { id: 'vd3', label: 'Vehicle particulars (registration)', type: 'pdf', addedAt: monthsAgo(10) },
    ],
  },
  {
    id: 'v2', make: 'Honda', model: 'Accord', year: 2011, plateNumber: 'PHC-118-XA', vin: '1HGCM82633A123456', color: 'Black',
    documents: [
      { id: 'vd4', label: 'Proof of ownership (transfer papers)', type: 'pdf', addedAt: weeksAgo(20) },
      { id: 'vd5', label: 'Handover condition photos', type: 'photo', addedAt: weeksAgo(20) },
    ],
  },
  {
    id: 'v3', make: 'Toyota', model: 'Camry', year: 2016, plateNumber: 'CAL-990-KA', vin: '4T1BF1FK0GU123456', color: 'Wine Red',
    documents: [
      { id: 'vd6', label: 'Proof of ownership (transfer papers)', type: 'pdf', addedAt: monthsAgo(7) },
      { id: 'vd7', label: 'Handover condition photos', type: 'photo', addedAt: monthsAgo(7) },
      { id: 'vd8', label: 'Full repayment / release note', type: 'note', addedAt: monthsAgo(1), note: 'Loan completed, ownership fully released to borrower' },
    ],
  },
  {
    id: 'v4', make: 'Lexus', model: 'ES 350', year: 2013, plateNumber: 'AWK-773-LA', vin: 'JTHBK1EG0D2123456', color: 'Grey',
    documents: [
      { id: 'vd9', label: 'Proof of ownership (transfer papers)', type: 'pdf', addedAt: weeksAgo(15) },
      { id: 'vd10', label: 'Handover condition photos', type: 'photo', addedAt: weeksAgo(15) },
    ],
  },
  {
    id: 'v5', make: 'Toyota', model: 'Venza', year: 2015, plateNumber: 'LSR-221-KJA', vin: '4T3BK3BB0FU123456', color: 'White',
    documents: [
      { id: 'vd11', label: 'Proof of ownership (transfer papers)', type: 'pdf', addedAt: monthsAgo(2) },
      { id: 'vd12', label: 'Handover condition photos', type: 'photo', addedAt: monthsAgo(2) },
    ],
  },
  {
    id: 'v6', make: 'Kia', model: 'Cerato', year: 2017, plateNumber: 'UYO-556-KA', vin: 'KNAFX4A8XH5123456', color: 'Blue',
    documents: [
      { id: 'vd13', label: 'Proof of ownership (transfer papers)', type: 'pdf', addedAt: weeksAgo(6) },
      { id: 'vd14', label: 'Handover condition photos', type: 'photo', addedAt: weeksAgo(6) },
    ],
  },
  {
    id: 'v7', make: 'Toyota', model: 'Sienna', year: 2012, plateNumber: 'ONI-114-KA', vin: '5TDKK4CC0CS123456', color: 'Gold',
    documents: [
      { id: 'vd15', label: 'Proof of ownership (transfer papers)', type: 'pdf', addedAt: monthsAgo(1) },
      { id: 'vd16', label: 'Handover condition photos', type: 'photo', addedAt: monthsAgo(1) },
    ],
  },
]

interface LoanSeedDef {
  id: string
  borrowerId: string
  vehicleId: string
  guarantorId: string
  principal: number
  feeOrInterest: number
  disbursedAt: string
  termPeriods: number
  frequency: 'weekly' | 'monthly'
  periodsPaidFull: number
  portalPin: string
}

const loanDefs: LoanSeedDef[] = [
  { id: 'l1', borrowerId: 'b1', vehicleId: 'v1', guarantorId: 'g1', principal: 1200000, feeOrInterest: 180000, disbursedAt: monthsAgo(10), termPeriods: 12, frequency: 'monthly', periodsPaidFull: 10, portalPin: '4471' },
  { id: 'l2', borrowerId: 'b2', vehicleId: 'v2', guarantorId: 'g2', principal: 950000, feeOrInterest: 142500, disbursedAt: weeksAgo(20), termPeriods: 16, frequency: 'weekly', periodsPaidFull: 15, portalPin: '2290' },
  { id: 'l3', borrowerId: 'b3', vehicleId: 'v3', guarantorId: 'g3', principal: 1600000, feeOrInterest: 240000, disbursedAt: monthsAgo(7), termPeriods: 6, frequency: 'monthly', periodsPaidFull: 6, portalPin: '8871' },
  { id: 'l4', borrowerId: 'b4', vehicleId: 'v4', guarantorId: 'g4', principal: 1350000, feeOrInterest: 202500, disbursedAt: weeksAgo(15), termPeriods: 12, frequency: 'weekly', periodsPaidFull: 8, portalPin: '2201' },
  { id: 'l5', borrowerId: 'b5', vehicleId: 'v5', guarantorId: 'g5', principal: 1800000, feeOrInterest: 270000, disbursedAt: monthsAgo(2), termPeriods: 9, frequency: 'monthly', periodsPaidFull: 2, portalPin: '6690' },
  { id: 'l6', borrowerId: 'b6', vehicleId: 'v6', guarantorId: 'g6', principal: 800000, feeOrInterest: 120000, disbursedAt: weeksAgo(6), termPeriods: 10, frequency: 'weekly', periodsPaidFull: 4, portalPin: '4471' },
  { id: 'l7', borrowerId: 'b7', vehicleId: 'v7', guarantorId: 'g7', principal: 2000000, feeOrInterest: 300000, disbursedAt: monthsAgo(1), termPeriods: 12, frequency: 'monthly', periodsPaidFull: 1, portalPin: '2200' },
]

export const loans: Loan[] = []
export const payments: Payment[] = []

for (const def of loanDefs) {
  const totalRepayable = def.principal + def.feeOrInterest
  const rawSchedule = generateSchedule(def.disbursedAt, def.termPeriods, def.frequency, totalRepayable)
  const installments: Installment[] = rawSchedule.map((s, idx) => {
    const id = nextId('inst')
    const amountPaid = idx < def.periodsPaidFull ? s.amountDue : 0
    if (amountPaid > 0) {
      payments.push({
        id: nextId('pay'),
        loanId: def.id,
        installmentId: id,
        amount: amountPaid,
        date: s.dueDate,
        method: idx % 3 === 0 ? 'transfer' : idx % 3 === 1 ? 'cash' : 'submission',
      })
    }
    return { id, ...s, amountPaid }
  })

  loans.push({
    id: def.id,
    borrowerId: def.borrowerId,
    vehicleId: def.vehicleId,
    guarantorId: def.guarantorId,
    principal: def.principal,
    feeOrInterest: def.feeOrInterest,
    totalRepayable,
    disbursedAt: def.disbursedAt,
    termPeriods: def.termPeriods,
    frequency: def.frequency,
    installments,
    portalPin: def.portalPin,
  })
}

export const paymentSubmissions: PaymentSubmission[] = [
  { id: 'sub1', loanId: 'l4', submittedAt: '2026-07-16', claimedAmount: 112500, screenshotLabel: 'IMG_2026-07-16_transfer.jpg', note: 'Sent late, network wahala that day', status: 'pending' },
  { id: 'sub2', loanId: 'l6', submittedAt: '2026-07-17', claimedAmount: 80000, screenshotLabel: 'WhatsApp_Image_2026-07-17.jpg', status: 'pending' },
  { id: 'sub3', loanId: 'l7', submittedAt: '2026-07-14', claimedAmount: 175000, screenshotLabel: 'IMG_2026-07-14_pos.jpg', note: 'Paid at the shop, POS receipt attached', status: 'pending' },
  { id: 'sub4', loanId: 'l1', submittedAt: '2026-06-02', claimedAmount: 115000, screenshotLabel: 'IMG_2026-06-02_bank.jpg', status: 'confirmed' },
  { id: 'sub5', loanId: 'l2', submittedAt: '2026-05-20', claimedAmount: 66500, screenshotLabel: 'IMG_2026-05-20_gtb.jpg', note: 'Screenshot was blurry, confirmed by phone call instead', status: 'rejected' },
]

export const messages: Message[] = [
  { id: 'm1', loanId: 'l4', sender: 'borrower', text: 'Good evening sir, I go pay by weekend, small delay for my shop money.', sentAt: '2026-07-13' },
  { id: 'm2', loanId: 'l4', sender: 'lender', text: 'Ok noted, make sure e no pass Sunday.', sentAt: '2026-07-13' },
  { id: 'm3', loanId: 'l4', sender: 'borrower', text: 'Just sent it now, screenshot dey the app.', sentAt: '2026-07-16' },
  { id: 'm4', loanId: 'l6', sender: 'borrower', text: 'I don send this week own, check am.', sentAt: '2026-07-17' },
  { id: 'm5', loanId: 'l1', sender: 'lender', text: 'Only 2 payments left, well done so far.', sentAt: '2026-06-03' },
  { id: 'm6', loanId: 'l1', sender: 'borrower', text: 'Thank you sir, almost there.', sentAt: '2026-06-03' },
  { id: 'm7', loanId: 'l7', sender: 'borrower', text: 'Paid at your shop directly, receipt attached.', sentAt: '2026-07-14' },
]

export const businessNotes: BusinessNote[] = [
  { id: 'n1', title: 'New collection agent starting', tag: 'Staff', body: 'Discussed bringing on someone to help with weekend collections in Port Harcourt. Follow up next month.', createdAt: '2026-07-10' },
  { id: 'n2', title: 'Blessing Eze — third missed call', tag: 'Follow-up', body: 'Tried reaching her guarantor Chidi Eze, no response yet either. Plan to visit the address on file this week.', createdAt: '2026-07-15' },
  { id: 'n3', title: 'Fuel and maintenance budget', tag: 'Expenses', body: 'Set aside roughly 40k/month for vehicle inspection trips before handover.', createdAt: '2026-06-28' },
  { id: 'n4', title: 'Referral from Ifeanyi', tag: 'Leads', body: 'Ifeanyi Bassey (completed his loan) mentioned a coworker who might need similar financing. Get contact next visit.', createdAt: '2026-07-01' },
]
