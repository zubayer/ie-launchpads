import { describe, expect, it } from 'vitest'
import { CONCEPT_MAP } from '../full'
import { shows } from '../../lib/numeric'
import { decliningBalance, defenderMarginalCost, equivalent, factor, geometricPA, interpolateIrr, macrs, straightLine } from '../../lib/engecon'
import { irr, npv } from '../../lib/math'
import { ENGECON_PROBLEMS as SET } from './engecon'
import { expected, gradeAnswer } from './types'

const byId = Object.fromEntries(SET.problems.map((p) => [p.id, p]))

describe('engineering economics problem set: structure', () => {
  it('has unique ids, real chapters and real lessons', () => {
    const ids = SET.problems.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    const chapters = new Set(SET.chapters.map((c) => c.id))
    SET.problems.forEach((p) => {
      expect(chapters.has(p.chapter), p.id).toBe(true)
      expect(CONCEPT_MAP[p.concept], `${p.id} -> ${p.concept}`).toBeTruthy()
      expect(p.steps.length, p.id).toBeGreaterThan(0)
    })
    SET.chapters.forEach((c) => expect(SET.problems.some((p) => p.chapter === c.id), c.id).toBe(true))
    expect(SET.problems.length).toBeGreaterThanOrEqual(30)
  })

  it('every answer computes its stated value and shows it', () => {
    const bad: string[] = []
    SET.problems.forEach((p) => {
      const got = p.check.compute()
      if (Math.abs(got - p.check.value) > (p.check.tol ?? 1e-6)) bad.push(`${p.id}: computed ${got}, stated ${p.check.value}`)
      const s = p.check.shown
      if (s) {
        const dp = (String(s.value).split('.')[1] || '').length
        const target = s.rule === 'round' ? p.check.value : s.rule === 'ceil' ? Math.ceil(p.check.value) : p.check.value * s.rule.scale
        if (Math.abs(s.value - target) > 0.5 * 10 ** -dp + 1e-9) bad.push(`${p.id}: shown ${s.value} does not follow from ${p.check.value}`)
      }
      if (!shows(p.a, expected(p))) bad.push(`${p.id}: "${p.a}" does not show ${expected(p)}`)
    })
    expect(bad).toEqual([])
  })
})

// Independent recomputation with the toolkit library (a separate implementation from the problems' own helpers).
describe('engineering economics problem set: answers recomputed with src/lib/engecon', () => {
  const v = (id: string) => byId[id].check.value
  it('series and single payments', () => {
    expect(equivalent('P', 25000, 'F', 0.07, 12).value).toBeCloseTo(v('future-worth'), 2)
    expect(equivalent('F', 50000, 'P', 0.06, 8).value).toBeCloseTo(v('present-worth-single'), 2)
    expect(equivalent('P', 30000, 'A', 0.005, 60).value).toBeCloseTo(v('loan-payment'), 3)
    expect(equivalent('F', 80000, 'A', 0.05, 6).value).toBeCloseTo(v('sinking-fund'), 2)
    expect(equivalent('A', 3000, 'P', 0.08, 6).value + equivalent('G', 400, 'P', 0.08, 6).value).toBeCloseTo(v('arithmetic-gradient'), 2)
    expect(12000 * geometricPA(0.04, 0.09, 10)).toBeCloseTo(v('geometric-series'), 2)
  })
  it('present worth, annual worth and capitalized cost', () => {
    expect(npv(0.12, [-75000, 22000, 22000, 22000, 22000, 32000])).toBeCloseTo(v('project-npv'), 2)
    expect(25000 + 1800 * factor('PA', 0.08, 4) - 4000 * factor('PF', 0.08, 4)).toBeCloseTo(v('lcm-present-worth'), 2)
    expect(2e6 + 60000 / 0.06 + (300000 * factor('AF', 0.06, 15)) / 0.06).toBeCloseTo(v('capitalized-cost'), 2)
    expect(48000 * factor('AP', 0.1, 7) - 6000 * factor('AF', 0.1, 7) + 5200).toBeCloseTo(v('euac-with-salvage'), 2)
  })
  it('rates of return', () => {
    expect(interpolateIrr([-25000, 7000, 7000, 7000, 7000, 7000], 0.12, 0.13).estimate).toBeCloseTo(v('irr-interpolation'), 6)
    expect(irr([-20000, 5000, 5000, 5000, 5000, 5000])).toBeCloseTo(v('incremental-irr'), 5)
    const fv = [4000, 6000, 8000, 8000].reduce((s, c, k) => s + c * factor('FP', 0.1, 3 - k), 0)
    expect((fv / 15000) ** 0.25 - 1).toBeCloseTo(v('mirr'), 6)
  })
  it('depreciation, replacement and B/C', () => {
    expect(straightLine(90000, 15000, 6)[2].book).toBeCloseTo(v('sl-book-value'), 6)
    expect(decliningBalance(60000, 0, 5, 2, false)[2].dep).toBeCloseTo(v('ddb-year3'), 6)
    expect(macrs(150000, 7)[1].dep).toBeCloseTo(v('macrs-year2'), 6)
    expect(defenderMarginalCost(20000, 15000, 9000, 0.12)).toBeCloseTo(v('defender-marginal-cost'), 6)
    const pa = factor('PA', 0.07, 20)
    expect((450000 * pa) / (3.2e6 + 80000 * pa)).toBeCloseTo(v('bc-ratio'), 5)
  })
})

describe('gradeAnswer', () => {
  const p = byId['project-npv']
  it('accepts formatted answers within 1% and rejects others', () => {
    expect(gradeAnswer(p, '$9,979')!.ok).toBe(true)
    expect(gradeAnswer(p, '9950')!.ok).toBe(true)
    expect(gradeAnswer(p, '9,000')!.ok).toBe(false)
    expect(gradeAnswer(p, 'about ten thousand')).toBeNull()
    expect(gradeAnswer(p, '')).toBeNull()
  })
  it('reads percents as typed', () => {
    const r = byId['effective-rate']
    expect(gradeAnswer(r, '19.56%')!.ok).toBe(true)
    expect(gradeAnswer(r, '0.1956')!.ok).toBe(false)
  })
  it('allows a rounded answer for small numbers', () => {
    expect(gradeAnswer(byId['bc-ratio'], '1.18')!.ok).toBe(true)
    expect(gradeAnswer(byId['bc-ratio'], '1.2')!.ok).toBe(false)
  })
})
