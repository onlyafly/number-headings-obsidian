import { isValidAlphabetNumberingValueString, isValidArabicNumberingValueString, isValidRomanNumberingValueString, NumberingStyle } from './numberingTokens'

export interface NumberHeadingsPluginSettings {
  skipTopLevel: boolean,
  firstLevel: number,
  maxLevel: number,
  styleLevel1: NumberingStyle,
  styleLevelOther: NumberingStyle,
  auto: boolean,
  separator: string,
  contents: string,
  skipHeadings: string,
  startAt: string,
  off: boolean,
  excludedFolders: string[]
}

export const DEFAULT_SETTINGS: Readonly<NumberHeadingsPluginSettings> = {
  skipTopLevel: false,
  firstLevel: 1,
  maxLevel: 6,
  styleLevel1: '1',
  styleLevelOther: '1',
  auto: false,
  separator: '',
  contents: '',
  skipHeadings: '',
  startAt: '',
  off: false,
  excludedFolders: []
}

export function isValidNumberingStyleString(s: string): boolean {
  if (s === 'A' || s === '1' || s === 'I') return true
  return false
}

export function isValidNumberingValueString(s: string): boolean {
  if (s === '' || isValidArabicNumberingValueString(s) || isValidAlphabetNumberingValueString(s) || isValidRomanNumberingValueString(s)) return true
  return false
}

export function isValidFlag(f: unknown): boolean {
  if (f === true || f === false) return true
  return false
}

export function isValidFirstOrMaxLevel(x: unknown): boolean {
  if (typeof x === 'number' && x >= 1 && x <= 6) return true
  return false
}

export function isValidSeparator(x: unknown): boolean {
  return typeof x === 'string' &&
    (
      x === '' ||
      x === ':' || x === ' :' ||
      x === '.' || x === ' .' ||
      x === '-' || x === ' -' ||
      x === '—' || x === ' —' || /* em-dash */
      x === ')' || x === ' )'
    )
}

export function isValidBlockIdSetting(x: unknown): boolean {
  if (typeof x === 'string' && (x === '' || x.startsWith('^'))) return true
  return false
}

export function isNonEmptyBlockId(x: string): boolean {
  if (x.length > 2 && x.startsWith('^')) return true
  return false
}

export function isValidExcludedFolders (x: unknown): boolean {
  return Array.isArray(x) && x.every(f => typeof f === 'string')
}

/**
 * True if the given vault-relative file path sits inside one of the excluded
 * folders. Matching is on whole path segments, so 'notes' excludes
 * 'notes/a.md' but not 'notesbook/a.md'.
 */
export function isPathInExcludedFolder (path: string, excludedFolders: readonly string[] | undefined): boolean {
  if (!excludedFolders || excludedFolders.length === 0) return false

  return excludedFolders.some(folder => {
    const normalized = folder.trim().replace(/^\/+|\/+$/g, '')
    if (normalized.length === 0) return false
    return path === normalized || path.startsWith(normalized + '/')
  })
}
