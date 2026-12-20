/**
 * Calculator de credit ipotecar — funcții pure (provocare).
 * Formula ratei constante (anuitate): R = P · r / (1 − (1 + r)^−n),
 * unde P = suma împrumutată, r = dobânda lunară, n = numărul de luni.
 */

export interface MortgageInput {
  price: number
  downPayment: number
  annualRate: number // procente, ex. 6.5
  years: number
}

export interface YearRow {
  year: number
  principalPaid: number
  interestPaid: number
  balance: number
}

export interface MortgageResult {
  loanAmount: number
  monthlyPayment: number
  totalPaid: number
  totalInterest: number
  months: number
  downPaymentPercent: number
  schedule: YearRow[]
}

export type MortgageErrors = Partial<Record<keyof MortgageInput, string>>

/** Validare care reflectă regulile din formular. */
export function validateMortgage({ price, downPayment, annualRate, years }: MortgageInput): MortgageErrors {
  const errors: MortgageErrors = {}
  if (!Number.isFinite(price) || price <= 0) errors.price = 'Prețul trebuie să fie mai mare decât 0'
  if (!Number.isFinite(downPayment) || downPayment < 0) errors.downPayment = 'Avansul nu poate fi negativ'
  else if (downPayment >= price) errors.downPayment = 'Avansul trebuie să fie mai mic decât prețul'
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 30) errors.annualRate = 'Dobânda trebuie să fie între 0 și 30%'
  if (!Number.isInteger(years) || years < 1 || years > 35) errors.years = 'Perioada trebuie să fie între 1 și 35 de ani'
  return errors
}

const round2 = (v: number) => Math.round(v * 100) / 100

/** Rata lunară pentru o sumă, dobândă anuală (%) și număr de luni. */
export function monthlyPayment(loan: number, annualRate: number, months: number): number {
  if (loan <= 0 || months <= 0) return 0
  const r = annualRate / 100 / 12
  if (r === 0) return loan / months
  return (loan * r) / (1 - (1 + r) ** -months)
}

/** Calculul complet, cu graficul de rambursare agregat pe ani. */
export function calculateMortgage(input: MortgageInput): MortgageResult {
  const loanAmount = Math.max(0, input.price - input.downPayment)
  const months = input.years * 12
  const payment = monthlyPayment(loanAmount, input.annualRate, months)
  const r = input.annualRate / 100 / 12

  const schedule: YearRow[] = []
  let balance = loanAmount
  for (let year = 1; year <= input.years; year += 1) {
    let principalPaid = 0
    let interestPaid = 0
    for (let m = 0; m < 12; m += 1) {
      const interest = balance * r
      const principal = Math.min(balance, payment - interest)
      balance -= principal
      principalPaid += principal
      interestPaid += interest
    }
    schedule.push({
      year,
      principalPaid: round2(principalPaid),
      interestPaid: round2(interestPaid),
      balance: round2(Math.max(0, balance)),
    })
  }

  const totalPaid = payment * months
  return {
    loanAmount,
    monthlyPayment: round2(payment),
    totalPaid: round2(totalPaid),
    totalInterest: round2(totalPaid - loanAmount),
    months,
    downPaymentPercent: input.price > 0 ? round2((input.downPayment / input.price) * 100) : 0,
    schedule,
  }
}
