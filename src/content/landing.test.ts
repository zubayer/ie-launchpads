import { describe, expect, it } from 'vitest'
import app from '../App.tsx?raw'
import { CONCEPT_MAP } from './full'
import { DOMAINS } from './domains'
import { AUDIENCES, BRANCHES, DOMAIN_HINTS, FEATURE_TEASER, POPULAR } from './landing'

// Every route the landing page links to must exist in the router.
const routes = [...app.matchAll(/path="([^"]+)"/g)].map((m) => m[1])
const routeExists = (to: string) => {
  const parts = to.replace(/^\//, '').split(/[?#]/)[0].split('/')
  return routes.some((r) => { const rp = r.split('/'); return rp.length === parts.length && rp.every((x: string, i: number) => x.startsWith(':') || x === parts[i]) })
}

describe('landing page content', () => {
  it('popular chips point to real lessons', () => {
    for (const p of POPULAR) expect(CONCEPT_MAP[p.id], p.id).toBeTruthy()
  })
  it('every audience has four tiles that lead somewhere real', () => {
    expect(AUDIENCES.map((a) => a.id)).toEqual(['student', 'seeker', 'pro'])
    for (const a of AUDIENCES) {
      expect(a.tiles).toHaveLength(4)
      for (const t of a.tiles) {
        expect(!!t.search !== !!t.to, `${a.id}/${t.title} needs exactly one of search or to`).toBe(true)
        if (t.to) expect(routeExists(t.to), `${t.to} is not a route`).toBe(true)
      }
    }
    expect(routeExists(FEATURE_TEASER.to)).toBe(true)
  })
  it('branches cover every subject exactly once, each with a hint', () => {
    const shown = BRANCHES.flatMap((b) => DOMAINS.filter((d) => d.group === b.group).map((d) => d.id))
    expect(shown.sort()).toEqual(DOMAINS.map((d) => d.id).sort())
    for (const d of DOMAINS) expect(DOMAIN_HINTS[d.id], d.id).toBeTruthy()
    expect(Object.keys(DOMAIN_HINTS).sort()).toEqual(DOMAINS.map((d) => d.id).sort())
  })
})
