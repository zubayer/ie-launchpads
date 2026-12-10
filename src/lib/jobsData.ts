/*
 * Where the app reads the weekly job files. The GitHub Pages deploy runs scripts/fetch-jobs.mjs with the owner's
 * USAJOBS key (a GitHub secret) and publishes data/jobs.json and data/jobs-all.json. Other hosts, such as the
 * Netlify site, build without that step, so their copies are the empty placeholders committed in public/data.
 * Owner request (2026-12-09): show the same jobs everywhere. When this host's file is empty, read the published
 * one from GitHub Pages, which serves public files to other sites (Access-Control-Allow-Origin: *). No key ever
 * reaches the browser: both files are plain JSON built at deploy time.
 */

export const PUBLISHED_DATA = 'https://zubayer.github.io/ie-launchpads/data/'

const isEmptyFile = (j: unknown) => !j || typeof j !== 'object' || (j as { generated?: unknown }).generated == null

export async function loadJobsFile(name: 'jobs.json' | 'jobs-all.json'): Promise<unknown> {
  const local = await fetch(`${import.meta.env.BASE_URL}data/${name}`, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null)).catch(() => null)
  const here = typeof location !== 'undefined' ? location.href : ''
  if (!isEmptyFile(local) || here.startsWith(PUBLISHED_DATA.replace(/data\/$/, ''))) {
    if (local === null) throw new Error('jobs file unavailable')
    return local
  }
  // This host has no collected jobs: use the published weekly file, and keep the local placeholder if that fails.
  const published = await fetch(PUBLISHED_DATA + name, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
  if (published && !isEmptyFile(published)) return published
  if (local === null) throw new Error('jobs file unavailable')
  return local
}
