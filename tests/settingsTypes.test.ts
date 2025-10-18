import { isValidNumberingValueString, isValidSeparator } from '../src/settingsTypes'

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
  test('isValidNumberingValueString - Chinese', () => {
    expect(isValidNumberingValueString('一', '一')).toBe(true)
    expect(isValidNumberingValueString('三', '一')).toBe(true)
    expect(isValidNumberingValueString('十', '一')).toBe(true)
    expect(isValidNumberingValueString('十六', '一')).toBe(true)
    expect(isValidNumberingValueString('A', '一')).toBe(false)
  })

})
