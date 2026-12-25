# Changelog

## Unreleased — branch `v3/ecocalc-links` (2026-12-24)

### Added
- **EcoCalc Studio links** (owner request). EcoCalc is Zubayer's separate engineering economics workspace (repo `zubayer/ecocalc`, live at https://ecocalc-jkqo.vercel.app). IE Launchpad links out to it in a new tab; nothing from that repo is copied or changed.
  - 26 engineering economics topics get a "Full calculator" card at the top of Learn more, deep-linked to the matching EcoCalc tool (for example IRR → `/calculators/investment-irr`, MACRS → `/tax`). All 8 Applied-level topics are covered. Topics with no real match (sunk cost, cost estimation, cost indexes, marginal cost) have no card.
  - Topics with a built-in simulator also get a one-line link under it.
  - Both engineering economics labs (Cash flow, NPV and IRR; Engineering economics toolkit) end with "Go further in EcoCalc Studio": six workspaces plus a link to the home page. A chip in the page header jumps there.
- `src/content/ecocalc.ts` holds the URL, EcoCalc's routes and calculator IDs (read from its repo on 2026-12-24), and the topic-to-tool map.

### Tests
- Unit: every mapped topic exists in engineering economics; every link uses a real EcoCalc route or calculator ID; every Applied/Advanced topic is mapped.
- Audit: the IRR card and simulator line link to the right URL with `target="_blank"` and `rel="noopener"`; no card on a non-economics topic; the toolkit section has 7 EcoCalc links, the chip jumps to it, and axe passes.

## Unreleased — branch `v3/topic-contents-strip` (2026-12-10)

### Changed
- **Contents strip on topic pages** (owner decision, option A). Below laptop width, the subject link, Learning mode box and section tabs above the lesson are replaced by one thin strip that stays under the top bar:
  - "1 of 16 · Keyword ▾", the current mode on the right, and a progress line in the subject's colour;
  - tapping it opens the learning-mode picker and all sections in two columns; picking a section jumps there and closes the list (Escape or a tap outside also closes it).
  The list floats over the page, so opening and closing it never moves the content. Laptops keep the left sidebar.
- **Edge-to-edge reading on phones** (owner decision). The lesson's outer card is gone below 640 px, the Topic studio is the only card left, and the "1 Keyword" heading above the title is kept for screen readers only. The subject name now sits just above the title.
- On a 402 × 874 phone the title is now 84 px under the top bar (about 330 px before).
- The top bar publishes its height as `--topbar-h`, so sticky strips line up at any text size.

### Fixed
- Codex review on #45: the contents list now closes when keyboard focus leaves it (P1), so focus can't land on links hidden under it; and the progress line is capped at 100% when a shorter mode follows a longer one (P2), which had made the page scroll sideways.
- Source links in the Topic studio's "Explore sources" are now at least 24 px tall (WCAG 2.2 target size).

### Tests
- Audit on Takt time: the strip sits flush under the top bar; the title is within 120 px of it; on a 390 × 667 phone the open list fits the screen and passes axe; "The math" lands under the strip; Escape closes and returns focus; laptops show the sidebar, not the strip.

## Unreleased — branch `v3/topic-header-compact` (2026-12-10)

### Changed
- **Compact topic header** (owner decision, option B). The pile of chips under a topic's title is now three short lines of text:
  - review status (still a link to Sources and review), level, subject, and your own status once you've started;
  - "Also called …";
  - "Needed for 5 IE roles · See roles and jobs" (the role names are in the tooltip and in full in the Jobs section).
- **Topic actions in one row.** The six buttons are now equal pills. On phones they sit in one row that swipes sideways, with Add to review deck and Simulate it first; wider screens show them all in one row. Bookmark now reports its on/off state to screen readers.
- On phones the studio heading reads "Topic studio".
- On a 402 px phone the distance from the title to the bottom of the actions dropped from about 470 px to 193 px.

### Tests
- Audit at 390 px on Takt time: the actions stay in one row, the page doesn't scroll sideways, and the title-to-actions distance is under 340 px.

## Unreleased — branch `v3/phone-topbar` (2026-12-10)

### Changed
- **Phone top bar** (owner decision, option A "Slim bar"). Below 640 px the bar is now: a Home icon on the left, one wide rounded search pill ("Search takt, Cpk, FMEA…"), and Menu on the right. Home is one tap from any page; before, it took Menu → Home.
- **Display (theme and text size) moves into the menu on phones.** In the drawer it is a full-width "Display: theme and text size" button, and its panel opens inside the drawer. Tablets and laptops keep Display in the top bar.
- **Shorter landing hero on phones.** Smaller headline and subtitle, tighter padding, and the hero's own search button is gone (the top-bar pill is the one search). Popular topics sit in one row that scrolls sideways. On a 390 × 844 phone the hero now ends at about a third of the screen (283 px, was about 600 px).
- Laptops look the same as before.

### Fixed
- "Open IE jobs" jumps to the list without smooth scrolling when the device asks for reduced motion. This was written for #42 but missed that merge.

### Tests
- Audit at 390 px: Home and search are in the top bar and Display is not; the hero is under 45% of the screen; Display opens from the menu inside the screen; axe finds no WCAG 2.2 AA issues with the menu and Display panel open. The landing search check now uses the top-bar search.

## Unreleased — branch `v3/landing-career-jobs` (2026-12-09)

### Changed
- **Career box on the landing page** (owner request). A separate box, in the Career subject's colour, with everything in the menu's Career section: IE subway map, Role paths, Interview prep, Open IE roles and Certifications, plus the Professional practice subject.
- **Open IE roles at the foot of the landing page.** This is the full job list:
  - role filters with counts;
  - search by title, company, city or state (the same "Lubbock", "tex" → TX matching);
  - ← Previous, page numbers and Next →.

  It loads its data only when you scroll near it, so the top of the page stays fast.
- **Job seeker tab:** the small jobs panel from #41 is replaced by an "Open IE jobs" tile that jumps down to the full list, so the page has one job search, not two. This also retires the panel whose date label Codex flagged on #41; the full list already says "updated" for postings dated by their last update.

## Unreleased — branch `v3/landing-jobs` (2026-12-09)

### Added
- **IE jobs this week, inside the landing page's Job seeker tab** (owner request: bring back the job features he built earlier). It has three parts:
  - A search box (title, city or state, with the same "Lubbock", "tex", "NY" matching) that opens the Jobs page with the search filled in.
  - Role chips with this week's counts, each opening the Jobs page filtered to that role.
  - The three newest postings and a "See all N open roles" link. The full list keeps its filters, sorting and pages.
  - The "Open IE jobs" tile becomes "Career subject", since the panel now does that job.
- **Explore menu:** a "Jobs and career" line with Open IE jobs, Role paths and Interview prep.

### Fixed
- **Jobs now show on the Netlify site too.** Only the GitHub Pages deploy collects jobs (with the USAJOBS key kept as a GitHub secret), so Netlify was showing the empty placeholder files. When a host's job file is empty, the app now reads the published weekly file from GitHub Pages. No key is needed on Netlify.

## Unreleased — branch `v3/factory-walk` (2026-12-09)

### Added
- **Walk through a factory** on the Manufacturing page (owner request). An illustrative plant is shown as five stations in the order a part travels: Receiving, Machining, Assembly, Inspection, Shipping. Each station gives:
  - what happens there;
  - the question an industrial engineer asks there;
  - four or five "ideas at work" linked to existing lessons (for example takt time, OEE, Cpk, order picking);
  - a simulator to try.
- Next/Back buttons move along the line. The chosen station is kept in the address (`/d/manufacturing?station=assembly`), so it can be linked directly. An "Across the whole plant" strip covers BOM, MRP, Theory of Constraints and WIP, with the visual factory to try.
- The landing page's feature card now opens the walkthrough ("New in Manufacturing: Walk through a factory").

## Unreleased — branch `v3/landing-explore` (2026-12-09)

### Changed
- **New landing page** (owner request: one simple, categorical front door for every IE learner, from first-year student to working engineer, with no tracking or counts):
  - A short headline, a search button that opens the top-bar search, and six popular lessons as chips.
  - **"I’m a…"** switch: *Student* (look up a term, course map, problem sets, formula library), *Job seeker* (role paths, interview prep, open IE jobs, certifications) and *Working engineer* (simulators, economics toolkit, shop-floor cases, tools and software). The choice isn’t saved.
  - **"Explore by branch"**: all 22 subjects grouped into six branches (Core IE, Analytics, Manufacturing, Management, People and places, Career), each with an icon and a short hint.
  - One feature card at the foot: the visual factory.
- **Removed from the landing page:** the welcome-back panel (progress ring, streak, lessons opened), the 512/15/37 count cards, the sample lesson cards, the domain, feature, role and lab sections, and the jobs card. Progress, plans and role paths are still in the menu.
- The weekly **IE jobs card** now sits at the top of the **Jobs** page.
- **"Explore"** button in the top bar (laptop width and wider): every subject by branch, one click from any page. Its panel stays inside the screen at every width (Codex review).
- The top search no longer shows the lesson count. The first menu item is renamed from Today to Home.

### Fixed
- Escape now closes the search right after it opens; before, it only worked once the cursor had reached the search box.

## Unreleased — branch `v3/engecon-lessons` (2026-12-05)

### Added
- **Nine engineering economics lessons** for topics that had no page of their own (owner request, following PR #37). Each has a worked example checked in code, common mistakes, an interview question with a hint and rubric, and a cited open source:
  - Arithmetic and geometric gradients
  - Capitalized cost
  - Unequal lives: common multiple and study period
  - Cost indexes and power-sizing
  - Economic service life
  - MIRR (modified internal rate of return)
  - Life-cycle cost
  - Marginal and average cost
  - Capital budgeting with a limited budget
- The curriculum map now links Capitalized cost, Marginal cost, Life-cycle costing and Capital investment decisions to these lessons (they had none).
- **Engineering economics problem set** (`/problems/engecon`): 30 original problems in eight chapters, in the order a semester course usually runs. Type an answer and press Check (it accepts "$9,979" or "12.4%"; within 1% counts), or open the step-by-step solution. Checked answers are saved as calculation evidence for the lesson. Filter by chapter; each lesson with problems links to its own.
  - Reachable from the menu (Practice → Eng Econ problems), the Engineering Economics domain page and the lesson pages.
- Six open sources added to the registry: *Engineering Economics: A Canadian Text* (University of Saskatchewan, CC BY 4.0), Carnegie Mellon's *Project Management for Construction* chapter 5, and four OpenStax sections (perpetuities; PI, discounted payback and MIRR; choosing between projects; short-run costs).

## Unreleased — branch `v3/engecon-toolkit` (2026-12-05)

### Added
- **Engineering economics toolkit** (`/lab/engecon-toolkit`), a new lab with four tools. Owner request: add the hands-on tools that verdict.wiki's engineering economics course has; everything here is written from scratch.
  - **Interest factors:** convert P, F, A, a gradient G or a geometric series A₁ into an equivalent P, F or A. It shows the factor chain, e.g. (A/P, 8%, 5); a cash-flow diagram of the known series and its equivalent; and all eight factors at the chosen i and n, like one row of an interest table.
  - **Depreciation:** straight-line, sum-of-years'-digits, double declining balance (with an optional switch to straight-line) and MACRS, side by side. It shows book value over time, a year-by-year schedule with the tax saving, and the present worth of each method's tax savings at the MARR. MACRS rates come from IRS Publication 946 (2025), Table A-1.
  - **IRR by interpolation:** the exam method. Pick two trial rates, see NPW at each, the interpolation worked out, the error against the exact IRR, and the NPW curve with the straight line between the trial points. It offers the 1% bracket, warns when the trial rates don't straddle zero, and warns when the cash flows change sign more than once (possible multiple IRRs). When the trial rates bracket a root, the exact IRR it compares against is solved inside that bracket, so the error refers to the same root.
  - **Economic life:** equivalent annual cost for each number of years kept, split into capital recovery and operating cost, with the economic service life marked. A defender-versus-challenger check compares the cost of keeping the old machine one more year with the new machine's lowest annual cost.
- IRS Publication 946 added to the source registry.
- The Time value of money, Simple vs compound interest, After-tax cash flow and Annual worth lessons now link to the toolkit.

## Unreleased — branch `v3/wiki-longer` (2026-12-01)

### Changed
- **"What Wikipedia says" in Live from the web** used to show a few lines, much shorter than the AI cards beside it (owner request).
  - It now shows the article's lead paragraphs, up to about 1,500 characters, cut at the end of a sentence.
  - When the lead is short, it continues into the start of the article body, with section headings.
  - Formula markup is removed.
  - Underneath: "Continue reading on Wikipedia" when text was left out, and **In the full article**, a row of links to the article's main sections (reference lists skipped).
  - The short summary still shows at once, and the longer text replaces it a moment later.
  - Two extra keyless Wikipedia requests per lesson, cached for the browser tab.

## Unreleased — branch `v3/menu-toggle` (2026-12-01)

### Changed
- **Side menu** (owner request: the menu stayed fixed open, and the Menu button should give the page the full width):
  - The top-bar **Menu** button (or M) is always there on a computer. It docks the menu beside the page, and a second press hides it so the page takes the full width. The page slides over smoothly.
  - Inside the menu, the Pin/Unpin button is now **Hide** / **Keep open**.
  - When the menu is hidden, resting the pointer at the left edge still slides it in over the page. It now also slides away when the pointer moves past it, even if the pointer never entered the menu.
  - Below 1024 px the menu is a drawer, as before.

## Unreleased — branch `v3/display-themes` (2026-11-28)

### Added
- **Display menu** in the top bar (half-filled circle icon, "Display"), also on the Settings page. Owner request: more colour choices with the best contrast and standard combinations.
  - **Colour themes**, each shown with a small preview:
    - Match device
    - Day
    - Night
    - **Paper**: a warm, low-glare page for long reading
    - **High contrast**: black on white, with stronger borders and focus rings
    - **High contrast dark**: white on black, with bright accents
  - **Text size**: Standard, Large (112.5%) or Larger (125%). Type, spacing and controls all scale together.
  - Your choices are saved in this browser, and the browser bar colour on phones follows the theme.

### Changed
- The menu's old "Theme: …" cycling button is replaced by the Display menu.
- The Display panel fits short screens (a phone held sideways) and scrolls inside, so Text size stays reachable (Codex P1 on PR #33).
- The saved-progress format moves to version 4. It adds `textSize`, and an unknown theme falls back to Match device. Existing progress is kept (tested).

## Unreleased — branch `v3/jobs-latest-pager` (2026-11-28)

### Changed
- **Latest postings show 18 a page instead of 6** (owner request). Each posting is a compact two-line box: the title, then company, place, age and source. A title that doesn't fit is cut, and the full title shows on hover.
- **Paging inside the card:** ‹ page numbers › walks through every open role, newest first. The full list loads in the background, and the first page shows at once.
- **More jobs button:** opens the filter-and-search list.
- **Layout:** two columns of postings on laptops and three on wide screens. Phones show 6 a page.
- **Trend note:** the "trend next week" text on each role is replaced by one note under "Open roles by type".

## Unreleased — branch `v3/jobs-card-polish` (2026-11-27)

### Changed
- **IE jobs card layout** (owner request: wasted space on the right, columns too close, readability):
  - Roles sit in their own panel with larger labels and counts, taller bars, and a footer showing the total open roles and the "Show all open roles" button.
  - A divider and wider gap separate the roles from the latest postings.
  - Latest postings are cards, two per row on wider screens, with title, company, place, age and a source tag.
  - "United States" is dropped from places, since every role is in the US.
  - On phones, the card shows 4 postings and hides "trend next week" (screen readers still hear the trend).

### Fixed
- **A state named inside a city or a longer state no longer adds the wrong state** (Codex review on PR #30). Each place now resolves to one state:
  - "Kansas City, MO" is Missouri, not Kansas.
  - "Charleston, West Virginia" is not Virginia.
  - "Washington, DC" is not Washington State.
- The collector's by-state log uses the same rule.

## Unreleased — branch `v3/jobs-place-search` (2026-11-27)

### Fixed
- **Job search finds states however you type them.** "Texas", "tex", "te" and "TX" all find roles listed as "Austin, TX" or "Austin, Texas", and "new y" finds New York, for all 50 states, DC and Puerto Rico. Each typed word must start a word in the title, company or place, so a fragment from the middle of a word no longer matches (owner request).
- The empty result suggests searching by state, since a city may have no roles in this week's sources.

### Added
- The collector's log lists roles by state and the Texas locations.

## Unreleased — branch `v3/jobs-browser` (2026-11-27)

### Changed
- **Landing page:** "IE jobs this week" now sits where "How every lesson works" was; that section is removed.

### Added
- **Full job list:**
  - Select a role on the jobs card to see its open roles, or "Show all open roles" to see every one. The list opens in a pop-up with role filters, search, and page numbers with Previous and Next.
  - "Open this list in a new tab" goes to the new **Open IE roles** page (`/jobs`, also in the menu under Career). Role, page and search are kept in the address.
- The collector also publishes every open role (`data/jobs-all.json`), loaded only when the list is opened.

### Fixed
- Sources that aren't set up (Adzuna) no longer show as "Not included this week".

## Unreleased — branch `v3/jobs-pulse` (2026-11-27)

### Added
- **IE jobs this week** card on the landing page and Certifications:
  - this week's count for five role families (Industrial, Quality, Continuous Improvement / Lean, Manufacturing / Process, Production / Supply Planner), with the change from last week once two weeks exist
  - the latest postings, each linked to the original ad with its source
  - sources: employer careers pages (Greenhouse, Lever) and USAJOBS; Adzuna is supported but off (its free tier is 25 test calls)
- `scripts/fetch-jobs.mjs` collects the postings on GitHub every Monday and on each deploy; keys stay in GitHub secrets. Setup: `docs/JOBS-FEED.md`.

## Unreleased — branch `v3/certifications` (2026-11-27)

### Added
- **Certifications** (`/certifications`, in the menu under Career and on the landing page):
  - six certifications mapped heading by heading to lessons: IISE Lean Green Belt, IISE Six Sigma Green Belt, ASQ CSSGB, ASQ CQE, NCEES FE Industrial and Systems, ASCM CPIM
  - for each: eligibility (and whether a student can sit it), exam format, official syllabus headings with weights, the lessons that teach each heading with your progress dots, gaps marked "Not taught here yet", and a "Start here" list
  - every fact links to its source and says when it was read; fees are left to the official pages
  - **Which certification next?**: pick the jobs you're aiming for, your experience and what you hold; the guide ranks by can-sit-now, then how many of 16 real postings name it, then coverage
  - what 16 job postings (read 2026-11-27) asked for, with links and a note on the sample's bias
  - seven more certifications to know (PE, CSSYB, CSSBB, CRE, CMfgT, CMfgE, Lean Bronze/Silver/Gold)
- Lesson pages show which certification syllabi include them, linked.

### Changed
- The landing page's "IE career map" tile is now "Certifications"; the subway map is still in the menu.
- The old free-text "Shows up in" line on lessons is replaced by the linked badges.

## Unreleased — branch `v3/register-and-dst-fix` (2026-11-26)

### Fixed
- The “Last 7 days” row on the landing page counts calendar days, so a daylight-saving change can no longer show one date twice and skip another (Codex review on PR #24). Test pinned to New York time on 1 November 2026.

### Docs
- `docs/IMPLEMENTATION-STATUS.md` now records PRs #18–#24 with their evidence, and marks the old quick preview as replaced. The register had fallen behind the changelog.

## Unreleased — branch `v3/plc-bottle-filler` (2026-11-27)

### Added
- **Machine lab: bottle filler** in the PLC studio (`/studio/plc/lab/bottle-filler`). It is Zubayer's PLC Ladder Lab ([github.com/zubayer/PLCLadderLogic](https://github.com/zubayer/PLCLadderLogic), built for IE 5355 at Texas Tech), embedded with credit and a full-screen link. Next to it:
  - a table matching the lab's Siemens S7 addresses to the studio's Logix tags
  - the lab's Auto cycle program running on the studio engine, with its scenario table
- **Sequences lesson:** a new worked example, “A bottle filler with one latch and one timer”, tested scan by scan, and a new common mistake, “Full as a plain coil: the bottle never leaves”.
- The browser audit checks the embedded lab on its own, wide and phone-sized, and loads it inside the studio page.

### Changed (embedded copy only)
- Accessibility fixes, listed at the top of `public/labs/plc-bottle-filler/index.html`:
  - step-button contrast
  - interactive drawings marked as groups
  - a readable scale on phones, with scrolling instead of shrinking
  - a relative favicon path
  - keyboard focus kept on a ladder symbol across redraws (the original lost it every ~0.1 s while the timer ran), so keyboard users can open the symbol inspector

## Unreleased — branch `v3/landing-v2` (2026-11-26)

### Changed
- **Landing page, second pass** (owner request, with ideas taken from the owner's reference image):
  - **Four topic cards** replace the single Takt time preview: Takt time, Cp / Cpk, NPV and PLC ladder logic. Each shows a formula or a small picture and its lesson's own worked result. `src/content/landing.test.ts` fails if a lesson's answer stops matching the card.
  - **Your progress** panel for returning learners, built only from saved data: lessons opened out of 503, recently started lessons, the last 7 days of activity, streak, due cards and the next step. No badges, because the app has no badge system.
  - **How every lesson works**: the four steps with icons and one sentence each.
  - **Explore core IE domains**: 12 domain cards with icon, description and lesson count, plus "All 22 domains".
  - **Tools and skills for the real job**: Topic Intelligence Studio, Advanced comparison, Equation Explorer, Engineering dictionary, Interview prep, Shop-floor cases (labelled illustrative), Tools & software, IE career map.
  - Role cards and the studio row stay.
- **Footer link columns** on every page, generated from the menu so the two can't drift apart.
- Phones get compact versions: two topic cards per row, step names only, 6 domain cards, short feature tiles.

### Not taken from the reference
- Invented figures (e.g. "NPV = $125,430", "68%, 34 of 50 topics"), the "Academically credible" claim, badges without a badge system, and stock 3D artwork.

## Unreleased — branch `v3/landing-three-doors` (2026-11-26)

### Changed
- **New landing page** (owner choice, "Option A — three doors"). Top to bottom:
  - **What brings you here today?** Three cards: look up a term (opens the top-bar search), train for a job (role paths), practise hands-on (the lab).
  - **A lesson, tried right here:** the real Takt time lesson in four tabs (plain meaning, the math with its worked example, on the job, interview with a model answer), plus links to the full lesson and its lab.
  - **Every lesson follows the same four moves:** Understand, Calculate, Apply, Prove it, with the lesson sections under each.
  - **Where do you want to work?** Six role cards with lesson count, main domains and the first lesson; your own path, if chosen, comes first.
  - **Practise with the tools engineers use:** control chart simulator and the SQL, PLC and CAD studios.
  - **All 22 domains** as chips with lesson counts.
- **Returning learners** get one "Welcome back" bar with the next suggested step; due cards and streak show only when above zero. First-time visitors never see zero counters.
- **One search box:** the hero search is gone; the top bar holds the search, and "Search terms" opens it.
- The "Do next" planner and the focus timer moved from the home page to **Daily plan** ("Today's session").
- The browser audit checks the landing page: three doors, no second search box, no welcome bar for first-time visitors, and "Search terms" opens search.

## Unreleased — branch `v3/wider-lesson-layout` (2026-11-26)

### Changed
- **Pages use the full screen width** (owner request). The 1,600 px cap left an empty strip on wider screens; pages now grow up to 2,560 px and centre beyond that.
- **The lesson's section list is wider** (13rem → 15.5rem, 17rem on extra-wide screens) with slightly larger, roomier links.
- The slide-in site menu is wider too (16rem → 18rem).

## Unreleased — branch `v3/auto-hide-nav` (2026-11-26)

### Changed
- **The menu hides on computers, so lessons get the full width** (owner request). It slides in from the left when:
  - the pointer rests at the left edge for a quarter second (passing over the edge doesn't open it)
  - you press the **Menu** button
  - you press the **M** key
  It slides away when the pointer leaves, or on Escape, a click outside, or opening a page.
- **Pin** in the menu keeps it docked open on every page; **Unpin** hides it again. The choice is saved with your settings.
- **Search is always in the top bar**, on every page and screen size, wider than before; `/` and Ctrl/Cmd+K still open it.
- Phones and tablets keep the Menu button; there is no hover zone on touch screens.
- While hidden, the menu's links can't be reached by Tab (inert), and opening it from the keyboard moves focus into it and back to Menu on close.
- The page scrolls focused items clear of the sticky top bar.
- While the menu is open over the page, the page behind it is inert, so Tab can't reach controls the menu covers; if focus leaves the menu anyway (hover-opened menu, skip link), the menu closes. The audit tabs through the whole open menu to check this.
- Saved progress moves to version 3 with a migration (`migrateSave`, tested in `src/lib/store.test.ts`): older saves keep every field and start with the menu unpinned.
- The browser audit checks that the menu starts hidden on desktop, that M and Escape work, that the open menu passes axe, and that the search bar is visible. The comparison-studio check now runs axe with the page scrolled to the top, so a button passing under the sticky bar mid-scroll isn't reported as obscured.

## Unreleased — branch `v3/live-first` (2026-11-26)

### Changed
- **“Live from the web” is now section 2 of every lesson, and “Quick preview” is gone** (owner request). The full section (Wikipedia, the AI cards, Google and AI-search links, related articles, practitioner Q&A and research) sits right after the keyword in the default view and in the Quick learn, Absolute beginner and Research modes, which used to show the preview. Other modes keep their own section lists.
- The Wikipedia summary and AI answers are fetched once and shown once, instead of twice (preview and live section).
- The browser audit fails if a lesson’s sections don’t start with the keyword and then “Live from the web”, or if the Quick preview comes back.

## Unreleased — branch `v3/multi-ai` (2026-11-26)

### Added
- **AI explanations side by side.** The quick preview and “Live from the web” show one card per free AI source, next to Wikipedia, loading without a click:
  - Pollinations, GPT-class model (`model=openai`).
  - Chrome’s built-in AI (Gemini Nano) on desktops whose Chrome supports it. It runs on the learner’s computer and sends nothing anywhere. Chrome allows its one-time model download only after a click, so that card shows one button the first time; after that it fills in by itself. Where Chrome’s model isn’t supported the card doesn’t appear.
- One Pollinations card only: all its models share one limit of about one request every 15 seconds per visitor, so a second Pollinations card would always wait.
- Every card asks the same question, names its source and model, and keeps the “AI-generated, can be wrong” note. Links to ask Perplexity, ChatGPT or Claude the same question sit under the cards.
- Pollinations requests are queued 15 seconds apart, and a queued request is skipped if its lesson has been left, so clicking through lessons quickly can’t delay the one on screen. Answers are cached for the browser tab and shared by the preview and live sections.

## Unreleased — branch `v3/auto-preview` (2026-11-26)

### Changed
- **Quick preview and live sources load by themselves again.** Opening a lesson now shows Wikipedia’s summary and the free AI explanation straight away, and the “Live from the web” section fills in without a click (owner request; this reverses the click-to-load step added in PR #9). Only the public topic name is sent to Wikipedia and the AI service, and each panel still says where its text came from. The AI card retries once by itself after 15 seconds when the free service is busy.
- The Wikipedia card no longer stretches to the AI card’s height.
- The browser audit fails if a lesson’s preview asks for a click again.

## Proposed — Inline Terminology & Advanced Comparison Studio

- Context-aware dictionary previews for known acronyms/index notation in linked lesson prose, keyboard/tap access, multiple meanings and lesson/source links. Existing glossary retained.
- On-demand Equation X-Ray symbol selector using authored dictionary data, including available units and references.
- Shareable custom 2–4 concept comparisons, seven curated families, four focus modes, three independently tested shared numerical labs and original family interview challenges.
- Added integrity, numerical and mobile interaction checks. Full CI and visual review pending.

## Unreleased — branch `v3/content-split` (2026-11-26)

### Changed
- **The first visit downloads half as much JavaScript**: 496 → 262 KB gzipped (1,476 → 818 KB raw, measured against main after PR #14). The app now ships a light lesson index (term, one-liner, domain, links, formula) and loads each domain’s full lessons (definitions, examples, interview questions, mistakes, sources) the first time a page needs them. Opening a statistics lesson downloads statistics, not all 22 domains. The interview bank, practice quiz and formula library load every domain, since they draw on the whole course.
- KaTeX, the formula renderer (about 70 KB gzipped), now loads with the first formula on a page; the formula’s TeX source shows for that moment.
- Lesson pages show the term and one-liner straight away with a loading status; if a domain fails to load (for example offline before it was ever opened) the page says so and offers a reload, which keeps all saved progress.
- Search no longer matches words that appear only deep in a lesson’s formal definition; it still searches terms, aliases, full names, one-liners and subtopics.

### Unchanged
- Lesson ids, routes, saved progress, learning modes, labs, studios and deployment. Authors keep editing the same lesson files and run `npm run docs` afterwards to regenerate the index.

### Verified
- `src/content/split.test.ts`: the generated index matches the content exactly; every domain loads the same lessons, in the same order, with identical content to the eager build; every overlay file is wired to its domain.
- Browser run: the home page loads no lesson or KaTeX chunk; an OR lesson loads only the OR chunks and KaTeX; a statistics lesson loads only statistics; interview bank, practice quiz, formula library, flashcard backs and the periodic-table detail all show full content; a blocked chunk shows the error and the reload recovers it.

## Proposed — Engineering Abbreviation Dictionary

- Add a lazy-loaded, offline dictionary indexing every existing lesson, explicit full-name metadata, 216 curated terminology and notation records, and existing lesson/Equation Explorer symbols and units.
- Search by abbreviation, meaning, context or Greek notation; filter by type/domain/topic; share URL filters, navigate between lessons and dictionary, and distinguish overloaded terms.
- Add focused NIST, NASA, CDC and NTU references, inventory generator, data integrity tests and mobile browser interaction checks. Full CI and visual review pending.

## Proposed — Comparison Studio

- Expand Confused Pairs from 17 to 51; add 68 original practice scenarios, search and domain filters, accessible distinct concept cards, expandable definitions, formulas, analogies and lesson links.
- Explain 35 additional or specialized terms and mathematical symbols; reuse existing full names on other topics and link to topic-specific comparisons.
- Add original Cp/Cpk and takt/cycle diagrams, targeted reference links, regression and mobile interaction tests. CI and visual review pending.

## Proposed — Topic Intelligence Studio integration

- Reconcile draft PR #9 with batch 4; preserve OR depth, interview rubrics, teach-back, SQL/PLC/CAD and existing learning modes.
- Add shared studio, five pilot families, on-demand external discovery and topic inventory. Correct IIS explanation. CI and visual review pending.

## Unreleased — branch `v3/topic-depth` (2026-11-26)

### Added
- **Richer interview questions everywhere.** A question can now carry a type (conceptual, numerical, analytical, scenario, troubleshooting, decision-making, as well as screening, technical, case and behavioral), a hint shown on request, the professional model answer behind a button, likely follow-up questions, and a rubric of what a strong answer covers. Ticking the rubric records `communicate` evidence for the lesson. Every question says where it comes from: an original practice question written for this site, or a reported question with its source (the schema refuses a “reported” question without a registered source). The interview bank filters by every type.
- **Teach it back** on every lesson page: explain the idea in your own words (saved on this device; optional dictation where the browser supports it, with a notice that audio may go to the browser maker’s servers), then compare with the points a good explanation covers, or with the lesson’s own definition where no checklist exists yet.
- **Read the question aloud** in interview practice, using the device’s speech voice where available.
- **Operations Research depth batch**: 21 OR lessons enriched individually (LP, feasible region, simplex, duality, shadow price, sensitivity, integer programming, MILP, big-M, branch and bound, transportation, assignment, network flow, shortest path, TSP, VRP, knapsack, Markov chains, M/M/c, newsvendor, decision trees) with objectives, why it matters, assumptions, illustrative scenarios, common mistakes, nine teach-back checklists and 27 interview questions (24 new, 3 existing ones upgraded), every one with a type, hint, follow-ups and rubric. 15 new worked examples, each with numbers a learner can check by hand.
- **Equation Explorer**: M/M/c (Erlang C) and newsvendor experiments, each with three independent reference cases.
- Sources: the Gurobi Optimizer Reference Manual, Gurobi’s MIP primer and the Google OR-Tools guides.

### Fixed
- Dollar amounts in lesson text were rendered as math when a sentence held two of them (“$600 at (20, 0); $800 …”). Inline math now needs an opening `$` that is not followed by a digit or a space, so prices stay text.

### Verified
- `src/lib/or.test.ts` recomputes every new OR number independently: LP vertex enumeration (including the dual and the shadow-price range), whole-number enumeration for the integer and transportation examples, all 24 assignments, augmenting paths plus every cut for max flow, Dijkstra, every TSP tour, every knapsack subset, the Markov chain iterated to convergence, and a separate Erlang C formula.
- Solver documentation (Gurobi, OR-Tools) was matched against the search engine’s copy of each page; the pages could not be opened in this session, so those lessons are marked source-identified or math-validated, never source-checked.

## Proposed — Deep learning and career content batch

- Enrich 16 existing topics with mental models, learning objectives, scenarios, assumptions and 32 original interview practice questions; improve selected equations and add two visual models.
- Add authoritative reference links and per-topic career-depth audit generator. Full CI and visual review pending.

## Unreleased — branch `v3/automation-studio` (2026-11-25)

### Added
- **PLC studio** (`/studio/plc`): nine lessons from the scan cycle to sequences, troubleshooting and safety: how a PLC runs, contacts and Boolean logic, NO/NC wiring versus XIC/XIO, seal-in circuits and latches, TON/TOF/RTO timers, counters and one-shots, step sequences with watchdogs, troubleshooting online, and what standard logic must not be trusted with. Each lesson has the idea, an analogy, how it works, worked examples drawn as ladder diagrams with a step-by-step scenario table, “check your model” questions, common mistakes shown wrong-vs-fixed with both scenarios, graded practice, interview questions, a playground and sources.
- **A ladder-logic engine** (`src/lib/ladder.ts`): rungs written in Allen-Bradley’s text form (`XIC(Start) [XIC(Motor), …] XIO(Stop) OTE(Motor)`, BST/NXB/BND also accepted), run scan by scan with XIC, XIO, ONS, OTE, OTL, OTU, TON, TOF, RTO, CTU, CTD, RES, MOV, ADD, SUB and six comparisons; NO/NC field wiring and cut wires; restart with prescan rules; review warnings (double coils, OTE mixed with latches, shared timers, writes to inputs, bits nothing sets).
- **Practice graded by behaviour**: a learner’s rungs run through the task’s scenario and every expected value must match, so any correct program counts. “Find where the power stops” puzzles read the online view of a stopped machine.
- **CAD studio** (`/studio/cad`): seven lessons on sketches and degrees of freedom, design intent and equations, the feature tree, assemblies and mates, drawings and projection, simulation sanity checks, and DFM/DFA. The labs compute real answers: sketch degrees of freedom from the rank of the constraint equations (under, fully or over defined, with redundant relations flagged), assembly motion from the mates’ small-motion kinematics (hinges, slides, redundant mates), SOLIDWORKS-style equations with dependency and cycle checks, feature-tree rebuild order and dependents, orthographic views projected from a 3D part in first or third angle, cantilever stress, deflection and factor of safety, and a DFA theoretical minimum part count.
- Five new labs on lesson pages (`/lab/sketch-dof`, `/lab/mate-dof`, `/lab/ortho-views`, `/lab/beam-check`, `/lab/dfa-count`), and the PLC ladder lab rebuilt on the new engine with editable programs.
- Sixteen automation lesson pages enriched (PLC, scan cycle, ladder logic, NO/NC, seal-in, timers, counters, safety circuits, SolidWorks, parametric modelling, mates, drawings, FEA, DFM, DFA) with objectives, mistakes, applications, interview questions, sources and a review status, plus “Deep dive, hands-on” links to the studios.
- Five sources: PLCopen’s IEC 61131-3 page, Rockwell’s Logix instruction pages and ControlLogix user manual, ISO 13849-1:2023, and SOLIDWORKS Help.

### Verified
- Every example, mistake, fix, practice solution and starter in both studios is run by the tests (`src/lib/plc.test.ts`, `src/lib/cad.test.ts`); engine and kernel behaviour is tested against values worked out by hand (`src/lib/ladder.test.ts`, `src/lib/cad.test.ts`).
- Rockwell, PLCopen and ISO pages were opened and matched; SOLIDWORKS help pages render with JavaScript, so their claims were matched against the search engine’s copy and those lessons are marked source-identified.

## Unreleased — branch `v3/sql-studio` (2026-11-25)

### Added
- **SQL studio** (`/studio/sql`): ten lessons from your first SELECT to window functions, data-quality checks and indexes. Each has the idea in plain words, an analogy, how it works, the syntax, worked queries with their real result tables, common mistakes shown wrong-vs-fixed with both results, graded practice, interview questions and notes on other databases.
- **SQL playground** (`/lab/sql`, and on every SQL lesson page): SQLite running in the browser on a synthetic plant database (machines, work orders, production runs, defects, downtime) with a schema panel, error hints, a 4-second stop for runaway queries, and a reset.
- Eight new lesson pages: GROUP BY and HAVING, joins, NULL, subqueries and CTEs, window functions, data-quality checks, indexes and query plans, relational data modeling. The SQL lesson itself is rewritten with objectives, mistakes, an application and three interview questions.
- Practice answers are graded by comparing result sets (column names and, unless asked, row order don’t matter) and saved as evidence.

### Verified
- The test suite runs every query in the course on the practice database and compares it with the result shown on the page; key tables are recomputed in plain JavaScript as an independent check.

## Proposed — V3 learning quality contribution

- Preserve engineering rate units in numeric grading; add scientific notation and dimensional regression checks.
- Keep Do Next estimated activities within the selected budget, with quick learning alternatives and shareable per-lesson mode links.
- Verification pending PR CI; see `docs/CHATGPT-LEARNING-QUALITY.md`.

## Unreleased — branch `v3/foundation` (2026-11-25)

### Added
- **Guided pathways** (`/paths`), starting with **Lean throughput** (`/paths/lean-throughput`): takt → bottleneck once downtime is counted → OEE → Little’s Law → Visual factory → factory mystery → delayed check. Calculation questions get new numbers on each try, accept answers with units (“1.5 min” = “90 s”), name known mistakes (“that uses the whole shift”), and save evidence by skill (recall, explain, calculate, apply). Mastery needs correct answers on two different days.
- **Equation Explorer** (`/formulas/:id`): takt, Little’s Law, OEE from shift data, Cpk, EOQ, NPV, Newton–Raphson for IRR, M/M/1 queue, two-point sensor scaling. Inputs with units and ranges, a units check, clear messages for invalid inputs, a sensitivity chart (also as a table), a predict-first question, and the same formula in a spreadsheet and in Python. Linked from the formula library and the lessons.
- **Do next** on Today: a short plan for 5, 15, 30 or 60 minutes, ranked by fixed rules (due reviews, repeated mistakes, a started pathway, your role path with prerequisites first, a lab), each with the reason. “Not now” skips an item without penalty.
- Factory mysteries save the case result as evidence.
- `docs/V3-EXECUTION-PLAN.md` (register), `docs/CONTENT-COVERAGE.md` (generated), `npm run docs`, `npm run size`, and a pull-request check workflow (tests, build, size, browser audit).

### Changed
- Saved progress moves to version 2 (adds answer history). Older saves migrate automatically and keep progress, cards and mistakes.
- Eight worked examples now machine-check the number they show (for example the newsvendor answer 542 units, not only its critical ratio).
- The formula library and its result grids no longer overflow on 360 px screens.
- Equation Explorer refuses physically impossible inputs (negative demand, zero holding cost, fractional parts) with a clear message, while keeping signed values such as temperatures and spec limits; a cleared field stays empty while you type.
- README counts and deployment notes brought up to date.

## Unreleased — branch `v2/discovery` (2026-11-25)

### Added
- **Method field guide** (`/guide`): answer a few questions about the problem and get the method, the data it needs and the software people use, with links to the lesson and lab.
- **Confused pairs** (`/pairs`): 17 pairs interviewers mix up (Cp/Cpk, takt/cycle, NPV/IRR, FMEA/FTA, EOQ/ROP, …). Study side by side or drill 34 scenarios.
- **Factory mysteries** (`/mysteries`): three short plant cases (scrap spike, bottleneck hidden by downtime, more stock with more stockouts). Clues unlock as you make decisions; each call is explained.
- **Visual factory** lab (`/lab/factory`): build a serial line and see takt, the true bottleneck, rolled throughput yield, good output, needed availability and Little's-law lead time.
- **IE subway map** (`/subway`): role paths as subway lines; shared topics are interchanges; stations fill in as you learn.
- **Tool cards** (`/tools`): 20 tools with cost, learning curve (our estimate), best use, roles and lessons; compare up to three.
- **Spot the waste** (`/spot-waste`): find one example of each of the eight wastes in an illustrated cell.
- Wrong answers in Confused pairs, Factory mysteries and Spot the waste go to the error notebook.

### Changed
- The sidebar is grouped into Learn, Practice, Labs and tools, Career and You.
- Theory of Constraints and capacity planning now point to the Visual factory lab.

## Unreleased — branch `v2/periodic-table` (2026-11-25)

### Added
- **Periodic Table of Industrial Engineering** (`/table`): 107 core methods in 10 families, Foundation → Advanced. Family filter, search, deep links (`?el=`), printable poster. Picking an element shows its formula, worked numbers, traps, connections, lesson and lab; six elements (takt, Cpk, FMEA, EOQ, NPV, OEE) also show what goes in and what comes out.
- **Reaction chains** (`/chains`): DMAIC project, Lean flow, Safety case and Inventory policy as step-through chains with what each step hands on and a one-paragraph interview answer.
- **Scheduling Grand Prix** lab (`/lab/scheduling`): editable jobs, FCFS vs SPT vs EDD, predict first, scoreboard. Tests check the SPT and EDD theorems on 500 random job sets.
- **Engineering Economics cheat sheet** (`/sheets/engecon`): each formula by hand, in Excel and in Python, with a worked example, key rules and traps; prints on one page. Its numbers are recomputed in tests.

### Changed
- Pages use the full width on wide screens, left-aligned beside the sidebar.

## Unreleased — branch `v2/learning-engine` (2026-11-24)

### Added
- Learning modes on every topic (Zero to mastery, Quick learn, Absolute beginner, Visual, Math deep dive, On the job, Interview prep, Revision, Research). Each changes the sections shown, their order and how much text appears.
- Quick preview near the top of every topic: Wikipedia summary with a revision permalink, and a labelled free-AI explanation.
- Lesson sequence navigation: "Learn first", "This unlocks", previous/next within the domain.
- Formula library (`/formulas`) with search, domain filter and a printable pinned sheet.
- Error notebook (`/notebook`): wrong answers are saved automatically; recurring misses are listed first.
- V2 ↔ V1 switch in the sidebar and mobile header.
- `npm run audit`: offline browser run of every route and simulator in light and dark mode with axe-core WCAG 2.2 AA rules.
- Docs: `IMPLEMENTATION-STATUS.md`, `FEATURE-BACKLOG.md`, this changelog.

### Fixed
- Daily plan crashed when a date field was cleared.
- Partial or damaged saved progress could crash pages; saved state is now versioned and merged with defaults.
- Accessibility: contrast on the fault-tree gate toggle and the orange token; keyboard access to scrollable code and wide formulas; dark-mode contrast on the version switch.

### Changed
- Teach-it-back is no longer a section on every topic (removed on request).

## 2026-11-24 — earlier V2 commits on `main`
- `3f783db` Engineering Academy, missions, source library, validation foundations.
- `bbf8def` Curriculum blueprint, `/curriculum` coverage matrix, generated gap analysis.
- `2f59a05` Source registry, review statuses, enriched Lean and Quality lessons.
