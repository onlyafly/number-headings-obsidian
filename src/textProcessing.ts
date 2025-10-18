import { EditorRange } from 'obsidian'
import { NumberingStyle } from './numberingTokens'
import { isValidNumberingStyleString, isValidSeparator, NumberHeadingsPluginSettings } from './settingsTypes'

export type SupportFlags = {
  alphabet: boolean,
  roman: boolean,
  chinese: boolean,
}

export function createSupportFlagsFromSettings(styleLevel1: string, styleLevelOther: string): SupportFlags {
  return {
    alphabet: styleLevel1 === 'A' || styleLevelOther === 'A',
    roman: styleLevel1 === 'I' || styleLevelOther === 'I',
    chinese: styleLevel1 === '一' || styleLevelOther === '一'
  }
}

// Get the regex for the header string, based on the support flags. The generated regex is used to find the range of the header prefix.
// The regex is generated dynamically, because the regex is different depending on the support flags.
function getRegexForHeaderString(flags: SupportFlags): RegExp {
  const parts: string[] = ['[0-9]+']
  if (flags.alphabet) parts.push('[A-Z]')
  if (flags.roman) parts.push('[IVXLCDM]+')
  if (flags.chinese) parts.push('[一二三四五六七八九十百千万亿〇零]+')

  const alternation = parts.join('|')
  const repeated = `(${alternation}\.)*`
  const finalToken = `(${alternation})?`

  // Regex to match the heading prefix, including the space after the hash(es), but not the heading text
  return new RegExp(`^\\s{0,4}#+( )?${repeated}${finalToken}( )?[)—:.-]?( )+`, 'g')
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
  // Parse the separator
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
    // The first descriptor is an instruction to skip top levels, so skip them
    settings.skipTopLevel = true
    firstNumberedDescriptor = 1
  } else {
    settings.skipTopLevel = false
  }

  if (descriptors.length - firstNumberedDescriptor >= 2) {
    const styleLevel1 = descriptors[firstNumberedDescriptor]
    if (isValidNumberingStyleString(styleLevel1)) {
      settings.styleLevel1 = styleLevel1 as NumberingStyle
    }
    const styleLevelOther = descriptors[firstNumberedDescriptor + 1]
    if (isValidNumberingStyleString(styleLevelOther)) {
      settings.styleLevelOther = styleLevelOther as NumberingStyle
    }
  }

  return settings
}
