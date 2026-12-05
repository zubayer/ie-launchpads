import type { SourceRecord } from '../types'

// The verified source registry. Lessons cite these by id plus a section URL and the claim supported.
// `checkedOn` is the date the URL was confirmed to exist with this title; it is not a claim-level review.
const list: SourceRecord[] = [
  {
    id: 'irs-pub946', title: 'Publication 946 (2025), How To Depreciate Property', publisher: 'Internal Revenue Service (IRS)',
    url: 'https://www.irs.gov/publications/p946', tier: 1, kind: 'government', access: 'open', license: 'U.S. government work', checkedOn: '2026-12-05',
    note: 'Appendix A, Table A-1: MACRS GDS percentages for 3- to 20-year property, half-year convention (page 71 of the PDF). Tax law changes yearly; check the current edition.',
  },
  {
    id: 'usask-engecon', title: 'Engineering Economics: A Canadian Text', authors: 'B. Schmid and S. Vanderby', publisher: 'University of Saskatchewan (OpenPress.USask.Ca)',
    url: 'https://openpress.usask.ca/engecon/', tier: 2, kind: 'academic', access: 'open', license: 'CC BY 4.0', checkedOn: '2026-12-05',
    note: 'Open engineering economics textbook: 3.4 gradients, 5.3 analysis periods and unequal lives, 6.1 replacement and economic life, 6.2 life cycle costs.',
  },
  {
    id: 'cmu-pm-cost-estimation', title: 'Project Management for Construction — Chapter 5: Cost Estimation', publisher: 'Carnegie Mellon University',
    url: 'https://www.cmu.edu/cee/projects/PMbook/05_Cost_Estimation.html', tier: 2, kind: 'academic', access: 'open', checkedOn: '2026-12-05',
    note: '5.4 effects of scale (exponential cost-capacity rule); 5.8–5.9 cost indices.',
  },
  {
    id: 'openstax-perpetuities', title: 'Principles of Finance — 8.1 Perpetuities', publisher: 'OpenStax',
    url: 'https://openstax.org/books/principles-finance/pages/8-1-perpetuities', tier: 2, kind: 'academic', access: 'open', license: 'CC BY 4.0', checkedOn: '2026-12-05',
  },
  {
    id: 'openstax-alt-methods', title: 'Principles of Finance — 16.4 Alternative Methods (PI, discounted payback, MIRR)', publisher: 'OpenStax',
    url: 'https://openstax.org/books/principles-finance/pages/16-4-alternative-methods', tier: 2, kind: 'academic', access: 'open', license: 'CC BY 4.0', checkedOn: '2026-12-05',
  },
  {
    id: 'openstax-choosing-projects', title: 'Principles of Finance 2e — 16.5 Choosing between Projects', publisher: 'OpenStax',
    url: 'https://openstax.org/books/principles-finance-2e/pages/16-5-choosing-between-projects', tier: 2, kind: 'academic', access: 'open', checkedOn: '2026-12-05',
  },
  {
    id: 'openstax-econ-costs', title: 'Principles of Economics 2e — 7.3 Costs in the Short Run', publisher: 'OpenStax',
    url: 'https://openstax.org/books/principles-economics-2e/pages/7-3-costs-in-the-short-run', tier: 2, kind: 'academic', access: 'open', checkedOn: '2026-12-05',
  },
  {
    id: 'nist-handbook', title: 'NIST/SEMATECH e-Handbook of Statistical Methods', publisher: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.itl.nist.gov/div898/handbook/', tier: 1, kind: 'government', access: 'open', license: 'U.S. government work', checkedOn: '2026-11-24',
    note: 'Chapter 6 covers SPC, capability and acceptance sampling; chapter 2 covers gauge studies.',
  },
  {
    id: 'lei-lexicon', title: 'Lean Lexicon — online lexicon terms', publisher: 'Lean Enterprise Institute (LEI)',
    url: 'https://www.lean.org/explore-lean/lexicon-terms/', tier: 1, kind: 'professional', access: 'open', checkedOn: '2026-11-24',
    note: 'Online entries from the Lean Lexicon (6th edition in print).',
  },
  {
    id: 'lei-articles', title: 'The Lean Post and LEI workbooks', publisher: 'Lean Enterprise Institute (LEI)',
    url: 'https://www.lean.org/the-lean-post/', tier: 3, kind: 'industry', access: 'open', checkedOn: '2026-11-24',
  },
  {
    id: 'toyota-tps', title: 'Toyota Production System', publisher: 'Toyota Motor Corporation',
    url: 'https://global.toyota/en/company/vision-and-philosophy/production-system/index.html', tier: 1, kind: 'industry', access: 'open', checkedOn: '2026-11-24',
    note: 'The originator’s own description of TPS and its two pillars.',
  },
  {
    id: 'asq-resources', title: 'ASQ Quality Resources', publisher: 'American Society for Quality (ASQ)',
    url: 'https://asq.org/quality-resources', tier: 1, kind: 'professional', access: 'open', checkedOn: '2026-11-24',
  },
  {
    id: 'asq-cssgb-bok', title: 'Certified Six Sigma Green Belt (CSSGB) Body of Knowledge, 2022', publisher: 'American Society for Quality (ASQ)',
    url: 'https://www.asq.org/cert/resource/pdf/certification/2022-CSSGB-BoK.pdf', tier: 1, kind: 'professional', year: 2022, access: 'open', checkedOn: '2026-11-24',
  },
  {
    id: 'asq-careers', title: 'ASQ Careers — on-the-job guides for quality engineers', publisher: 'American Society for Quality (ASQ)',
    url: 'https://careers.asq.org/career-resources/', tier: 3, kind: 'professional', year: 2026, access: 'open', checkedOn: '2026-11-24',
  },
  {
    id: 'iso-9001', title: 'ISO 9001:2015 — Quality management systems — Requirements', publisher: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/62085.html', tier: 1, kind: 'standard', year: 2015, access: 'paywalled', checkedOn: '2026-11-24',
    note: 'ISO’s amendment page lists ISO 9001:2026 as the new version (checked 2026-11-24).',
  },
  {
    id: 'iso-9001-amd1', title: 'ISO 9001:2015/Amd 1:2024 — Climate action changes', publisher: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/88431.html', tier: 1, kind: 'standard', year: 2024, access: 'paywalled', checkedOn: '2026-11-24',
  },
  {
    id: 'little-1961', title: 'A Proof for the Queuing Formula: L = λW', authors: 'John D. C. Little', year: 1961,
    publisher: 'Operations Research 9(3):383–387, INFORMS', doi: '10.1287/opre.9.3.383', url: 'https://doi.org/10.1287/opre.9.3.383',
    tier: 2, kind: 'academic', access: 'paywalled', checkedOn: '2026-11-24',
  },
  {
    id: 'little-2011', title: 'Little’s Law as Viewed on Its 50th Anniversary', authors: 'John D. C. Little', year: 2011,
    publisher: 'Operations Research 59(3):536–549, INFORMS', doi: '10.1287/opre.1110.0940', url: 'https://doi.org/10.1287/opre.1110.0940',
    tier: 2, kind: 'academic', access: 'paywalled', checkedOn: '2026-11-24',
  },
  {
    id: 'toc-institute', title: 'The Five Focusing Steps', publisher: 'Theory of Constraints Institute',
    url: 'https://www.tocinstitute.org/five-focusing-steps.html', tier: 3, kind: 'industry', access: 'open', checkedOn: '2026-11-24',
  },
  {
    id: 'plcopen-61131-3', title: 'IEC 61131-3: Programming Languages (edition 3.0, 2013)', publisher: 'PLCopen',
    url: 'https://plcopen.org/node/211', tier: 1, kind: 'professional', year: 2013, access: 'open', checkedOn: '2026-11-25',
    note: 'PLCopen’s summary of the standard. The standard itself is sold by IEC.',
  },
  {
    id: 'rockwell-logix-instructions', title: 'Studio 5000 Logix Designer online help: instruction set', publisher: 'Rockwell Automation',
    url: 'https://www.rockwellautomation.com/en-us/docs/studio-5000-logix-designer/38-01/contents-ditamap/instruction-set/timer-and-counter-instructions/timer-on-delay--ton-.html',
    tier: 1, kind: 'industry', access: 'open', checkedOn: '2026-11-25',
    note: 'Each instruction (XIC, XIO, OTE, OTL, ONS, TON, TOF, RTO, CTU) has its own page; citations link the page they rely on. Versions 37–38 read the same for these instructions.',
  },
  {
    id: 'rockwell-clx-um900', title: 'ControlLogix 5590 Controllers User Manual (1756-UM900): Determine When I/O Data Is Updated', publisher: 'Rockwell Automation',
    url: 'https://www.rockwellautomation.com/en-au/docs/technical/logix5000/_online/1756-um900/controllogix-5590-controller-user-manual-ditamap/manage-controller-i-o-connections/determine-when-i-o-data-is-updated.html',
    tier: 1, kind: 'industry', access: 'open', checkedOn: '2026-11-25',
  },
  {
    id: 'iso-13849-1', title: 'ISO 13849-1:2023 — Safety of machinery — Safety-related parts of control systems — Part 1: General principles for design', publisher: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/73481.html', tier: 1, kind: 'standard', year: 2023, access: 'paywalled', checkedOn: '2026-11-25',
    note: 'Abstract checked; the standard itself is paywalled.',
  },
  {
    id: 'solidworks-help', title: 'SOLIDWORKS Help', publisher: 'Dassault Systèmes SolidWorks Corporation',
    url: 'https://help.solidworks.com/', tier: 1, kind: 'industry', access: 'open', checkedOn: '2026-11-25',
    note: 'The help pages build their text with JavaScript, so they could not be opened directly here. Claims were matched against the search engine’s copy of each page, which is why lessons citing them are marked source-identified, not source-checked.',
  },
  {
    id: 'gurobi-reference', title: 'Gurobi Optimizer Reference Manual', publisher: 'Gurobi Optimization, LLC',
    url: 'https://docs.gurobi.com/projects/optimizer/en/13.0/reference/attributes/constraintlinear.html', tier: 3, kind: 'industry', access: 'open', checkedOn: '2026-11-26',
    note: 'Attribute and parameter pages (Pi, RC, MIPGap) were matched against the search engine’s copy of each page; the pages were not opened here, so lessons citing them are not marked source-checked. Versions 10 to 13 describe these attributes the same way.',
  },
  {
    id: 'gurobi-mip-basics', title: 'Mixed Integer Programming (MIP): A Primer on the Basics', publisher: 'Gurobi Optimization, LLC',
    url: 'https://www-old.gurobi.com/resources/mixed-integer-programming-mip-a-primer-on-the-basics/', tier: 3, kind: 'industry', access: 'open', checkedOn: '2026-11-26',
    note: 'Matched against the search engine’s copy of the page; not opened here.',
  },
  {
    id: 'ortools-guides', title: 'Google OR-Tools guides', publisher: 'Google',
    url: 'https://developers.google.com/optimization', tier: 3, kind: 'industry', access: 'open', checkedOn: '2026-11-26',
    note: 'The assignment, routing, network flow and knapsack guides were matched against the search engine’s copy of each page; the pages were not opened here.',
  },
  {"id":"openstax-break-even","title":"Principles of Accounting, Volume 2: Managerial Accounting — Calculate a Break-Even Point in Units and Dollars","publisher":"OpenStax, Rice University","url":"https://openstax.org/books/principles-managerial-accounting/pages/3-2-calculate-a-break-even-point-in-units-and-dollars","tier":2,"kind":"academic","access":"open","checkedOn":"2026-11-26"},
  {"id":"doe-data-center-pue","title":"Cooling Water Efficiency Opportunities for Federal Data Centers","publisher":"U.S. Department of Energy","url":"https://www.energy.gov/cmei/femp/cooling-water-efficiency-opportunities-federal-data-centers","tier":1,"kind":"government","access":"open","checkedOn":"2026-11-26"},
  {"id":"psu-fitts","title":"FittsLaw Applet — target acquisition","publisher":"Penn State University","url":"https://acs.ist.psu.edu/discrete-math/applets/fittslaw/FittsLawApplet.html","tier":2,"kind":"academic","access":"open","checkedOn":"2026-11-26"},
  {
    id: 'rockwell-bit-instructions', title: 'Common instructions — Micro800 controller instruction set', publisher: 'Rockwell Automation',
    url: 'https://www.rockwellautomation.com/en-us/docs/factorytalk-design-workbench/1-01-00/ftdw-help-ditamap/micro800-controller/micro800-instruction-set/common-instructions.html',
    tier: 3, kind: 'industry', access: 'open', checkedOn: '2026-11-25',
  },
  {
    id: 'openstax-newton', title: 'Calculus Volume 1 — Newton’s Method', publisher: 'OpenStax',
    url: 'https://openstax.org/books/calculus-volume-1/pages/4-9-newtons-method',
    tier: 2, kind: 'academic', access: 'open', checkedOn: '2026-11-25',
  },
  {
    id: 'openstax-npv', title: 'Principles of Finance — Net Present Value Method', publisher: 'OpenStax',
    url: 'https://openstax.org/books/principles-finance/pages/16-2-net-present-value-npv-method',
    tier: 2, kind: 'academic', access: 'open', checkedOn: '2026-11-25',
  },
  { id: 'nasa-ppc-glossary', title: 'PP&C Glossary', publisher: 'NASA', url: 'https://www.nasa.gov/ocfo/ppc-corner/ppc-glossary/', tier: 1, kind: 'government', access: 'open', checkedOn: '2026-11-26' },
  { id: 'cdc-niosh-rnle', title: 'Revised NIOSH Lifting Equation', publisher: 'CDC / NIOSH', url: 'https://www.cdc.gov/niosh/ergonomics/about/rnle.html', tier: 1, kind: 'government', access: 'open', checkedOn: '2026-11-26' },
  { id: 'ntu-apc', title: 'Advanced Process Control (APC)', publisher: 'National Taiwan University, Industrial Engineering', url: 'https://ie.ntu.edu.tw/english/News_Content_n_48043_s_57260.html', tier: 2, kind: 'academic', access: 'open', checkedOn: '2026-11-26' },
]

export const SOURCES: Record<string, SourceRecord> = Object.fromEntries(list.map((s) => [s.id, s]))

export const TIER_LABEL: Record<SourceRecord['tier'], string> = {
  1: 'Tier 1 · authoritative', 2: 'Tier 2 · academic', 3: 'Tier 3 · practitioner', 4: 'Tier 4 · exploratory',
}
