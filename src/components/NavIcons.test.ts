import { describe, expect, it } from 'vitest'
import { NAV } from './Layout'
import { hasNavIcon } from './NavIcons'

describe('side menu icons', () => {
  it('every menu page has its own icon', () => {
    const missing = NAV.flatMap((g) => g.items).map((n) => n.to).filter((to) => !hasNavIcon(to))
    expect(missing).toEqual([])
  })
})
