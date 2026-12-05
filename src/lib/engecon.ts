// Engineering economy calculations for the economics toolkit (src/sims/EngEconToolkit.tsx).
// Rates are decimals (0.08 = 8%). Every function here is pure; src/lib/engecon.test.ts checks
// them against brute-force sums and the IRS MACRS table.

import { irr, npv } from './math'

export type FactorId = 'FP' | 'PF' | 'FA' | 'AF' | 'PA' | 'AP' | 'PG' | 'AG'

/** Standard notation for each factor, e.g. (F/P, i, n). */
export const FACTOR_LABEL: Record<FactorId, string> = {
  FP: 'F/P', PF: 'P/F', FA: 'F/A', AF: 'A/F', PA: 'P/A', AP: 'A/P', PG: 'P/G', AG: 'A/G',
}

/** Discrete end-of-period compound interest factor. Handles i = 0 by its limit. */
export function factor(id: FactorId, i: number, n: number): number {
  const g = (1 + i) ** n
  if (Math.abs(i) < 1e-12) {
    return { FP: 1, PF: 1, FA: n, AF: 1 / n, PA: n, AP: 1 / n, PG: (n * (n - 1)) / 2, AG: (n - 1) / 2 }[id]
  }
  switch (id) {
    case 'FP': return g
    case 'PF': return 1 / g
    case 'FA': return (g - 1) / i
    case 'AF': return i / (g - 1)
    case 'PA': return (g - 1) / (i * g)
    case 'AP': return (i * g) / (g - 1)
    case 'PG': return (g - i * n - 1) / (i * i * g)
    case 'AG': return 1 / i - n / (g - 1)
  }
}

/** Present worth of a geometric series whose first payment A1 (end of year 1) grows by g a period. */
export function geometricPA(g: number, i: number, n: number): number {
  if (Math.abs(i - g) < 1e-12) return n / (1 + i)
  return (1 - ((1 + g) / (1 + i)) ** n) / (i - g)
}

export type Known = 'P' | 'F' | 'A' | 'G' | 'geo'
export type Want = 'P' | 'F' | 'A'

export interface Equivalence {
  value: number
  /** The factor chain used, e.g. ['A/F'] or ['P/G', 'F/P']. */
  chain: string[]
  /** The cash flows of the known series at t = 0..n, for the diagram. */
  flows: number[]
}

/**
 * Converts a known amount or series to an equivalent P, F or A at rate i over n periods.
 * `g` is the growth rate of a geometric series (known = 'geo', amount = A1).
 */
export function equivalent(known: Known, amount: number, want: Want, i: number, n: number, g = 0): Equivalence {
  const flows = Array.from({ length: n + 1 }, (_, t) => {
    if (known === 'P') return t === 0 ? amount : 0
    if (known === 'F') return t === n ? amount : 0
    if (t === 0) return 0
    if (known === 'A') return amount
    if (known === 'G') return (t - 1) * amount
    return amount * (1 + g) ** (t - 1)
  })
  if (known === want) return { value: amount, chain: [], flows }
  // Direct single factors where one exists.
  const direct: Partial<Record<`${Known}${Want}`, FactorId>> = {
    PF: 'FP', PA: 'AP', FP: 'PF', FA: 'AF', AP: 'PA', AF: 'FA', GP: 'PG', GA: 'AG',
  }
  const d = direct[`${known}${want}`]
  if (d) return { value: amount * factor(d, i, n), chain: [FACTOR_LABEL[d]], flows }
  if (known === 'G') return { value: amount * factor('PG', i, n) * factor('FP', i, n), chain: ['P/G', 'F/P'], flows }
  // Geometric series: to P with (P/A1, g, i, n), then on to F or A.
  const p = amount * geometricPA(g, i, n)
  if (want === 'P') return { value: p, chain: ['P/A₁'], flows }
  if (want === 'F') return { value: p * factor('FP', i, n), chain: ['P/A₁', 'F/P'], flows }
  return { value: p * factor('AP', i, n), chain: ['P/A₁', 'A/P'], flows }
}

// ---------------------------------------------------------------- Depreciation

export interface DepRow { year: number; dep: number; book: number }

/** Straight-line: (B − S)/n each year. */
export function straightLine(B: number, S: number, n: number): DepRow[] {
  const d = (B - S) / n
  return Array.from({ length: n }, (_, k) => ({ year: k + 1, dep: d, book: B - d * (k + 1) }))
}

/** Sum-of-years’-digits: year t gets (n − t + 1)/SOYD of (B − S). */
export function sumOfYears(B: number, S: number, n: number): DepRow[] {
  const soyd = (n * (n + 1)) / 2
  let book = B
  return Array.from({ length: n }, (_, k) => {
    const dep = ((n - k) / soyd) * (B - S)
    book -= dep
    return { year: k + 1, dep, book }
  })
}

/**
 * Declining balance at `multiple`/n of the start-of-year book value (2 = double declining).
 * Book value never drops below salvage. With `switchToSL`, each year takes the larger of the
 * declining-balance amount and straight-line over the remaining life, so the asset reaches S at n.
 */
export function decliningBalance(B: number, S: number, n: number, multiple = 2, switchToSL = true): DepRow[] {
  const rate = multiple / n
  let book = B
  return Array.from({ length: n }, (_, k) => {
    let dep = book * rate
    if (switchToSL) dep = Math.max(dep, (book - S) / (n - k))
    dep = Math.max(0, Math.min(dep, book - S))
    book -= dep
    return { year: k + 1, dep, book }
  })
}

export type MacrsClass = 3 | 5 | 7 | 10 | 15 | 20

/**
 * MACRS GDS percentages, half-year convention: IRS Publication 946 (2025), Appendix A, Table A-1.
 * 3- to 10-year classes use 200% declining balance, 15- and 20-year 150%, switching to straight-line.
 */
export const MACRS_TABLE: Record<MacrsClass, number[]> = {
  3: [33.33, 44.45, 14.81, 7.41],
  5: [20.0, 32.0, 19.2, 11.52, 11.52, 5.76],
  7: [14.29, 24.49, 17.49, 12.49, 8.93, 8.92, 8.93, 4.46],
  10: [10.0, 18.0, 14.4, 11.52, 9.22, 7.37, 6.55, 6.55, 6.56, 6.55, 3.28],
  15: [5.0, 9.5, 8.55, 7.7, 6.93, 6.23, 5.9, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 2.95],
  20: [3.75, 7.219, 6.677, 6.177, 5.713, 5.285, 4.888, 4.522, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 2.231],
}

/** MACRS ignores salvage: the whole basis B is recovered over class + 1 tax years. */
export function macrs(B: number, cls: MacrsClass): DepRow[] {
  let book = B
  return MACRS_TABLE[cls].map((pct, k) => {
    const dep = (B * pct) / 100
    book -= dep
    return { year: k + 1, dep, book: Math.abs(book) < 1e-6 ? 0 : book }
  })
}

/** Present worth at rate i of the tax savings t × Dₜ a schedule creates. */
export const taxShieldPW = (rows: DepRow[], taxRate: number, i: number) =>
  rows.reduce((s, r) => s + (taxRate * r.dep) / (1 + i) ** r.year, 0)

// ---------------------------------------------------------------- Rate of return

/** Number of sign changes in a cash-flow series (zeros skipped): the upper bound on real IRRs (Descartes). */
export function signChanges(flows: number[]): number {
  const s = flows.filter((f) => f !== 0).map(Math.sign)
  return s.slice(1).reduce((c, x, k) => c + (x !== s[k] ? 1 : 0), 0)
}

/** First whole-percent bracket [k%, (k+1)%] in 0–100% where NPW changes sign, or null. */
export function bracketIrr(flows: number[]): [number, number] | null {
  for (let k = 0; k < 100; k++) {
    const a = npv(k / 100, flows), b = npv((k + 1) / 100, flows)
    if (a === 0) return [k, k + 1]
    if (a * b < 0) return [k, k + 1]
  }
  return null
}

export interface Interpolation {
  i1: number; i2: number; npw1: number; npw2: number
  /** Linear interpolation between the two trial rates (decimal). */
  estimate: number
  /** True when NPW changes sign between the trial rates. */
  bracketed: boolean
  /** The root being interpolated (decimal): bisection inside [i1, i2] when they bracket one, otherwise the
   *  first root the general solver finds; NaN if none. */
  exact: number
}

/** Bisection for NPW = 0 between two rates whose NPW values have opposite signs. */
function rootBetween(flows: number[], a: number, b: number) {
  let lo = Math.min(a, b), hi = Math.max(a, b)
  let flo = npv(lo, flows)
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2, fm = npv(mid, flows)
    if (flo * fm <= 0) hi = mid
    else { lo = mid; flo = fm }
  }
  return (lo + hi) / 2
}

/** IRR by linear interpolation between trial rates i1 and i2 (decimals): i ≈ i1 + (i2 − i1)·NPW₁/(NPW₁ − NPW₂). */
export function interpolateIrr(flows: number[], i1: number, i2: number): Interpolation {
  const npw1 = npv(i1, flows), npw2 = npv(i2, flows)
  const estimate = npw1 === npw2 ? NaN : i1 + ((i2 - i1) * npw1) / (npw1 - npw2)
  const bracketed = npw1 * npw2 <= 0
  return { i1, i2, npw1, npw2, estimate, bracketed, exact: bracketed && i1 !== i2 ? rootBetween(flows, i1, i2) : irr(flows) }
}

// ---------------------------------------------------------------- Economic service life

export interface EslRow {
  life: number
  /** Capital recovery cost P(A/P) − S_N(A/F). */
  capital: number
  /** Equivalent annual operating cost over N years. */
  operating: number
  total: number
}

/**
 * Equivalent uniform annual cost of keeping an asset N = 1..salvage.length years.
 * salvage[k] and om[k] are the market value and operating cost at the end of year k + 1.
 */
export function economicLife(P: number, salvage: number[], om: number[], i: number): EslRow[] {
  return salvage.map((S, k) => {
    const N = k + 1
    const capital = P * factor('AP', i, N) - S * factor('AF', i, N)
    const pwOm = om.slice(0, N).reduce((s, c, t) => s + c * factor('PF', i, t + 1), 0)
    const operating = pwOm * factor('AP', i, N)
    return { life: N, capital, operating, total: capital + operating }
  })
}

/** Index of the lowest total in an economic-life table (its life is index + 1). */
export const eslIndex = (rows: EslRow[]) => rows.reduce((b, r, k) => (r.total < rows[b].total ? k : b), 0)

/** Cost of keeping a defender one more year: lost interest and value plus next year's operating cost. */
export const defenderMarginalCost = (mvNow: number, mvNext: number, omNext: number, i: number) => mvNow * (1 + i) - mvNext + omNext
