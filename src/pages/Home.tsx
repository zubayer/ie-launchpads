import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import { DOMAINS } from '../content/domains'
import { AUDIENCES, BRANCHES, DOMAIN_HINTS, FEATURE_TEASER, POPULAR, type AudienceId, type AudienceTile } from '../content/landing'
import { openSearch } from '../components/Layout'
import { LandingIcon } from '../components/LandingIcons'

// Loaded only when someone picks "Job seeker" (owner request 2026-12-09).
const LandingJobs = lazy(() => import('../components/LandingJobs'))

/*
 * Landing page. Owner decision (2026-12-09): one front door for every IE learner, from a first-year student to a
 * working engineer. No progress, streaks, plans or counts here; those stay one tap away in the menu. Two choices
 * do the sorting: "I'm a…" (why you are here) and "Explore by branch" (what you want to learn). Neither is saved.
 */

export default function Home() {
  const [who, setWho] = useState<AudienceId>('student')
  const [branch, setBranch] = useState(BRANCHES[0].group)
  const audience = AUDIENCES.find((a) => a.id === who)!
  const subjects = DOMAINS.filter((d) => d.group === branch)

  return (
    <div className="mx-auto max-w-6xl">
      <section className="sheet rounded-2xl p-6 sm:p-10" aria-labelledby="hero-h">
        <h1 id="hero-h" className="display text-[2.1rem] leading-tight sm:text-5xl">Industrial engineering, from first class to first promotion.</h1>
        <p className="measure mt-3 text-lg text-ink-2">Every idea comes with a picture, a worked example and something to try. Start from where you are, or jump straight to a topic.</p>
        <button type="button" onClick={openSearch}
          className="mt-6 flex w-full max-w-2xl items-center gap-3 rounded-lg border border-line bg-paper px-4 py-3 text-left text-ink-2 hover:border-ink">
          <LandingIcon name="understand" className="h-5 w-5" />
          <span className="min-w-0 flex-1 truncate">Search a term: takt time, Cpk, NPV…</span>
          <kbd className="kbd hidden sm:inline">/</kbd>
        </button>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-2">Popular:</span>
          {POPULAR.map((p) => <Link key={p.id} to={`/c/${p.id}`} className="chip !text-sm hover:!border-ink">{p.label}</Link>)}
        </div>
      </section>

      <section className="mt-12" aria-labelledby="who-h">
        <h2 id="who-h" className="wide text-2xl">I’m a…</h2>
        <div role="group" aria-label="I’m a" className="mt-3 flex flex-wrap gap-2">
          {AUDIENCES.map((a) => (
            <button key={a.id} type="button" aria-pressed={who === a.id} onClick={() => setWho(a.id)}
              className={`btn !rounded-full !px-4 !py-1.5 ${who === a.id ? '' : 'btn-ghost'}`}>{a.label}</button>
          ))}
        </div>
        <p className="mt-3 text-ink-2" aria-live="polite">{audience.lead}</p>
        {who === 'seeker' && <Suspense fallback={null}><LandingJobs /></Suspense>}
        <ul className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {audience.tiles.map((t) => <li key={t.title}><AudienceCard t={t} /></li>)}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="branch-h">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="branch-h" className="wide text-2xl">Explore by branch</h2>
          <Link to="/domains" className="font-semibold text-sblue hover:underline">All subjects</Link>
        </div>
        <div role="group" aria-label="Branch" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          {BRANCHES.map((b) => (
            <button key={b.group} type="button" aria-pressed={branch === b.group} onClick={() => setBranch(b.group)}
              className={`btn shrink-0 !rounded-full !px-4 !py-1.5 ${branch === b.group ? '' : 'btn-ghost'}`}>{b.label}</button>
          ))}
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((d) => (
            <li key={d.id}>
              <Link to={`/d/${d.id}`} className="sheet flex h-full items-start gap-3 rounded-xl p-4 hover:border-sblue">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ background: `color-mix(in srgb, ${d.tape} 16%, transparent)`, color: `color-mix(in srgb, ${d.tape} 70%, var(--color-ink))` }}>
                  <LandingIcon name={d.id} className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-bold leading-snug">{d.name}</span>
                  <span className="mt-0.5 block text-sm text-ink-2">{DOMAIN_HINTS[d.id]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12" aria-labelledby="teaser-h">
        <Link to={FEATURE_TEASER.to} className="sheet flex flex-col gap-4 rounded-2xl p-6 hover:border-sblue sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <span className="flex items-start gap-4">
            <LandingIcon name="manufacturing" className="h-9 w-9 text-sblue" />
            <span>
              <span className="block text-sm text-ink-2">{FEATURE_TEASER.kicker}</span>
              <span id="teaser-h" className="block text-xl font-bold">{FEATURE_TEASER.title}</span>
              <span className="measure mt-1 block text-ink-2">{FEATURE_TEASER.text}</span>
            </span>
          </span>
          <span className="shrink-0 font-semibold text-sblue">{FEATURE_TEASER.cta}</span>
        </Link>
      </section>
    </div>
  )
}

function AudienceCard({ t }: { t: AudienceTile }) {
  const body = (
    <>
      <LandingIcon name={t.icon} className="h-7 w-7 text-sblue" />
      <span className="mt-2 block font-bold leading-snug">{t.title}</span>
      <span className="mt-0.5 block text-sm text-ink-2">{t.hint}</span>
    </>
  )
  const cls = 'sheet flex h-full w-full flex-col items-start rounded-xl p-4 text-left hover:border-sblue'
  return t.search
    ? <button type="button" onClick={openSearch} className={cls}>{body}</button>
    : <Link to={t.to!} className={cls}>{body}</Link>
}
