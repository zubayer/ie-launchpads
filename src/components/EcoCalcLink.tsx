import { ECOCALC_WORKSPACES, ecoToolFor, ecoUrl } from '../content/ecocalc'

const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' } as const
const Arrow = () => <><span aria-hidden> ↗</span><span className="sr-only"> (opens EcoCalc Studio in a new tab)</span></>

/** A card for an engineering economics topic: opens the matching EcoCalc tool. Renders nothing without a match. */
export function EcoCalcCard({ conceptId }: { conceptId: string }) {
  const t = ecoToolFor(conceptId)
  if (!t) return null
  return (
    <aside aria-label="Full calculator in EcoCalc Studio" className="mb-5 rounded-lg border border-line bg-paper p-4">
      <p className="label">Full calculator</p>
      <p className="mt-1 font-semibold">{t.tool}</p>
      <p className="mt-1 text-sm text-ink-2">In EcoCalc Studio, a free engineering economics workspace on its own site: more inputs, step-by-step solutions, charts and Excel export.</p>
      <a className="btn mt-3" href={ecoUrl(t.path)} {...NEW_TAB}>Open in EcoCalc<Arrow /></a>
    </aside>
  )
}

/** One line under a built-in simulator. */
export function EcoCalcLine({ conceptId }: { conceptId: string }) {
  const t = ecoToolFor(conceptId)
  if (!t) return null
  return (
    <p className="mt-4 text-sm text-ink-2">
      Need more inputs, charts or an Excel export?{' '}
      <a className="font-semibold text-sblue underline" href={ecoUrl(t.path)} {...NEW_TAB}>Open in EcoCalc: {t.tool}<Arrow /></a>
    </p>
  )
}

/** The engineering economics toolkit page: EcoCalc's main workspaces. */
export function EcoCalcWorkspaces() {
  return (
    <section aria-labelledby="ecocalc-h" className="sheet mt-8 rounded-lg p-5 sm:p-6">
      <h2 id="ecocalc-h" className="display text-xl">Go further in EcoCalc Studio</h2>
      <p className="measure mt-1 text-sm text-ink-2">A separate, free engineering economics workspace with step-by-step solutions, charts and Excel export. It runs in your browser and needs no account.</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {ECOCALC_WORKSPACES.map((w) => (
          <li key={w.path}>
            <a href={ecoUrl(w.path)} {...NEW_TAB} className="block min-h-11 rounded-md border border-line px-3 py-2 hover:border-ink">
              <span className="font-semibold">{w.name}<Arrow /></span>
              <span className="block text-sm text-ink-2">{w.what}</span>
            </a>
          </li>
        ))}
      </ul>
      <a className="btn mt-4" href={ecoUrl('/')} {...NEW_TAB}>Open EcoCalc Studio<Arrow /></a>
    </section>
  )
}
