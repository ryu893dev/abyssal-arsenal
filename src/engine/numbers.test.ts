import { expect, test } from 'vitest'
import { formatLargeNumber, safeAdd, safeDivide, safeMultiply } from './numbers'

test.each([
  [0, '0', '0'],
  [-0.001, '0', '0'],
  [999.999, '1000', '1K'],
  [9_999, '9999', '10K'],
  [10_000, '1万', '10K'],
  [-12_345, '-1.23万', '-12.35K'],
  [999_995, '100万', '1M'],
  [99_999_950, '1億', '100M'],
  [1_250_000_000, '12.5億', '1.25B'],
  [900_000_000_000_000, '900兆', '900T'],
  [10_000_000_000_000_000n, '1京', '10000T'],
  [10_049_999_999_999_999n, '1京', '10050T'],
  [10_050_000_000_000_000n, '1.01京', '10050T'],
  [NaN, '—', '—'],
  [Infinity, '—', '—'],
] as const)('formats %s', (amount, ja, en) => {
  expect(formatLargeNumber(amount)).toBe(ja)
  expect(formatLargeNumber(amount, 'en')).toBe(en)
})

test('clamps overflow and prevents invalid results', () => {
  expect(safeAdd(Number.MAX_SAFE_INTEGER, 1)).toBe(Number.MAX_SAFE_INTEGER)
  expect(safeMultiply(-1e15, 100)).toBe(Number.MIN_SAFE_INTEGER)
  expect(safeDivide(100, 0)).toBe(0)
  expect(safeMultiply(NaN, 1)).toBe(0)
  expect(safeDivide(1, Number.MIN_VALUE)).toBe(Number.MAX_SAFE_INTEGER)
  expect(safeAdd(2, safeMultiply(0.25, 10))).toBe(4.5)
})
