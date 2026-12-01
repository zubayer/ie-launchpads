/* Line icons for the side menu, one per page. Decorative: the link text names the page. */
const P: Record<string, string> = {
  '/': 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  '/paths': 'M6 17a2 2 0 1 0 0 .01M18 5a2 2 0 1 0 0 .01M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8',
  '/directory': 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 15l3-8 3 8M10 12.5h4',
  '/dictionary': 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21a2 2 0 0 1 2-2h13M9 8h6',
  '/domains': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M15.5 8.5l-2 5-5 2 2-5z',
  '/curriculum': 'M4 4h16v16H4zM4 10h16M10 4v16M13 15l1.5 1.5L18 13',
  '/table': 'M3 5h4v4H3zM17 5h4v4h-4zM3 11h18v8H3zM9 11v8M15 11v8',
  '/chains': 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  '/guide': 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  '/formulas': 'M18 5H6l6 7-6 7h12',
  '/sheets/engecon': 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
  '/review': 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  '/practice': 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5V14M12 17.5h.01',
  '/pairs': 'M4 4h10v10H4zM10 10h10v10H10z',
  '/compare': 'M12 3v18M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0zM8 21h8',
  '/mysteries': 'M11 4a7 7 0 1 0 0 14 7 7 0 1 0 0-14M16 16l5 5',
  '/spot-waste': 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6',
  '/notebook': 'M6 3h12v18H6zM9 3v18M12 8h3M12 12h3',
  '/lab': 'M3 12h4l3-8 4 16 3-8h4',
  '/lab/factory': 'M3 21V11l5 3V11l5 3V8l5 3V4h3v17zM7 18h2m4 0h2',
  '/academy': 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6',
  '/studio/sql': 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  '/studio/plc': 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  '/studio/cad': 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  '/tools': 'M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2zM14 6l3-3',
  '/subway': 'M5 6a2 2 0 1 0 0 .01M5 18a2 2 0 1 0 0 .01M19 12a2 2 0 1 0 0 .01M5 8v8M7 6h6a4 4 0 0 1 4 4',
  '/roles': 'M4 7h16v12H4zM9 7V5h6v2M4 12h16',
  '/interview': 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  '/jobs': 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  '/certifications': 'M12 3a6 6 0 1 0 0 12 6 6 0 1 0 0-12M8.5 14l-2 7 3.5-2 2 3 1-5M15.5 14l2 7-3.5-2-2 3',
  '/plan': 'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',
  '/graph': 'M12 3a2 2 0 1 0 0 .01M5 17a2 2 0 1 0 0 .01M19 17a2 2 0 1 0 0 .01M12 5v6M12 11l-6 5M12 11l6 5',
  '/progress': 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  '/method': 'M13 2L4 14h7l-1 8 9-12h-7z',
}

export function NavIcon({ to, className = 'h-5 w-5' }: { to: string; className?: string }) {
  const d = P[to] ?? 'M12 12h.01'
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

export const hasNavIcon = (to: string) => to in P
