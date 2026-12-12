import type { Weapon } from '../engine/types'
import { glow, shape, type Brush } from './art'

export function knight(c: Brush, swing: number, time: number, kind: Weapon['kind']) {
  c.save()
  c.translate(103 + swing * 37, 298)
  const sway = Math.sin(time / 320)
  // Ragged mantle, greaves and the two planes of the breastplate.
  shape(c, `M-7-81Q-42 -72 -51 ${-42 + sway * 6}L-76 -21L-46 -31L-65 -11L-29 -24L-43 -7L4 -28L13 -63Z`, '#740f20', '#ff6643')
  shape(c, 'M-6-72L-49-35L-30-40L-54-19L-12-39L-30-18L6-36Z', '#350f1d')
  shape(c, 'M-13-46L6-48L26-31L31-8L44 0H17L12-22L-2-30L-26-7L-23 0H-46L-21-37Z', '#0b0a12', '#8c7772')
  shape(c, 'M14-23L27-30L31-7L23-13ZM-19-28L-32-9L-30-21Z', '#484353')
  c.translate(swing * 8, sway * 1.6)
  shape(c, 'M-11-76L11-84L22-71L10-49L17-33L-6-39L-23-27L-13-55L-25-70Z', '#15141e', '#cb9366')
  shape(c, 'M-21-69L8-76L19-68L-5-52ZM-17-33L-8-49L-1-40Z', '#3a3647')
  shape(c, 'M-13-54L8-48L11-52L-11-58ZM-19-43L4-46L8-42Z', '#c29250')
  shape(c, 'M-7-81L-12-97L1-108L16-100L20-91L14-78L3-73Z', '#100f1a', '#eac499')
  shape(c, 'M-10-96L1-107L2-98L18-93L1-91L5-79ZM9-105L21-119L15-97Z', '#656075')
  shape(c, 'M3-90L19-92L12-88Z', '#a9fcff')
  glow(c, 13, -90, 11, '#39d6ff85')
  shape(c, 'M13-79Q-25-86 -45-96L-60-92L-39-88L-70-76Q-43-72 -33-80L2-68Z', '#b41e2d', '#fb663b')
  shape(c, 'M-23-67L-13-79L1-71L-3-55L-13-51Z', '#302a39', '#ce995d')
  shape(c, 'M-20-66L-11-75L-2-70L-13-69L-6-61Z', '#91848b')
  shape(c, 'M-10-57L19-60L24-49L-3-44L-14-50Z', '#171620', '#9c804f')
  c.translate(22, -55)
  if (kind === 'twinBlades') {
    c.rotate(-1.1 + swing * 1.55)
    shape(c, 'M-8 0L1-4L64 0L1 4Z', '#bfcaff', '#7867b2')
    c.rotate(.77 - swing * .9)
    c.scale(.79, .7)
  } else {
    c.rotate(-.69 + swing * 1.12)
  }
  if (kind === 'greatsword') c.scale(1.1, 1.75)
  const blade = { demonic: '#b92b31', sacred: '#67e8f9', twinBlades: '#afa6fc', greatsword: '#807373' }[kind]
  shape(c, 'M-18-2H1V2H-18ZM1-6H61L85 0L61 6H1Z', blade, '#ffd084')
  shape(c, 'M1-5H60L85 0L11-1Z', '#ffdbb2')
  shape(c, 'M0 0L58-2L74 0L58 2Z', kind === 'demonic' ? '#ff5141' : '#fff8d6')
  shape(c, 'M-5 0L6-12L18-15L7-6L4 0L7 6L18 15L6 12Z', '#e8b569', '#5d351c')
  c.restore()
}

export function revenant(c: Brush, recoil: number, time: number, boss: boolean) {
  c.save()
  c.translate(287 + recoil * 13, 286 + Math.sin(time / 370) * 5)
  if (boss) c.scale(1.15, 1.15)
  glow(c, 0, -65, 80, '#f3170a88')
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    shape(c, 'M-2-80L18-92L42-83L49-61L70-20L48-36L62-6L31-24L43 7L9-13L0 4Z', '#130e19', '#a94b41')
    shape(c, 'M10-63L44-29L32-33L45-10L20-30L22-16L4-43Z', '#3d1625')
    shape(c, 'M6-80L25-103L44-110L35-100L61-110L49-88L60-91L46-70L21-65Z', '#19131d', '#ee824e')
    shape(c, 'M12-81L25-99L52-105L28-92L38-79L22-86L31-72Z', '#513241')
    shape(c, 'M39-78L56-66L55-48L46-31L44-47L36-30L31-49L24-41L33-69Z', '#0d0b13', '#b14a34')
    shape(c, 'M34-71L52-66L48-56L46-62L31-62Z', '#783037')
    shape(c, 'M5-106Q32-102 38-144Q51-106 12-91Z', '#100c15', '#ffad62')
    shape(c, 'M16-101L35-119L32-110Z', '#a74334')
    c.restore()
  }
  shape(c, 'M-21-102L-15-120L-6-113L0-132L7-112L18-120L20-100L0-71Z', '#231721', '#f0894b')
  shape(c, 'M-16-99L-3-107L14-99L0-78Z', '#070710')
  shape(c, 'M-17-98L-4-94L-5-91ZM2-94L14-98L4-91Z', '#ffd48c')
  glow(c, 0, -94, 18, '#ff200088')
  shape(c, 'M-23-78L0-67L22-78L0-45Z', '#441326', '#ca653e')
  glow(c, 0, -62, 29, '#ff1500')
  shape(c, 'M0-75L7-62L0-48L-7-62Z', '#fff7c7', '#ff8a2e', 2)
  c.restore()
}
