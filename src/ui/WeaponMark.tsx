import type { Weapon } from '../engine/types'

const blades = {
  demonic: 'M12 34L13 25L16 28L25 14L24 21L40 4Q38 21 18 36L28 32L19 40L6 27Z',
  sacred: 'M13 30L20 17L21 21L40 4L31 23L35 23L18 35L30 34L22 40L4 22L10 14Z',
  greatsword: 'M9 26L26 7L41 3L38 18L18 35L22 39L18 41L3 26L5 22Z',
  twinBlades: 'M8 28L7 20L33 3L19 22L13 26L16 30L14 32L3 21ZM18 37L18 30L42 12L31 30L24 35L27 39L25 41L14 30Z',
}

export function WeaponMark({ kind }: { kind: Weapon['kind'] }) {
  const color = { demonic: '#fa6151', sacred: '#88efff', greatsword: '#ffb968', twinBlades: '#b3bffa' }[kind]
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <path d="M4 40L15 29" stroke="#d4ae66" strokeWidth="4" />
      <path d={blades[kind]} fill={color} stroke="#ffe2ac" strokeWidth=".7" />
      <path d={kind === 'twinBlades' ? 'M10 24L26 10M21 33L37 19' : 'M14 30L36 8L20 28Z'} stroke="#432931" fill="#452636" />
    </svg>
  )
}
