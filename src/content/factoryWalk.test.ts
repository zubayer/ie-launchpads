import { describe, expect, it } from 'vitest'
import { CONCEPT_MAP } from './full'
import { SIM_META } from '../sims/registry'
import { STATIONS, WHOLE_PLANT } from './factoryWalk'

describe('factory walkthrough', () => {
  it('has five stations in the order a part travels, with unique ids', () => {
    expect(STATIONS.map((s) => s.id)).toEqual(['receiving', 'machining', 'assembly', 'inspection', 'shipping'])
  })
  it('links only to real lessons and simulators', () => {
    for (const s of [...STATIONS, { id: 'whole plant', ...WHOLE_PLANT }]) {
      expect(s.lessons.length, s.id).toBeGreaterThanOrEqual(3)
      for (const id of s.lessons) expect(CONCEPT_MAP[id], `${s.id} -> ${id}`).toBeTruthy()
      expect(SIM_META.some((m) => m.id === s.sim), `${s.id} -> sim ${s.sim}`).toBe(true)
    }
  })
  it('every station says what happens and what an IE asks', () => {
    for (const s of STATIONS) { expect(s.does.length).toBeGreaterThan(40); expect(s.question.endsWith('?')).toBe(true) }
  })
})
