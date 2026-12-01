/*
 * Turning Wikipedia's plain-text extracts into a readable card: paragraphs up to a length budget, cut at a
 * sentence end, math markup removed, and the article's main sections for "In the full article". Pure functions,
 * so they are unit-tested (wikiText.test.ts); the fetching lives in web.ts.
 */

export interface WikiPara { text: string; heading?: boolean }
export interface WikiSection { title: string; anchor: string }

/** Remove "{\displaystyle …}" blocks (with nested braces) that plain-text extracts leave where formulas were. */
export function stripMath(s: string): string {
  let out = ''
  let i = 0
  while (i < s.length) {
    const at = s.indexOf('{\\displaystyle', i)
    if (at < 0) { out += s.slice(i); break }
    out += s.slice(i, at)
    let depth = 0
    let j = at
    for (; j < s.length; j++) {
      if (s[j] === '{') depth++
      else if (s[j] === '}' && --depth === 0) { j++; break }
    }
    i = j
  }
  return out.replace(/[ \t]+/g, ' ').replace(/ ([,.;:])/g, '$1')
}

/** Cut text to at most `max` characters, ending on a full sentence when one fits, otherwise on a word with "…". */
export function cutAtSentence(text: string, max: number): string {
  if (text.length <= max) return text
  const head = text.slice(0, max)
  const ends = [...head.matchAll(/[.!?](?=\s|$)/g)]
  const last = ends.length ? ends[ends.length - 1].index! + 1 : -1
  if (last >= max * 0.4) return head.slice(0, last)
  return head.slice(0, head.lastIndexOf(' ') > 0 ? head.lastIndexOf(' ') : max).trimEnd() + '…'
}

/**
 * Paragraphs from a plain-text extract (exsectionformat=wiki: "== Heading ==" lines), within `max` characters.
 * Headings are kept only when a paragraph follows them; the result is marked `cut` when text was left out.
 */
export function toParagraphs(plain: string, max = 1500): { paras: WikiPara[]; cut: boolean } {
  const lines = stripMath(plain).split(/\n+/).map((l) => l.trim()).filter(Boolean)
  const paras: WikiPara[] = []
  let used = 0
  let cut = false
  for (const line of lines) {
    const h = line.match(/^(=+)\s*(.+?)\s*\1$/)
    if (h) { paras.push({ text: h[2], heading: true }); continue }
    const room = max - used
    if (room < 80) { cut = true; break }
    const text = cutAtSentence(line, room)
    paras.push({ text })
    used += text.length
    if (text.length < line.length) { cut = true; break }
  }
  while (paras.length && paras[paras.length - 1].heading) paras.pop()
  return { paras, cut }
}

const SKIP = /^(see also|references|notes|citations|sources|bibliography|further reading|external links|footnotes|works cited|literature)$/i

/** The article's top-level sections (from action=parse&prop=sections), minus reference lists, at most `n`. */
export function pickSections(list: { line: string; anchor: string; toclevel: number }[], n = 8): WikiSection[] {
  return list
    .filter((s) => s.toclevel === 1)
    .map((s) => ({ title: s.line.replace(/<[^>]+>/g, '').trim(), anchor: s.anchor }))
    .filter((s) => s.title && !SKIP.test(s.title))
    .slice(0, n)
}
