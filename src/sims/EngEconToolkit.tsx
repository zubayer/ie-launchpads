import { useState } from 'react'
import {
  FACTOR_LABEL, MACRS_TABLE, bracketIrr, decliningBalance, defenderMarginalCost, economicLife, equivalent, eslIndex, factor,
  interpolateIrr, macrs, signChanges, straightLine, sumOfYears, taxShieldPW,
  type DepRow, type FactorId, type Known, type MacrsClass, type Want,
} from '../lib/engecon'
import { npv, round } from '../lib/math'
import { Axes, Challenges, Num, Panel, Predict, Stat, scale, ticks } from './kit'

const money = (v: number) => `${v < 0 ? '−' : ''}$${Math.round(Math.abs(v)).toLocaleString()}`
const pct = (r: number, d = 2) => `${round(r * 100, d)}%`

const TABS = [
  ['tvm', 'Interest factors'],
  ['dep', 'Depreciation'],
  ['irr', 'IRR by interpolation'],
  ['esl', 'Economic life'],
] as const
type Tab = (typeof TABS)[number][0]

export default function EngEconToolkit() {
  const [tab, setTab] = useState<Tab>('tvm')
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a tool">
        {TABS.map(([k, l]) => (
          <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k}
            className={`chip !text-sm ${tab === k ? '!border-ink !text-ink font-semibold bg-paper' : ''}`}>{l}</button>
        ))}
      </div>
      {tab === 'tvm' ? <Factors /> : tab === 'dep' ? <Depreciation /> : tab === 'irr' ? <IrrLab /> : <EconomicLife />}
    </div>
  )
}

// ---------------------------------------------------------------- Interest factors

const KNOWN: [Known, string][] = [
  ['P', 'P: one amount now'], ['F', 'F: one amount at year n'], ['A', 'A: equal amount every year'],
  ['G', 'G: amount that grows by G each year'], ['geo', 'A₁: first payment growing by g% a year'],
]
const WANT: [Want, string][] = [['P', 'P: equivalent amount now'], ['F', 'F: equivalent amount at year n'], ['A', 'A: equivalent equal yearly amount']]

function CashFlowDiagram({ flows, want, value, n }: { flows: number[]; want: Want; value: number; n: number }) {
  const W = 600, H = 210, pad = 24, mid = 105
  const eq = Array.from({ length: n + 1 }, (_, t) => (want === 'P' ? (t === 0 ? value : 0) : want === 'F' ? (t === n ? value : 0) : t === 0 ? 0 : value))
  const max = Math.max(...flows.map(Math.abs), ...eq.map(Math.abs), 1)
  const x = (t: number) => pad + 10 + t * ((W - 2 * pad - 20) / Math.max(n, 1))
  const h = (v: number) => (Math.abs(v) / max) * 80
  const step = n > 20 ? 5 : n > 10 ? 2 : 1
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
      aria-label={`Cash-flow diagram: the known series above the line and its equivalent ${want} below it, over ${n} years`}>
      <line x1={pad} x2={W - pad} y1={mid} y2={mid} stroke="var(--color-ink)" />
      {flows.map((v, t) => v !== 0 && (
        <line key={'k' + t} x1={x(t) - 3} x2={x(t) - 3} y1={mid} y2={mid - h(v) * Math.sign(v)} stroke="var(--color-sblue)" strokeWidth={4} />
      ))}
      {eq.map((v, t) => v !== 0 && (
        <line key={'e' + t} x1={x(t) + 3} x2={x(t) + 3} y1={mid} y2={mid + h(v) * Math.sign(v)} stroke="var(--color-sorange)" strokeWidth={4} strokeDasharray="5 3" />
      ))}
      {Array.from({ length: n + 1 }, (_, t) => t).filter((t) => t % step === 0 || t === n).map((t) => (
        <text key={'t' + t} x={x(t)} y={H - 4} fontSize="11" textAnchor="middle" fill="var(--color-ink-2)">{t}</text>
      ))}
      <text x={W - pad} y={16} fontSize="11" textAnchor="end" fill="var(--color-sblue)">Known series</text>
      <text x={W - pad} y={H - 20} fontSize="11" textAnchor="end" fill="var(--color-sorange)">Equivalent {want}</text>
    </svg>
  )
}

function Factors() {
  const [known, setKnown] = useState<Known>('P')
  const [want, setWant] = useState<Want>('A')
  const [amount, setAmount] = useState(10000)
  const [rate, setRate] = useState(8)
  const [n, setN] = useState(5)
  const [g, setG] = useState(5)
  const i = rate / 100
  const nn = Math.max(1, Math.min(100, Math.round(n)))
  const eq = equivalent(known, amount, want, i, nn, g / 100)
  const chain = eq.chain.length
    ? eq.chain.map((c) => (c === 'P/A₁' ? `(P/A₁, ${g}%, ${rate}%, ${nn})` : `(${c}, ${rate}%, ${nn})`)).join(' × ')
    : 'no conversion needed'
  return (
    <div className="space-y-4">
      <Predict prompt="At 8% for 5 years, is $10,000 today worth more or less than $2,500 a year for five years?" />
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <Panel className="space-y-3">
          <label className="block"><span className="label">I know</span>
            <select className="input mt-1" value={known} onChange={(e) => setKnown(e.target.value as Known)}>
              {KNOWN.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          <Num label={known === 'G' ? 'Gradient G ($ added each year)' : known === 'geo' ? 'First payment A₁ ($)' : `Amount ${known} ($)`} value={amount} onChange={setAmount} step={100} />
          <label className="block"><span className="label">I want</span>
            <select className="input mt-1" value={want} onChange={(e) => setWant(e.target.value as Want)}>
              {WANT.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <Num label="Interest rate i (%)" value={rate} onChange={setRate} step={0.25} min={0} />
            <Num label="Years n" value={n} onChange={setN} min={1} max={100} />
          </div>
          {known === 'geo' && <Num label="Growth rate g (% a year)" value={g} onChange={setG} step={0.5} />}
        </Panel>
        <Panel className="space-y-3">
          <Stat label={`Equivalent ${want}`} value={money(eq.value)} tone="good" />
          <p className="text-sm"><span className="font-medium">{want}</span> = {money(amount)} × {chain}</p>
          <CashFlowDiagram flows={eq.flows} want={want} value={eq.value} n={nn} />
          {known === 'G' && <p className="text-sm text-ink-2">A gradient starts at year 2: the year-1 amount is $0, year 2 is G, year 3 is 2G. A base amount paid every year is a separate A series.</p>}
        </Panel>
      </div>
      <Panel>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Interest factor table (scrolls sideways on small screens)">
          <table className="w-full min-w-[520px] text-sm">
            <caption className="label mb-2 text-left">All eight factors at i = {rate}%, n = {nn} (the row an interest table would show)</caption>
            <thead><tr>{(Object.keys(FACTOR_LABEL) as FactorId[]).map((f) => <th key={f} scope="col" className="px-2 py-1 text-left font-medium">{FACTOR_LABEL[f]}</th>)}</tr></thead>
            <tbody><tr>{(Object.keys(FACTOR_LABEL) as FactorId[]).map((f) => <td key={f} className="px-2 py-1 tabular-nums">{factor(f, i, nn).toFixed(4)}</td>)}</tr></tbody>
          </table>
        </div>
      </Panel>
      <Challenges items={[
        'Set “I know” to P = $10,000 and “I want” to A. Then switch to F. Which is bigger, A × n or F? Why?',
        'Find the rate that doubles money in 9 years (F/P = 2). Compare it with the rule of 72.',
        'With a gradient G = $500 over 10 years at 10%, what equal yearly amount has the same worth?',
      ]} />
    </div>
  )
}

// ---------------------------------------------------------------- Depreciation

const METHODS = [['sl', 'Straight-line'], ['syd', 'Sum-of-years’-digits'], ['ddb', 'Double declining balance'], ['macrs', 'MACRS']] as const
type Method = (typeof METHODS)[number][0]
const METHOD_COLOR: Record<Method, string> = { sl: 'var(--color-sblue)', syd: 'var(--color-sgreen)', ddb: 'var(--color-sorange)', macrs: 'var(--color-ink)' }

function Depreciation() {
  const [B, setB] = useState(100000)
  const [S, setS] = useState(10000)
  const [n, setN] = useState(5)
  const [cls, setCls] = useState<MacrsClass>(5)
  const [tax, setTax] = useState(21)
  const [marr, setMarr] = useState(10)
  const [switchSL, setSwitchSL] = useState(true)
  const [method, setMethod] = useState<Method>('ddb')
  const life = Math.max(1, Math.min(40, Math.round(n)))
  const salvage = Math.min(Math.max(S, 0), B)
  const schedules: Record<Method, DepRow[]> = {
    sl: straightLine(B, salvage, life),
    syd: sumOfYears(B, salvage, life),
    ddb: decliningBalance(B, salvage, life, 2, switchSL),
    macrs: macrs(B, cls),
  }
  const rows = schedules[method]
  const years = Math.max(life, cls + 1)
  const W = 600, H = 230, pad = 46
  const x = scale(0, years, pad, W - 10)
  const y = scale(0, B || 1, H - pad, 10)
  const path = (r: DepRow[]) => [`M${x(0)} ${y(B)}`, ...r.map((q) => `L${x(q.year)} ${y(q.book)}`)].join(' ')
  return (
    <div className="space-y-4">
      <Predict prompt="Every method writes off the same total. Which one saves the most in taxes once you count the time value of money?" />
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <Panel className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Num label="Cost basis B ($)" value={B} onChange={setB} step={1000} min={0} />
            <Num label="Salvage value S ($)" value={S} onChange={setS} step={1000} min={0} />
            <Num label="Useful life n (years)" value={n} onChange={setN} min={1} max={40} />
            <label className="block"><span className="label">MACRS class</span>
              <select className="input mt-1" value={cls} onChange={(e) => setCls(Number(e.target.value) as MacrsClass)}>
                {(Object.keys(MACRS_TABLE) as unknown as MacrsClass[]).map((c) => <option key={c} value={c}>{c}-year property</option>)}
              </select>
            </label>
            <Num label="Tax rate (%)" value={tax} onChange={setTax} min={0} max={100} />
            <Num label="MARR (%)" value={marr} onChange={setMarr} step={0.5} min={0} />
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={switchSL} onChange={(e) => setSwitchSL(e.target.checked)} /> Switch DDB to straight-line when that is larger</label>
          <div className="grid grid-cols-2 gap-2">
            {METHODS.map(([m, l]) => (
              <Stat key={m} label={`${l}: PW of tax savings`} value={money(taxShieldPW(schedules[m], tax / 100, marr / 100))} />
            ))}
          </div>
          {salvage > 0 && <p className="text-xs text-ink-2">MACRS ignores salvage, so it writes off the full {money(B)}; the other three stop at {money(salvage)}.</p>}
        </Panel>
        <Panel>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Book value at the end of each year for the four depreciation methods">
            <Axes w={W} h={H} pad={pad} xTicks={ticks(0, years, Math.min(years, 8)).map(Math.round)} yTicks={ticks(0, B || 1, 4)} x={x} y={y} xLabel="Year" />
            {METHODS.map(([m]) => (
              <path key={m} d={path(schedules[m])} fill="none" stroke={METHOD_COLOR[m]} strokeWidth={m === method ? 3.5 : 1.5} strokeDasharray={m === 'macrs' ? '6 4' : undefined} />
            ))}
            {salvage > 0 && <line x1={pad} x2={W - 10} y1={y(salvage)} y2={y(salvage)} stroke="var(--color-ink-2)" strokeDasharray="2 4" />}
          </svg>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
            {METHODS.map(([m, l]) => <li key={m} style={{ color: METHOD_COLOR[m] }}>— {l}</li>)}
          </ul>
        </Panel>
      </div>
      <Panel>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Show the schedule for">
          {METHODS.map(([m, l]) => (
            <button key={m} type="button" onClick={() => setMethod(m)} aria-pressed={method === m}
              className={`chip !text-sm ${method === m ? '!border-ink !text-ink font-semibold bg-paper' : ''}`}>{l}</button>
          ))}
        </div>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Depreciation schedule (scrolls sideways on small screens)">
          <table className="w-full min-w-[420px] text-sm">
            <caption className="sr-only">{METHODS.find(([m]) => m === method)![1]} schedule</caption>
            <thead><tr className="text-left">
              <th scope="col" className="px-2 py-1 font-medium">Year</th>
              <th scope="col" className="px-2 py-1 font-medium">{method === 'macrs' ? 'Rate' : 'Depreciation'}</th>
              {method === 'macrs' && <th scope="col" className="px-2 py-1 font-medium">Depreciation</th>}
              <th scope="col" className="px-2 py-1 font-medium">Book value at year end</th>
              <th scope="col" className="px-2 py-1 font-medium">Tax saving</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.year} className="border-t border-line">
                  <td className="px-2 py-1">{r.year}</td>
                  {method === 'macrs' && <td className="px-2 py-1 tabular-nums">{MACRS_TABLE[cls][r.year - 1]}%</td>}
                  <td className="px-2 py-1 tabular-nums">{money(r.dep)}</td>
                  <td className="px-2 py-1 tabular-nums">{money(r.book)}</td>
                  <td className="px-2 py-1 tabular-nums">{money((r.dep * tax) / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-2">
          {method === 'macrs'
            ? `MACRS ignores salvage and uses the half-year convention, so a ${cls}-year asset is written off over ${cls + 1} tax years. Rates: IRS Publication 946 (2025), Table A-1. Tax on selling above book value (recapture) is not modeled here.`
            : method === 'ddb'
              ? `DDB takes ${round(200 / life, 1)}% of the start-of-year book value and never goes below salvage.${switchSL ? ' The switch to straight-line makes it end exactly at salvage.' : ' Without the switch it can stop above salvage.'}`
              : method === 'syd'
                ? `Year t gets (n − t + 1) ÷ ${(life * (life + 1)) / 2} of (B − S).`
                : `(B − S) ÷ n = ${money((B - salvage) / life)} each year.`}
        </p>
      </Panel>
      <Challenges items={[
        'Turn off the switch to straight-line. In which year does DDB stop at salvage, or does it never reach it?',
        'Raise the MARR to 20%. Does the gap between MACRS and straight-line tax savings grow or shrink? Why?',
        'Set salvage to $0 and life to the MACRS class. Why is MACRS still slower than DDB in year 1?',
      ]} />
    </div>
  )
}

// ---------------------------------------------------------------- IRR by interpolation

const IRR0 = [-40000, 10000, 10000, 10000, 10000, 10000, 15000]

function IrrLab() {
  const [flows, setFlows] = useState(IRR0)
  const [r1, setR1] = useState(10)
  const [r2, setR2] = useState(20)
  const n = flows.length - 1
  const res = interpolateIrr(flows, r1 / 100, r2 / 100)
  const changes = signChanges(flows)
  const bracket = bracketIrr(flows)
  const setYears = (k: number) => {
    const m = Math.max(1, Math.min(15, Math.round(k)))
    setFlows(Array.from({ length: m + 1 }, (_, t) => flows[t] ?? flows[flows.length - 1]))
  }
  const top = Math.max(30, Number.isFinite(res.exact) ? res.exact * 200 : 0, r1, r2) / 100
  const rates = Array.from({ length: 61 }, (_, k) => (top * k) / 60)
  const vals = rates.map((r) => npv(r, flows))
  const lo = Math.min(...vals, res.npw1, res.npw2, 0), hi = Math.max(...vals, res.npw1, res.npw2, 0)
  const W = 600, H = 240, pad = 56
  const x = scale(0, top * 100, pad, W - 10)
  const y = scale(lo, hi, H - pad, 10)
  return (
    <div className="space-y-4">
      <Predict prompt="You pick trial rates of 5% and 20% instead of two close rates. Will the interpolated IRR be too high, too low or about right?" />
      <Panel className="space-y-3">
        <div className="max-w-[10rem]"><Num label="Years" value={n} onChange={setYears} min={1} max={15} /></div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {flows.map((v, t) => <Num key={t} label={`Year ${t} ($)`} value={v} step={500} onChange={(q) => setFlows(flows.map((f, k) => (k === t ? q : f)))} />)}
        </div>
        {changes > 1 && (
          <p role="status" className="rounded-md border border-sorange px-3 py-2 text-sm">
            This series changes sign {changes} times, so it can have up to {changes} rates of return. A single IRR may not exist or may mislead; compare with present worth at the MARR, or use the external rate of return.
          </p>
        )}
      </Panel>
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <Panel className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Num label="Trial rate i₁ (%)" value={r1} onChange={setR1} step={0.5} />
            <Num label="Trial rate i₂ (%)" value={r2} onChange={setR2} step={0.5} />
          </div>
          {bracket && (
            <button type="button" className="btn !text-sm" onClick={() => { setR1(bracket[0]); setR2(bracket[1]) }}>
              Use the 1% bracket ({bracket[0]}% to {bracket[1]}%)
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Stat label={`NPW at ${r1}%`} value={money(res.npw1)} tone={res.npw1 >= 0 ? 'good' : 'bad'} />
            <Stat label={`NPW at ${r2}%`} value={money(res.npw2)} tone={res.npw2 >= 0 ? 'good' : 'bad'} />
            <Stat label="Interpolated IRR" value={Number.isFinite(res.estimate) ? pct(res.estimate) : '—'} tone={res.bracketed ? 'good' : 'warn'} />
            <Stat label={res.bracketed ? 'Exact IRR in this bracket' : 'Exact IRR (solved)'} value={Number.isFinite(res.exact) ? pct(res.exact, 3) : 'none found'} />
          </div>
          {Number.isFinite(res.estimate) && (
            <p className="text-sm">
              i* ≈ {r1}% + ({r2}% − {r1}%) × {money(res.npw1)} ÷ ({money(res.npw1)} − {money(res.npw2)}) = <strong>{pct(res.estimate)}</strong>
            </p>
          )}
          {!res.bracketed && <p className="text-sm text-sorange">NPW has the same sign at both rates, so this is extrapolation, not interpolation. Pick rates on either side of zero.</p>}
          {res.bracketed && Number.isFinite(res.exact) && (
            <p className="text-sm text-ink-2">Error: {round((res.estimate - res.exact) * 100, 3)} percentage points. The NPW curve bends, so the straight line between the two trial points misses it; closer rates make the error smaller.</p>
          )}
        </Panel>
        <Panel>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Net present worth against interest rate, with the straight line between the two trial rates">
            <Axes w={W} h={H} pad={pad} xTicks={ticks(0, top * 100, 6).map((t) => round(t, 0))} yTicks={ticks(lo, hi, 4).map((t) => Math.round(t))} x={x} y={y} xLabel="Interest rate (%)" />
            <line x1={pad} x2={W - 10} y1={y(0)} y2={y(0)} stroke="var(--color-ink)" />
            <path d={rates.map((r, k) => `${k ? 'L' : 'M'}${x(r * 100)} ${y(vals[k])}`).join(' ')} fill="none" stroke="var(--color-sblue)" strokeWidth={2.5} />
            <line x1={x(r1)} y1={y(res.npw1)} x2={x(r2)} y2={y(res.npw2)} stroke="var(--color-sorange)" strokeWidth={2} strokeDasharray="6 4" />
            <circle cx={x(r1)} cy={y(res.npw1)} r={5} fill="var(--color-sorange)" />
            <circle cx={x(r2)} cy={y(res.npw2)} r={5} fill="var(--color-sorange)" />
            {Number.isFinite(res.exact) && res.exact <= top && <circle cx={x(res.exact * 100)} cy={y(0)} r={5} fill="var(--color-sgreen)" />}
          </svg>
          <p className="text-sm text-ink-2"><span className="text-sblue">NPW curve</span>, <span className="text-sorange">trial points and the straight line</span> between them, and the <span className="text-sgreen">exact IRR</span> where the curve crosses zero.</p>
        </Panel>
      </div>
      <Challenges items={[
        'Make year 6 a cost of −$60,000 (a cleanup bill). How many times does NPW now cross zero?',
        'With 10% and 20%, how far off is the estimate? Click the 1% bracket and compare.',
        'Why does the exam method interpolate between two table rates rather than solve exactly?',
      ]} />
    </div>
  )
}

// ---------------------------------------------------------------- Economic life and replacement

function EconomicLife() {
  const [P, setP] = useState(50000)
  const [drop, setDrop] = useState(25)
  const [om1, setOm1] = useState(4000)
  const [grad, setGrad] = useState(2500)
  const [rate, setRate] = useState(10)
  const [maxN, setMaxN] = useState(10)
  const [mvNow, setMvNow] = useState(12000)
  const [mvNext, setMvNext] = useState(9000)
  const [omNext, setOmNext] = useState(11000)
  const i = rate / 100
  const N = Math.max(2, Math.min(25, Math.round(maxN)))
  const salvage = Array.from({ length: N }, (_, k) => P * (1 - drop / 100) ** (k + 1))
  const om = Array.from({ length: N }, (_, k) => om1 + grad * k)
  const rows = economicLife(P, salvage, om, i)
  const best = eslIndex(rows)
  const mc = defenderMarginalCost(mvNow, mvNext, omNext, i)
  const keep = mc < rows[best].total
  const W = 600, H = 240, pad = 56
  const yMax = Math.max(...rows.map((r) => Math.max(r.total, r.capital, r.operating)))
  const x = scale(1, N, pad, W - 10)
  const y = scale(0, yMax, H - pad, 10)
  const line = (f: (k: number) => number) => rows.map((r, k) => `${k ? 'L' : 'M'}${x(r.life)} ${y(f(k))}`).join(' ')
  return (
    <div className="space-y-4">
      <Predict prompt="A machine loses value fast early on, and its upkeep rises every year. Is the cheapest plan to keep it as long as possible?" />
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <Panel className="space-y-3">
          <p className="text-sm font-medium">Challenger (a new machine)</p>
          <div className="grid grid-cols-2 gap-2">
            <Num label="Purchase price ($)" value={P} onChange={setP} step={1000} min={0} />
            <Num label="Market value lost each year (%)" value={drop} onChange={setDrop} min={0} max={100} />
            <Num label="Operating cost in year 1 ($)" value={om1} onChange={setOm1} step={500} />
            <Num label="Increase each year ($)" value={grad} onChange={setGrad} step={250} />
            <Num label="Interest rate i (%)" value={rate} onChange={setRate} step={0.5} min={0} />
            <Num label="Years to compare" value={maxN} onChange={setMaxN} min={2} max={25} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Economic service life" value={`${rows[best].life} years`} tone="good" />
            <Stat label="Lowest annual cost" value={money(rows[best].total)} />
          </div>
        </Panel>
        <Panel>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Equivalent annual cost against years kept, split into capital recovery and operating cost">
            <Axes w={W} h={H} pad={pad} xTicks={ticks(1, N, Math.min(N - 1, 8)).map((t) => Math.round(t))} yTicks={ticks(0, yMax, 4).map((t) => Math.round(t))} x={x} y={y} xLabel="Years kept" />
            <path d={line((k) => rows[k].capital)} fill="none" stroke="var(--color-sblue)" strokeWidth={2} />
            <path d={line((k) => rows[k].operating)} fill="none" stroke="var(--color-sorange)" strokeWidth={2} />
            <path d={line((k) => rows[k].total)} fill="none" stroke="var(--color-ink)" strokeWidth={3} />
            <circle cx={x(rows[best].life)} cy={y(rows[best].total)} r={6} fill="var(--color-sgreen)" />
          </svg>
          <p className="text-sm text-ink-2"><span className="text-sblue">Capital recovery</span> falls the longer you keep it, <span className="text-sorange">operating cost</span> rises, and the <strong>total</strong> is lowest at the <span className="text-sgreen">economic service life</span>.</p>
        </Panel>
      </div>
      <Panel>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Economic life table (scrolls sideways on small screens)">
          <table className="w-full min-w-[460px] text-sm">
            <caption className="sr-only">Equivalent annual cost for each number of years kept</caption>
            <thead><tr className="text-left">
              <th scope="col" className="px-2 py-1 font-medium">Keep N years</th>
              <th scope="col" className="px-2 py-1 font-medium">Market value at N</th>
              <th scope="col" className="px-2 py-1 font-medium">Capital recovery</th>
              <th scope="col" className="px-2 py-1 font-medium">Operating (annual)</th>
              <th scope="col" className="px-2 py-1 font-medium">Total annual cost</th>
            </tr></thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={r.life} className={`border-t border-line ${k === best ? 'font-semibold' : ''}`} aria-current={k === best ? 'true' : undefined}>
                  <td className="px-2 py-1">{r.life}{k === best ? ' (lowest)' : ''}</td>
                  <td className="px-2 py-1 tabular-nums">{money(salvage[k])}</td>
                  <td className="px-2 py-1 tabular-nums">{money(r.capital)}</td>
                  <td className="px-2 py-1 tabular-nums">{money(r.operating)}</td>
                  <td className="px-2 py-1 tabular-nums">{money(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel className="space-y-3">
        <p className="text-sm font-medium">Defender (the machine you own): keep it one more year?</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Num label="Market value now ($)" value={mvNow} onChange={setMvNow} step={500} />
          <Num label="Market value in a year ($)" value={mvNext} onChange={setMvNext} step={500} />
          <Num label="Operating cost next year ($)" value={omNext} onChange={setOmNext} step={500} />
        </div>
        <p className="text-sm">
          Cost of keeping it one more year = {money(mvNow)} × (1 + {rate}%) − {money(mvNext)} + {money(omNext)} = <strong>{money(mc)}</strong>.
          The challenger’s lowest annual cost is <strong>{money(rows[best].total)}</strong>.
        </p>
        <p className={`text-sm font-semibold ${keep ? 'text-sgreen' : 'text-sorange'}`} role="status">
          {keep ? 'Keep the defender this year, then check again next year.' : 'Replace the defender now.'}
        </p>
        <p className="text-sm text-ink-2">This one-year test assumes the defender’s yearly cost keeps rising. The purchase price of the old machine is a sunk cost; only its market value today counts.</p>
      </Panel>
      <Challenges items={[
        'Set the yearly increase to $0. What happens to the economic life, and why?',
        'Make the machine hold its value better (10% lost a year). Does it pay to keep it longer?',
        'Find the defender operating cost next year at which you would switch to the challenger.',
      ]} />
    </div>
  )
}
