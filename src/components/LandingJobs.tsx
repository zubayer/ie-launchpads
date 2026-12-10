import { useId, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROLES, sortPostings } from '../lib/jobsFeed'
import { SOURCE_LABEL, ago, placeLabel, useAllPostings } from './JobsBrowser'

/*
 * "IE jobs this week" inside the landing page's Job seeker tab (owner request 2026-12-09): the job search, role
 * filters and newest postings he built earlier, one tap from the front door. Reads the same weekly file as the
 * Jobs page (data/jobs-all.json); search and role chips hand off to /jobs, which has the full list and paging.
 */

const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })

export default function LandingJobs() {
  const data = useAllPostings()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const id = useId()
  const postings = data && data !== 'loading' ? data.postings : []
  const counts = useMemo(() => ROLES.map((r) => ({ ...r, n: postings.filter((p) => p.role === r.id).length })).filter((r) => r.n > 0), [postings])
  const newest = useMemo(() => sortPostings(postings).slice(0, 3), [postings])

  const search = (e: React.FormEvent) => {
    e.preventDefault()
    const text = q.trim()
    navigate(text ? `/jobs?q=${encodeURIComponent(text)}` : '/jobs')
  }

  return (
    <section className="sheet mt-3 rounded-xl p-4 sm:p-5" aria-labelledby={`${id}-h`} aria-busy={data === 'loading'}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`${id}-h`} className="text-lg font-bold">IE jobs this week</h3>
        {data && data !== 'loading' && data.generated && <p className="text-sm text-ink-2">Updated {fmtDay(data.generated)}</p>}
      </div>

      <form role="search" className="mt-3 flex gap-2" onSubmit={search}>
        <label htmlFor={`${id}-q`} className="sr-only">Search open IE jobs by title, city or state</label>
        <input id={`${id}-q`} className="input min-w-0 flex-1" type="search" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="Title, city or state" autoComplete="off" />
        <button type="submit" className="btn shrink-0">Search</button>
      </form>

      {data === 'loading' && <p className="mt-3 text-sm text-ink-2">Loading this week’s postings…</p>}
      {data === null && <p className="mt-3 text-sm text-ink-2">This week’s job list couldn’t be loaded. If you’re offline, it will show once you reconnect.</p>}
      {data && data !== 'loading' && !postings.length && (
        <p className="mt-3 text-sm text-ink-2">No postings collected yet. The list is refreshed every Monday from employer careers pages and USAJOBS.</p>
      )}

      {counts.length > 0 && (
        <ul className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Open roles by type">
          {counts.map((r) => (
            <li key={r.id} className="shrink-0">
              <Link to={`/jobs?role=${r.id}`} className="chip !text-sm hover:!border-ink">{r.label} <span className="text-ink-2">{r.n}</span></Link>
            </li>
          ))}
        </ul>
      )}

      {newest.length > 0 && (
        <ul className="mt-3 divide-y divide-line text-sm" aria-label="Newest postings">
          {newest.map((p) => (
            <li key={p.url} className="py-2">
              <a className="font-semibold hover:text-sblue hover:underline" href={p.url} target="_blank" rel="noopener noreferrer">
                {p.title}<span className="sr-only"> (opens the posting on {SOURCE_LABEL[p.source]})</span>
              </a>
              <span className="block text-ink-2">{p.company} · {placeLabel(p.location)} · {ago(p.posted)}</span>
            </li>
          ))}
        </ul>
      )}

      {postings.length > 0 && (
        <Link to="/jobs" className="mt-2 inline-block font-semibold text-sblue hover:underline">
          See all {postings.length} open roles, with filters and sorting
        </Link>
      )}
    </section>
  )
}
