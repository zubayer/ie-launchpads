import type { Domain, DomainId } from '../types'

/*
 * Landing page content. Owner decision (2026-12-09): the front page is for every IE learner, from a first-year
 * student to a working engineer, and shows no counts, progress or plans. It answers two questions: who are you
 * (three audience tabs) and what do you want to learn (subjects grouped by branch). landing.test.ts checks that
 * every link, lesson and subject here exists.
 */

/** Popular lessons shown as chips under the search. */
export const POPULAR: { id: string; label: string }[] = [
  { id: 'lean.takt-time', label: 'Takt time' },
  { id: 'quality.cpk', label: 'Cpk' },
  { id: 'or.eoq', label: 'EOQ' },
  { id: 'engecon.npv', label: 'NPV' },
  { id: 'safety.fmea', label: 'FMEA' },
  { id: 'lean.littles-law', label: 'Little’s Law' },
]

export type AudienceId = 'student' | 'seeker' | 'pro'
/** A tile leads to a page (`to`), opens the search (`search`) or jumps to a section of the landing page (`jump`). */
export interface AudienceTile { title: string; hint: string; icon: string; to?: string; search?: true; jump?: 'open-roles' }
export interface Audience { id: AudienceId; label: string; lead: string; tiles: AudienceTile[] }

export const AUDIENCES: Audience[] = [
  {
    id: 'student', label: 'Student', lead: 'Classes, homework and exams',
    tiles: [
      { title: 'Look up any term', hint: 'The meaning in 30 seconds', icon: 'understand', search: true },
      { title: 'Course map', hint: 'IE courses, topic by topic', icon: 'map', to: '/curriculum' },
      { title: 'Problem sets', hint: 'Practice with full solutions', icon: 'pencil', to: '/problems/engecon' },
      { title: 'Formula library', hint: 'Key equations, explained', icon: 'equation', to: '/formulas' },
    ],
  },
  {
    id: 'seeker', label: 'Job seeker', lead: 'Internships and your first IE job',
    tiles: [
      { title: 'Role paths', hint: 'IE roles, lesson by lesson', icon: 'route', to: '/roles' },
      { title: 'Interview prep', hint: 'Questions with model answers', icon: 'interview', to: '/interview' },
      { title: 'Open IE jobs', hint: 'Search this week’s roles below', icon: 'briefcase', jump: 'open-roles' },
      { title: 'Certifications', hint: 'Which one to take next', icon: 'cert', to: '/certifications' },
    ],
  },
  {
    id: 'pro', label: 'Working engineer', lead: 'Sharpen a skill or pick up a new one',
    tiles: [
      { title: 'Simulators', hint: 'Try ideas hands-on', icon: 'lab', to: '/lab' },
      { title: 'Economics toolkit', hint: 'NPV, IRR, depreciation', icon: 'calculate', to: '/lab/engecon-toolkit' },
      { title: 'Shop-floor cases', hint: 'Diagnose illustrative problems', icon: 'cases', to: '/mysteries' },
      { title: 'Tools and software', hint: 'Excel, Minitab, PLCs and more', icon: 'tools', to: '/tools' },
    ],
  },
]

/** The Career box: everything in the menu's Career section, plus the Career subject (owner request 2026-12-09). */
export const CAREER_LINKS: AudienceTile[] = [
  { title: 'IE subway map', hint: 'How IE roles and skills connect', icon: 'map', to: '/subway' },
  { title: 'Role paths', hint: 'IE roles, lesson by lesson', icon: 'route', to: '/roles' },
  { title: 'Interview prep', hint: 'Questions with model answers', icon: 'interview', to: '/interview' },
  { title: 'Open IE roles', hint: 'Search this week’s jobs below', icon: 'briefcase', jump: 'open-roles' },
  { title: 'Certifications', hint: 'Which one to take next', icon: 'cert', to: '/certifications' },
  { title: 'Professional practice', hint: 'Ethics, A3 thinking, resumes, STAR stories', icon: 'career', to: '/d/career' },
]

/** Branch tabs, in display order, with the short label shown on the tab. */
export const BRANCHES: { group: Domain['group']; label: string }[] = [
  { group: 'Core IE', label: 'Core IE' },
  { group: 'Analytics & Optimization', label: 'Analytics' },
  { group: 'Manufacturing & Tech', label: 'Manufacturing' },
  { group: 'Management', label: 'Management' },
  { group: 'People & Places', label: 'People and places' },
  { group: 'Career', label: 'Career' },
]

/** A few words under each subject tile, drawn from that subject's own sub-areas. */
export const DOMAIN_HINTS: Record<DomainId, string> = {
  stats: 'Probability, inference, regression',
  quality: 'SPC, capability, Six Sigma',
  doe: 'Factorials, response surfaces',
  systems: 'Requirements, verification',
  safety: 'Hazards, risk, root cause',
  reliability: 'Life data, maintenance',
  or: 'Linear programs, queues, inventory',
  simulation: 'Models and analysis',
  datasci: 'Machine learning, forecasting',
  manufacturing: 'Processes, planning, scheduling',
  lean: 'Flow, pull, lean tools',
  semiconductor: 'Lithography, etch, yield',
  automation: 'CAD, CNC, PLCs',
  pm: 'Scheduling, earned value',
  scm: 'Inventory, sourcing, logistics',
  engecon: 'NPV, IRR, depreciation',
  work: 'Methods, time study',
  ergo: 'Physical and cognitive',
  facilities: 'Layout, material handling',
  service: 'Healthcare, critical facilities',
  sustain: 'Assessment and practice',
  career: 'Job search, interviewing',
}

/** The one feature teaser at the foot of the landing page. */
export const FEATURE_TEASER = { kicker: 'New in Manufacturing', title: 'Walk through a factory', text: 'Follow a part from the receiving dock to the shipping truck and see the IE ideas at work at every station.', to: '/d/manufacturing?station=receiving', cta: 'Start the walk' }
