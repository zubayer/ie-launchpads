import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { EQUATION_FOR_CONCEPT } from '../content/equationIndex'
import { DEEP_DIVE, deepDiveNote } from '../content/deepDives'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CONCEPTS, CONCEPT_MAP, byDomain, learningOrder, neighbors } from '../content'
import { DOMAIN_MAP } from '../content/domains'
import { SIM_META } from '../sims/registry'
import { VIZ, EXTRA_SIM } from '../content/visuals'
import { ALGOS } from '../content/algos'
import { LEVEL_NAME, type Concept } from '../types'
import { useStore } from '../lib/store'
import { makeQuestion, rng } from '../lib/quiz'
import { links, wikiFor, type WikiSummary } from '../lib/web'
import { Tex, useStatus } from '../components/ui'
import { QuestionCard } from '../components/Quiz'
import { Linked } from '../components/Glossary'
import { MiniMap, Viz } from '../components/Viz'
import { AlgoFlow } from '../components/Algo'
import { LiveWeb } from '../components/LiveWeb'
import TopicStudio from '../components/TopicStudio'
import { termMeaning, TERM_NOTES } from '../content/comparisonTerms'
import { PAIRS } from '../content/discovery'
import { MODES, applyMode, modeOf, type ModeId } from '../lib/modes'
import ContentsStrip from '../components/ContentsStrip'
import { EcoCalcCard, EcoCalcLine } from '../components/EcoCalcLink'
import { JobsBlock, RoleLine } from '../components/Jobs'
import { ReviewChip, SourcesBlock } from '../components/Sources'
import { InterviewCard, TeachBackCard } from '../components/Interview'
import type { ConceptIndex } from '../content/assemble'
import { useConcept } from '../content/load'
import { LoadGate } from '../components/LoadGate'
import { certsForLesson } from '../content/certs'
import { ProblemLink } from '../components/ProblemLink'

const EquationSymbols = lazy(()=>import('../components/EquationSymbols'))
function SymbolDisclosure({id}:{id:string}) {
  const [opened,setOpened]=useState(false)
  return <details className="mt-3 rounded-md border border-line p-3" onToggle={e=>setOpened(e.currentTarget.open)}>
    <summary className="cursor-pointer font-semibold">Equation X-Ray — explore the symbols</summary>
    {opened&&<Suspense fallback={<p role="status">Loading symbol explanations…</p>}><EquationSymbols key={id} id={id}/></Suspense>}
  </details>
}

interface Layer { id: string; name: string }

export const simFor = (c: ConceptIndex) => SIM_META.find((s) => s.id === (c.sim || EXTRA_SIM[c.id])) || SIM_META.find((s) => s.concepts.includes(c.id))

function layersFor(c: Concept): Layer[] {
  // Owner decision (2026-11-26): “Live from the web” (Wikipedia, AI cards, research, Q&A) is the second section of every
  // lesson and replaces the former “Quick preview”.
  const L: Layer[] = [{ id: 'keyword', name: 'Keyword' }, { id: 'live', name: 'Live from the web' }, { id: 'plain', name: 'Plain meaning' }]
  if (c.analogy) L.push({ id: 'analogy', name: 'Analogy' })
  L.push({ id: 'picture', name: 'Picture it' })
  if (c.why) L.push({ id: 'why', name: 'Why it matters' })
  if (c.formula) L.push({ id: 'math', name: 'The math' })
  if (ALGOS[c.id]) L.push({ id: 'algo', name: 'Algorithm' })
  if (c.example) L.push({ id: 'example', name: 'Worked example' })
  if (c.real || c.used) L.push({ id: 'real', name: 'On the job' })
  L.push({ id: 'jobs', name: 'Jobs that need it' })
  if (simFor(c)) L.push({ id: 'sim', name: 'Simulate it' })
  L.push({ id: 'try', name: 'Check yourself' })
  if (c.iq?.length) L.push({ id: 'interview', name: 'Interview' })
  L.push({ id: 'teach', name: 'Teach it back' })
  L.push({ id: 'sources', name: 'Sources & review' })
  L.push({ id: 'more', name: 'Learn more' })
  return L
}

function Block({ id, n, name, children, onSeen }: { id: string; n: number; name: string; children: React.ReactNode; onSeen: (n: number) => void }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && onSeen(n)), { rootMargin: '0px 0px -40% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [n, onSeen])
  return (
    <section ref={ref} id={id} className="scroll-mt-10 border-t border-line py-6 first:border-t-0 first:pt-0 lg:scroll-mt-20">
      {/* Phones/tablets: the first heading ("1 Keyword") is for screen readers only; the topic title already says it. */}
      <h2 className={`mb-3 flex items-baseline gap-3 ${n === 0 ? 'max-lg:sr-only' : ''}`}><span className="wide text-sm text-ink-2">{n + 1}</span><span className="wide text-xl">{name}</span></h2>
      {children}
    </section>
  )
}

function ExploreButtons({ c, big = false, wiki }: { c: Concept; big?: boolean; wiki?: WikiSummary | null }) {
  const L = links(c)
  const items: [string, string, string][] = [
    ['Wikipedia', wiki?.url || L.wikipedia, 'W'], ...(wiki?.permalink ? [['Wikipedia permalink', wiki.permalink, '⚓'] as [string, string, string]] : []), ['Google', L.google, 'G'], ['Images', L.images, '▣'], ['YouTube video', L.youtube, '▶'], ['Research papers', L.scholar, '§'],
  ]
  return (
    <div className="no-print flex flex-wrap gap-2">
      {items.map(([label, href, icon]) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={big ? 'ext-btn' : 'pop-btn !py-1'} title={`Open ${label} in a new tab`}>
          <span aria-hidden className="font-bold text-sblue">{icon}</span>{label} <span aria-hidden>↗</span>
        </a>
      ))}
    </div>
  )
}

function WorkedExample({ c, reveal = false }: { c: Concept; reveal?: boolean }) {
  const ex = c.example!
  const [shown, setShown] = useState(reveal ? Number.MAX_SAFE_INTEGER : 0)
  const [guess, setGuess] = useState('')
  const all = shown > ex.steps.length
  return (
    <div>
      <p className="measure font-medium"><Linked text={ex.q} self={c.id} max={3} /></p>
      <div className="no-print mt-3 flex flex-wrap items-center gap-2">
        <input className="input max-w-xs" placeholder="Your answer first (optional)" value={guess} onChange={(e) => setGuess(e.target.value)} aria-label="Your answer" />
        {!all && <button className="btn" onClick={() => setShown((s) => s + 1)}>{shown === 0 ? 'Show first step' : shown < ex.steps.length ? 'Next step' : 'Show answer'}</button>}
        {!all && <button className="btn-ghost btn" onClick={() => setShown(ex.steps.length + 1)}>Show everything</button>}
      </div>
      <ol className="mt-4 space-y-2">
        {ex.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="flip-in flex gap-3">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sblue text-xs font-semibold text-white">{i + 1}</span>
            <span className="measure"><Linked text={s} self={c.id} max={2} /></span>
          </li>
        ))}
      </ol>
      {all && (
        <div className="flip-in mt-4 border-l-4 border-sgreen bg-sgreen/10 px-4 py-3">
          <p className="font-semibold"><Linked text={ex.a} self={c.id} max={1} /></p>
          {ex.so && <p className="mt-1 text-[0.95rem]"><Linked text={ex.so} self={c.id} max={2} /></p>}
          {ex.check && <p className="mt-2 text-xs text-sgreen">✓ Answer verified by calculation</p>}
          {guess && <p className="mt-2 text-sm text-ink-2">You answered: {guess}</p>}
        </div>
      )}
    </div>
  )
}

function InlineSim({ id }: { id: string }) {
  const [open, setOpen] = useState(false)
  const s = SIM_META.find((x) => x.id === id)!
  const Comp = s.load
  return (
    <div>
      <p className="measure">{s.blurb}</p>
      {!open ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn-tape btn" onClick={() => setOpen(true)}>Run it here: {s.name}</button>
          <Link className="btn-ghost btn" to={`/lab/${s.id}`}>Open full screen</Link>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-line bg-paper p-3 sm:p-4">
          <Suspense fallback={<p className="text-ink-2">Loading the simulator…</p>}><Comp /></Suspense>
        </div>
      )}
    </div>
  )
}

const STATUS_WORD = { new: 'New', learning: 'Learning', reviewing: 'Reviewing', mastered: 'Mastered' } as const

export default function ConceptPage() {
  const { id = '' } = useParams()
  const idx = CONCEPT_MAP[id]
  const full = useConcept(idx ? id : '')
  if (!idx) return (
    <div>
      <h1 className="display text-3xl">Concept not found</h1>
      <p className="mt-2">This link points to a card that doesn't exist. <Link className="underline" to="/directory">Browse the directory</Link>.</p>
    </div>
  )
  if (!full.data) return (
    <div>
      <div className="mb-3 h-1.5 w-20 rounded-sm" style={{ background: DOMAIN_MAP[idx.domain].tape }} />
      <h1 className="display text-4xl sm:text-5xl">{idx.term}</h1>
      <p className="measure mt-3 text-lg">{idx.one}</p>
      <div className="mt-6"><LoadGate state={full} what="lesson">{() => null}</LoadGate></div>
    </div>
  )
  return <ConceptView c={full.data} />
}

function ConceptView({ c }: { c: Concept }) {
  const id = c.id
  const open = useStore((s) => s.open)
  const reachLayer = useStore((s) => s.reachLayer)
  const addCard = useStore((s) => s.addCard)
  const inDeck = useStore((s) => !!s.cards[id])
  const bookmarked = useStore((s) => s.bookmarks.includes(id))
  const status = useStatus(id)
  const toggleBookmark = useStore((s) => s.toggleBookmark)
  const deepest = useStore((s) => s.progress[id]?.layers ?? -1)
  const [active, setActive] = useState(0)
  const [qSeed, setQSeed] = useState(1)
  // Wikipedia and the AI explanation load as soon as the lesson opens (owner decision, 2026-11-26): only the
  // public topic name is sent; the lesson itself never depends on them, and failures fall back quietly.
  const [wikiState,setWikiState] = useState<{ id: string; data: WikiSummary | null; loading: boolean }>({ id: '', data: null, loading: false })
  const web = wikiState.id===id ? wikiState : { data: null, loading: true }
  useEffect(() => {
    let current = true
    setWikiState({id:c.id,data:null,loading:true})
    wikiFor(c).then(data => {if(current)setWikiState({id:c.id,data,loading:false})}).catch(()=>{if(current)setWikiState({id:c.id,data:null,loading:false})})
    return () => {current=false}
  }, [c])

  useEffect(() => { if (c) open(c.id) }, [c, open])
  const [params, setParams] = useSearchParams()
  const savedMode = useStore((s) => s.settings.learnMode)
  const requestedMode = params.get('mode')
  const override = MODES.find((m) => m.id === requestedMode)
  const mode = override || modeOf(savedMode)
  const setSettings = useStore((s) => s.setSettings)
  const changeMode = (id: ModeId) => {
    if (override) {
      const next = new URLSearchParams(params)
      next.set('mode', id)
      setParams(next, { replace: true })
    } else setSettings({ learnMode: id })
  }
  const layers = useMemo(() => (c ? applyMode(layersFor(c), mode) : []), [c, mode])
  // Lesson sequence: the domain's prerequisite-respecting order gives every topic a previous and next step.
  const seq = useMemo(() => (c ? learningOrder(byDomain(c.domain)) : []), [c])
  const pos = c ? seq.findIndex((x) => x.id === c.id) : -1
  const prev = pos > 0 ? seq[pos - 1] : undefined
  const next = pos >= 0 && pos < seq.length - 1 ? seq[pos + 1] : undefined
  const required = (c?.pre || []).map((p) => CONCEPT_MAP[p]).filter(Boolean)
  const unlocks = useMemo(() => (c ? CONCEPTS.filter((x) => x.pre?.includes(c.id)) : []), [c])
  const near = useMemo(() => (c ? neighbors(c) : []), [c])
  const question = useMemo(() => (c ? makeQuestion(c, CONCEPTS, rng(qSeed * 7919 + c.id.length)) : null), [c, qSeed])
  const onSeen = useMemo(() => (n: number) => { setActive(n); reachLayer(id, n) }, [id, reachLayer])

  if (!c) return (
    <div>
      <h1 className="display text-3xl">Concept not found</h1>
      <p className="mt-2">This link points to a card that doesn't exist. <Link className="underline" to="/directory">Browse the directory</Link>.</p>
    </div>
  )
  const d = DOMAIN_MAP[c.domain]
  const sim = simFor(c)
  const idx = (lid: string) => layers.findIndex((l) => l.id === lid)
  const spec = VIZ[c.id]

  // Each section's content, keyed by layer id. The learning mode decides which appear and in what order.
  const sections: Record<string, () => React.ReactNode> = {
    keyword: () => (
      <>
          <div className="grid gap-5 md:grid-cols-[1fr_auto]">
            <div>
              <Link to={`/d/${d.id}`} className="mb-2 block text-sm text-ink-2 hover:text-ink lg:hidden">{d.name}</Link>
              <div className="mb-3 h-1.5 w-20 rounded-sm max-lg:hidden" style={{ background: d.tape }} />
              <h1 className="display text-4xl sm:text-5xl">{c.term}</h1>
              {termMeaning(c) && <p className="wide mt-2 text-lg text-ink-2">{termMeaning(c)}</p>}
              {TERM_NOTES[c.id]?.note && <p className="mt-2 max-w-2xl text-sm text-ink-2">{TERM_NOTES[c.id].note}</p>}
              {/* Compact on every screen (owner decision 2026-12-10, option B): one quiet meta line instead of a pile of chips. */}
              <p className="mt-3 text-sm text-ink-2">
                <ReviewChip c={c} text />
                {' · '}{LEVEL_NAME[c.level]}{' · '}{c.sub}
                {c.used?.freq && <>{' · '}In job postings: {c.used.freq}</>}
                {status !== 'new' && <>{' · '}<span className="whitespace-nowrap">You: {STATUS_WORD[status]}</span></>}
              </p>
              {!!c.aka?.length && <p className="mt-1 text-sm text-ink-2">Also called {c.aka.slice(0, 5).join(', ')}</p>}
              <RoleLine c={c} />
              {required.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
                  <span className="text-ink-2">Learn first:</span>
                  {required.map((r) => <Link key={r.id} to={`/c/${r.id}`} className="chip hover:border-ink">{r.term}</Link>)}
                </p>
              )}
            </div>
            {web.data?.thumb && (
              <figure className="hidden w-44 md:block">
                <img src={web.data.thumb} alt={web.data.title} className="max-h-44 w-full rounded-md border border-line bg-white object-contain" />
                <figcaption className="mt-1 text-[11px] text-ink-2">Image: Wikipedia</figcaption>
              </figure>
            )}
          </div>
          {/* Phones: one row of equal pills that swipes sideways; wider screens wrap. */}
          <div role="group" aria-label="Topic actions" className="no-print mt-4 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            <button className="btn btn-pill" onClick={() => addCard(c.id)} disabled={inDeck}>{inDeck ? 'In your review deck' : 'Add to review deck'}</button>
            {sim && <a className="btn-tape btn btn-pill" href="#sim" onClick={(e) => { e.preventDefault(); document.getElementById('sim')?.scrollIntoView({ behavior: 'smooth' }) }}>Simulate it</a>}
            <button className="btn-ghost btn btn-pill" onClick={() => toggleBookmark(c.id)} aria-pressed={bookmarked}>{bookmarked ? 'Bookmarked' : 'Bookmark'}</button>
            {PAIRS.some(p=>p.a===c.id||p.b===c.id)&&<Link className="btn-ghost btn btn-pill" to={'/pairs?concept='+encodeURIComponent(c.id)}>Compare related concepts</Link>}
            <Link className="btn-ghost btn btn-pill" to={'/dictionary?concept='+encodeURIComponent(c.id)}>Terminology &amp; symbols</Link>
            <Link className="btn-ghost btn btn-pill" to={'/compare?concepts='+encodeURIComponent(c.id)}>Build comparison</Link>
          </div>
          <details className="mt-4" open={mode.id==='full'} key={c.id+'-'+mode.id}>
            <summary className="cursor-pointer font-semibold"><span className="sm:hidden">Topic studio</span><span className="hidden sm:inline">Topic Intelligence Studio — explore, experiment and master</span></summary>
            <TopicStudio key={c.id} c={c} layers={layers.map(l=>l.id)} hasVisual={!!(spec||sim)} onFull={()=>changeMode('full')}/>
          </details>
          <div className="mt-3"><ExploreButtons c={c} wiki={web.data} /></div>
      </>
    ),
    plain: () => (
      <>
          {mode.depth !== 'short' && c.objectives?.length ? (
            <div className="measure mb-4 rounded-lg border border-line bg-paper/60 px-4 py-3">
              <p className="label mb-1">After this lesson you can</p>
              <ul className="list-disc space-y-0.5 pl-5 text-[0.95rem]">{c.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          ) : null}
          {DEEP_DIVE[c.id] && (
            <div className="measure mb-4 rounded-lg border-l-4 border-sblue bg-sblue/5 px-4 py-3">
              <p className="label mb-1">Deep dive, hands-on</p>
              <ul className="space-y-0.5">{DEEP_DIVE[c.id].map((d) => <li key={d.to}><Link className="font-semibold underline" to={d.to}>{d.label}</Link></li>)}</ul>
              <p className="mt-1 text-sm text-ink-2">{deepDiveNote(DEEP_DIVE[c.id][0].to)}</p>
            </div>
          )}
          <p className="measure text-xl leading-snug"><Linked text={c.one} self={c.id} max={3} /></p>
          {mode.depth === 'full' && <p className="measure mt-3"><Linked text={c.def} self={c.id} /></p>}
          {mode.depth === 'gentle' && (
            <details className="measure mt-3 rounded-md border border-line px-4 py-2">
              <summary className="cursor-pointer text-sm font-semibold">Formal definition (when you're ready)</summary>
              <p className="mt-2"><Linked text={c.def} self={c.id} /></p>
            </details>
          )}
          {mode.depth === 'short' && <p className="mt-2 text-sm text-ink-2">Short version for this mode. <button type="button" className="font-semibold text-sblue hover:underline" onClick={() => changeMode('full')}>Show the full lesson</button></p>}
          {mode.depth !== 'short' && c.confused?.map(([t, diff]) => (
            <p key={t} className="measure mt-3 border-l-4 border-sorange pl-3 text-[0.95rem]"><strong>Not to be confused with {t}:</strong> <Linked text={diff} self={c.id} max={2} /></p>
          ))}
      </>
    ),
    analogy: () => (
      <>
            <div className="measure flex gap-3 rounded-lg bg-tape/10 p-4">
              <span aria-hidden className="text-2xl">💡</span>
              <p className="text-lg italic"><Linked text={c.analogy!} self={c.id} max={2} /></p>
            </div>
      </>
    ),
    picture: () => (
      <>
          {spec && <div className="rounded-lg border border-line bg-paper/60 p-3"><Viz spec={spec} /></div>}
          {web.data?.thumb && (
            <figure className={`${spec ? 'mt-4' : ''} flex flex-col gap-3 sm:flex-row sm:items-start`}>
              <img src={web.data.thumb} alt={web.data.title} loading="lazy" className="max-h-72 rounded-md border border-line bg-white object-contain sm:max-w-sm" />
              <figcaption className="text-sm text-ink-2">
                <strong className="text-ink">{web.data.title}</strong>{web.data.desc ? ` — ${web.data.desc}` : ''}. Image from Wikipedia. <a className="underline" href={web.data.url} target="_blank" rel="noopener noreferrer">See the article ↗</a>
                <span className="mt-2 block"><a className="underline" href={links(c).images} target="_blank" rel="noopener noreferrer">More images on Google ↗</a> · <a className="underline" href={links(c).youtube} target="_blank" rel="noopener noreferrer">Watch it on YouTube ↗</a></span>
              </figcaption>
            </figure>
          )}
          {!spec && !web.data?.thumb && !web.loading && (
            <p className="mb-2 text-sm text-ink-2">No picture yet for this one — <a className="underline" href={links(c).images} target="_blank" rel="noopener noreferrer">see images on Google ↗</a> or <a className="underline" href={links(c).youtube} target="_blank" rel="noopener noreferrer">watch a video ↗</a>.</p>
          )}
          {near.length > 0 && (
            <div className="mt-4">
              <p className="label mb-1">How it connects (click a box)</p>
              <div className="rounded-lg border border-line bg-paper/60 p-2"><MiniMap c={c} /></div>
            </div>
          )}
      </>
    ),
    why: () => (
      <>
            <p className="measure"><Linked text={c.why!} self={c.id} /></p>
            {!c.formula && (c.assumptions?.length ? (
            <div className="measure mt-4 rounded-lg border-l-4 border-sorange bg-sorange/5 px-4 py-3">
              <p className="label mb-1">Assumptions and limits</p>
              <ul className="list-disc space-y-0.5 pl-5 text-[0.95rem]">{c.assumptions.map((a) => <li key={a}><Linked text={a} self={c.id} max={2} /></li>)}</ul>
            </div>
          ) : null)}
      </>
    ),
    math: () => (
      <>
            <div className="rounded-md border border-line bg-paper/50 px-4 py-2"><Tex tex={c.formula!.tex} block /></div>
            <SymbolDisclosure key={c.id} id={c.id}/>
            {c.formula!.vars && (
              <dl className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
                {c.formula!.vars.map(([s, m]) => (
                  <div key={s} className="contents"><dt className="font-semibold"><Tex tex={s} /></dt><dd className="text-ink-2"><Linked text={m} self={c.id} max={1} /></dd></div>
                ))}
              </dl>
            )}
            {EQUATION_FOR_CONCEPT[c.id] && <p className="mt-3"><Link className="pop-btn !border-sblue" to={`/formulas/${EQUATION_FOR_CONCEPT[c.id]}`}>Explore this equation: change the inputs, see units and sensitivity</Link></p>}
            {c.assumptions?.length ? (
            <div className="measure mt-4 rounded-lg border-l-4 border-sorange bg-sorange/5 px-4 py-3">
              <p className="label mb-1">Assumptions and limits</p>
              <ul className="list-disc space-y-0.5 pl-5 text-[0.95rem]">{c.assumptions.map((a) => <li key={a}><Linked text={a} self={c.id} max={2} /></li>)}</ul>
            </div>
          ) : null}
      </>
    ),
    algo: () => (
      <>
            <AlgoFlow algo={ALGOS[c.id]} />
      </>
    ),
    example: () => (
      <>
            <WorkedExample key={`${c.id}-${mode.id}`} c={c} reveal={mode.revealSteps} />
            <ProblemLink concept={c.id} domain={c.domain} />
      </>
    ),
    real: () => (
      <>
            {c.real && (
              <div className="measure rounded-lg border-l-4 p-4" style={{ borderColor: d.tape, background: 'color-mix(in srgb, var(--color-sblue) 5%, transparent)' }}>
                <p className="label">{c.real.kind === 'documented' ? 'Real case' : 'Illustrative scenario'} — {c.real.where}</p>
                <p className="mt-1"><Linked text={c.real.story} self={c.id} /></p>
              </div>
            )}
            {c.used && (
              <dl className="mt-4 grid gap-3 sm:grid-cols-3">
                {c.used.ind && <div><dt className="label">Industries</dt><dd>{c.used.ind.join(', ')}</dd></div>}
                {c.used.roles && <div><dt className="label">Who uses it</dt><dd>{c.used.roles.join(', ')}</dd></div>}
                {c.used.tools && <div><dt className="label">Tools</dt><dd><Linked text={c.used.tools.join(', ')} self={c.id} /></dd></div>}
              </dl>
            )}
            {c.mistakes && (
              <div className="mt-5">
                <p className="label">Common mistakes</p>
                <ul className="measure mt-1 list-disc space-y-1 pl-5">{c.mistakes.map((m) => <li key={m}><Linked text={m} self={c.id} max={2} /></li>)}</ul>
              </div>
            )}
            <CertBadges id={c.id} />
            <p className="mt-4 text-sm"><a className="underline" href={links(c).youtube} target="_blank" rel="noopener noreferrer">▶ See it done in real life on YouTube ↗</a></p>
      </>
    ),
    jobs: () => (
      <>
          <JobsBlock c={c} />
      </>
    ),
    sim: () => (
      <>
            <InlineSim key={sim!.id} id={sim!.id} />
            <EcoCalcLine conceptId={c.id} />
      </>
    ),
    try: () => (
      <>
          {question && <QuestionCard key={qSeed} item={question} onDone={() => setQSeed((s) => s + 1)} />}
      </>
    ),
    interview: () => (
      <>
            <div className="space-y-2">
              {c.iq!.map((q) => <InterviewCard key={q.q} q={q} concept={c.id} render={(t) => <Linked text={t} self={c.id} />} />)}
            </div>
            <p className="mt-3 text-sm text-ink-2">Say your answer out loud before opening the model answer. More in <Link className="underline" to="/interview">Interview prep</Link>.</p>
      </>
    ),
    teach: () => (
      <>
          <TeachBackCard key={c.id} c={c} render={(t) => <Linked text={t} self={c.id} />} />
      </>
    ),
    live: () => (
      <>
          <LiveWeb key={c.id} c={c} wiki={web} />
      </>
    ),
    sources: () => (
      <>
          <SourcesBlock c={c} />
      </>
    ),
    more: () => (
      <>
          <EcoCalcCard conceptId={c.id} />
          <p className="label mb-2">Search further (opens a new tab)</p>
          <ExploreButtons c={c} big wiki={web.data} />
          {near.length > 0 && (
            <div className="mt-5">
              <p className="label mb-2">Connected concepts</p>
              <div className="flex flex-wrap gap-2">
                {near.map((n) => (
                  <Link key={n.id} to={`/c/${n.id}`} className="chip hover:border-ink">
                    <span className="inline-block h-2 w-3 rounded-sm" style={{ background: DOMAIN_MAP[n.domain].tape }} />{n.term}{c.pre?.includes(n.id) ? ' (learn first)' : ''}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {c.verify && <p className="mt-6 text-xs text-ink-2">Some figures on this card vary by company or source — verify before quoting them.</p>}
      </>
    ),
  }

  return (
    <div className="lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-10">
      <ContentsStrip layers={layers} active={active} reached={deepest} tape={d.tape} modeId={mode.id} modeName={mode.name} modeBlurb={mode.blurb} onMode={changeMode} />
      <nav aria-label="Concept layers" className="no-print hidden lg:block">
        <div className="lg:sticky lg:top-8">
          <Link to={`/d/${d.id}`} className="text-sm text-ink-2 hover:text-ink">{d.name}</Link>
          <label className="mt-3 block">
            <span className="label">Learning mode</span>
            <select className="input mt-1 !py-1.5 text-sm" value={mode.id} onChange={(e) => changeMode(e.target.value as ModeId)}>
              {MODES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <p className="mt-1 text-xs text-ink-2">{mode.blurb}</p>
          <ol className="mt-3 flex gap-1 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:overflow-visible">
            {layers.map((l, i) => (
              <li key={l.id} className="shrink-0">
                <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(l.id)?.scrollIntoView({ behavior: 'smooth' }) }}
                  className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm lg:text-[0.95rem] ${i === active ? 'bg-sheet font-semibold' : 'text-ink-2 hover:text-ink'}`}>
                  <span className="h-4 w-1.5 rounded-sm" style={{ background: i <= Math.max(deepest, active) ? d.tape : 'var(--color-line)' }} />
                  {l.name}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-3 hidden text-xs text-ink-2 lg:block">Hover a <span className="term-link">dotted</span> word for its card, a <span className="wiki-link">dashed</span> word for Wikipedia — move into the popup to click. Select any word to look it up.</p>
        </div>
      </nav>

      <article className="sheet min-w-0 rounded-lg p-5 sm:p-8 max-sm:!border-0 max-sm:!bg-transparent max-sm:!p-0 max-sm:!shadow-none">
        {layers.map((l, i) => (
          <Block key={l.id} id={l.id} n={i} name={l.name} onSeen={onSeen}>{sections[l.id]?.()}</Block>
        ))}
        <nav aria-label="Lesson sequence" className="no-print mt-2 border-t border-line pt-5">
          {unlocks.length > 0 && (
            <p className="mb-3 flex flex-wrap items-center gap-1.5 text-sm">
              <span className="text-ink-2">This unlocks:</span>
              {unlocks.map((u) => <Link key={u.id} to={`/c/${u.id}`} className="chip hover:border-ink">{u.term}</Link>)}
            </p>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {prev ? (
              <Link to={`/c/${prev.id}`} className="rounded-lg border border-line px-4 py-3 hover:border-sblue">
                <span className="block text-xs text-ink-2">← Previous in {d.name}</span><span className="font-semibold">{prev.term}</span>
              </Link>
            ) : <span />}
            {next && (
              <Link to={`/c/${next.id}`} className="rounded-lg border border-line px-4 py-3 text-right hover:border-sblue">
                <span className="block text-xs text-ink-2">Next in {d.name} →</span><span className="font-semibold">{next.term}</span>
              </Link>
            )}
          </div>
        </nav>
      </article>
    </div>
  )
}

function CertBadges({ id }: { id: string }) {
  const hits = certsForLesson(id)
  if (!hits.length) return null
  return (
    <div className="mt-4 text-sm">
      <p className="label">On these certification syllabi</p>
      <ul className="mt-1 flex flex-wrap gap-1.5">
        {hits.map((c) => (
          <li key={c.id}><Link to={`/certifications/${c.id}`} className="chip hover:border-sblue hover:text-sblue">{c.short}</Link></li>
        ))}
      </ul>
    </div>
  )
}
