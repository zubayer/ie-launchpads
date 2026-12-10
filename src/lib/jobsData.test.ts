import { afterEach, describe, expect, it, vi } from 'vitest'
import { PUBLISHED_DATA, loadJobsFile } from './jobsData'

const EMPTY = { version: 1, generated: null, postings: [] }
const FULL = { version: 1, generated: '2026-12-07T12:00:00Z', postings: [{ title: 'Industrial Engineer' }] }

function stubFetch(local: unknown, published: unknown) {
  const calls: string[] = []
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    calls.push(url)
    const body = url.startsWith(PUBLISHED_DATA) ? published : local
    if (body === 'fail') throw new Error('network')
    if (body === 404) return { ok: false, json: async () => null }
    return { ok: true, json: async () => body }
  }))
  return calls
}

afterEach(() => { vi.unstubAllGlobals() })

describe('loadJobsFile', () => {
  it('uses this host’s file when it has collected jobs', async () => {
    const calls = stubFetch(FULL, FULL)
    expect(await loadJobsFile('jobs-all.json')).toEqual(FULL)
    expect(calls).toHaveLength(1)
  })
  it('falls back to the published weekly file when this host’s copy is the empty placeholder', async () => {
    const calls = stubFetch(EMPTY, FULL)
    expect(await loadJobsFile('jobs-all.json')).toEqual(FULL)
    expect(calls[1]).toBe(PUBLISHED_DATA + 'jobs-all.json')
  })
  it('keeps the placeholder when the published file can’t be reached (offline)', async () => {
    stubFetch(EMPTY, 'fail')
    expect(await loadJobsFile('jobs.json')).toEqual(EMPTY)
  })
  it('uses the published file when this host has none, and fails only when both are missing', async () => {
    stubFetch(404, FULL)
    expect(await loadJobsFile('jobs.json')).toEqual(FULL)
    stubFetch(404, 'fail')
    await expect(loadJobsFile('jobs.json')).rejects.toThrow()
  })
  it('never fetches itself from another host when running on GitHub Pages', async () => {
    vi.stubGlobal('location', { href: 'https://zubayer.github.io/ie-launchpads/#/' })
    const calls = stubFetch(EMPTY, FULL)
    expect(await loadJobsFile('jobs.json')).toEqual(EMPTY)
    expect(calls).toHaveLength(1)
  })
})
