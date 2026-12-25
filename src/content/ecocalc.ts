/**
 * EcoCalc Studio: Zubayer's separate engineering economics workspace (repo zubayer/ecocalc, hosted on Vercel).
 * IE Launchpad links out to it; nothing from that repo is copied here. Owner decision 2026-12-24.
 * Routes and calculator ids below were read from that repo's src/main.tsx and src/registry/calculators.ts
 * on 2026-12-24. If EcoCalc renames a route, update this file; the test checks every link against these lists.
 */
export const ECOCALC_URL = 'https://ecocalc-jkqo.vercel.app'
export const ECOCALC_REPO = 'https://github.com/zubayer/ecocalc'

/** EcoCalc's top-level routes (BrowserRouter with a catch-all rewrite on Vercel, so deep links load). */
export const ECOCALC_ROUTES = ['/', '/solver', '/calculators', '/cashflow', '/compare', '/factors', '/tax', '/risk', '/academy', '/practice', '/cases', '/projects', '/export'] as const

/** EcoCalc calculator ids (`/calculators/:id`). */
export const ECOCALC_CALCULATORS = [
  'pf', 'fp', 'pa', 'ap', 'fa', 'af', 'arithmetic-gradient', 'geometric-gradient', 'deferred-annuity', 'annuity-due', 'perpetuity',
  'capitalized-cost', 'unknown-n-single', 'unknown-i-single', 'unknown-n-annuity', 'unknown-i-annuity', 'simple-vs-compound',
  'nominal-effective', 'effective-nominal', 'payment-period-rate', 'loan-amortization', 'remaining-balance', 'investment-pw',
  'investment-irr', 'mirr-err', 'payback', 'euac', 'two-cost-alternatives', 'make-or-buy', 'lease-or-buy', 'bc-ratio',
  'depreciation', 'after-tax', 'tax-shield', 'disposal-tax', 'market-real-rate', 'actual-real-dollars', 'differential-inflation',
  'economic-life', 'defender-challenger', 'breakeven-quantity', 'breakeven-price', 'breakeven-investment', 'expected-pw',
  'profitability-index',
] as const

export type EcoTool = { path: string; tool: string }

/** The EcoCalc tool that goes furthest for each engineering economics topic. Topics with no real match are left out. */
export const ECOCALC_TOOLS: Record<string, EcoTool> = {
  'engecon.tvm': { path: '/factors', tool: 'Formula and factor lab' },
  'engecon.interest': { path: '/calculators/simple-vs-compound', tool: 'Simple vs compound interest calculator' },
  'engecon.effective-rate': { path: '/calculators/nominal-effective', tool: 'Nominal to effective rate calculator' },
  'engecon.cash-flow-diagram': { path: '/cashflow', tool: 'Cash flow studio' },
  'engecon.factors': { path: '/factors', tool: 'Formula and factor lab' },
  'engecon.gradient': { path: '/calculators/arithmetic-gradient', tool: 'Arithmetic gradient calculator' },
  'engecon.npv': { path: '/calculators/investment-pw', tool: 'Present, annual and future worth calculator' },
  'engecon.marr': { path: '/calculators/investment-pw', tool: 'Present worth at your MARR' },
  'engecon.irr': { path: '/calculators/investment-irr', tool: 'Internal rate of return calculator' },
  'engecon.mirr': { path: '/calculators/mirr-err', tool: 'MIRR and external rate of return calculator' },
  'engecon.payback': { path: '/calculators/payback', tool: 'Simple and discounted payback calculator' },
  'engecon.annual-worth': { path: '/calculators/euac', tool: 'EUAC calculator' },
  'engecon.bc-ratio': { path: '/calculators/bc-ratio', tool: 'Benefit-cost ratio calculator' },
  'engecon.incremental': { path: '/compare', tool: 'Alternative comparison (incremental IRR)' },
  'engecon.unequal-lives': { path: '/calculators/two-cost-alternatives', tool: 'Unequal-lives cost comparison' },
  'engecon.capitalized-cost': { path: '/calculators/capitalized-cost', tool: 'Capitalized cost calculator' },
  'engecon.capital-budgeting': { path: '/compare', tool: 'Alternative comparison (capital rationing)' },
  'engecon.depreciation': { path: '/calculators/depreciation', tool: 'Depreciation schedule calculator' },
  'engecon.macrs': { path: '/tax', tool: 'Tax, depreciation and inflation studio' },
  'engecon.after-tax': { path: '/calculators/after-tax', tool: 'After-tax present worth calculator' },
  'engecon.replacement': { path: '/calculators/defender-challenger', tool: 'Defender vs challenger calculator' },
  'engecon.economic-life': { path: '/calculators/economic-life', tool: 'Economic service life calculator' },
  'engecon.inflation': { path: '/calculators/market-real-rate', tool: 'Market and real interest rate calculator' },
  'engecon.break-even': { path: '/calculators/breakeven-quantity', tool: 'Break-even quantity calculator' },
  'engecon.sensitivity': { path: '/risk', tool: 'Risk and decision lab (tornado, spider, Monte Carlo)' },
  'engecon.life-cycle-cost': { path: '/cashflow', tool: 'Cash flow studio' },
}

/** Workspaces shown on the engineering economics toolkit page. */
export const ECOCALC_WORKSPACES: { path: string; name: string; what: string }[] = [
  { path: '/calculators', name: 'Calculator library', what: '45 calculators across 11 topics' },
  { path: '/cashflow', name: 'Cash flow studio', what: 'Build a cash flow, get PW, AW, FW, IRR and payback' },
  { path: '/compare', name: 'Alternative comparison', what: 'AW, PW, incremental IRR, capital rationing' },
  { path: '/tax', name: 'Tax, depreciation and inflation', what: 'MACRS, after-tax cash flow, real vs actual dollars' },
  { path: '/risk', name: 'Risk and decision lab', what: 'Tornado, break-even, Monte Carlo, decision trees' },
  { path: '/practice', name: 'Practice center', what: 'Randomized problems with hints' },
]

export const ecoUrl = (path: string) => ECOCALC_URL + (path === '/' ? '' : path)
export const ecoToolFor = (conceptId: string): EcoTool | undefined => ECOCALC_TOOLS[conceptId]
