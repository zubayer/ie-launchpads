// Browser smoke test + WCAG 2.2 AA scan (axe-core) over every route, topic samples and all simulators.
// Usage: npm run build && npx vite preview --port 4174 & CHROME_PATH=/path/to/chrome npm run audit
// External requests are blocked so the run checks that core lessons work offline.
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const BASE = process.env.AUDIT_BASE || 'http://localhost:4174/'
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome'
const axe = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')
const registry = readFileSync(new URL('../src/sims/registry.ts', import.meta.url), 'utf8')
const sims = [...registry.matchAll(/id: '([a-z0-9-]+)'/g)].map((m) => `lab/${m[1]}`)

const routes = [
  '', 'directory', 'domains', 'd/lean', 'd/lean/cheatsheet', 'c/quality.cpk', 'c/quality.cp', 'c/or.newton-raphson', 'c/engecon.npv', 'c/lean.takt-time', 'c/lean.takt-time?mode=quick', 'c/or.lp', 'c/or.branch-bound', 'c/or.mmc?mode=interview', 'formulas/mmc', 'formulas/newsvendor', 'c/safety.fmea',
  'review', 'practice', 'lab', 'roles', 'roles/quality-engineer', 'interview', 'plan', 'graph', 'progress', 'academy',
  'curriculum', 'formulas', 'notebook', 'table', 'table?el=engecon.npv', 'chains', 'chains?chain=safety-case&step=2', 'sheets/engecon', 'method', 'formulas/oee', 'formulas/mm1', 'formulas/irr-newton', 'formulas/calibration?x=2', 'formulas/nope', 'paths', 'paths/lean-throughput', 'studio/sql', 'studio/sql/select', 'studio/sql/joins', 'studio/sql/windows', 'studio/sql/design', 'c/datasci.sql-joins', 'studio/plc', 'studio/plc/scan', 'studio/plc/nonc', 'studio/plc/sealin', 'studio/plc/timers', 'studio/plc/sequence', 'studio/plc/debug', 'studio/plc/safety', 'studio/plc/nope', 'studio/plc/lab/bottle-filler', 'studio/cad', 'studio/cad/sketch', 'studio/cad/intent', 'studio/cad/features', 'studio/cad/mates', 'studio/cad/drawings', 'studio/cad/analysis', 'studio/cad/dfx', 'c/automation.ladder-logic', 'c/automation.solidworks', 'guide', 'guide?path=root,flow,l-capacity', 'pairs', 'compare', 'compare?concepts=lean.takt-time%2Clean.cycle-time%2Clean.lead-time', 'dictionary', 'dictionary?concept=quality.cpk', 'mysteries', 'mysteries?case=beats-takt', 'subway', 'tools', 'spot-waste', 'jobs', 'jobs?role=quality&page=2', 'certifications', 'certifications/asq-cssgb', 'certifications/iise-lean-green-belt', 'certifications/ncees-fe-industrial', 'certifications/nope', 'problems/engecon', 'problems/engecon?concept=engecon.npv', 'problems/engecon?chapter=dep', 'problems/nope', 'd/manufacturing?station=inspection', 'c/engecon.gradient', 'c/engecon.capital-budgeting', 'no-such-page', ...sims,
]

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] })
let failures = 0
for (const theme of ['light', 'dark']) {
  // Reduced motion: check finished states, not frames of an opening animation (which made results flaky).
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`))
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
  await page.addInitScript((t) => {
    try { const k = 'ie-launchpads-v2'; const s = JSON.parse(localStorage.getItem(k) || '{"state":{}}'); s.state.settings = { ...(s.state.settings || {}), theme: t }; localStorage.setItem(k, JSON.stringify(s)) } catch { /* first run */ }
  }, theme)
  for (const [i, r] of routes.entries()) {
    // A query change forces a full page load, so one crashing route can't blank the routes after it.
    await page.goto(`${BASE}?n=${i}#/${r}`)
    // Lazy pages (e.g. the curriculum matrix) can take a moment: wait for the heading rather than a fixed delay.
    await page.waitForSelector('h1', { timeout: 5000 }).catch(() => {})
    await page.waitForTimeout(300)
    const h1 = await page.locator('h1').count()
    await page.addScriptTag({ content: axe })
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} (${x.nodes.length}) ${x.nodes[0]?.target?.join(' ')}`))
    if (!h1 || v.length) { failures++; console.log(`✗ [${theme}] /${r}${h1 ? '' : ' — no <h1>'}${v.length ? '\n    ' + v.join('\n    ') : ''}`) }
  }
  // Exercise the new studio, not merely the default route. External requests remain blocked.
  try {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(BASE + '?studio=1#/c/lean.takt-time?mode=full')
    // Owner decision 2026-12-10 (option B): compact header, actions in one row that swipes sideways on phones.
    const acts = page.getByRole('group', { name: 'Topic actions' })
    await acts.waitFor({ timeout: 5000 })
    const tops = await acts.evaluate((el) => [...el.children].map((b) => Math.round(b.getBoundingClientRect().top)))
    if (new Set(tops).size !== 1) throw new Error('the topic actions wrap onto more than one row on a phone')
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) throw new Error('the topic page scrolls sideways on a phone')
    const actTop = await acts.evaluate((el) => el.getBoundingClientRect().top + scrollY)
    const h1Top = await page.locator('#main h1').evaluate((el) => el.getBoundingClientRect().top + scrollY)
    if (actTop - h1Top > 340) throw new Error(`the topic header is ${Math.round(actTop - h1Top)} px from title to actions on a phone`)
    // Owner decision 2026-12-10 (option A + edge-to-edge): a contents strip under the top bar, the title close below it.
    const strip = page.locator('[data-contents-strip]')
    const barBottom = await page.locator('[data-topbar]').evaluate((el) => el.getBoundingClientRect().bottom)
    const stripTop = await strip.evaluate((el) => el.getBoundingClientRect().top + scrollY)
    if (Math.abs(stripTop - barBottom) > 2) throw new Error(`the contents strip is not flush under the top bar (${Math.round(stripTop - barBottom)} px gap)`)
    if (h1Top - barBottom > 120) throw new Error(`the topic title is ${Math.round(h1Top - barBottom)} px below the top bar on a phone`)
    if (await page.getByRole('navigation', { name: 'Concept layers' }).isVisible()) throw new Error('the laptop sidebar shows on a phone')
    await page.setViewportSize({ width: 390, height: 667 })
    const toggle = strip.getByRole('button').first()
    await toggle.click()
    const list = page.getByRole('list', { name: 'Sections' })
    await list.waitFor({ timeout: 2000 })
    const pb = await list.evaluate((el) => el.closest('[id]').getBoundingClientRect().bottom)
    if (pb > 667) throw new Error('the contents panel runs off a 667 px phone screen')
    await page.addScriptTag({ content: axe })
    const sv = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (sv.length) throw new Error('contents panel open: ' + sv.join(', '))
    await list.getByRole('link', { name: /The math/ }).click()
    await list.waitFor({ state: 'hidden', timeout: 2000 })
    await page.waitForFunction(() => Math.abs(document.getElementById('math').getBoundingClientRect().top - 112) < 40, null, { timeout: 4000 }).catch(() => { throw new Error('picking "The math" did not land under the strip') })
    // Codex P1 on #45: tabbing out of the open list must close it, so focus never lands on links hidden under it.
    await toggle.click()
    await list.waitFor({ timeout: 2000 })
    await list.getByRole('link').last().focus()
    await page.keyboard.press('Tab')
    await list.waitFor({ state: 'hidden', timeout: 2000 }).catch(() => { throw new Error('the contents list stays open after Tab leaves it') })
    // Codex P2 on #45: after a long mode, a short mode's progress line must not overflow.
    await page.evaluate(() => { const k = 'ie-launchpads-v2'; const st = JSON.parse(localStorage.getItem(k)); st.state.progress['lean.takt-time'] = { ...(st.state.progress['lean.takt-time'] || {}), layers: 15 }; localStorage.setItem(k, JSON.stringify(st)) })
    await page.goto(BASE + '?strip=quick#/c/lean.takt-time?mode=quick')
    await strip.waitFor({ timeout: 5000 })
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) throw new Error('the progress line overflows in a short mode')
    await page.goto(BASE + '?studio=1#/c/lean.takt-time?mode=full')
    await strip.waitFor({ timeout: 5000 })
    await toggle.click(); await page.keyboard.press('Escape')
    await list.waitFor({ state: 'hidden', timeout: 2000 })
    if (!(await toggle.evaluate((el) => el === document.activeElement))) throw new Error('focus did not return to the contents strip')
    await page.setViewportSize({ width: 1366, height: 900 })
    if (await strip.isVisible()) throw new Error('the contents strip shows on a laptop')
    if (!(await page.getByRole('navigation', { name: 'Concept layers' }).isVisible())) throw new Error('the laptop sidebar is missing')
    await page.setViewportSize({ width: 390, height: 844 })
    const studio = page.getByRole('region', { name: 'Topic Intelligence Studio' })
    await studio.getByRole('button', { name: 'Experiment', exact: true }).click()
    await studio.getByRole('button', { name: 'Reset experiment' }).click()
    if (!(await studio.getByText('60.0 s/unit', { exact: true }).isVisible())) throw new Error('Takt reference result not visible')
    await studio.getByRole('button', { name: 'Master', exact: true }).click()
    await studio.getByRole('radio', { name: 'It halves' }).check()
    await studio.getByRole('button', { name: 'Check my answer' }).click()
    if (!(await studio.getByText('Correct.', { exact: false }).first().isVisible())) throw new Error('Pilot feedback missing')
    await studio.getByRole('button', { name: 'Explore sources', exact: true }).click()
    await studio.getByRole('button', { name: 'Find relevant research' }).click()
    await studio.getByText('Research service unavailable.', { exact: false }).waitFor({ timeout: 12000 })
    await page.addScriptTag({ content: axe })
    const problems = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(v=>v.id))
    if (problems.length) throw new Error('Opened mobile studio accessibility: ' + problems.join(', '))
  } catch (e) { failures++; console.log('✗ ['+theme+'] topic studio interaction: '+e.message) }
  // EcoCalc Studio links (owner decision 2026-12-24): engineering economics topics and labs link out, in a new tab.
  try {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(BASE + '#/c/engecon.irr')
    const card = page.getByRole('complementary', { name: 'Full calculator in EcoCalc Studio' })
    await card.waitFor({ timeout: 5000 })
    const a = card.getByRole('link', { name: /Open in EcoCalc/ })
    const [href, target, rel] = await Promise.all([a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')])
    if (href !== 'https://ecocalc-jkqo.vercel.app/calculators/investment-irr') throw new Error('IRR card links to ' + href)
    if (target !== '_blank' || !/noopener/.test(rel || '')) throw new Error('EcoCalc link must open a new tab with rel=noopener')
    if (!(await page.locator('#sim').getByRole('link', { name: /Open in EcoCalc: Internal rate of return/ }).count())) throw new Error('no EcoCalc line under the IRR simulator')
    await page.goto(BASE + '#/c/lean.takt-time')
    await page.locator('#main h1').waitFor({ timeout: 5000 })
    if (await page.getByRole('complementary', { name: 'Full calculator in EcoCalc Studio' }).count()) throw new Error('EcoCalc card shows on a non-economics topic')
    await page.goto(BASE + '#/lab/engecon-toolkit')
    const ws = page.getByRole('region', { name: 'Go further in EcoCalc Studio' })
    await ws.waitFor({ timeout: 5000 })
    const links = await ws.getByRole('link').evaluateAll((els) => els.map((e) => [e.getAttribute('href'), e.getAttribute('target')]))
    if (links.length < 7 || links.some(([h, t]) => !h.startsWith('https://ecocalc-jkqo.vercel.app') || t !== '_blank')) throw new Error('toolkit EcoCalc links: ' + JSON.stringify(links))
    await page.getByRole('link', { name: 'More calculators: EcoCalc Studio' }).click()
    await page.waitForFunction(() => { const r = document.getElementById('ecocalc-h').getBoundingClientRect(); return r.top >= 50 && r.bottom <= innerHeight }, null, { timeout: 3000 }).catch(() => { throw new Error('the EcoCalc chip does not jump to the section') })
    await page.addScriptTag({ content: axe })
    const ev = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (ev.length) throw new Error('toolkit with EcoCalc section: ' + ev.join(', '))
  } catch (e) { failures++; console.log('✗ ['+theme+'] EcoCalc links: '+e.message) }
  // Compare cards, full-term search, and mobile layout (both themes).
  try {
    await page.goto(BASE + '?comparison=1#/pairs')
    const search = page.getByRole('textbox', { name: 'Find a comparison' })
    await search.fill('Cpk')
    const card = page.locator('article').filter({ has: page.getByRole('heading', { name: 'Cp vs. Cpk', exact: true }) })
    await card.waitFor()
    await card.getByText('Definition, analogy & formula', { exact: true }).first().click()
    await card.getByText('When to use each · interview practice', { exact: true }).click()
    await card.getByText('You need one number that drops when the mean drifts toward a spec limit.', { exact: true }).click()
    if (!(await card.getByText('Process capability index adjusted for centering', { exact: true }).isVisible())) throw new Error('Cpk meaning missing')
    await search.fill('unmatched-comparison-xyz')
    await page.getByText('No matching comparisons.', { exact: false }).waitFor()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await page.goto(BASE + '?comparison=2#/pairs?concept=quality.cpk')
    await page.getByRole('heading', { name: 'Cp vs. Cpk', exact: true }).waitFor()
    await page.addScriptTag({ content: axe })
    const problems = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map(v=>v.id))
    if (problems.length) throw new Error('Mobile comparisons accessibility: '+problems.join(', '))
    if (await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2)) throw new Error('Mobile comparison horizontal overflow')
  } catch (e) { failures++; console.log('✗ ['+theme+'] comparison interaction: '+e.message) }
  // Dictionary is offline and uses context-specific meanings.
  try {
    await page.setViewportSize({width:390,height:844})
    await page.goto(BASE+'?dictionary=1#/dictionary?q=PV&kind=acronym')
    await page.getByRole('heading',{name:'Engineering abbreviation dictionary',exact:true}).waitFor()
    await page.getByText('Planned value',{exact:true}).first().waitFor()
    await page.getByText('Present value',{exact:true}).first().waitFor()
    await page.getByRole('textbox',{name:'Search abbreviation, symbol or meaning'}).fill('xyz-no-such-entry')
    await page.getByText('No matching entries.',{exact:false}).waitFor()
    await page.getByRole('button',{name:'Clear filters'}).click()
    await page.goto(BASE+'?dictionary=2#/dictionary?concept=quality.cpk')
    await page.getByText('Process capability index adjusted for centering',{exact:true}).first().waitFor()
    await page.addScriptTag({content:axe})
    const violations=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>v.id))
    if(violations.length)throw new Error('Dictionary accessibility: '+violations.join(', '))
    if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2))throw new Error('Dictionary horizontal overflow')
    await page.getByRole('link',{name:'Lesson: Cpk',exact:true}).first().click()
    await page.getByRole('heading',{name:'Cpk',exact:true}).first().waitFor()
    await page.getByRole('link',{name:'Terminology & symbols',exact:true}).click()
    await page.getByRole('heading',{name:'Engineering abbreviation dictionary',exact:true}).waitFor()
  } catch(e) { failures++; console.log('✗ ['+theme+'] dictionary: '+e.message) }
  // Owner decision (2026-12-09): one landing page for every IE learner. No progress, streak or counts, even for a
  // learner with saved progress; an "I'm a…" switch and an "Explore by branch" switch; the only search box is in
  // the top bar (the landing button opens it); and "Explore" in the top bar lists every subject by branch.
  try {
    await page.setViewportSize({ width: 1366, height: 900 })
    await page.goto(`${BASE}?landing=back#/`)
    await page.waitForSelector('#main h1')
    for (const gone of ['Welcome back.', 'Last 7 days', 'What brings you here today?', 'IE jobs this week']) {
      if (await page.getByRole('heading', { name: gone }).count()) throw new Error(`"${gone}" is back on the landing page`)
    }
    if (await page.locator('#main input').count()) throw new Error('a second search box is back on the landing page')
    const who = page.getByRole('group', { name: 'I’m a' })
    await who.getByRole('button', { name: 'Job seeker' }).click()
    if (await who.getByRole('button', { name: 'Job seeker' }).getAttribute('aria-pressed') !== 'true') throw new Error('the audience switch does not show its state')
    await page.locator('#main').getByRole('link', { name: /^Role paths/ }).first().waitFor({ timeout: 2000 }).catch(() => { throw new Error('"Job seeker" does not show its tiles') })
    await who.getByRole('button', { name: 'Working engineer' }).click()
    await page.locator('#main').getByRole('link', { name: /^Simulators/ }).first().waitFor({ timeout: 2000 })
    const branch = page.getByRole('group', { name: 'Branch' })
    await branch.getByRole('button', { name: 'Manufacturing' }).click()
    await page.locator('#main').getByRole('link', { name: /^Semiconductor & Wafer Fab/ }).waitFor({ timeout: 2000 }).catch(() => { throw new Error('the Manufacturing branch does not list its subjects') })
    await page.locator('#main').getByRole('link', { name: /^Lean & Continuous Improvement/ }).click()
    await page.waitForURL(/#\/d\/lean$/)
    await page.goto(`${BASE}?landing=search#/`)
    await page.getByRole('button', { name: 'Search terms' }).click()
    await page.getByRole('dialog').waitFor({ timeout: 2000 }).catch(() => { throw new Error('the top-bar search did not open the search') })
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'hidden', timeout: 2000 }).catch(() => { throw new Error('Escape did not close the search') })
    // Explore menu: opens, lists all 22 subjects, closes on Escape with focus back on the button.
    const explore = page.getByRole('button', { name: 'Explore', exact: true })
    await explore.click()
    const panel = page.getByRole('region', { name: 'Explore subjects by branch' })
    await panel.waitFor({ timeout: 2000 })
    if ((await panel.locator('a[href*="#/d/"]').count()) !== 22) throw new Error('the Explore menu does not list all 22 subjects')
    if (!(await panel.getByRole('link', { name: 'Open IE jobs' }).count())) throw new Error('the Explore menu has no link to the jobs')
    await page.addScriptTag({ content: axe })
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (v.length) throw new Error('Explore menu: ' + v.join(', '))
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'hidden', timeout: 2000 })
    if (!(await explore.evaluate((el) => el === document.activeElement))) throw new Error('focus did not return to Explore')
    // Codex review on PR #39: at narrower laptop widths the panel ran off the right edge.
    await page.setViewportSize({ width: 1024, height: 768 })
    await explore.click()
    const box = await panel.boundingBox()
    if (box.x < 0 || box.x + box.width > 1024) throw new Error(`the Explore panel runs off screen at 1024 px (${Math.round(box.x)}–${Math.round(box.x + box.width)})`)
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 1366, height: 900 })
    // Phone: no sideways scroll, branch tabs scroll inside their own row.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${BASE}?landing=phone#/`)
    await page.waitForSelector('#main h1')
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) throw new Error('the landing page scrolls sideways on a phone')
    // Owner decision 2026-12-10 (option A): phones get Home, one search pill and Menu in the top bar; theme lives in the menu.
    const bar = page.locator('[data-topbar]')
    if (!(await bar.getByRole('link', { name: 'Home', exact: true }).isVisible())) throw new Error('no Home link in the phone top bar')
    if (!(await bar.getByRole('button', { name: 'Search terms' }).isVisible())) throw new Error('no search in the phone top bar')
    if (await bar.getByRole('button', { name: /^Display/ }).isVisible()) throw new Error('Display is still in the phone top bar')
    const heroH = await page.locator('#main section').first().evaluate((el) => el.getBoundingClientRect().height)
    if (heroH > 844 * 0.45) throw new Error(`the phone hero is ${Math.round(heroH)} px tall (over 45% of the screen)`)
    await bar.getByRole('button', { name: 'Menu' }).click()
    const drawer = page.locator('#site-nav')
    await drawer.getByRole('button', { name: /^Display/ }).click()
    const dpanel = drawer.locator('[data-display-panel]')
    await dpanel.waitFor({ timeout: 2000 }).catch(() => { throw new Error('Display does not open from the phone menu') })
    const db = await dpanel.boundingBox()
    if (db.x < 0 || db.x + db.width > 390) throw new Error('the Display panel in the phone menu runs off screen')
    await page.addScriptTag({ content: axe })
    const pv = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (pv.length) throw new Error('phone menu with Display open: ' + pv.join(', '))
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 1366, height: 900 })
  } catch (e) { failures++; console.log(`✗ [${theme}] landing page: ${e.message}`) }
  // Owner request (2026-11-27), moved to the Jobs page on 2026-12-09: a role row or "Show all open roles"
  // opens a paged job list in a dialog, which can also open as its own page. The committed data files are empty
  // until the first weekly collection, so this check serves SYNTHETIC data (labelled as such) for the two files.
  try {
    const roles = ['industrial', 'quality', 'ci', 'manufacturing', 'planning']
    const titles = { industrial: 'Industrial Engineer', quality: 'Quality Engineer', ci: 'Continuous Improvement Engineer', manufacturing: 'Manufacturing Engineer', planning: 'Production Planner' }
    const postings = Array.from({ length: 37 }, (_, i) => { const role = roles[i % 5]; return { title: `${titles[role]} ${i + 1}`, company: 'Synthetic Co', location: 'Testville, TX', posted: `2026-11-${String(27 - (i % 20)).padStart(2, '0')}`, dated: 'published', url: `https://example.com/synthetic/${i}`, source: 'greenhouse', role } })
    const counts = Object.fromEntries(roles.map((r) => [r, postings.filter((x) => x.role === r).length]))
    const snap = { version: 1, generated: '2026-11-28T12:00:00Z', basis: 'collected', sources: [{ id: 'greenhouse:synthetic', name: 'Synthetic Co', url: 'https://example.com/', ok: true, count: 37 }], roles: roles.map((r) => ({ id: r, label: titles[r], count: counts[r] })), history: [{ week: '2026-11-23', basis: 'collected', counts }], latest: postings.slice(0, 10) }
    await page.route('**/data/jobs.json', (r) => r.fulfill({ json: snap }))
    await page.route('**/data/jobs-all.json', (r) => r.fulfill({ json: { version: 1, generated: snap.generated, postings } }))
    // Owner request (2026-12-09): the landing page has a Career box with every Career menu item, and ends with the
    // full open-roles list (role filters, search, Previous / pages / Next). The Job seeker tile jumps down to it.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${BASE}?jobs=0#/`)
    const career = page.getByRole('region', { name: 'Career' })
    for (const name of [/^IE subway map/, /^Role paths/, /^Interview prep/, /^Certifications/, /^Professional practice/]) {
      if (!(await career.getByRole('link', { name }).count())) throw new Error(`the Career box is missing ${name}`)
    }
    await page.getByRole('group', { name: 'I’m a' }).getByRole('button', { name: 'Job seeker' }).click()
    await page.getByRole('button', { name: /^Open IE jobs/ }).click()
    const openRoles = page.getByRole('region', { name: 'Open IE roles' })
    await page.waitForFunction(() => document.activeElement?.id === 'open-roles-h', null, { timeout: 4000 }).catch(() => { throw new Error('the Open IE jobs tile did not move to the job list') })
    await openRoles.getByText('All IE roles: 1–10 of 37').waitFor({ timeout: 4000 }).catch(() => { throw new Error('the landing page does not list the open roles') })
    await openRoles.getByRole('button', { name: 'Next →' }).click()
    await openRoles.getByText('All IE roles: 11–20 of 37').waitFor({ timeout: 2000 }).catch(() => { throw new Error('Next did not move the landing job list forward') })
    await openRoles.getByRole('button', { name: '← Previous' }).click()
    await openRoles.getByText('All IE roles: 1–10 of 37').waitFor({ timeout: 2000 }).catch(() => { throw new Error('Previous did not move the landing job list back') })
    await openRoles.getByLabel('Search title, company or place').fill('TX')
    await openRoles.getByText(/of 37/).first().waitFor({ timeout: 2000 })
    await openRoles.getByRole('button', { name: /^Quality Engineer/ }).click()
    await openRoles.getByText('Quality Engineer: 1–8 of 8').waitFor({ timeout: 2000 })
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) throw new Error('the landing page scrolls sideways on a phone with the job list')
    await page.addScriptTag({ content: axe })
    const jv = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (jv.length) throw new Error('landing career box and job list accessibility: ' + jv.join(', '))
    await page.setViewportSize({ width: 1366, height: 900 })
    await page.goto(`${BASE}?jobs=1#/jobs`)
    // Latest postings page inside the card: 18 a page on a wide screen, with ‹ numbers › and a "More jobs" button.
    const pager = page.getByRole('navigation', { name: 'Latest postings pages' })
    await page.getByText('1–18 of 37, newest first').waitFor({ timeout: 4000 }).catch(() => { throw new Error('the card does not show 18 postings a page') })
    await pager.getByRole('button', { name: 'Next page' }).click()
    await page.getByText('19–36 of 37, newest first').waitFor({ timeout: 2000 }).catch(() => { throw new Error('Next page in the card did not move on') })
    await pager.getByRole('button', { name: 'Page 3' }).click()
    await page.getByText('37–37 of 37, newest first').waitFor({ timeout: 2000 })
    if (!(await pager.getByRole('button', { name: 'Next page' }).isDisabled())) throw new Error('Next page is enabled on the last card page')
    const role = page.getByRole('button', { name: /^Quality Engineer, 8 open\b.*Show these roles$/ })
    await role.click()
    const dlg = page.getByRole('dialog', { name: 'Open IE roles' })
    await dlg.waitFor({ timeout: 4000 })
    await dlg.getByText('Quality Engineer: 1–8 of 8').waitFor({ timeout: 4000 }).catch(() => { throw new Error('the role row did not open its own roles') })
    await dlg.getByRole('button', { name: /^All/ }).click()
    await dlg.getByText('All IE roles: 1–10 of 37').waitFor()
    await dlg.getByRole('button', { name: 'Page 4' }).click()
    await dlg.getByText('All IE roles: 31–37 of 37').waitFor()
    if (!(await dlg.getByRole('button', { name: 'Next →' }).isDisabled())) throw new Error('Next is enabled on the last page')
    if (!(await dlg.getByRole('link', { name: /Open this list in a new tab/ }).getAttribute('href')).endsWith('#/jobs?page=4')) throw new Error('the new-tab link does not keep the page')
    await page.addScriptTag({ content: axe })
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (v.length) throw new Error('open job list accessibility: ' + v.join(', '))
    await page.keyboard.press('Escape')
    await dlg.waitFor({ state: 'hidden', timeout: 2000 })
    if (!(await role.evaluate((el) => el === document.activeElement))) throw new Error('focus did not return to the role that opened the list')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`${BASE}?jobs=2#/jobs?role=manufacturing&page=2`)
    await page.getByText('Manufacturing / Process Engineer: 1–7 of 7').waitFor().catch(() => { throw new Error('a stale page number is not clamped on /jobs') })
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) throw new Error('/jobs scrolls sideways on a phone')
    await page.unroute('**/data/jobs.json'); await page.unroute('**/data/jobs-all.json')
  } catch (e) { failures++; console.log(`✗ [${theme}] jobs list: ${e.message}`) }
  // Owner decision (2026-11-27): Zubayer's PLC Ladder Lab (github.com/zubayer/PLCLadderLogic) is embedded in the PLC
  // studio. axe does not look inside iframes, so the embedded page is audited on its own, wide and phone-sized.
  try {
    for (const [w, h] of [[1366, 768], [390, 844]]) {
      await page.setViewportSize({ width: w, height: h })
      await page.goto(`${BASE}labs/plc-bottle-filler/index.html?w=${w}`)
      await page.waitForSelector('#lad', { timeout: 5000 })
      await page.waitForTimeout(600)
      if (!(await page.locator('#lad line, #lad path').count())) throw new Error(`ladder did not draw at ${w}px`)
      await page.addScriptTag({ content: axe })
      const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} (${x.nodes.length})`))
      if (v.length) throw new Error(`embedded lab at ${w}px: ${v.join(', ')}`)
    }
    // Keyboard focus must survive the ladder redraws (about every 0.1 s while the fill timer runs).
    await page.setViewportSize({ width: 1366, height: 768 })
    await page.goto(`${BASE}labs/plc-bottle-filler/index.html?focus=1`)
    await page.waitForTimeout(3500)
    await page.evaluate(() => document.querySelector('#lad .el[data-id]').focus())
    await page.waitForTimeout(1000)
    if (!(await page.evaluate(() => !!document.activeElement?.closest?.('#lad')))) throw new Error('keyboard focus is lost when the ladder redraws')
    await page.setViewportSize({ width: 1366, height: 900 })
    await page.goto(`${BASE}?machine=1#/studio/plc/lab/bottle-filler`)
    const frame = page.frameLocator('iframe[title^="PLC Ladder Lab"]')
    await frame.locator('#lad').waitFor({ timeout: 8000 })
  } catch (e) { failures++; console.log(`✗ [${theme}] PLC machine lab: ${e.message}`) }
  // Owner decisions: on desktop the menu is hidden until asked for, search stays in the top bar (2026-11-26). The top-bar
  // Menu button (or M) docks the menu beside the page and hides it again so the page uses the full width, and resting
  // the pointer at the left edge slides it in over the page (2026-12-01). Below 1024 px it is a drawer.
  try {
    await page.setViewportSize({ width: 1366, height: 900 })
    await page.goto(`${BASE}?nav=1#/c/lean.takt-time`)
    await page.waitForSelector('#main h1')
    const navX = async () => (await page.locator('#site-nav').boundingBox()).x
    const mainX = async () => (await page.locator('#main').boundingBox()).x
    const menuBtn = page.getByRole('button', { name: /^Menu$/ })
    if (await navX() >= 0) throw new Error('menu is showing by default')
    if (!(await page.getByRole('button', { name: 'Search terms', exact: true }).isVisible())) throw new Error('top search is not visible')
    const fullX = await mainX()
    await menuBtn.click(); await page.waitForTimeout(350)
    if (await navX() !== 0) throw new Error('the Menu button did not show the menu')
    if (await mainX() < 288) throw new Error('the docked menu covers the page instead of sitting beside it')
    if (await menuBtn.getAttribute('aria-expanded') !== 'true') throw new Error('Menu button does not report the menu as shown')
    await page.addScriptTag({ content: axe })
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => x.id))
    if (v.length) throw new Error('docked menu accessibility: ' + v.join(', '))
    await page.reload(); await page.waitForSelector('#main h1'); await page.waitForTimeout(350)
    if (await navX() !== 0) throw new Error('the docked menu was not kept after a reload')
    await page.keyboard.press('m'); await page.waitForTimeout(350)
    if (await navX() >= 0) throw new Error('M did not hide the docked menu')
    if (Math.abs((await mainX()) - fullX) > 1) throw new Error('the page did not take the full width again')
    await page.keyboard.press('m'); await page.waitForTimeout(350)
    await page.getByRole('button', { name: 'Hide', exact: true }).click(); await page.waitForTimeout(350)
    if (await navX() >= 0) throw new Error('"Hide" in the menu did not hide it')
    if (!(await menuBtn.evaluate((el) => el === document.activeElement))) throw new Error('focus did not return to the Menu button after Hide')
    // Pointer at the left edge: the menu slides in over the page, and away again when the pointer leaves.
    await page.mouse.move(1, 450); await page.waitForTimeout(500)
    if (await navX() !== 0) throw new Error('resting at the left edge did not slide the menu in')
    if (Math.abs((await mainX()) - fullX) > 1) throw new Error('the hover menu pushed the page instead of sliding over it')
    await page.mouse.move(900, 450); await page.waitForTimeout(700)
    if (await navX() >= 0) throw new Error('the hover menu did not slide away when the pointer left')
    // Below 1024 px the menu is a drawer over the page: Tab stays inside it, Escape closes it and returns focus.
    await page.setViewportSize({ width: 900, height: 900 })
    await page.keyboard.press('m'); await page.waitForTimeout(350)
    if (await navX() !== 0) throw new Error('M did not open the drawer')
    const links = await page.locator('#site-nav a, #site-nav button').count()
    for (let i = 0; i < links + 3; i++) {
      await page.keyboard.press('Tab')
      const where = await page.evaluate(() => {
        const a = document.activeElement
        const nav = document.getElementById('site-nav')
        const open = nav.getBoundingClientRect().x === 0
        return !open || !a || a === document.body || nav.contains(a) ? 'ok' : (a.textContent || a.tagName).trim().slice(0, 40)
      })
      if (where !== 'ok') throw new Error('Tab reached a control covered by the open drawer: ' + where)
    }
    if (await navX() !== 0) { await page.keyboard.press('m'); await page.waitForTimeout(350) }
    await page.keyboard.press('Escape'); await page.waitForTimeout(350)
    if (await navX() >= 0) throw new Error('Escape did not close the drawer')
    if (!(await page.evaluate(() => document.activeElement?.getAttribute('aria-controls') === 'site-nav'))) throw new Error('focus did not return to the Menu button')
    await page.setViewportSize({ width: 1366, height: 900 })
  } catch (e) { failures++; console.log(`✗ [${theme}] auto-hide menu: ${e.message}`) }
  // Owner decisions (2026-11-26): live sources load without any click, and “Live from the web” is the second section
  // (the former “Quick preview” is gone).
  await page.goto(`${BASE}?autopreview=1#/c/lean.takt-time`)
  await page.waitForSelector('#live', { timeout: 5000 }).catch(() => {})
  const order = await page.evaluate(() => [...document.querySelectorAll('main section[id]')].map((s) => s.id).slice(0, 3).join(','))
  if (!order.startsWith('keyword,live')) { failures++; console.log(`✗ [${theme}] lesson sections start ${order}, expected keyword then live`) }
  if (await page.locator('#preview').count()) { failures++; console.log(`✗ [${theme}] the removed Quick preview section is back`) }
  const gates = await page.getByRole('button', { name: /Load external quick preview|Load live web sources|Request AI explanation/ }).count()
  if (gates) { failures++; console.log(`✗ [${theme}] lesson preview still asks for a click before loading (${gates} button(s))`) }
  // Contextual terminology, Equation X-Ray and comparison interactions.
  try {
    await page.setViewportSize({width:390,height:844})
    await page.goto(BASE+'?terms=1#/c/quality.cpk?mode=full')
    const usl=page.getByRole('button',{name:'USL',exact:true}).first()
    await usl.click()
    const pop=page.getByRole('dialog',{name:'Terminology: USL',exact:true})
    await pop.getByText('Upper specification limit',{exact:true}).first().waitFor()
    await pop.getByRole('button',{name:'Close',exact:true}).click()
    await pop.waitFor({state:'hidden'})
    await page.getByText('Equation X-Ray — explore the symbols',{exact:true}).click()
    await page.getByRole('button',{name:'Explain μ: Process mean',exact:true}).click()
    await page.getByText('μ — Process mean',{exact:true}).waitFor()
    await page.goto(BASE+'?compare=1#/compare')
    await page.getByRole('heading',{name:'Advanced comparison studio',exact:true}).waitFor()
    await page.getByRole('heading',{name:'Shared interactive laboratory',exact:true}).waitFor()
    await page.getByRole('slider',{name:/Mean/}).fill('54')
    await page.getByText('1.00',{exact:true}).first().waitFor()
    await page.getByRole('button',{name:'Takt, cycle and lead time',exact:true}).click()
    await page.getByText('84 units short of demand.',{exact:false}).waitFor()
    await page.getByRole('button',{name:'Investment decision methods',exact:true}).click()
    await page.getByText('$1,372.36',{exact:true}).waitFor()
    await page.getByRole('button',{name:'Clear comparison',exact:true}).click()
    await page.getByRole('textbox',{name:'Find a topic',exact:true}).fill('takt')
    await page.getByRole('combobox',{name:'Choose concept',exact:true}).selectOption('lean.takt-time')
    await page.getByRole('button',{name:'Add concept',exact:true}).click()
    await page.getByRole('textbox',{name:'Find a topic',exact:true}).fill('cycle time')
    await page.getByRole('combobox',{name:'Choose concept',exact:true}).selectOption('lean.cycle-time')
    await page.getByRole('button',{name:'Add concept',exact:true}).click()
    await page.getByRole('heading',{name:'Takt time',exact:true}).waitFor()
    await page.getByRole('button',{name:'Equations',exact:true}).click()
    // Check the page at rest: mid-scroll, any target sliding under the sticky top bar counts as obscured.
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.addScriptTag({content:axe})
    const violations=await page.evaluate(async()=>(await window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.map(v=>v.id))
    if(violations.length)throw new Error('Advanced comparison accessibility: '+violations.join(', '))
    if(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2))throw new Error('Advanced comparison horizontal overflow')
  }catch(e){failures++;console.log('✗ ['+theme+'] contextual terminology and comparison: '+e.message)}
  // Lesson content loads on demand: an empty or unknown lesson must not keep the page busy (render loop guard).
  if (theme === 'light') {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Performance.enable')
    const busy = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value
    for (const r of ['review', 'c/no-such.lesson', 'c/or.not-a-lesson']) {
      await page.goto(`${BASE}?idle=${r}#/${r}`)
      await page.waitForSelector('h1', { timeout: 5000 }).catch(() => {})
      await page.waitForTimeout(400)
      const a = await busy(); await page.waitForTimeout(1000); const ms = (await busy() - a) * 1000
      if (ms > 300) { failures++; console.log(`✗ [${theme}] /${r} kept the page busy for ${ms.toFixed(0)} ms of 1000 while idle`) }
    }
  }
  if (errors.length) { failures += errors.length; console.log(`✗ [${theme}] script errors:\n  ${errors.join('\n  ')}`) }
  await page.close()
}
// Owner request (2026-11-28): more colour themes and a text-size setting. All routes run in Day and Night above;
// the other themes run on a sample that covers every kind of page, and the Display menu is driven once.
const SAMPLE = ['', 'c/quality.cpk', 'c/lean.takt-time', 'c/engecon.npv', 'formulas/oee', 'certifications', 'certifications/asq-cssgb', 'jobs', 'studio/plc', 'studio/plc/lab/bottle-filler', 'studio/sql/select', 'studio/cad/sketch', 'dictionary', 'compare', 'roles/quality-engineer', 'interview', 'plan', 'progress', 'review', 'practice', 'graph', 'table', 'mysteries', 'guide', 'paths/lean-throughput', ...sims.slice(0, 6)]
for (const theme of ['sepia', 'contrast', 'contrast-dark']) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`))
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
  await page.addInitScript((t) => localStorage.setItem('ie-launchpads-v2', JSON.stringify({ state: { settings: { theme: t } }, version: 4 })), theme)
  for (const [i, r] of SAMPLE.entries()) {
    await page.goto(`${BASE}?t=${theme}&n=${i}#/${r}`)
    await page.waitForSelector('h1', { timeout: 5000 }).catch(() => {})
    await page.waitForTimeout(300)
    if (!(await page.evaluate((t) => document.documentElement.classList.contains(`theme-${t}`), theme))) { failures++; console.log(`✗ [${theme}] /${r}: theme class not applied`) }
    await page.addScriptTag({ content: axe })
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} (${x.nodes.length}) ${x.nodes[0]?.target?.join(' ')}`))
    if (v.length) { failures++; console.log(`✗ [${theme}] /${r}\n    ${v.join('\n    ')}`) }
  }
  if (errors.length) { failures += errors.length; console.log(`✗ [${theme}] script errors:\n  ${errors.join('\n  ')}`) }
  await page.close()
}
// The Display menu: pick a theme and a text size, see them applied and kept after a reload; larger text must not
// make pages scroll sideways on a phone.
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' })
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
  await page.goto(`${BASE}?display=1#/`)
  await page.waitForSelector('#main h1')
  const open = page.getByRole('button', { name: /^Display/ })
  await open.click()
  const menu = page.getByRole('group', { name: 'Display settings' })
  // The radios are visually hidden inside choice cards, so pick the card the way a person does.
  await menu.getByText('Paper', { exact: true }).click()
  await menu.getByText('Larger', { exact: true }).click()
  if (!(await menu.getByRole('radio', { name: /^Paper/ }).isChecked())) throw new Error('Paper is not checked after choosing it')
  const state = () => page.evaluate(() => ({ cls: document.documentElement.className, size: getComputedStyle(document.documentElement).fontSize }))
  let st = await state()
  if (!st.cls.includes('theme-sepia') || st.size !== '20px') throw new Error(`choices not applied: ${JSON.stringify(st)}`)
  await page.addScriptTag({ content: axe })
  const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
  if (v.length) throw new Error('open Display menu accessibility: ' + v.join(', '))
  await page.keyboard.press('Escape')
  if (!(await open.evaluate((el) => el === document.activeElement))) throw new Error('Esc did not return focus to the Display button')
  await page.reload(); await page.waitForSelector('#main h1')
  st = await state()
  if (!st.cls.includes('theme-sepia') || st.size !== '20px') throw new Error(`choices not kept after reload: ${JSON.stringify(st)}`)
  // A phone held sideways: the panel must fit the screen and scroll inside, so Text size stays reachable (Codex P1, #33).
  await page.setViewportSize({ width: 844, height: 390 })
  await open.click()
  const box = await menu.boundingBox()
  if (!box || box.y + box.height > 391) throw new Error(`the Display panel runs off a 390 px-tall screen (bottom at ${box && Math.round(box.y + box.height)} px)`)
  await menu.getByText('Standard', { exact: true }).click()
  if ((await state()).size !== '16px') throw new Error('Text size could not be reached on a short screen')
  await menu.getByText('Larger', { exact: true }).click()
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 390, height: 844 })
  for (const r of ['', 'c/quality.cpk', 'certifications', 'jobs', 'studio/plc', 'formulas/oee']) {
    await page.goto(`${BASE}?large=${r.length}#/${r}`); await page.waitForSelector('h1'); await page.waitForTimeout(300)
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (wide > 1) throw new Error(`/${r} scrolls sideways by ${wide}px on a phone with larger text`)
  }
  await page.close()
} catch (e) { failures++; console.log(`✗ display settings: ${e.message}`) }
// Owner request (2026-12-01): the Wikipedia card in "Live from the web" was a few lines next to long AI answers. It now
// shows the article's lead (up to ~1,500 characters) and its main sections. Wikipedia is served SYNTHETIC text here.
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' })
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
  const lead = ['Synthetic lead one. It has two sentences.', 'Synthetic lead two, a little longer, so the card has several paragraphs.', 'Synthetic lead three.'].join('\n\n') + '\n\n== History ==\n' + 'Synthetic body text. '.repeat(120)
  await page.route(/en\.wikipedia\.org\/api\/rest_v1\/page\/summary/, (r) => r.fulfill({ json: { type: 'standard', title: 'Synthetic article', extract: 'One-line summary.', content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Synthetic' } } } }))
  await page.route(/en\.wikipedia\.org\/w\/api\.php.*prop=extracts/, (r) => r.fulfill({ json: { query: { pages: [{ extract: lead }] } } }))
  await page.route(/en\.wikipedia\.org\/w\/api\.php.*action=parse/, (r) => r.fulfill({ json: { parse: { sections: [{ line: 'History', anchor: 'History', toclevel: 1 }, { line: 'References', anchor: 'References', toclevel: 1 }] } } }))
  await page.goto(`${BASE}?wiki=1#/c/lean.takt-time`)
  const card = page.locator('#live')
  await card.getByText('In the full article').waitFor({ timeout: 6000 })
  const paras = await card.locator('p').filter({ hasText: /^Synthetic/ }).count()
  if (paras < 4) throw new Error(`the Wikipedia card shows ${paras} paragraphs, expected the lead and the start of the body`)
  if (!(await card.getByRole('link', { name: 'Continue reading on Wikipedia ↗' }).isVisible())) throw new Error('a cut article does not offer "Continue reading"')
  if (await card.getByRole('link', { name: 'References' }).count()) throw new Error('reference lists should not be offered as sections')
  const len = await card.evaluate((el) => [...el.querySelectorAll('p')].filter((p) => p.textContent.startsWith('Synthetic')).reduce((n, p) => n + p.textContent.length, 0))
  if (len > 1600) throw new Error(`the Wikipedia card is ${len} characters, over its 1,500 budget`)
  await page.addScriptTag({ content: axe })
  const v = await page.evaluate(async () => (await window.axe.run(document.getElementById('live'), { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
  if (v.length) throw new Error('Wikipedia card accessibility: ' + v.join(', '))
  await page.close()
} catch (e) { failures++; console.log(`✗ Wikipedia card: ${e.message}`) }

// Owner request (2026-12-05): the engineering economics toolkit. The route sweep only sees its first tab, so open
// every tab in both themes, check a known answer on each, and scan it with axe; a phone-width pass checks overflow.
for (const dark of [false, true]) {
  try {
    const page = await browser.newPage({ viewport: dark ? { width: 390, height: 844 } : { width: 1366, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
    await page.addInitScript((t) => {
      try { const k = 'ie-launchpads-v2'; const s = JSON.parse(localStorage.getItem(k) || '{"state":{}}'); s.state.settings = { ...(s.state.settings || {}), theme: t }; localStorage.setItem(k, JSON.stringify(s)) } catch { /* first run */ }
    }, dark ? 'dark' : 'light')
    await page.goto(`${BASE}#/lab/engecon-toolkit`)
    const expect = { 'Interest factors': '$2,505', Depreciation: '$40,000', 'IRR by interpolation': 'Exact IRR', 'Economic life': 'Economic service life' }
    for (const [tab, text] of Object.entries(expect)) {
      await page.getByRole('button', { name: tab, exact: true }).click()
      await page.getByText(text).first().waitFor({ timeout: 4000 })
      await page.addScriptTag({ content: axe })
      const v = await page.evaluate(async () => (await window.axe.run(document.querySelector('main') || document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
      if (v.length) throw new Error(`${tab}: ${v.join(', ')}`)
      const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
      if (wide) throw new Error(`${tab}: the page scrolls sideways`)
    }
    if (errors.length) throw new Error(errors.join('; '))
    await page.close()
  } catch (e) { failures++; console.log(`✗ Economics toolkit (${dark ? 'dark, phone' : 'light, desktop'}): ${e.message}`) }
}
// Owner request (2026-12-05): the engineering economics problem set. Check that an empty answer is refused with a
// message, a right answer is marked correct, the solution opens, and the page passes axe in both themes.
for (const theme of ['light', 'dark']) {
  try {
    const page = await browser.newPage({ viewport: theme === 'dark' ? { width: 390, height: 844 } : { width: 1366, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
    await page.addInitScript((t) => {
      try { const k = 'ie-launchpads-v2'; const s = JSON.parse(localStorage.getItem(k) || '{"state":{}}'); s.state.settings = { ...(s.state.settings || {}), theme: t }; localStorage.setItem(k, JSON.stringify(s)) } catch { /* first run */ }
    }, theme)
    await page.goto(`${BASE}#/problems/engecon?concept=engecon.npv`)
    const card = page.locator('li#project-npv')
    await card.waitFor({ timeout: 6000 })
    await card.getByRole('button', { name: 'Check' }).click()
    await card.getByText('Enter a number').waitFor({ timeout: 2000 })
    await card.getByLabel(/Your answer/).fill('$9,979')
    await card.getByRole('button', { name: 'Check' }).click()
    await card.getByText('Correct.').waitFor({ timeout: 2000 })
    await card.getByRole('button', { name: 'Show solution' }).click()
    await card.getByText('Answer:').waitFor({ timeout: 2000 })
    await page.addScriptTag({ content: axe })
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (v.length) throw new Error(v.join(', '))
    if (errors.length) throw new Error(errors.join('; '))
    await page.close()
  } catch (e) { failures++; console.log(`✗ Problem set (${theme}): ${e.message}`) }
}
// Owner request (2026-12-09): "Walk through a factory" on the Manufacturing page. The landing teaser opens it;
// stations switch with buttons and Next/Back, the station is kept in the address, and it passes axe on a phone.
for (const theme of ['light', 'dark']) {
  try {
    const page = await browser.newPage({ viewport: theme === 'dark' ? { width: 390, height: 844 } : { width: 1366, height: 900 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort())
    await page.addInitScript((t) => {
      try { const k = 'ie-launchpads-v2'; const s = JSON.parse(localStorage.getItem(k) || '{"state":{}}'); s.state.settings = { ...(s.state.settings || {}), theme: t }; localStorage.setItem(k, JSON.stringify(s)) } catch { /* first run */ }
    }, theme)
    await page.goto(`${BASE}#/`)
    await page.getByRole('link', { name: /Walk through a factory/ }).click()
    await page.waitForURL(/#\/d\/manufacturing\?station=receiving$/)
    const walk = page.locator('#factory-walk')
    await walk.getByRole('heading', { name: 'Receiving', level: 3 }).waitFor({ timeout: 4000 })
    await walk.getByRole('button', { name: 'Station 3: Assembly' }).click()
    await walk.getByRole('heading', { name: 'Assembly', level: 3 }).waitFor({ timeout: 2000 })
    await walk.getByRole('link', { name: 'Takt time' }).waitFor({ timeout: 2000 })
    await walk.getByRole('button', { name: 'Next: Inspection' }).click()
    await page.waitForURL(/station=inspection$/)
    await walk.getByRole('link', { name: 'Control chart simulator' }).waitFor({ timeout: 2000 })
    if (theme === 'dark' && await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) throw new Error('the Manufacturing page scrolls sideways on a phone')
    await page.addScriptTag({ content: axe })
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] })).violations.map((x) => `${x.id} ${x.nodes[0]?.target}`))
    if (v.length) throw new Error(v.join(', '))
    if (errors.length) throw new Error(errors.join('; '))
    await page.close()
  } catch (e) { failures++; console.log(`✗ Factory walk (${theme}): ${e.message}`) }
}
await browser.close()
console.log(failures ? `\n${failures} problem(s) across ${routes.length} routes × 2 themes` : `✓ ${routes.length} routes × 2 themes, plus ${SAMPLE.length} sample pages × 3 more themes: no script errors, no axe WCAG 2.2 AA violations`)
process.exit(failures ? 1 : 0)
