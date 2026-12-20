import { describe, expect, it } from 'vitest'
import { calculateMortgage, monthlyPayment, validateMortgage } from '../utils/mortgage'

describe('calculator credit ipotecar (funcții pure)', () => {
  it('calculează rata lunară după formula anuității', () => {
    // 100 000 EUR, 6% pe an, 30 de ani -> 599,55 EUR (valoare de referință standard)
    expect(monthlyPayment(100_000, 6, 360)).toBeCloseTo(599.55, 2)
    // dobândă 0 -> împărțire simplă
    expect(monthlyPayment(12_000, 0, 12)).toBe(1000)
  })

  it('produce sumele totale și graficul de rambursare până la sold 0', () => {
    const r = calculateMortgage({ price: 150_000, downPayment: 30_000, annualRate: 5, years: 20 })
    expect(r.loanAmount).toBe(120_000)
    expect(r.downPaymentPercent).toBe(20)
    expect(r.schedule).toHaveLength(20)
    expect(r.schedule.at(-1)!.balance).toBeCloseTo(0, 0)
    expect(r.totalInterest).toBeCloseTo(r.totalPaid - r.loanAmount, 1)
    const principal = r.schedule.reduce((s, y) => s + y.principalPaid, 0)
    expect(principal).toBeCloseTo(120_000, 0)
  })

  it('validează datele de intrare (aceleași reguli ca în formular)', () => {
    expect(validateMortgage({ price: 100_000, downPayment: 20_000, annualRate: 6, years: 30 })).toEqual({})
    const errors = validateMortgage({ price: 0, downPayment: -1, annualRate: 50, years: 0 })
    expect(Object.keys(errors).sort()).toEqual(['annualRate', 'downPayment', 'price', 'years'])
    expect(validateMortgage({ price: 100, downPayment: 100, annualRate: 5, years: 10 }).downPayment).toMatch(/mai mic/)
  })
})
