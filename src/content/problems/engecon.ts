import type { ProblemSet } from './types'

// Original practice problems for an engineering economics course, written for this site (owner request 2026-12-05).
// Company names and numbers are illustrative. Every answer is recomputed by `check.compute`, and
// src/content/problems/problems.test.ts recomputes it again with the toolkit library (src/lib/engecon.ts).

const pa = (i: number, n: number) => ((1 + i) ** n - 1) / (i * (1 + i) ** n)
const pg = (i: number, n: number) => ((1 + i) ** n - i * n - 1) / (i * i * (1 + i) ** n)
const af = (i: number, n: number) => i / ((1 + i) ** n - 1)
const ap = (i: number, n: number) => 1 / pa(i, n)
const pw = (i: number, f: number[]) => f.reduce((s, c, t) => s + c / (1 + i) ** t, 0)
function rate(f: number[]) {
  let lo = -0.9, hi = 1
  for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (pw(lo, f) * pw(m, f) <= 0) hi = m; else lo = m }
  return (lo + hi) / 2
}

export const ENGECON_PROBLEMS: ProblemSet = {
  id: 'engecon',
  title: 'Engineering economics problem set',
  intro: 'Original practice problems in the order a semester course usually runs. Work each one on paper, type your answer, then compare your steps with the solution. Numbers and company names are illustrative.',
  chapters: [
    { id: 'costs', title: 'Cost concepts and estimating' },
    { id: 'single', title: 'Interest and single payments' },
    { id: 'series', title: 'Uniform series and gradients' },
    { id: 'worth', title: 'Present worth and annual worth' },
    { id: 'ror', title: 'Rate of return' },
    { id: 'bc', title: 'Benefit-cost ratio and payback' },
    { id: 'dep', title: 'Depreciation and taxes' },
    { id: 'replace', title: 'Replacement, inflation and budgeting' },
  ],
  problems: [
    // ---------------------------------------------------------------- Cost concepts and estimating
    {
      id: 'breakeven-units', chapter: 'costs', concept: 'engecon.break-even', unit: 'units',
      q: 'A shop sells a bracket for $25. Variable cost is $13 a unit and fixed cost is $60,000 a year. How many brackets a year must it sell to break even?',
      steps: ['Contribution margin = 25 − 13 = $12 a unit.', 'Q* = fixed cost ÷ margin = 60,000 ÷ 12.'],
      a: '5,000 brackets a year.',
      check: { value: 5000, compute: () => 60000 / (25 - 13) },
    },
    {
      id: 'process-crossover', chapter: 'costs', concept: 'engecon.break-even', unit: 'units',
      q: 'Process M (manual) costs $20,000 a year plus $9 a unit. Process R (robot) costs $90,000 a year plus $4 a unit. Above what annual volume is the robot cheaper?',
      steps: ['Set the costs equal: 20,000 + 9Q = 90,000 + 4Q.', '5Q = 70,000.'],
      a: 'Above 14,000 units a year.',
      check: { value: 14000, compute: () => (90000 - 20000) / (9 - 4) },
    },
    {
      id: 'cost-index-update', chapter: 'costs', concept: 'engecon.cost-index', unit: '$',
      q: 'A conveyor cost $120,000 when a cost index was 250. The index is now 310. Estimate the cost of the same conveyor today.',
      steps: ['Cost now = cost then × (index now ÷ index then).', '120,000 × 310/250 = 120,000 × 1.24.'],
      a: 'About $148,800.',
      check: { value: 148800, compute: () => 120000 * 310 / 250 },
    },
    {
      id: 'power-sizing', chapter: 'costs', concept: 'engecon.cost-index', unit: '$',
      q: 'A 200 kW chiller cost $90,000. Using a power-sizing exponent of 0.7, estimate a 500 kW chiller (same year).',
      steps: ['Size ratio = 500/200 = 2.5.', '2.5^0.7 = 1.8991.', '90,000 × 1.8991.'],
      a: 'About $170,923.',
      check: { value: 170923.0, compute: () => 90000 * 2.5 ** 0.7, tol: 0.01, shown: { value: 170923, rule: 'round' } },
    },
    {
      id: 'learning-curve-16th', chapter: 'costs', concept: 'work.learning-curve', unit: 'hours',
      q: 'The first unit of a custom fixture takes 200 hours. The team learns on an 85% curve. How long should the 16th unit take?',
      steps: ['On an 85% curve, each doubling of the unit number multiplies the time by 0.85.', 'Unit 16 is four doublings after unit 1 (1 → 2 → 4 → 8 → 16).', '200 × 0.85⁴ = 200 × 0.5220.'],
      a: 'About 104.4 hours.',
      check: { value: 104.40125, compute: () => 200 * 0.85 ** Math.log2(16), tol: 1e-6, shown: { value: 104.4, rule: 'round' } },
    },
    // ---------------------------------------------------------------- Single payments
    {
      id: 'future-worth', chapter: 'single', concept: 'engecon.tvm', unit: '$',
      q: 'You invest $25,000 today at 7% compounded yearly. How much will you have in 12 years?',
      steps: ['F = P(F/P, 7%, 12) = 25,000 × 1.07¹².', '1.07¹² = 2.2522.'],
      a: 'About $56,305.',
      check: { value: 56304.79, compute: () => 25000 * 1.07 ** 12, tol: 0.01, shown: { value: 56305, rule: 'round' } },
    },
    {
      id: 'present-worth-single', chapter: 'single', concept: 'engecon.tvm', unit: '$',
      q: 'A plant expects a $50,000 rebate 8 years from now. What is it worth today at 6%?',
      steps: ['P = F(P/F, 6%, 8) = 50,000 ÷ 1.06⁸.', '1.06⁸ = 1.5938.'],
      a: 'About $31,371.',
      check: { value: 31370.62, compute: () => 50000 / 1.06 ** 8, tol: 0.01, shown: { value: 31371, rule: 'round' } },
    },
    {
      id: 'effective-rate', chapter: 'single', concept: 'engecon.effective-rate', unit: '%',
      q: 'A supplier credit line charges 18% a year compounded monthly. What is the effective annual rate?',
      steps: ['Monthly rate = 18% ÷ 12 = 1.5%.', 'i_eff = (1.015)¹² − 1.'],
      a: 'About 19.56% a year.',
      check: { value: 0.195618, compute: () => (1 + 0.18 / 12) ** 12 - 1, tol: 1e-6, shown: { value: 19.56, rule: { scale: 100 } } },
    },
    // ---------------------------------------------------------------- Series and gradients
    {
      id: 'loan-payment', chapter: 'series', concept: 'engecon.factors', unit: '$',
      q: 'A $30,000 forklift is financed over 5 years at 6% a year, paid monthly (0.5% a month). What is the monthly payment?',
      steps: ['n = 60 months, i = 0.5% a month.', 'A = P(A/P, 0.5%, 60) = 30,000 × 0.019333.'],
      a: 'About $579.98 a month.',
      check: { value: 579.984, compute: () => 30000 * 0.005 / (1 - 1.005 ** -60), tol: 0.001, shown: { value: 579.98, rule: 'round' } },
    },
    {
      id: 'sinking-fund', chapter: 'series', concept: 'engecon.factors', unit: '$',
      q: 'A firm needs $80,000 in 6 years to rebuild a kiln. How much must it deposit at the end of each year at 5%?',
      steps: ['A = F(A/F, 5%, 6).', '(A/F, 5%, 6) = 0.05 ÷ (1.05⁶ − 1) = 0.147017.', '80,000 × 0.147017.'],
      a: 'About $11,761 a year.',
      check: { value: 11761.4, compute: () => 80000 * af(0.05, 6), tol: 0.01, shown: { value: 11761, rule: 'round' } },
    },
    {
      id: 'arithmetic-gradient', chapter: 'series', concept: 'engecon.gradient', unit: '$',
      q: 'Repair costs on a truck are $3,000 in year 1 and rise by $400 a year for 6 years. What is their present worth at 8%?',
      steps: ['Uniform part: 3,000 × (P/A, 8%, 6) = 3,000 × 4.6229 = $13,869.', 'Gradient part: 400 × (P/G, 8%, 6) = 400 × 10.5233 = $4,209.', 'Add them.'],
      a: 'About $18,078.',
      check: { value: 18077.95, compute: () => 3000 * pa(0.08, 6) + 400 * pg(0.08, 6), tol: 0.01, shown: { value: 18078, rule: 'round' } },
    },
    {
      id: 'geometric-series', chapter: 'series', concept: 'engecon.gradient', unit: '$',
      q: 'Energy for a dryer costs $12,000 in year 1 and is expected to rise 4% a year for 10 years. Present worth at 9%?',
      steps: ['Geometric series: A₁ = 12,000, g = 4%, i = 9%, n = 10.', 'P = A₁[1 − (1.04/1.09)¹⁰] ÷ (0.09 − 0.04).', '(1.04/1.09)¹⁰ = 0.6252, so P = 12,000 × 0.3748 ÷ 0.05.'],
      a: 'About $89,935.',
      check: { value: 89934.92, compute: () => 12000 * (1 - (1.04 / 1.09) ** 10) / (0.09 - 0.04), tol: 0.01, shown: { value: 89935, rule: 'round' } },
    },
    // ---------------------------------------------------------------- Present and annual worth
    {
      id: 'project-npv', chapter: 'worth', concept: 'engecon.npv', unit: '$',
      q: 'A vision inspection system costs $75,000, saves $22,000 a year for 5 years, and sells for $10,000 at the end. NPV at a 12% MARR?',
      steps: ['Savings: 22,000 × (P/A, 12%, 5) = 22,000 × 3.6048 = $79,305.', 'Salvage: 10,000 × (P/F, 12%, 5) = 10,000 × 0.5674 = $5,674.', 'NPV = −75,000 + 79,305 + 5,674.'],
      a: 'NPV ≈ $9,979: accept.',
      check: { value: 9979.35, compute: () => pw(0.12, [-75000, 22000, 22000, 22000, 22000, 32000]), tol: 0.01, shown: { value: 9979, rule: 'round' } },
    },
    {
      id: 'lcm-present-worth', chapter: 'worth', concept: 'engecon.unequal-lives', unit: '$',
      q: 'Option A costs $15,000, lasts 2 years, costs $3,000 a year to run and sells for $1,000. Option B costs $25,000, lasts 4 years, costs $1,800 a year and sells for $4,000. Using a 4-year common period at 8%, what is the present worth of cost for B (the cheaper one)?',
      steps: ['A over 4 years (bought twice): 15,000 + 3,000(P/A, 8%, 4) + (15,000 − 1,000)(P/F, 8%, 2) − 1,000(P/F, 8%, 4) = $36,204.', 'B over 4 years: 25,000 + 1,800 × 3.3121 − 4,000 × 0.7350.', 'B = 25,000 + 5,962 − 2,940.'],
      a: 'B: about $28,022 of cost, against about $36,204 for A. Choose B.',
      check: { value: 28021.71, compute: () => 25000 + 1800 * pa(0.08, 4) - 4000 / 1.08 ** 4, tol: 0.01, shown: { value: 28022, rule: 'round' } },
    },
    {
      id: 'capitalized-cost', chapter: 'worth', concept: 'engecon.capitalized-cost', unit: '$',
      q: 'A county water main costs $2,000,000, $60,000 a year to operate, and $300,000 for relining every 15 years, forever. Capitalized cost at 6%?',
      steps: ['Operating forever: 60,000 ÷ 0.06 = $1,000,000.', 'Relining as an annual amount: 300,000 × (A/F, 6%, 15) = 300,000 × 0.042963 = $12,889.', 'That forever: 12,889 ÷ 0.06 = $214,814.', 'Add the first cost.'],
      a: 'About $3,214,814.',
      check: { value: 3214813.82, compute: () => 2e6 + 60000 / 0.06 + 300000 * af(0.06, 15) / 0.06, tol: 0.01, shown: { value: 3214814, rule: 'round' } },
    },
    {
      id: 'euac-with-salvage', chapter: 'worth', concept: 'engecon.annual-worth', unit: '$',
      q: 'A CNC lathe costs $48,000, lasts 7 years, sells for $6,000 at the end, and costs $5,200 a year to run. Its equivalent uniform annual cost at 10%?',
      steps: ['Capital recovery: 48,000 × (A/P, 10%, 7) = 48,000 × 0.205405 = $9,859.', 'Less salvage: 6,000 × (A/F, 10%, 7) = 6,000 × 0.105405 = $632.', 'EUAC = 9,859 − 632 + 5,200.'],
      a: 'About $14,427 a year.',
      check: { value: 14427.03, compute: () => 48000 * ap(0.1, 7) - 6000 * af(0.1, 7) + 5200, tol: 0.01, shown: { value: 14427, rule: 'round' } },
    },
    // ---------------------------------------------------------------- Rate of return
    {
      id: 'irr-interpolation', chapter: 'ror', concept: 'engecon.irr', unit: '%',
      q: 'An investment of $25,000 returns $7,000 a year for 5 years. Interpolate the IRR between 12% and 13%.',
      steps: ['NPW at 12%: −25,000 + 7,000 × 3.6048 = $233.', 'NPW at 13%: −25,000 + 7,000 × 3.5172 = −$379.', 'i* ≈ 12% + 1% × 233 ÷ (233 + 379).'],
      a: 'IRR ≈ 12.38%.',
      check: { value: 0.123809, compute: () => { const f = [-25000, 7000, 7000, 7000, 7000, 7000], a = pw(0.12, f), b = pw(0.13, f); return 0.12 + 0.01 * a / (a - b) }, tol: 1e-6, shown: { value: 12.38, rule: { scale: 100 } } },
    },
    {
      id: 'mirr', chapter: 'ror', concept: 'engecon.mirr', unit: '%',
      q: 'A project costs $15,000 and returns $4,000, $6,000, $8,000 and $8,000 in years 1–4. With a 10% reinvestment and finance rate, what is the MIRR?',
      steps: ['Compound inflows to year 4: 4,000 × 1.1³ + 6,000 × 1.1² + 8,000 × 1.1 + 8,000 = 5,324 + 7,260 + 8,800 + 8,000 = $29,384.', 'MIRR = (29,384 ÷ 15,000)^(1/4) − 1.'],
      a: 'MIRR ≈ 18.31%.',
      check: { value: 0.183055, compute: () => ((4000 * 1.1 ** 3 + 6000 * 1.1 ** 2 + 8000 * 1.1 + 8000) / 15000) ** 0.25 - 1, tol: 1e-6, shown: { value: 18.31, rule: { scale: 100 } } },
    },
    {
      id: 'incremental-irr', chapter: 'ror', concept: 'engecon.incremental', unit: '%',
      q: 'Machine X costs $40,000 and saves $12,000 a year; Machine Y costs $60,000 and saves $17,000 a year. Both last 5 years with no salvage. What is the incremental IRR of Y − X, and is Y justified at a 10% MARR?',
      steps: ['Increment: −$20,000 now, +$5,000 a year for 5 years.', 'Solve 20,000 = 5,000(P/A, i, 5): (P/A, i, 5) = 4.0.', 'That factor falls between 7% (4.1002) and 8% (3.9927); solving gives about 7.93%.'],
      a: 'ΔIRR ≈ 7.93%, below the 10% MARR, so the extra $20,000 for Y is not justified. Choose X.',
      check: { value: 0.079308, compute: () => rate([-20000, 5000, 5000, 5000, 5000, 5000]), tol: 1e-5, shown: { value: 7.93, rule: { scale: 100 } } },
    },
    // ---------------------------------------------------------------- B/C and payback
    {
      id: 'bc-ratio', chapter: 'bc', concept: 'engecon.bc-ratio', unit: 'ratio',
      q: 'A rural intersection upgrade costs $3,200,000 and $80,000 a year to maintain. Crash-cost savings are estimated at $450,000 a year for 20 years. B/C ratio at 7%?',
      steps: ['(P/A, 7%, 20) = 10.5940.', 'PW of benefits: 450,000 × 10.5940 = $4,767,306.', 'PW of costs: 3,200,000 + 80,000 × 10.5940 = $4,047,521.', 'B/C = 4,767,306 ÷ 4,047,521.'],
      a: 'B/C ≈ 1.18, above 1, so the project is justified.',
      check: { value: 1.17783, compute: () => (450000 * pa(0.07, 20)) / (3.2e6 + 80000 * pa(0.07, 20)), tol: 1e-5, shown: { value: 1.18, rule: 'round' } },
    },
    {
      id: 'simple-payback', chapter: 'bc', concept: 'engecon.payback', unit: 'years',
      q: 'A $30,000 retrofit saves $8,000, $9,000, $10,000, $11,000 and $12,000 in years 1–5. What is the simple payback period?',
      steps: ['Cumulative savings: 8,000; 17,000; 27,000 after year 3.', '$3,000 is still owed; year 4 brings $11,000.', 'Payback = 3 + 3,000 ÷ 11,000.'],
      a: 'About 3.27 years.',
      check: { value: 3.2727, compute: () => 3 + (30000 - 27000) / 11000, tol: 1e-4, shown: { value: 3.27, rule: 'round' } },
    },
    {
      id: 'discounted-payback', chapter: 'bc', concept: 'engecon.payback', unit: 'years',
      q: 'For the same retrofit ($30,000; savings $8,000 to $12,000 rising $1,000 a year), what is the discounted payback at 10%?',
      steps: ['Discounted savings: 7,273; 7,438; 7,513; 7,513; 7,451.', 'Cumulative after year 4: $29,737, so $263 is still owed.', 'Year 5 brings $7,451 discounted: 4 + 263 ÷ 7,451.'],
      a: 'About 4.04 years, longer than the simple payback.',
      check: { value: 4.0353, compute: () => { const f = [8000, 9000, 10000, 11000, 12000].map((c, k) => c / 1.1 ** (k + 1)); const owed = 30000 - f.slice(0, 4).reduce((s, x) => s + x, 0); return 4 + owed / f[4] }, tol: 1e-4, shown: { value: 4.04, rule: 'round' } },
    },
    // ---------------------------------------------------------------- Depreciation and taxes
    {
      id: 'sl-book-value', chapter: 'dep', concept: 'engecon.depreciation', unit: '$',
      q: 'A press brake costs $90,000, has a 6-year life and a $15,000 salvage value. What is its straight-line book value after 3 years?',
      steps: ['D = (90,000 − 15,000) ÷ 6 = $12,500 a year.', 'Book value = 90,000 − 3 × 12,500.'],
      a: '$52,500.',
      check: { value: 52500, compute: () => 90000 - 3 * (90000 - 15000) / 6 },
    },
    {
      id: 'ddb-year3', chapter: 'dep', concept: 'engecon.depreciation', unit: '$',
      q: 'A $60,000 test rig has a 5-year life. Using double declining balance, what is the depreciation in year 3?',
      steps: ['Rate = 2 ÷ 5 = 40% of the start-of-year book value.', 'Year 1: 24,000 (book 36,000). Year 2: 14,400 (book 21,600).', 'Year 3: 0.40 × 21,600.'],
      a: '$8,640.',
      check: { value: 8640, compute: () => 60000 * 0.6 ** 2 * 0.4 },
    },
    {
      id: 'macrs-year2', chapter: 'dep', concept: 'engecon.macrs', unit: '$',
      q: 'Manufacturing equipment costing $150,000 is 7-year MACRS property (half-year convention). What is the year-2 depreciation? (IRS Table A-1 gives 24.49% for year 2.)',
      steps: ['MACRS ignores salvage: D₂ = basis × year-2 rate.', '150,000 × 0.2449.'],
      a: '$36,735.',
      check: { value: 36735, compute: () => 150000 * 0.2449 },
    },
    {
      id: 'after-tax-cash-flow', chapter: 'dep', concept: 'engecon.after-tax', unit: '$',
      q: 'A project brings $50,000 of before-tax cash flow in a year with $20,000 of depreciation. The tax rate is 25%. What is the after-tax cash flow?',
      steps: ['Taxable income = 50,000 − 20,000 = $30,000.', 'Tax = 0.25 × 30,000 = $7,500.', 'ATCF = 50,000 − 7,500.'],
      a: '$42,500. Depreciation itself is not paid out; it only lowers the tax.',
      check: { value: 42500, compute: () => 50000 - 0.25 * (50000 - 20000) },
    },
    // ---------------------------------------------------------------- Replacement, inflation, budgeting
    {
      id: 'defender-marginal-cost', chapter: 'replace', concept: 'engecon.replacement', unit: '$',
      q: 'An old compressor could be sold now for $20,000 or in one year for $15,000. Keeping it costs $9,000 to run next year. At 12%, what is the cost of keeping it one more year?',
      steps: ['Lost interest and value: 20,000 × 1.12 − 15,000 = $7,400.', 'Add next year’s operating cost: 7,400 + 9,000.'],
      a: '$16,400. Compare it with the new compressor’s lowest equivalent annual cost.',
      check: { value: 16400, compute: () => 20000 * 1.12 - 15000 + 9000, tol: 1e-6 },
    },
    {
      id: 'real-rate', chapter: 'replace', concept: 'engecon.inflation', unit: '%',
      q: 'A company’s market MARR is 10% and inflation is 3% a year. What real rate should it use for constant-dollar cash flows?',
      steps: ['(1 + market) = (1 + real)(1 + inflation).', 'real = 1.10 ÷ 1.03 − 1.'],
      a: 'About 6.80%, a little less than the 7% you get by subtracting.',
      check: { value: 0.067961, compute: () => 1.1 / 1.03 - 1, tol: 1e-6, shown: { value: 6.8, rule: { scale: 100 } } },
    },
    {
      id: 'then-current-dollars', chapter: 'replace', concept: 'engecon.inflation', unit: '$',
      q: 'A maintenance contract costs $40,000 in today’s dollars. With 3% inflation, what will it cost in then-current dollars in year 5?',
      steps: ['Then-current = constant × (1 + f)ⁿ.', '40,000 × 1.03⁵ = 40,000 × 1.1593.'],
      a: 'About $46,371.',
      check: { value: 46370.96, compute: () => 40000 * 1.03 ** 5, tol: 0.01, shown: { value: 46371, rule: 'round' } },
    },
    {
      id: 'budget-selection', chapter: 'replace', concept: 'engecon.capital-budgeting', unit: '$',
      q: 'Budget $150,000. Independent projects (cost, NPV): P1 ($60k, $18k), P2 ($50k, $16k), P3 ($70k, $20k), P4 ($40k, $9k), P5 ($30k, $7k). What is the largest total NPV you can fund?',
      steps: ['Profitability ranking (NPV ÷ cost): P2 0.32, P1 0.30, P3 0.29, P5 0.23, P4 0.23.', 'Following the ranking: P2 + P1 + P5 = $140k, NPV $41k (P3 and P4 no longer fit).', 'Checking combinations: P2 + P3 + P5 = $150k, NPV $43k.'],
      a: 'Fund P2, P3 and P5 for a total NPV of $43,000.',
      check: { value: 43000, compute: () => { const p = [[60, 18], [50, 16], [70, 20], [40, 9], [30, 7]]; let best = 0; for (let m = 0; m < 32; m++) { let c = 0, v = 0; p.forEach(([cost, w], k) => { if (m & (1 << k)) { c += cost; v += w } }); if (c <= 150) best = Math.max(best, v) } return best * 1000 } },
    },
  ],
}
