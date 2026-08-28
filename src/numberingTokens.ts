import { deromanize, romanize } from 'romans'

export type NumberingToken = NumberingTokenArabic | NumberingTokenAlphabet | NumberingTokenAlphabetLower | NumberingTokenAlphabetDouble | NumberingTokenRoman
export type NumberingTokenArabic = {
  style: '1'
  value: number
}
export type NumberingTokenAlphabet = {
  style: 'A'
  value: string
}
export type NumberingTokenAlphabetLower = {
  style: 'a'
  value: string
}
export type NumberingTokenAlphabetDouble = {
  style: 'aa'
  value: string
}
export type NumberingTokenRoman = {
  style: 'I'
  value: string
}
export type NumberingStyleBase = '1' | 'A' | 'a' | 'aa' | 'I'
export type NumberingStyle = NumberingStyleBase | '(1)' | '(A)' | '(a)' | '(aa)' | '(I)'
export type NumberingValue = number | string

export function normalizeNumberingStyle(style: NumberingStyle): NumberingStyleBase {
  if (style.startsWith('(') && style.endsWith(')')) {
    return style.slice(1, -1) as NumberingStyleBase
  }
  return style as NumberingStyleBase
}

// Validates the string using a regex to ensure is is a valid arabic numbering value
export function isValidArabicNumberingValueString(s: string): boolean {
  const regex = /^[0-9]+$/
  return regex.test(s)
}

// Validates the string using a regex to ensure is is a valid alphabet numbering value
export function isValidAlphabetNumberingValueString(s: string): boolean {
  const regex = /^[A-Z]$/
  return regex.test(s)
}

// Validates the string using a regex to ensure it is a valid lowercase alphabet numbering value
export function isValidAlphabetLowerNumberingValueString(s: string): boolean {
  const regex = /^[a-z]$/
  return regex.test(s)
}

// Validates the string using a regex to ensure it is a valid double lowercase alphabet numbering value (aa, bb, ..., zz)
export function isValidAlphabetDoubleNumberingValueString(s: string): boolean {
  const regex = /^([a-z])\1$/
  return regex.test(s)
}

export function isValidRomanNumberingValueString(s: string): boolean {
  const regex = /^[0IVXLCDM]+$/ // This includes zero for zeroth testing
  return regex.test(s)
}

function printableNumberingToken(t: NumberingToken): string {
  switch (t.style) {
    case '1':
      return t.value.toString()
    case 'A':
      return t.value
    case 'a':
      return t.value
    case 'aa':
      return t.value
    case 'I':
      return t.value
  }
}

export function zerothNumberingTokenInStyle(style: NumberingStyle): NumberingToken {
  switch (normalizeNumberingStyle(style)) {
    case '1':
      return { style: '1', value: 0 }
    case 'A':
      return { style: 'A', value: 'Z' }
    case 'a':
      return { style: 'a', value: 'z' }
    case 'aa':
      return { style: 'aa', value: 'zz' }
    case 'I':
      return { style: 'I', value: '0' }
    default:
      throw new Error(`Unsupported numbering style: ${style}`)
  }
}

export function firstNumberingTokenInStyle(style: NumberingStyle): NumberingToken {
  switch (normalizeNumberingStyle(style)) {
    case '1':
      return { style: '1', value: 1 }
    case 'A':
      return { style: 'A', value: 'A' }
    case 'a':
      return { style: 'a', value: 'a' }
    case 'aa':
      return { style: 'aa', value: 'aa' }
    case 'I':
      return { style: 'I', value: 'I' }
    default:
      throw new Error(`Unsupported numbering style: ${style}`)
  }
}

export function nextNumberingToken(t: NumberingToken): NumberingToken {
  switch (t.style) {
    case '1':
      return { style: '1', value: t.value + 1 }
    case 'A':
      if (t.value === 'Z') return { style: 'A', value: 'A' }
      else return { style: 'A', value: String.fromCharCode(t.value.charCodeAt(0) + 1) }
    case 'a':
      if (t.value === 'z') return { style: 'a', value: 'a' }
      else return { style: 'a', value: String.fromCharCode(t.value.charCodeAt(0) + 1) }
    case 'aa': {
      if (t.value === 'zz') return { style: 'aa', value: 'aa' }
      const c = String.fromCharCode(t.value.charCodeAt(0) + 1)
      return { style: 'aa', value: c + c }
    }
    case 'I':
      if (t.value === '0') return { style: 'I', value: 'I' }
      else return { style: 'I', value: romanize(deromanize(t.value) + 1) }
  }
}

export function previousNumberingToken(t: NumberingToken): NumberingToken {
  switch (t.style) {
    case '1':
      return { style: '1', value: t.value - 1 }
    case 'A':
      if (t.value === 'A') return { style: 'A', value: 'Z' }
      else return { style: 'A', value: String.fromCharCode(t.value.charCodeAt(0) - 1) }
    case 'a':
      if (t.value === 'a') return { style: 'a', value: 'z' }
      else return { style: 'a', value: String.fromCharCode(t.value.charCodeAt(0) - 1) }
    case 'aa': {
      if (t.value === 'aa') return { style: 'aa', value: 'zz' }
      const c = String.fromCharCode(t.value.charCodeAt(0) - 1)
      return { style: 'aa', value: c + c }
    }
    case 'I':
      if (t.value === 'I') return { style: 'I', value: '0' }
      else return { style: 'I', value: romanize(deromanize(t.value) - 1) }
  }
}

export function makeNumberingString(numberingStack: NumberingToken[]): string {
  let numberingString = ''

  for (let i = 0; i < numberingStack.length; i++) {
    if (i === 0) {
      numberingString += ' '
    } else {
      numberingString += '.'
    }
    numberingString += printableNumberingToken(numberingStack[i])
  }

  return numberingString
}

export function startAtOrZerothInStyle(startAtSettingString: string, style: NumberingStyle): NumberingToken {
  const normalizedStyle = normalizeNumberingStyle(style)
  if (startAtSettingString === '') return zerothNumberingTokenInStyle(normalizedStyle)

  let firstNumberingTokenFromSetting: NumberingToken

  switch (normalizedStyle) {
    case '1':
      if (!isValidArabicNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(normalizedStyle)

      firstNumberingTokenFromSetting = { style: '1', value: parseInt(startAtSettingString) }
      break
    case 'A':
      if (!isValidAlphabetNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(normalizedStyle)

      firstNumberingTokenFromSetting = { style: 'A', value: startAtSettingString }
      break
    case 'a':
      if (!isValidAlphabetLowerNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(normalizedStyle)

      firstNumberingTokenFromSetting = { style: 'a', value: startAtSettingString }
      break
    case 'aa':
      if (!isValidAlphabetDoubleNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(normalizedStyle)

      firstNumberingTokenFromSetting = { style: 'aa', value: startAtSettingString }
      break
    case 'I':
      if (!isValidRomanNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(normalizedStyle)
      firstNumberingTokenFromSetting = { style: 'I', value: startAtSettingString }
      break
    default:
      throw new Error(`Unsupported numbering style: ${style}`)
  }

  // Convert the first numbering token to a zeroth numbering token
  return previousNumberingToken(firstNumberingTokenFromSetting)
}

export function makeSingleTokenNumberingString(token: NumberingToken, style: NumberingStyle = token.style): string {
  const value = printableNumberingToken(token)

  if (style.startsWith('(') && style.endsWith(')')) {
    return ' (' + value + ')'
  }

  return ' ' + value
}
