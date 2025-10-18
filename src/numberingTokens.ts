import { deromanize, romanize } from 'romans'

export type NumberingToken = NumberingTokenArabic | NumberingTokenAlphabet | NumberingTokenRoman | NumberingTokenChinese
export type NumberingTokenArabic = {
  style: '1'
  value: number
}
export type NumberingTokenAlphabet = {
  style: 'A'
  value: string
}
export type NumberingTokenRoman = {
  style: 'I'
  value: string
}
export type NumberingTokenChinese = {
  style: '一'
  value: string
}
export type NumberingStyle = '1' | 'A' | 'I' | '一'
export type NumberingValue = number | string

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

// Validates the string using a regex to ensure is is a valid roman numbering value
export function isValidRomanNumberingValueString(s: string): boolean {
  const regex = /^[0IVXLCDM]+$/ // This includes zero for zeroth testing
  return regex.test(s)
}

// Validates the string using a regex to ensure it is a valid Chinese numbering value
export function isValidChineseNumberingValueString(s: string): boolean {
  const regex = /^[一二三四五六七八九十百千萬万億亿〇零]+$/
  return regex.test(s)
}

function printableNumberingToken(t: NumberingToken): string {
  switch (t.style) {
    case '1':
      return t.value.toString()
    case 'A':
      return t.value
    case 'I':
      return t.value
    case '一':
      return t.value
  }
}

export function zerothNumberingTokenInStyle(style: NumberingStyle): NumberingToken {
  switch (style) {
    case '1':
      return { style: '1', value: 0 }
    case 'A':
      return { style: 'A', value: 'Z' }
    case 'I':
      return { style: 'I', value: '0' }
    case '一':
      return { style: '一', value: '零' }
  }
}

export function firstNumberingTokenInStyle(style: NumberingStyle): NumberingToken {
  switch (style) {
    case '1':
      return { style: '1', value: 1 }
    case 'A':
      return { style: 'A', value: 'A' }
    case 'I':
      return { style: 'I', value: 'I' }
    case '一':
      return { style: '一', value: '一' }
  }
}

// Convert Arabic integer to Chinese numerals (supports up to billions)
function arabicToChinese(n: number): string {
  if (n === 0) return '零'
  const digits = ['零','一','二','三','四','五','六','七','八','九']
  const smallUnits = ['', '十', '百', '千']
  const bigUnits = ['', '万', '亿']

  function under10000(x: number): string {
    if (x === 0) return ''
    let res = ''
    const qian = Math.floor(x / 1000)
    const bai = Math.floor((x % 1000) / 100)
    const shi = Math.floor((x % 100) / 10)
    const ge = x % 10

    if (qian > 0) res += digits[qian] + '千'
    if (bai > 0) {
      res += digits[bai] + '百'
    } else if (qian > 0 && (shi > 0 || ge > 0)) {
      res += '零'
    }

    if (shi > 0) {
      if (shi === 1 && qian === 0 && bai === 0) {
        res += '十'
      } else {
        res += digits[shi] + '十'
      }
    } else if ((bai > 0 || qian > 0) && ge > 0) {
      res += '零'
    }

    if (ge > 0) res += digits[ge]

    return res
  }

  let result = ''
  let unitIndex = 0
  while (n > 0) {
    const part = n % 10000
    const partStr = under10000(part)
    if (partStr) {
      if (unitIndex > 0) result = partStr + bigUnits[unitIndex] + (result ? (result.startsWith('零') ? '' : '') + result : '')
      else result = partStr + (result ? result : '')
    } else {
      if (result && !result.startsWith('零')) result = '零' + result
    }
    n = Math.floor(n / 10000)
    unitIndex++
  }

  // Remove possible leading '零'
  result = result.replace(/^零+/, '')
  return result
}

// Convert Chinese numerals to Arabic integer
function chineseToArabic(s: string): number {
  const digitMap: Record<string, number> = {
    '零': 0, '〇': 0,
    '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9
  }
  const unitMap: Record<string, number> = {
    '十': 10, '百': 100, '千': 1000, '万': 10000, '億': 100000000, '亿': 100000000
  }

  let total = 0
  let current = 0

  for (const ch of s) {
    if (ch in digitMap) {
      current += digitMap[ch]
    } else if (ch === '零' || ch === '〇') {
      // skip
    } else if (ch in unitMap) {
      const unitVal = unitMap[ch]
      if (unitVal === 10000 || unitVal === 100000000) {
        total = (total + current) * unitVal
        current = 0
      } else {
        if (current === 0) current = 1
        current = current * unitVal
      }
    }
  }

  return total + current
}

export function nextNumberingToken(t: NumberingToken): NumberingToken {
  switch (t.style) {
    case '1':
      return { style: '1', value: (t.value as number) + 1 }
    case 'A':
      if (t.value === 'Z') return { style: 'A', value: 'A' }
      else return { style: 'A', value: String.fromCharCode((t.value as string).charCodeAt(0) + 1) }
    case 'I':
      if (t.value === '0') return { style: 'I', value: 'I' }
      else return { style: 'I', value: romanize(deromanize(t.value as string) + 1) }
    case '一':
      if (t.value === '零') return { style: '一', value: '一' }
      else {
        const n = chineseToArabic(t.value as string)
        return { style: '一', value: arabicToChinese(n + 1) }
      }
  }
}

export function previousNumberingToken(t: NumberingToken): NumberingToken {
  switch (t.style) {
    case '1':
      return { style: '1', value: (t.value as number) - 1 }
    case 'A':
      if (t.value === 'A') return { style: 'A', value: 'Z' }
      else return { style: 'A', value: String.fromCharCode((t.value as string).charCodeAt(0) - 1) }
    case 'I':
      if (t.value === 'I') return { style: 'I', value: '0' }
      else return { style: 'I', value: romanize(deromanize(t.value as string) - 1) }
    case '一':
      if (t.value === '一') return { style: '一', value: '零' }
      else {
        const n = chineseToArabic(t.value as string)
        return { style: '一', value: arabicToChinese(Math.max(0, n - 1)) }
      }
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
  if (startAtSettingString === '') return zerothNumberingTokenInStyle(style)

  let firstNumberingTokenFromSetting: NumberingToken

  switch (style) {
    case '1':
      if (!isValidArabicNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(style)
      firstNumberingTokenFromSetting = { style: '1', value: parseInt(startAtSettingString) }
      break
    case 'A':
      if (!isValidAlphabetNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(style)
      firstNumberingTokenFromSetting = { style: 'A', value: startAtSettingString }
      break
    case 'I':
      if (!isValidRomanNumberingValueString(startAtSettingString)) return zerothNumberingTokenInStyle(style)
      firstNumberingTokenFromSetting = { style: 'I', value: startAtSettingString }
      break
    case '一':
      if (!(isValidChineseNumberingValueString(startAtSettingString) || isValidArabicNumberingValueString(startAtSettingString))) return zerothNumberingTokenInStyle(style)
      if (isValidArabicNumberingValueString(startAtSettingString)) {
        const v = parseInt(startAtSettingString)
        firstNumberingTokenFromSetting = { style: '一', value: arabicToChinese(v) }
      } else {
        firstNumberingTokenFromSetting = { style: '一', value: startAtSettingString }
      }
      break
  }

  // Convert the first numbering token to a zeroth numbering token
  return previousNumberingToken(firstNumberingTokenFromSetting)
}
