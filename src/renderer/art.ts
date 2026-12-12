export type Brush = CanvasRenderingContext2D
type Ink = string | CanvasGradient

export function shape(c: Brush, path: string, fill: Ink, edge?: string, width = 1) {
  const p = new Path2D(path)
  c.fillStyle = fill
  c.fill(p)
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke(p)
  }
}

export function glow(c: Brush, x: number, y: number, radius: number, color: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(1, 'transparent')
  c.fillStyle = light
  c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
}

export function ring(c: Brush, x: number, y: number, r: number, color: string, width = 1) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

export function gradient(c: Brush, top: number, bottom: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, top, 0, bottom)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}

function buttress(c: Brush) {
  shape(c, 'M0 276V0H218Q76 75 64 142V276Z', '#0e0b12', '#b45138', 2)
  for (let i = 0; i < 3; i++) {
    c.save()
    c.translate(-10 * i, -5 * i)
    shape(c, 'M63 146Q75 74 215 0Q65 70 57 146Z', '#39222a', '#744237', .75)
    c.restore()
  }
  for (let i = 0; i < 3; i++) {
    const x = 13 + i * 17
    c.fillStyle = '#251c24'
    c.fillRect(x, 141, 11, 122)
    c.fillStyle = '#774238'
    c.fillRect(x + 10, 142, 1, 118)
    shape(c, `M${x} 146l5 55 5-55-5 19Z`, '#0b0b10')
  }
  for (const y of [132, 140, 251, 259]) {
    c.fillStyle = '#281c22'
    c.fillRect(4, y, 65, 6)
    c.fillStyle = '#995138'
    c.fillRect(5, y, 64, 1)
  }
  shape(c, 'M0 20L39 60V169L31 154L20 188L0 176Z', '#540f1d', '#b3844d')
  shape(c, 'M20 76L33 103L20 147L7 103ZM20 84L11 103L20 130L29 103Z', '#bd7748')
  shape(c, 'M20 63L23 99L35 102L23 105L20 121L17 105L6 102L17 99Z', '#d59853')
  // Hanging chains trace two arcs into the vault.
  for (let i = 0; i < 21; i++) {
    c.beginPath()
    c.ellipse(71 + i * 5, 122 - 0.26 * i * i, 4, 1.8, -Math.atan(.104 * i), 0, Math.PI * 2)
    c.strokeStyle = '#100c12'
    c.lineWidth = 1.6
    c.stroke()
  }
  shape(c, 'M5 280L14 263L17 216L5 204H46L34 216L37 263L49 280Z', '#0e0a0e', '#864738')
  shape(c, 'M10 204Q3 191 19 181L17 191Q30 182 23 162Q49 185 37 204Z', '#ff581a')
  glow(c, 25, 196, 52, '#ff5510cc')
  shape(c, 'M17 204L28 184L33 204Z', '#ffde7b')
}

export function paintAltar(c: Brush, stage: number) {
  const crimson = stage % 2 === 1
  c.fillStyle = gradient(c, 0, 280, '#0b0912', crimson ? '#762434' : '#363457', crimson ? '#ff8750' : '#df8194')
  c.fillRect(0, 0, 390, 372)
  glow(c, 195, 136, 119, '#ff7b26')
  glow(c, 195, 136, 62, '#ffec86')
  for (const r of [48, 56, 69]) ring(c, 195, 136, r, '#ffd18d99', .7)
  c.setLineDash([1, 5])
  ring(c, 195, 136, 60, '#ffd18d99', 5)
  c.setLineDash([])
  shape(c, 'M195 68L263 136L195 204L127 136Z', 'transparent', '#ffdd9855')
  ring(c, 195, 136, 36, '#ffd782', 5)
  c.fillStyle = '#200e18'
  c.fill()
  ring(c, 195, 136, 36, '#fff8d1', 1.2)
  // Receding spires and slit windows, with a fixed skyline per floor.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 24; i++) {
      const x = i * 17 + row * 7
      const y = 205 + row * 25 - (i * 41 + row * 19 + stage * 11) % 42
      c.save()
      c.translate(x, y)
      shape(c, 'M-12 110V0L-8 7L-4 -12L0 -47L4 -12L8 7L12 0V110Z', ['#61202b80','#451826b0','#220e18'][row])
      c.fillStyle = '#ffad5688'
      c.fillRect(-4, 7, 1, 13)
      c.fillRect(3, 7, 1, 13)
      c.restore()
    }
  }
  for (const side of [1, -1]) {
    c.save()
    if (side < 0) { c.translate(390, 0); c.scale(-1, 1) }
    buttress(c)
    c.restore()
  }
  glow(c, 195, 251, 93, '#f03606bc')
  for (let i = 0; i < 5; i++) {
    const x = 162 - 23 * i
    c.fillStyle = '#27151d'
    c.fillRect(x, 251 + i * 7, 390 - 2 * x, 8)
    c.fillStyle = '#bf6243'
    c.fillRect(x, 251 + i * 7, 390 - 2 * x, 1.5)
  }
  c.fillStyle = gradient(c, 281, 345, '#4a292c', '#1c1620', '#09090f')
  c.fillRect(0, 281, 390, 91)
  for (let i = -6; i <= 6; i++) {
    shape(c, `M${195 + i * 36} 281l${i * 44} 64h3Z`, '#09090f')
  }
  for (const y of [282, 291, 305, 328]) {
    c.fillStyle = '#100c13'
    c.fillRect(0, y, 390, 2)
    c.fillStyle = '#a54e355e'
    c.fillRect(0, y + 2, 390, 1)
  }
  c.save()
  c.translate(195, 301)
  c.scale(1, .16)
  for (const r of [90, 106, 111, 154]) ring(c, 0, 0, r, '#e28442aa', 1.8)
  c.restore()
  for (let i = 0; i < 46; i++) {
    const x = (i * 107) % 390
    const y = 281 - (i * 31) % 16 - 28 * Math.sin(Math.PI * x / 390) ** 8
    c.fillStyle = '#e89750'
    c.fillRect(x, y, 2, 4 + i % 7)
    glow(c, x, y, 9, '#ff6400')
    c.fillStyle = '#fff1ad'
    c.fillRect(x, y - 3, 1.6, 4)
  }
  c.fillStyle = gradient(c, 0, 96, '#08090c','#090911ed','transparent')
  c.fillRect(0, 0, 390, 96)
  c.fillStyle = gradient(c, 298, 372, 'transparent','#08090ceb','#08090c')
  c.fillRect(0, 298, 390, 74)
}
