import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DOMAINS } from '../content/domains'
import { BRANCHES, DOMAIN_HINTS } from '../content/landing'
import { LandingIcon } from './LandingIcons'

/**
 * "Explore" in the top bar (owner decision 2026-12-09): every subject, grouped by branch, one click from any page.
 * Shown from laptop width (1024 px) up, where the top bar has room for it; below that the menu's Domains link
 * does the same job. The panel is fixed to the viewport (with side margins) so it never runs off screen.
 */
export default function ExploreMenu() {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const { pathname } = useLocation()

  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    const onDown = (e: PointerEvent) => { if (!panel.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    panel.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown) }
  }, [open])

  return (
    <div className="hidden shrink-0 lg:block">
      <button ref={btn} type="button" className="btn btn-ghost !px-3 !py-1.5" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" /></svg>
        Explore
      </button>
      {open && (
        <div ref={panel} id={id} role="region" aria-label="Explore subjects by branch"
          className="sheet fixed inset-x-3 top-[3.75rem] z-50 mx-auto max-h-[calc(100dvh-4.5rem)] max-w-[56rem] overflow-y-auto overscroll-contain rounded-xl p-5 shadow-xl">
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
            {BRANCHES.map((b) => (
              <section key={b.group} aria-label={b.label}>
                <h2 className="mb-1.5 text-sm font-bold text-ink-2">{b.label}</h2>
                <ul className="space-y-0.5">
                  {DOMAINS.filter((d) => d.group === b.group).map((d) => (
                    <li key={d.id}>
                      <Link to={`/d/${d.id}`} className="flex items-start gap-2.5 rounded-md px-2 py-1.5 hover:bg-paper">
                        <span style={{ color: `color-mix(in srgb, ${d.tape} 70%, var(--color-ink))` }}><LandingIcon name={d.id} className="mt-0.5 h-5 w-5" /></span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-snug">{d.name}</span>
                          <span className="block text-xs text-ink-2">{DOMAIN_HINTS[d.id]}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-sm">
            <Link to="/domains" className="font-semibold text-sblue hover:underline">All subjects</Link>
            <span className="font-bold text-ink-2">Jobs and career:</span>
            <Link to="/jobs" className="font-semibold text-sblue hover:underline">Open IE jobs</Link>
            <Link to="/roles" className="font-semibold text-sblue hover:underline">Role paths</Link>
            <Link to="/interview" className="font-semibold text-sblue hover:underline">Interview prep</Link>
          </div>
        </div>
      )}
    </div>
  )
}
