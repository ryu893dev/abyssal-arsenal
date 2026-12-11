const units = {
  ja: { base: 10_000, suffixes: ['', '万', '億', '兆', '京'] },
  en: { base: 1_000, suffixes: ['', 'K', 'M', 'B', 'T'] },
} as const

export type UnitSystem = keyof typeof units

// Clamp combat and currency calculations to the safe range, above the 900兆 target.
// Keep fractional bonuses. Invalid input must never propagate NaN into the game.
function bounded(n: number): number {
  if (Number.isNaN(n)) return 0
  return Math.max(Number.MIN_SAFE_INTEGER, Math.min(Number.MAX_SAFE_INTEGER, n))
}

export function safeAdd(a: number, b: number): number {
  return bounded(bounded(a) + bounded(b))
}

export function safeMultiply(a: number, b: number): number {
  return bounded(bounded(a) * bounded(b))
}

export function safeDivide(a: number, b: number): number {
  const divisor = bounded(b)
  return divisor === 0 ? 0 : bounded(bounded(a) / divisor)
}

/** Up to two decimal places. Pass bigint for exact integer values above MAX_SAFE_INTEGER. */
export function formatLargeNumber(value: number | bigint, system: UnitSystem = 'ja'): string {
  if (typeof value === 'number' && !Number.isFinite(value)) return '—'

  const { base, suffixes } = units[system]
  const negative = value < 0
  const magnitude = negative ? -value : value
  let index = 0
  let divisor = 1
  while (index < suffixes.length - 1 && magnitude >= divisor * base) {
    index++
    divisor *= base
  }

  // Round integer totals in hundredths without first converting bigint to a float.
  let hundredths: bigint
  if (typeof magnitude === 'bigint' || Number.isInteger(magnitude)) {
    const scale = BigInt(divisor)
    hundredths = (BigInt(magnitude) * 100n + scale / 2n) / scale
  } else {
    hundredths = BigInt(Math.round((magnitude * 100) / divisor))
  }
  if (index < suffixes.length - 1 && hundredths >= BigInt(base * 100)) {
    index++
    hundredths = 100n
  }

  const sign = negative && hundredths !== 0n ? '-' : ''
  const fraction = String(hundredths % 100n).padStart(2, '0').replace(/0+$/, '')
  return sign + String(hundredths / 100n) + (fraction ? '.' + fraction : '') + suffixes[index]
}
