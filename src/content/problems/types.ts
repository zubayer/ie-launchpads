import type { WorkedExample } from '../../types'

/** One practice problem: a statement, a worked solution and a machine-checked answer. */
export interface Problem {
  id: string
  chapter: string
  /** Lesson the problem practises (full concept id). */
  concept: string
  /** Unit of the number the learner types; '%' answers are typed as percents (12.38, not 0.1238). */
  unit: '$' | '%' | 'units' | 'hours' | 'years' | 'ratio'
  q: string
  steps: string[]
  a: string
  check: NonNullable<WorkedExample['check']>
}

export interface ProblemSet {
  id: string
  title: string
  intro: string
  chapters: { id: string; title: string }[]
  problems: Problem[]
}

/** The number a learner should type: the shown (rounded or scaled) value when there is one. */
export const expected = (p: Problem) => p.check.shown?.value ?? p.check.value

/**
 * Whether a typed answer counts as right: within 1% of the expected number, or within half a unit of
 * the last shown decimal for small answers. Accepts "$1,234", "12.4%" and plain numbers.
 */
export function gradeAnswer(p: Problem, typed: string): { ok: boolean; value: number } | null {
  const clean = typed.replace(/[$,%\s]/g, '').replace(/[−–]/g, '-')
  if (!/^-?\d*\.?\d+$/.test(clean)) return null
  const value = Number(clean)
  const want = expected(p)
  const dp = (String(want).split('.')[1] || '').length
  const ok = Math.abs(value - want) <= Math.max(Math.abs(want) * 0.01, 0.5 * 10 ** -dp + 1e-9)
  return { ok, value }
}
