import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CONCEPT_MAP } from '../content'
import { STATIONS, WHOLE_PLANT } from '../content/factoryWalk'
import { SIM_META } from '../sims/registry'
import { LandingIcon } from './LandingIcons'

const simName = (id: string) => SIM_META.find((s) => s.id === id)?.name ?? id

function IdeaChips({ ids }: { ids: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {ids.map((id) => (
        <li key={id}><Link to={`/c/${id}`} className="chip !text-sm hover:!border-ink">{CONCEPT_MAP[id]?.term ?? id}</Link></li>
      ))}
    </ul>
  )
}

/**
 * "Walk through a factory" (owner request 2026-12-09): five stations in the order a part travels. The chosen
 * station lives in the address (?station=), so the landing page and other lessons can link straight to one.
 */
export default function FactoryWalk() {
  const [params, setParams] = useSearchParams()
  const asked = params.get('station')
  const index = Math.max(0, STATIONS.findIndex((s) => s.id === asked))
  const st = STATIONS[index]
  const section = useRef<HTMLElement>(null)
  const pick = (k: number) => setParams((p) => { const n = new URLSearchParams(p); n.set('station', STATIONS[k].id); return n }, { replace: true })

  // Arriving with a station in the link (from the landing page): bring the walkthrough into view once.
  useEffect(() => { if (asked) section.current?.scrollIntoView({ block: 'start' }) }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section ref={section} id="factory-walk" aria-labelledby="factory-walk-h" className="sheet mb-10 scroll-mt-20 rounded-2xl p-5 sm:p-8">
      <h2 id="factory-walk-h" className="wide text-2xl">Walk through a factory</h2>
      <p className="measure mt-1 text-ink-2">An illustrative plant that machines and assembles a product. Follow a part from the receiving dock to the shipping truck, and tap a station to see the IE ideas at work there.</p>

      <div className="relative mt-6">
        <div aria-hidden className="absolute left-[10%] right-[10%] top-6 h-1 rounded-full bg-line sm:top-7" />
        <ol aria-label="Factory stations" className="relative grid grid-cols-5 gap-1 sm:gap-3">
          {STATIONS.map((s, k) => {
            const on = k === index
            return (
              <li key={s.id} className="flex justify-center">
                <button type="button" aria-pressed={on} onClick={() => pick(k)} aria-label={`Station ${k + 1}: ${s.name}`}
                  className="group flex w-full flex-col items-center gap-1.5 rounded-lg p-1 text-center">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full border-2 sm:h-14 sm:w-14 ${on ? 'border-sblue bg-sblue text-white' : 'border-line bg-sheet text-ink-2 group-hover:border-ink group-hover:text-ink'}`}>
                    <LandingIcon name={s.icon} className="h-6 w-6 sm:h-7 sm:w-7" />
                  </span>
                  <span className={`text-xs leading-tight sm:text-sm ${on ? 'font-bold text-ink' : 'text-ink-2'}`}>{s.name}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="mt-6 grid gap-6 rounded-xl border border-line p-5 lg:grid-cols-[1.2fr_1fr]" aria-live="polite">
        <div>
          <p className="text-sm text-ink-2">Station {index + 1} of {STATIONS.length}</p>
          <h3 className="text-xl font-bold">{st.name}</h3>
          <p className="mt-2">{st.does}</p>
          <p className="mt-4 rounded-lg bg-paper px-4 py-3"><span className="block text-sm font-bold">The question an IE asks here</span>{st.question}</p>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-bold">Ideas at work</h4>
          <IdeaChips ids={st.lessons} />
          <p className="mt-4 text-sm"><span className="font-bold">Try it: </span><Link className="font-semibold text-sblue hover:underline" to={`/lab/${st.sim}`}>{simName(st.sim)}</Link></p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-between gap-2">
        <button type="button" className="btn btn-ghost !py-1.5 text-sm" disabled={index === 0} onClick={() => pick(index - 1)}>
          {index > 0 ? `Back: ${STATIONS[index - 1].name}` : 'Start of the line'}
        </button>
        <button type="button" className="btn !py-1.5 text-sm" disabled={index === STATIONS.length - 1} onClick={() => pick(index + 1)}>
          {index < STATIONS.length - 1 ? `Next: ${STATIONS[index + 1].name}` : 'End of the line'}
        </button>
      </div>

      <div className="mt-6 border-t border-line pt-5">
        <h3 className="mb-2 font-bold">Across the whole plant</h3>
        <IdeaChips ids={WHOLE_PLANT.lessons} />
        <p className="mt-3 text-sm"><span className="font-bold">Try it: </span><Link className="font-semibold text-sblue hover:underline" to={`/lab/${WHOLE_PLANT.sim}`}>{simName(WHOLE_PLANT.sim)}</Link>: build a line and find its bottleneck.</p>
      </div>
    </section>
  )
}
