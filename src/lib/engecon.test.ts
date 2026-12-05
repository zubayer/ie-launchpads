import { describe, expect, it } from 'vitest'
import {
  MACRS_TABLE, bracketIrr, decliningBalance, defenderMarginalCost, economicLife, equivalent, eslIndex, factor,
  geometricPA, interpolateIrr, macrs, signChanges, straightLine, sumOfYears, taxShieldPW, type MacrsClass,
} from './engecon'

// Every check recomputes the answer a different way: factors by summing discounted cash flows period
// by period, MACRS percentages by running the declining-balance/straight-line switch with the
// half-year convention, and economic life by discounting each year's cost directly.

const pw = (flows: number[], i: number) => flows.reduce((s, f, t) => s + f / (1 + i) ** t, 0)
const series = (n: number, f: (t: number) => number) => Array.from({ length: n + 1 }, (_, t) => (t === 0 ? 0 : f(t)))

describe('interest factors', () => {
  const cases: [number, number][] = [[0.08, 5], [0.1, 10], [0.06, 20], [0.15, 3], [0.005, 36]]
  it.each(cases)('match brute-force sums at i=%s, n=%s', (i, n) => {
    const fp = (1 + i) ** n
    expect(factor('FP', i, n)).toBeCloseTo(fp, 10)
    expect(factor('PF', i, n)).toBeCloseTo(1 / fp, 10)
    expect(factor('PA', i, n)).toBeCloseTo(pw(series(n, () => 1), i), 9)
    expect(factor('FA', i, n)).toBeCloseTo(pw(series(n, () => 1), i) * fp, 8)
    expect(factor('PG', i, n)).toBeCloseTo(pw(series(n, (t) => t - 1), i), 8)
    // A/G: the uniform series with the same present worth as the gradient.
    expect(factor('AG', i, n) * factor('PA', i, n)).toBeCloseTo(factor('PG', i, n), 8)
    expect(factor('AP', i, n) * factor('PA', i, n)).toBeCloseTo(1, 12)
    expect(factor('AF', i, n) * factor('FA', i, n)).toBeCloseTo(1, 12)
  })
  it('uses the limits at i = 0', () => {
    expect(factor('PA', 0, 5)).toBe(5)
    expect(factor('PG', 0, 5)).toBe(10)
    expect(factor('AG', 0, 5)).toBe(2)
  })
  it('agrees with familiar table values', () => {
    // (A/P, 8%, 5) and (F/P, 8%, 5) for P = $10,000: A ≈ $2,504.56, F ≈ $14,693.28.
    expect(10000 * factor('AP', 0.08, 5)).toBeCloseTo(2504.56, 2)
    expect(10000 * factor('FP', 0.08, 5)).toBeCloseTo(14693.28, 2)
  })
  it('geometric series present worth matches a direct sum, including i = g', () => {
    for (const [g, i, n] of [[0.05, 0.1, 8], [0.12, 0.08, 6], [0.07, 0.07, 10], [-0.1, 0.06, 5]]) {
      expect(geometricPA(g, i, n)).toBeCloseTo(pw(series(n, (t) => (1 + g) ** (t - 1)), i), 9)
    }
  })
})

describe('equivalent()', () => {
  it('reproduces P, F and A for every known type by discounting its own cash flows', () => {
    const i = 0.07, n = 9
    for (const known of ['P', 'F', 'A', 'G', 'geo'] as const) {
      const p = equivalent(known, 1000, 'P', i, n, 0.04)
      expect(p.value).toBeCloseTo(pw(p.flows, i), 6)
      expect(equivalent(known, 1000, 'F', i, n, 0.04).value).toBeCloseTo(pw(p.flows, i) * (1 + i) ** n, 5)
      const a = equivalent(known, 1000, 'A', i, n, 0.04).value
      expect(pw(series(n, () => a), i)).toBeCloseTo(pw(p.flows, i), 5)
    }
  })
  it('names the factor chain', () => {
    expect(equivalent('F', 1, 'A', 0.1, 5).chain).toEqual(['A/F'])
    expect(equivalent('G', 1, 'F', 0.1, 5).chain).toEqual(['P/G', 'F/P'])
    expect(equivalent('A', 1, 'A', 0.1, 5).chain).toEqual([])
  })
})

/** MACRS GDS percentages from the rules: DB at `mult`/class, half-year first and last, switch to SL. */
function macrsFromRule(cls: number, mult: number) {
  const out: number[] = []
  let book = 100
  for (let y = 1; y <= cls + 1; y++) {
    const remaining = cls - y + 1.5 // recovery years left at the start of year y (half years at each end)
    const db = book * (mult / cls) * (y === 1 ? 0.5 : 1)
    const d = y === 1 ? db : y === cls + 1 ? book : Math.max(db, book / remaining)
    out.push(d)
    book -= d
  }
  return out
}

describe('MACRS', () => {
  it.each([[3, 2], [5, 2], [7, 2], [10, 2], [15, 1.5], [20, 1.5]])('class %s matches the rule within the IRS rounding', (cls, mult) => {
    const rule = macrsFromRule(cls, mult)
    const table = MACRS_TABLE[cls as MacrsClass]
    expect(table).toHaveLength(cls + 1)
    table.forEach((pct, k) => expect(Math.abs(pct - rule[k])).toBeLessThan(cls === 20 ? 0.0011 : 0.0101))
    expect(table.reduce((s, x) => s + x, 0)).toBeCloseTo(100, 2)
  })
  it('recovers the whole basis and ignores salvage', () => {
    const rows = macrs(100000, 5)
    expect(rows.map((r) => Math.round(r.dep))).toEqual([20000, 32000, 19200, 11520, 11520, 5760])
    expect(rows.at(-1)!.book).toBe(0)
  })
})

describe('book depreciation', () => {
  it('straight-line', () => {
    const rows = straightLine(80000, 8000, 6)
    expect(rows[0].dep).toBe(12000)
    expect(rows[1].book).toBe(56000)
    expect(rows.at(-1)!.book).toBeCloseTo(8000, 9)
  })
  it('sum-of-years’-digits totals B − S with the largest share first', () => {
    const rows = sumOfYears(50000, 5000, 5)
    expect(rows[0].dep).toBeCloseTo((5 / 15) * 45000, 9)
    expect(rows.reduce((s, r) => s + r.dep, 0)).toBeCloseTo(45000, 9)
  })
  it('double declining balance with a switch to straight-line ends exactly at salvage', () => {
    // Year by year by hand: 40% of book while it beats straight-line over the remaining life.
    const B = 100000, S = 10000, n = 5
    let book = B
    const hand: number[] = []
    for (let t = 1; t <= n; t++) {
      const d = Math.min(Math.max(book * 0.4, (book - S) / (n - t + 1)), book - S)
      hand.push(d); book -= d
    }
    const rows = decliningBalance(B, S, n)
    rows.forEach((r, k) => expect(r.dep).toBeCloseTo(hand[k], 9))
    expect(rows.at(-1)!.book).toBeCloseTo(S, 9)
    expect(rows.slice(0, 3).map((r) => Math.round(r.dep))).toEqual([40000, 24000, 14400])
  })
  it('plain declining balance never goes below salvage', () => {
    const rows = decliningBalance(20000, 6000, 4, 2, false)
    rows.forEach((r) => expect(r.book).toBeGreaterThanOrEqual(6000 - 1e-9))
  })
  it('faster write-offs give a larger present worth of tax savings', () => {
    const i = 0.1, t = 0.25
    const sl = taxShieldPW(straightLine(100000, 0, 5), t, i)
    const ddb = taxShieldPW(decliningBalance(100000, 0, 5), t, i)
    expect(ddb).toBeGreaterThan(sl)
    expect(sl).toBeCloseTo(0.25 * 20000 * factor('PA', 0.1, 5), 6)
  })
})

describe('rate of return', () => {
  const flows = [-40000, 10000, 10000, 10000, 10000, 10000, 15000]
  it('counts sign changes', () => {
    expect(signChanges(flows)).toBe(1)
    expect(signChanges([-100, 230, -132])).toBe(2)
    expect(signChanges([-5, 0, 0, 7])).toBe(1)
  })
  it('brackets the IRR between whole percents and interpolates close to the exact rate', () => {
    const [a, b] = bracketIrr(flows)!
    const exact = interpolateIrr(flows, a / 100, b / 100).exact
    expect(exact * 100).toBeGreaterThanOrEqual(a)
    expect(exact * 100).toBeLessThanOrEqual(b)
    const est = interpolateIrr(flows, a / 100, b / 100)
    expect(est.bracketed).toBe(true)
    expect(Math.abs(est.estimate - exact)).toBeLessThan(0.0005)
    // A wide bracket overestimates on a convex NPW curve.
    const wide = interpolateIrr(flows, 0.05, 0.2)
    expect(wide.estimate).toBeGreaterThan(exact)
  })
  it('compares with the root inside the chosen bracket when there are several (Codex review, PR #37)', () => {
    const multi = [-100, 360, -431, 171.6] // NPW = 0 at 10%, 20% and 30%
    const r = interpolateIrr(multi, 0.19, 0.21)
    expect(r.bracketed).toBe(true)
    expect(r.exact).toBeCloseTo(0.2, 9)
    expect(Math.abs(r.estimate - r.exact)).toBeLessThan(0.001)
    expect(interpolateIrr(multi, 0.29, 0.31).exact).toBeCloseTo(0.3, 9)
    expect(interpolateIrr(multi, 0.09, 0.11).exact).toBeCloseTo(0.1, 9)
  })
  it('the bracket matches a sign change found by a separate scan', () => {
    const r = bracketIrr(flows)!
    expect(pw(flows, r[0] / 100) * pw(flows, r[1] / 100)).toBeLessThan(0)
  })
})

describe('economic service life', () => {
  const P = 50000, i = 0.1
  const salvage = Array.from({ length: 10 }, (_, k) => P * 0.75 ** (k + 1))
  const om = Array.from({ length: 10 }, (_, k) => 4000 + 2500 * k)
  it('each total equals the annual worth of that life’s own cash flows', () => {
    economicLife(P, salvage, om, i).forEach((r) => {
      const N = r.life
      const flows = [P, ...om.slice(0, N)]
      flows[N] -= salvage[N - 1]
      const aw = pw(flows, i) * (i * (1 + i) ** N) / ((1 + i) ** N - 1)
      expect(r.total).toBeCloseTo(aw, 6)
    })
  })
  it('finds the lowest-cost life', () => {
    const rows = economicLife(P, salvage, om, i)
    const k = eslIndex(rows)
    rows.forEach((r) => expect(rows[k].total).toBeLessThanOrEqual(r.total + 1e-9))
    expect(rows[k].life).toBeGreaterThan(1)
    expect(rows[k].life).toBeLessThan(10)
  })
  it('defender marginal cost', () => {
    expect(defenderMarginalCost(10000, 7000, 3000, 0.1)).toBeCloseTo(7000, 9)
  })
})
