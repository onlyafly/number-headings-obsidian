import { EditorRange } from 'obsidian'
import { NumberingStyle } from './numberingTokens'
import { isValidNumberingStyleString, isValidSeparator, NumberHeadingsPluginSettings } from './settingsTypes'

export type SupportFlags = {
  alphabet: boolean,
  alphabetLower: boolean,
  roman: boolean,
}

function normalizeStyleTokenForFlags(style: string): string {
  if (style.startsWith('(') && style.endsWith(')')) {
    return style.slice(1, -1)
  }
  return style
}

export function createSupportFlagsFromSettings(styleLevel1: string, styleLevelOther: string, styleLevels: string[] = []): SupportFlags {
  const allStyles = styleLevels.length > 0 ? styleLevels : [styleLevel1, styleLevelOther]
  const normalized = allStyles.map(normalizeStyleTokenForFlags)
  return {
    alphabet: normalized.some(s => s === 'A'),
    alphabetLower: normalized.some(s => s === 'a' || s === 'aa'),
    roman: normalized.some(s => s === 'I'),
  }
}

// Get the regex for the header string, based on the support flags. The generated regex is used to find the range of the header prefix.
// The regex is generated dynamically, because the regex is different depending on the support flags.
function getRegexForHeaderString(flags: SupportFlags): RegExp {
  // Build character class segments based on enabled styles
  const numSeg = '[0-9]+'
  const upSeg = flags.alphabet ? '[A-Z]' : null
  const loSeg = flags.alphabetLower ? '[a-z]+' : null
  const roSeg = flags.roman ? '[IVXLCDM]+' : null

  // Segments that can appear as a dot-prefixed continuation (e.g. ".1" ".A" ".a")
  const contSegs = [numSeg, upSeg, loSeg, roSeg].filter(Boolean).join('|')
  // Segment for the last (non-dot) part
  const lastSeg = contSegs

  if (!contSegs) {
    return /^\s{0,4}#+( )?([0-9]+\.)*([0-9]+)?( )?[)—:.-]?( )+/g
  }

  // Regex: hashes, optional space, repeating "segment." groups, optional final segment, optional space, optional separator, trailing space(s)
  // Parenthesized forms like (1), (a), (aa) are also valid numbering tokens in legal outline styles.
  const parenthesizedSegs = [numSeg, upSeg, loSeg, roSeg].filter(Boolean).map(s => `\\(${s}\\)`).join('|')
  const pattern = `^\\s{0,4}#+( )?((?:${contSegs}|${parenthesizedSegs})\\.)*(${lastSeg}|${parenthesizedSegs})?( )?[)—:.-]?( )+`
  return new RegExp(pattern, 'g')
}

// Find the range of the heading prefix, including the space after any numbering, but not the heading text
export function findRangeInHeaderString(lineText: string, lineNumber: number, flags: SupportFlags): EditorRange | undefined {
  const regex = getRegexForHeaderString(flags)

  if (!lineText) return undefined

  const matches = lineText.match(regex)

  if (matches && matches.length !== 1) {
    // eslint-disable-next-line no-console
    console.log("Unexpected heading format: '" + lineText + "'")
    return undefined
  }

  const match = matches ? matches[0] : ''

  const from = {
    line: lineNumber,
    ch: 0
  }
  const to = {
    line: lineNumber,
    ch: match.length
  }

  return { from, to }
}

export function updateSettingsFromFrontMatterFormatPart(part: string, settings: NumberHeadingsPluginSettings): NumberHeadingsPluginSettings {
  // Check for new pipe-delimited per-level format: e.g. "A.|I.|1.|a)|aa)"
  if (part.includes('|')) {
    const levelConfigs = part.split('|').filter(s => s.length > 0)
    const styles: NumberingStyle[] = []
    const seps: string[] = []

    // Handle optional underscore prefix for skipTopLevel
    let startIdx = 0
    if (levelConfigs[0] === '_') {
      settings.skipTopLevel = true
      startIdx = 1
    } else {
      settings.skipTopLevel = false
    }

    for (let i = startIdx; i < levelConfigs.length; i++) {
      const config = levelConfigs[i]
      const isParenthesizedStyle = ['(1)', '(A)', '(a)', '(aa)', '(I)'].includes(config)
      let sep = ''
      let style = config

      if (!isParenthesizedStyle) {
        const lastChar = config.slice(-1)
        sep = isValidSeparator(lastChar) ? lastChar : ''
        style = sep ? config.slice(0, -1) : config
      }

      if (isValidNumberingStyleString(style)) {
        styles.push(style as NumberingStyle)
        seps.push(sep)
      }
    }

    if (styles.length >= 1) {
      settings.styleLevels = styles
      settings.separatorLevels = seps
      settings.styleLevel1 = styles[0]
      settings.styleLevelOther = styles[styles.length - 1]
      // Use the first level's separator as the global fallback
      settings.separator = seps[0] ?? ''
    }

    return settings
  }

  // Legacy dot-separated format: e.g. "A.I.1.a." or "1.1:"
  let partWithoutSeparator = part
  const potentialTwoCharSeparator = part.slice(-2)
  if (isValidSeparator(potentialTwoCharSeparator)) {
    settings.separator = potentialTwoCharSeparator
    partWithoutSeparator = part.slice(0, -2)
  } else {
    const potentialOneCharSeparator = part.slice(-1)
    if (isValidSeparator(potentialOneCharSeparator)) {
      settings.separator = potentialOneCharSeparator
      partWithoutSeparator = part.slice(0, -1)
    } else {
      settings.separator = ''
    }
  }

  // Parse the numbering style
  const descriptors = partWithoutSeparator.split('.')
  let firstNumberedDescriptor = 0

  // Handle the case where the first descriptor is an underscore
  if (descriptors.length > 1 && descriptors[0] === '_') {
    settings.skipTopLevel = true
    firstNumberedDescriptor = 1
  } else {
    settings.skipTopLevel = false
  }

  // Collect all valid style descriptors (e.g. "A.I.1.a" → ['A','I','1','a'])
  const styleDescriptors = descriptors.slice(firstNumberedDescriptor).filter(d => isValidNumberingStyleString(d))

  if (styleDescriptors.length >= 2) {
    // Per-level mode: store all levels and set legacy fields for backward compat
    settings.styleLevels = styleDescriptors as NumberingStyle[]
    settings.separatorLevels = []
    settings.styleLevel1 = styleDescriptors[0] as NumberingStyle
    settings.styleLevelOther = styleDescriptors[styleDescriptors.length - 1] as NumberingStyle
  } else {
    // Not enough descriptors for per-level — clear per-level and don't change legacy styles
    settings.styleLevels = []
    settings.separatorLevels = []
  }

  return settings
}
