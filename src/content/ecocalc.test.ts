import { describe, expect, it } from 'vitest'
import { CONCEPT_MAP, CONCEPTS } from './index'
import { ECOCALC_CALCULATORS, ECOCALC_ROUTES, ECOCALC_TOOLS, ECOCALC_URL, ECOCALC_WORKSPACES, ecoUrl } from './ecocalc'

const validPath = (p: string) => {
  const m = p.match(/^\/calculators\/([a-z0-9-]+)$/)
  if (m) return (ECOCALC_CALCULATORS as readonly string[]).includes(m[1])
  return (ECOCALC_ROUTES as readonly string[]).includes(p)
}

describe('EcoCalc links', () => {
  it('points every mapped topic at a real engineering economics card', () => {
    for (const id of Object.keys(ECOCALC_TOOLS)) {
      expect(CONCEPT_MAP[id], id).toBeTruthy()
      expect(CONCEPT_MAP[id].domain, id).toBe('engecon')
    }
  })

  it('uses only routes and calculator ids that exist in EcoCalc', () => {
    for (const [id, t] of Object.entries(ECOCALC_TOOLS)) expect(validPath(t.path), `${id} → ${t.path}`).toBe(true)
    for (const w of ECOCALC_WORKSPACES) expect(validPath(w.path), w.path).toBe(true)
  })

  it('covers every Applied and Advanced engineering economics topic (owner ask: the advanced sections)', () => {
    const advanced = CONCEPTS.filter((c) => c.domain === 'engecon' && c.level >= 3).map((c) => c.id)
    expect(advanced.length).toBeGreaterThan(0)
    for (const id of advanced) expect(ECOCALC_TOOLS[id], id).toBeTruthy()
  })

  it('builds https links on the EcoCalc host', () => {
    expect(ECOCALC_URL).toMatch(/^https:\/\/[a-z0-9-]+\.vercel\.app$/)
    expect(ecoUrl('/')).toBe(ECOCALC_URL)
    expect(ecoUrl('/calculators/investment-irr')).toBe(`${ECOCALC_URL}/calculators/investment-irr`)
  })
})
