import { useEffect, useId, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CONCEPT_MAP } from '../content'
import { PROBLEM_SETS } from '../content/problems'
import { gradeAnswer, type Problem, type ProblemSet } from '../content/problems/types'
import { useStore } from '../lib/store'
import { PageHead } from '../components/ui'

const UNIT_LABEL: Record<Problem['unit'], string> = { $: 'dollars', '%': 'percent', units: 'units', hours: 'hours', years: 'years', ratio: 'ratio' }

function ProblemCard({ p, n, setId, onResult }: { p: Problem; n: number; setId: string; onResult: (id: string, ok: boolean) => void }) {
  const recordAttempt = useStore((s) => s.recordAttempt)
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<null | boolean>(null)
  const [open, setOpen] = useState(false)
  const uid = useId()
  const lesson = CONCEPT_MAP[p.concept]
  const check = () => {
    const g = gradeAnswer(p, typed)
    if (!g) { setError('Enter a number, for example 1234.5 or 12.4'); return }
    setError('')
    setResult(g.ok)
    onResult(p.id, g.ok)
    recordAttempt({ item: `problem:${setId}:${p.id}`, concept: p.concept, dim: 'calculate', provenance: 'objective', correct: g.ok, given: typed.trim() })
  }
  return (
    <li className="sheet rounded-lg p-4 sm:p-5" id={p.id}>
      <p className="text-xs text-ink-2">Problem {n}{lesson && <> · <Link className="underline" to={`/c/${p.concept}`}>{lesson.term}</Link></>}</p>
      <p className="mt-1">{p.q}</p>
      <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); check() }}>
        <label className="block" htmlFor={`${uid}-a`}>
          <span className="label block">Your answer ({UNIT_LABEL[p.unit]})</span>
          <input id={`${uid}-a`} className="input mt-1 !w-44" inputMode="decimal" value={typed} aria-describedby={`${uid}-msg`}
            aria-invalid={!!error} onChange={(e) => { setTyped(e.target.value); setError(''); setResult(null) }} />
        </label>
        <button type="submit" className="btn !text-sm">Check</button>
        <button type="button" className="btn-ghost btn !text-sm" aria-expanded={open} aria-controls={`${uid}-sol`} onClick={() => setOpen(!open)}>
          {open ? 'Hide solution' : 'Show solution'}
        </button>
      </form>
      <p id={`${uid}-msg`} role="status" className={`mt-2 min-h-[1.25rem] text-sm ${error ? 'text-sred' : result ? 'text-sgreen' : 'text-sorange'}`}>
        {error || (result === true ? 'Correct.' : result === false ? 'Not quite. Check your factors and timing, or open the solution.' : '')}
      </p>
      {open && (
        <div id={`${uid}-sol`} className="mt-2 border-t border-line pt-3">
          <ol className="list-decimal space-y-1 pl-5 text-sm">{p.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
          <p className="mt-2 text-sm"><strong>Answer:</strong> {p.a}</p>
        </div>
      )}
    </li>
  )
}

export function Problems() {
  const { id = '' } = useParams()
  const meta = PROBLEM_SETS[id]
  const [params, setParams] = useSearchParams()
  const [set, setSet] = useState<ProblemSet | null>(null)
  const [failed, setFailed] = useState(false)
  const [score, setScore] = useState<Record<string, boolean>>({})
  useEffect(() => {
    if (!meta) return
    let live = true
    meta.load().then((s) => { if (live) setSet(s) }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [meta])
  if (!meta) {
    return (
      <div>
        <PageHead title="Problem set not found" sub="There is no problem set at this address." />
        <Link className="btn" to="/d/engecon">Go to Engineering Economics</Link>
      </div>
    )
  }
  const chapter = params.get('chapter') || ''
  const concept = params.get('concept') || ''
  const list = set ? set.problems.filter((p) => (!chapter || p.chapter === chapter) && (!concept || p.concept === concept)) : []
  const tried = Object.keys(score).length, right = Object.values(score).filter(Boolean).length
  const pick = (k: string) => setParams(k ? { chapter: k } : {}, { replace: true })
  return (
    <div>
      <PageHead title={meta.title} sub={set?.intro}>
        <div className="flex flex-wrap gap-2">
          <Link className="btn-ghost btn" to="/d/engecon">Engineering Economics lessons</Link>
          <Link className="btn-ghost btn" to="/lab/engecon-toolkit">Economics toolkit</Link>
        </div>
      </PageHead>
      {failed && <p role="alert" className="text-sred">The problem set didn’t load. Check your connection and reload the page.</p>}
      {!set && !failed && <p className="text-ink-2">Loading problems…</p>}
      {set && (
        <>
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Show problems from">
            {[['', 'All chapters'], ...set.chapters.map((c) => [c.id, c.title])].map(([k, l]) => (
              <button key={k || 'all'} type="button" aria-pressed={!concept && chapter === k} onClick={() => pick(k)}
                className={`chip !text-sm ${!concept && chapter === k ? '!border-ink !text-ink font-semibold bg-paper' : ''}`}>{l}</button>
            ))}
          </div>
          {concept && (
            <p className="mb-4 text-sm">
              Showing problems for <strong>{CONCEPT_MAP[concept]?.term ?? concept}</strong>. <button type="button" className="underline" onClick={() => pick('')}>Show all problems</button>
            </p>
          )}
          <p className="mb-3 text-sm text-ink-2" aria-live="polite">{list.length} problem{list.length === 1 ? '' : 's'}{tried ? ` · ${right} of ${tried} checked correct this visit` : ''}</p>
          <ol className="space-y-4">
            {list.map((p) => <ProblemCard key={p.id} p={p} n={set.problems.indexOf(p) + 1} setId={set.id} onResult={(pid, ok) => setScore((s) => ({ ...s, [pid]: ok }))} />)}
          </ol>
          {!list.length && <p>No problems match. <button type="button" className="underline" onClick={() => pick('')}>Show all problems</button></p>}
        </>
      )}
    </div>
  )
}
