import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PROBLEM_SETS } from '../content/problems'

/** "N practice problems for this lesson", shown under the worked example when the lesson's domain has a problem set. */
export function ProblemLink({ concept, domain }: { concept: string; domain: string }) {
  const meta = PROBLEM_SETS[domain]
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!meta) return
    let live = true
    meta.load().then((s) => { if (live) setN(s.problems.filter((p) => p.concept === concept).length) }).catch(() => { /* offline: no link */ })
    return () => { live = false }
  }, [meta, concept])
  if (!meta || !n) return null
  return (
    <p className="mt-3 text-sm">
      <Link className="underline" to={`/problems/${domain}?concept=${encodeURIComponent(concept)}`}>
        {n} more practice problem{n === 1 ? '' : 's'} for this lesson
      </Link>
      , with answer checking and full solutions.
    </p>
  )
}
