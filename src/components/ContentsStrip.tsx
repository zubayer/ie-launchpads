import { useEffect, useId, useRef, useState } from 'react'
import { MODES, type ModeId } from '../lib/modes'

type Layer = { id: string; name: string }

/**
 * Phones and tablets (below lg): one thin strip that stays under the top bar, like a reading app's chapter bar.
 * It shows where you are ("3 of 17 · Analogy") with a progress line; tapping opens every section plus the
 * learning-mode picker. Owner decision 2026-12-10, option A. Laptops keep the left sidebar.
 */
export default function ContentsStrip({ layers, active, reached, tape, modeId, modeName, modeBlurb, onMode }: {
  layers: Layer[]; active: number; reached: number; tape: string
  modeId: ModeId; modeName: string; modeBlurb: string; onMode: (id: ModeId) => void
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const btn = useRef<HTMLButtonElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const cur = layers[Math.min(active, layers.length - 1)]
  // `reached` is saved across modes, so a short mode can see an index past its own last section (Codex P2 on #45).
  const done = Math.min(layers.length, Math.max(active, reached) + 1)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    const onDown = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown) }
  }, [open])

  const go = (lid: string) => {
    setOpen(false)
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(lid)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  }

  if (!cur) return null
  return (
    <div ref={box} data-contents-strip onBlur={(e) => { if (open && !box.current?.contains(e.relatedTarget as Node | null)) setOpen(false) }} className="no-print sticky z-10 -mx-4 -mt-6 mb-4 border-b border-line bg-paper/95 backdrop-blur sm:-mx-8 sm:-mt-10 lg:hidden" style={{ top: 'var(--topbar-h, 3.25rem)' }}>
      <button ref={btn} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm sm:px-8">
        <span className="flex min-w-0 items-center gap-2">
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>
          <span className="truncate"><span className="text-ink-2">{active + 1} of {layers.length} · </span><span className="font-semibold">{cur.name}</span></span>
          <svg aria-hidden viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
        <span className="shrink-0 text-xs text-ink-2">{modeName}</span>
        <span className="sr-only">: sections and learning mode</span>
      </button>
      <div aria-hidden className="h-[3px] bg-line">
        <div className="h-full transition-[width]" style={{ width: `${Math.round((done / layers.length) * 100)}%`, background: tape }} />
      </div>
      {open && (
        <div id={id} className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--topbar-h,3.25rem)-3rem)] overflow-y-auto overscroll-contain border-t border-line bg-sheet px-4 pb-4 pt-3 shadow-lg sm:px-8">
          <label className="block">
            <span className="label">Learning mode</span>
            <select className="input mt-1 !py-1.5 text-sm" value={modeId} onChange={(e) => onMode(e.target.value as ModeId)}>
              {MODES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <p className="mt-1 text-xs text-ink-2">{modeBlurb}</p>
          <ol aria-label="Sections" className="mt-3 grid grid-cols-2 gap-0.5">
            {layers.map((l, i) => (
              <li key={l.id}>
                <a href={`#${l.id}`} aria-current={i === active ? 'location' : undefined} onClick={(e) => { e.preventDefault(); go(l.id) }}
                  className={`flex min-h-11 items-center gap-2 rounded-md px-2 py-1.5 text-sm ${i === active ? 'bg-paper font-semibold' : 'text-ink-2 hover:text-ink'}`}>
                  <span aria-hidden className="h-4 w-1.5 shrink-0 rounded-sm" style={{ background: i < done ? tape : 'var(--color-line)' }} />
                  <span className="w-4 shrink-0 text-xs tabular-nums">{i + 1}</span><span className="min-w-0">{l.name}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
