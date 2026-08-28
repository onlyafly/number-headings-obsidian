import { isValidAlphabetDoubleNumberingValueString, isValidAlphabetLowerNumberingValueString, isValidAlphabetNumberingValueString, isValidArabicNumberingValueString, isValidRomanNumberingValueString, NumberingStyle } from './numberingTokens'

export interface NumberHeadingsPluginSettings {
  skipTopLevel: boolean,
  firstLevel: number,
  maxLevel: number,
  styleLevel1: NumberingStyle,
  styleLevelOther: NumberingStyle,
  /** Per-level styles (index 0 = heading level 1). When non-empty, overrides styleLevel1/styleLevelOther. */
  styleLevels: NumberingStyle[],
  /** Per-level separators (index 0 = heading level 1). Used only when styleLevels is non-empty. */
  separatorLevels: string[],
  auto: boolean,
  separator: string,
  contents: string,
  skipHeadings: string,
  startAt: string,
  off: boolean
}

export const DEFAULT_SETTINGS: Readonly<NumberHeadingsPluginSettings> = {
  skipTopLevel: false,
  firstLevel: 1,
  maxLevel: 6,
  styleLevel1: '1',
  styleLevelOther: '1',
  styleLevels: [],
  separatorLevels: [],
  auto: false,
  separator: '',
  contents: '',
  skipHeadings: '',
  startAt: '',
  off: false
}

export function isValidNumberingStyleString(s: string): boolean {
  if (s === 'A' || s === 'a' || s === 'aa' || s === '1' || s === 'I') return true
  if (s === '(A)' || s === '(a)' || s === '(aa)' || s === '(1)' || s === '(I)') return true
  return false
}

export function isValidNumberingValueString(s: string): boolean {
  if (s === '' || isValidArabicNumberingValueString(s) || isValidAlphabetNumberingValueString(s) || isValidAlphabetLowerNumberingValueString(s) || isValidAlphabetDoubleNumberingValueString(s) || isValidRomanNumberingValueString(s)) return true
  return false
}

export function isValidFlag(f: unknown): boolean {
  if (f === true || f === false) return true
  return false
}

export function isValidFirstOrMaxLevel(x: unknown): boolean {
  if (typeof x === 'number' && x >= 1 && x <= 8) return true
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
