import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { JobsList, type ListState } from './JobsBrowser'

/*
 * "Open IE roles" at the foot of the landing page (owner request 2026-12-09): the full job list with role
 * filters, search (title, company, city or state) and Previous / page numbers / Next. It reads the same weekly
 * file as the Jobs page, and only once the section comes near the screen, so the top of the page stays fast.
 */
export default function LandingOpenRoles() {
  const [state, setState] = useState<ListState>({ role: null, page: 1, q: '' })
  const [near, setNear] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current
    if (!el || near) return
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setNear(true) }, { rootMargin: '600px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  return (
    <div ref={box}>
      {near ? <JobsList state={state} onChange={setState} /> : <p className="text-sm text-ink-2">Loading the job list…</p>}
      <p className="mt-3 text-sm"><Link to="/jobs" className="font-semibold text-sblue hover:underline">Open the jobs page</Link> for this week’s summary and trends.</p>
    </div>
  )
}
