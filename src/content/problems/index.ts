import type { ProblemSet } from './types'

/** Problem sets load on demand so they stay out of the first page load. */
export const PROBLEM_SETS: Record<string, { title: string; load: () => Promise<ProblemSet> }> = {
  engecon: { title: 'Engineering economics problem set', load: () => import('./engecon').then((m) => m.ENGECON_PROBLEMS) },
}
