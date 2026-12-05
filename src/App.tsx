import { lazy, Suspense, type ComponentType } from 'react'
import { HashRouter, Route, Routes, Link } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import ConceptPage from './pages/ConceptPage'

const page = <M extends Record<string, unknown>>(f: () => Promise<M>, name: keyof M) =>
  lazy(() => f().then((m) => ({ default: m[name] as ComponentType })))
const Directory = page(() => import('./pages/Browse'), 'Directory')
const Domains = page(() => import('./pages/Browse'), 'Domains')
const DomainPage = page(() => import('./pages/Browse'), 'DomainPage')
const CheatSheet = page(() => import('./pages/Browse'), 'CheatSheet')
const Review = page(() => import('./pages/Study'), 'Review')
const Practice = page(() => import('./pages/Study'), 'Practice')
const Lab = page(() => import('./pages/Lab'), 'Lab')
const Problems = page(() => import('./pages/Problems'), 'Problems')
const LabPage = page(() => import('./pages/Lab'), 'LabPage')
const Roles = page(() => import('./pages/Career'), 'Roles')
const RolePage = page(() => import('./pages/Career'), 'RolePage')
const Jobs = page(() => import('./pages/Jobs'), 'Jobs')
const Certifications = page(() => import('./pages/Certifications'), 'Certifications')
const CertificationPage = page(() => import('./pages/Certifications'), 'CertificationPage')
const Interview = page(() => import('./pages/Career'), 'Interview')
const Plan = page(() => import('./pages/Misc'), 'Plan')
const Graph = page(() => import('./pages/Misc'), 'Graph')
const Progress = page(() => import('./pages/Misc'), 'Progress')
const Academy = page(() => import('./pages/Academy'), 'Academy')
const Curriculum = page(() => import('./pages/Curriculum'), 'Curriculum')
const Formulas = page(() => import('./pages/Formulas'), 'Formulas')
const EquationPage = page(() => import('./pages/Equations'), 'EquationPage')
const Pathways = page(() => import('./pages/Pathways'), 'Pathways')
const SqlStudio = page(() => import('./pages/SqlStudio'), 'SqlStudio')
const SqlLessonPage = page(() => import('./pages/SqlStudio'), 'SqlLessonPage')
const PlcStudio = page(() => import('./pages/PlcStudio'), 'PlcStudio')
const PlcLessonPage = page(() => import('./pages/PlcStudio'), 'PlcLessonPage')
const PlcMachineLab = page(() => import('./pages/PlcStudio'), 'PlcMachineLab')
const CadStudio = page(() => import('./pages/CadStudio'), 'CadStudio')
const CadLessonPage = page(() => import('./pages/CadStudio'), 'CadLessonPage')
const PathwayPage = page(() => import('./pages/Pathways'), 'PathwayPage')
const Notebook = page(() => import('./pages/Notebook'), 'Notebook')
const Periodic = page(() => import('./pages/Periodic'), 'Periodic')
const Chains = page(() => import('./pages/Periodic'), 'Chains')
const Sheet = page(() => import('./pages/Sheets'), 'Sheet')
const Method = page(() => import('./pages/Misc'), 'Method')
const FieldGuide = page(() => import('./pages/Discovery'), 'FieldGuide')
const Pairs = page(() => import('./pages/Discovery'), 'Pairs')
const AdvancedCompare = page(() => import('./pages/AdvancedCompare'), 'AdvancedCompare')
const Dictionary = page(() => import('./pages/Dictionary'), 'Dictionary')
const Mysteries = page(() => import('./pages/Discovery'), 'Mysteries')
const Subway = page(() => import('./pages/Explore'), 'Subway')
const Tools = page(() => import('./pages/Explore'), 'Tools')
const SpotWaste = page(() => import('./pages/Explore'), 'SpotWaste')

function NotFound() {
  return (
    <div>
      <h1 className="display text-3xl">Page not found</h1>
      <p className="mt-2">That address doesn't match a page. <Link className="underline" to="/">Go to Today</Link> or press / to search.</p>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={<p className="p-8 text-ink-2">Loading…</p>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="directory" element={<Directory />} />
          <Route path="domains" element={<Domains />} />
          <Route path="d/:id" element={<DomainPage />} />
          <Route path="d/:id/cheatsheet" element={<CheatSheet />} />
          <Route path="c/:id" element={<ConceptPage />} />
          <Route path="review" element={<Review />} />
          <Route path="practice" element={<Practice />} />
          <Route path="lab" element={<Lab />} />
          <Route path="problems/:id" element={<Problems />} />
          <Route path="lab/:id" element={<LabPage />} />
          <Route path="roles" element={<Roles />} />
          <Route path="roles/:id" element={<RolePage />} />
          <Route path="interview" element={<Interview />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="certifications" element={<Certifications />} />
          <Route path="certifications/:id" element={<CertificationPage />} />
          <Route path="plan" element={<Plan />} />
          <Route path="graph" element={<Graph />} />
          <Route path="progress" element={<Progress />} />
          <Route path="academy" element={<Academy />} />
          <Route path="curriculum" element={<Curriculum />} />
          <Route path="formulas" element={<Formulas />} />
          <Route path="formulas/:id" element={<EquationPage />} />
          <Route path="paths" element={<Pathways />} />
          <Route path="studio/sql" element={<SqlStudio />} />
          <Route path="studio/sql/:lesson" element={<SqlLessonPage />} />
          <Route path="studio/plc" element={<PlcStudio />} />
          <Route path="studio/plc/lab/bottle-filler" element={<PlcMachineLab />} />
          <Route path="studio/plc/:lesson" element={<PlcLessonPage />} />
          <Route path="studio/cad" element={<CadStudio />} />
          <Route path="studio/cad/:lesson" element={<CadLessonPage />} />
          <Route path="paths/:id" element={<PathwayPage />} />
          <Route path="notebook" element={<Notebook />} />
          <Route path="table" element={<Periodic />} />
          <Route path="chains" element={<Chains />} />
          <Route path="sheets/:id" element={<Sheet />} />
          <Route path="method" element={<Method />} />
          <Route path="guide" element={<FieldGuide />} />
          <Route path="pairs" element={<Pairs />} />
          <Route path="compare" element={<AdvancedCompare />} />
          <Route path="dictionary" element={<Dictionary />} />
          <Route path="mysteries" element={<Mysteries />} />
          <Route path="subway" element={<Subway />} />
          <Route path="tools" element={<Tools />} />
          <Route path="spot-waste" element={<SpotWaste />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </Suspense>
    </HashRouter>
  )
}
