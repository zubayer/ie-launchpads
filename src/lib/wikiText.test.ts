import { describe, expect, it } from 'vitest'
import { cutAtSentence, pickSections, stripMath, toParagraphs } from './wikiText'

describe('Wikipedia text for the lesson card', () => {
  it('removes formula markup left in plain-text extracts, including nested braces', () => {
    expect(stripMath('Cpk is {\\displaystyle C_{pk}=\\min {\\frac {a}{b}}} the index .')).toBe('Cpk is the index.')
    expect(stripMath('no math here')).toBe('no math here')
  })

  it('cuts on a sentence end when one fits, else on a word with an ellipsis', () => {
    const t = 'First sentence is here. Second one is longer and keeps going for a while.'
    expect(cutAtSentence(t, 40)).toBe('First sentence is here.')
    expect(cutAtSentence('one two three four five six seven', 15)).toBe('one two three…')
    expect(cutAtSentence('short', 100)).toBe('short')
  })

  it('keeps paragraphs within the budget and headings only when text follows them', () => {
    const plain = 'Lead paragraph one. It has two sentences.\n\nLead paragraph two.\n\n== History ==\nThe system began in the 1950s. It spread widely.\n\n== References ==\n'
    const all = toParagraphs(plain, 1500)
    expect(all.paras.map((p) => p.text)).toEqual(['Lead paragraph one. It has two sentences.', 'Lead paragraph two.', 'History', 'The system began in the 1950s. It spread widely.'])
    expect(all.paras[2].heading).toBe(true)
    expect(all.cut).toBe(false)
    const short = toParagraphs('A'.repeat(50) + '. ' + 'B'.repeat(200) + '.\n\nMore text.', 120)
    expect(short.cut).toBe(true)
    expect(short.paras).toHaveLength(1)
    expect(short.paras[0].text.length).toBeLessThanOrEqual(120)
  })

  it('lists the main sections without reference lists', () => {
    const s = pickSections([
      { line: 'History', anchor: 'History', toclevel: 1 },
      { line: 'Origins', anchor: 'Origins', toclevel: 2 },
      { line: '<i>Kaizen</i> and flow', anchor: 'Kaizen_and_flow', toclevel: 1 },
      { line: 'See also', anchor: 'See_also', toclevel: 1 },
      { line: 'References', anchor: 'References', toclevel: 1 },
    ])
    expect(s).toEqual([{ title: 'History', anchor: 'History' }, { title: 'Kaizen and flow', anchor: 'Kaizen_and_flow' }])
  })
})
