import { isValidNumberingValueString, isValidSeparator, isPathInExcludedFolder } from '../src/settingsTypes'

describe('isValidSeparator', () => {
  test('basic', () => {
    expect(isValidSeparator('')).toBe(true)
    expect(isValidSeparator('.')).toBe(true)
    expect(isValidSeparator(':')).toBe(true)
    expect(isValidSeparator('-')).toBe(true) // en dash
    expect(isValidSeparator('—')).toBe(true) // em dash
    expect(isValidSeparator('&')).toBe(false)
    expect(isValidSeparator('€')).toBe(false)
  })
  test('basic with spaces', () => {
    expect(isValidSeparator('')).toBe(true)
    expect(isValidSeparator(' .')).toBe(true)
    expect(isValidSeparator(' :')).toBe(true)
    expect(isValidSeparator(' -')).toBe(true) // en dash
    expect(isValidSeparator(' —')).toBe(true) // em dash
  })
  test('right parens', () => {
    expect(isValidSeparator(')')).toBe(true)
    expect(isValidSeparator(' )')).toBe(true)
  })
})

describe('isValidNumberingValueString', () => {
  test('basic', () => {
    expect(isValidNumberingValueString('A')).toBe(true)
    expect(isValidNumberingValueString('1')).toBe(true)
    expect(isValidNumberingValueString('15T')).toBe(false)
  })
  test('roman', () => {
    expect(isValidNumberingValueString('I')).toBe(true)
    expect(isValidNumberingValueString('XXI')).toBe(true)
    expect(isValidNumberingValueString('MCMXIV')).toBe(true)
    expect(isValidNumberingValueString('QQQ')).toBe(false)
  })
})

describe('isPathInExcludedFolder', () => {
  test('returns false when no folders are excluded', () => {
    expect(isPathInExcludedFolder('notes/a.md', [])).toBe(false)
    expect(isPathInExcludedFolder('notes/a.md', undefined)).toBe(false)
  })
  test('matches a file directly inside an excluded folder', () => {
    expect(isPathInExcludedFolder('notes/a.md', ['notes'])).toBe(true)
  })
  test('matches a file nested deeper inside an excluded folder', () => {
    expect(isPathInExcludedFolder('notes/sub/deep/a.md', ['notes'])).toBe(true)
  })
  test('matches on whole path segments only', () => {
    expect(isPathInExcludedFolder('notesbook/a.md', ['notes'])).toBe(false)
    expect(isPathInExcludedFolder('my-notes/a.md', ['notes'])).toBe(false)
  })
  test('does not match a sibling folder', () => {
    expect(isPathInExcludedFolder('other/a.md', ['notes'])).toBe(false)
  })
  test('handles nested excluded folder paths', () => {
    expect(isPathInExcludedFolder('a/b/c.md', ['a/b'])).toBe(true)
    expect(isPathInExcludedFolder('a/bb/c.md', ['a/b'])).toBe(false)
  })
  test('tolerates surrounding whitespace and slashes', () => {
    expect(isPathInExcludedFolder('notes/a.md', ['  notes  '])).toBe(true)
    expect(isPathInExcludedFolder('notes/a.md', ['/notes/'])).toBe(true)
  })
  test('ignores blank entries', () => {
    expect(isPathInExcludedFolder('notes/a.md', ['', '   '])).toBe(false)
  })
  test('matches if any one of several folders matches', () => {
    expect(isPathInExcludedFolder('notes/a.md', ['other', 'notes'])).toBe(true)
  })
})
