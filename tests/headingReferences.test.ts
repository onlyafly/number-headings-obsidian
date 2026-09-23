import { CachedMetadata, ReferenceCache } from 'obsidian'
import { applyReferenceEdits, referenceEdits, uniqueHeadingRenames } from '../src/headingReferences'

jest.mock('obsidian', () => ({ TFile: class TFile {} }), { virtual: true })

function reference(original: string, link: string, line: number, offset: number): ReferenceCache {
  return {
    original, link,
    position: {
      start: { line, col: 0, offset },
      end: { line, col: original.length, offset: offset + original.length }
    }
  }
}

const resolve = (linkpath: string): string | null =>
  linkpath === 'test_document' ? 'folder/test_document.md' : null

test('rewrites same-note links and embeds while preserving aliases', () => {
  const text = '[[#Alpha|jump to Alpha]]\n![[#Beta]]\n'
  const cache: CachedMetadata = {
    links: [reference('[[#Alpha|jump to Alpha]]', '#Alpha', 0, 0)],
    embeds: [reference('![[#Beta]]', '#Beta', 1, 25)]
  }
  const renames = new Map([['Alpha', '1 Alpha'], ['Beta', '1.1 Beta']])
  const edits = referenceEdits(cache, 'folder/test_document.md', 'folder/test_document.md', renames, resolve)
  expect(applyReferenceEdits(text, edits)).toBe('[[#1 Alpha|jump to Alpha]]\n![[#1.1 Beta]]\n')
})

test('rewrites cross-note links, embeds, and Markdown links to the target only', () => {
  const text = '[[test_document#Alpha]]\n![[test_document#Beta|card]]\n[Alpha](test_document.md#Alpha)\n[[other#Alpha]]\n'
  const cache: CachedMetadata = {
    links: [
      reference('[[test_document#Alpha]]', 'test_document#Alpha', 0, 0),
      reference('[Alpha](test_document.md#Alpha)', 'test_document.md#Alpha', 2, 53),
      reference('[[other#Alpha]]', 'other#Alpha', 3, 85)
    ],
    embeds: [reference('![[test_document#Beta|card]]', 'test_document#Beta', 1, 24)]
  }
  const edits = referenceEdits(cache, 'folder/Source.md', 'folder/test_document.md',
    new Map([['Alpha', '1 Alpha'], ['Beta', '1.1 Beta']]),
    (path) => path === 'test_document' || path === 'test_document.md' ? 'folder/test_document.md' : null)
  // Positions above emulate the metadata cache and must match the source.
  expect(applyReferenceEdits(text, edits)).toBe('[[test_document#1 Alpha]]\n![[test_document#1.1 Beta|card]]\n[Alpha](test_document.md#1%20Alpha)\n[[other#Alpha]]\n')
})

test('decodes existing Markdown destinations and preserves angle brackets', () => {
  const text = '[Alpha](test_document.md#Old%20Alpha)\n[Beta](<test_document.md#Old Beta>)\n'
  const cache: CachedMetadata = {
    links: [
      reference('[Alpha](test_document.md#Old%20Alpha)', 'test_document.md#Old Alpha', 0, 0),
      reference('[Beta](<test_document.md#Old Beta>)', 'test_document.md#Old Beta', 1, 38)
    ]
  }
  const edits = referenceEdits(cache, 'folder/Source.md', 'folder/test_document.md',
    new Map([['Old Alpha', '1 Alpha'], ['Old Beta', '1.1 Beta']]),
    () => 'folder/test_document.md')
  expect(applyReferenceEdits(text, edits)).toBe('[Alpha](test_document.md#1%20Alpha)\n[Beta](<test_document.md#1.1 Beta>)\n')
})

test('skips duplicate heading names, nested paths, and stale cache positions', () => {
  const renames = uniqueHeadingRenames([
    { oldHeading: 'Alpha', newHeading: '1 Alpha' },
    { oldHeading: 'Alpha', newHeading: '2 Alpha' },
    { oldHeading: 'Beta', newHeading: '1.1 Beta' }
  ])
  expect(renames.has('Alpha')).toBe(false)
  const cache: CachedMetadata = {
    links: [reference('[[#Alpha]]', '#Alpha', 0, 0), reference('[[#Beta#Child]]', '#Beta#Child', 1, 11)],
    embeds: [reference('![[#Beta]]', '#Beta', 2, 27)]
  }
  const edits = referenceEdits(cache, 'folder/test_document.md', 'folder/test_document.md', renames, resolve)
  expect(edits).toHaveLength(1)
  expect(applyReferenceEdits('[[#Alpha]]\n[[#Beta#Child]]\nchanged', edits)).toBe('[[#Alpha]]\n[[#Beta#Child]]\nchanged')
})

test('does not redirect a link to a heading name that becomes ambiguous', () => {
  const renames = uniqueHeadingRenames([
    { oldHeading: 'Alpha', newHeading: '1 Alpha' },
    { oldHeading: '1 Alpha', newHeading: '1 Alpha' }
  ])
  expect(renames.has('Alpha')).toBe(false)
})
