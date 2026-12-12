import type { Hit } from '../engine/combat'

export function pitchRatio(roll: number) {
  return .94 + .12 * roll
}

export function createMixer(ctx: BaseAudioContext) {
  const bgm = ctx.createGain()
  const se = ctx.createGain()
  const compressor = ctx.createDynamicsCompressor()
  compressor.threshold.value = -16
  compressor.knee.value = 10
  compressor.ratio.value = 12
  compressor.attack.value = .002
  compressor.release.value = .16
  // Catch transients in the compressor's attack window and leave output headroom.
  const limiter = ctx.createWaveShaper()
  limiter.curve = Float32Array.from({ length: 2049 }, (_, i) => .9 * Math.tanh((i / 1024 - 1) * 1.35))
  bgm.connect(compressor)
  se.connect(compressor)
  compressor.connect(limiter).connect(ctx.destination)

  const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .5), ctx.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  return { bgm, se, noise }
}

export type Mixer = ReturnType<typeof createMixer>

function envelope(out: AudioNode, at: number, seconds: number, volume: number, attack: number) {
  const amp = out.context.createGain()
  amp.gain.setValueAtTime(0, at)
  amp.gain.linearRampToValueAtTime(volume, at + attack)
  amp.gain.exponentialRampToValueAtTime(.0001, at + seconds)
  amp.connect(out)
  return amp
}

function tone(out: AudioNode, at: number, type: OscillatorType, hz: number, seconds: number,
  volume: number, endHz = hz, attack = .004) {
  const osc = out.context.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(hz, at)
  if (endHz !== hz) osc.frequency.exponentialRampToValueAtTime(endHz, at + seconds * .76)
  osc.connect(envelope(out, at, seconds, volume, attack))
  osc.start(at)
  osc.stop(at + seconds)
}

function sweep({ noise, se }: Mixer, at: number, pitch: number, hz: number, length: number) {
  const ctx = se.context
  const source = ctx.createBufferSource()
  source.buffer = noise
  source.playbackRate.value = pitch
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.6
  filter.frequency.setValueAtTime(hz * pitch, at)
  filter.frequency.exponentialRampToValueAtTime(hz * pitch * .12, at + length)
  source.connect(filter).connect(envelope(se, at, length, .5, .012))
  source.start(at)
  source.stop(at + length)
}

export function playHit(mixer: Mixer, hit: Hit, at: number) {
  const { se } = mixer
  const p = pitchRatio(Math.random())
  switch (hit.kind) {
    case 'demonic': {
      sweep(mixer, at, p, 3300, .28)
      const grit = se.context.createWaveShaper()
      grit.curve = new Float32Array([-.29, -.27, -.24, -.21, 0, .21, .24, .27, .29])
      grit.connect(se)
      tone(grit, at, 'sawtooth', 776 * p, .2, .38, 78 * p)
      tone(grit, at, 'triangle', 1131 * p, .32, .19, 287 * p)
      break
    }
    case 'sacred':
      sweep(mixer, at, p, 4900, .16)
      for (const partial of [1, 2.01, 2.74, 4.08]) {
        tone(se, at, 'sine', 880 * p * partial, 1.25 / Math.sqrt(partial), .17 / partial)
      }
      break
    case 'greatsword':
      sweep(mixer, at, p, 1280, .38)
      tone(se, at, 'sine', 141 * p, .54, .72, 31 * p)
      tone(se, at, 'triangle', 322 * p, .31, .36, 67 * p)
      break
    case 'twinBlades':
      for (let i = 0; i < 3; i++) {
        const start = at + i * .049
        sweep(mixer, start, p, 5400, .09)
        tone(se, start, 'triangle', (2070 + i * 325) * p, .11, .12, 660 * p)
      }
  }
  if (hit.tier > 0) {
    tone(se, at, 'sine', 124 * p, .28 + hit.tier * .075, .22 + hit.tier * .1, 34 * p)
    tone(se, at, 'triangle', 188 * p, .26, .14 + hit.tier * .045, 74 * p)
  }
}

// Eight bars over a D pedal. The E-flat against D gives the Phrygian cadence.
const chords = [
  [50, 53, 57], [46, 53, 58], [48, 55, 58], [51, 55, 58],
  [50, 53, 57], [43, 50, 58], [51, 55, 58], [50, 53, 57],
]
const melody = [69, 65, 67, 63, 62, 70, 63, 62]
export const beatSeconds = 60 / 72

function note(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function playBeat({ bgm }: Mixer, beat: number, at: number) {
  const bar = Math.floor(beat / 4) % chords.length
  const position = beat % 4
  const chord = chords[bar]
  if (position === 0) {
    const strings = bgm.context.createBiquadFilter()
    strings.type = 'lowpass'
    strings.frequency.setValueAtTime(290, at)
    strings.frequency.linearRampToValueAtTime(990, at + 1.1)
    strings.frequency.linearRampToValueAtTime(320, at + 3.5)
    strings.connect(bgm)
    for (const key of chord) {
      const hz = note(key)
      tone(strings, at, 'sawtooth', hz, 5.8, .085, hz, .65)
      tone(strings, at, 'triangle', hz * 1.005, 6.4, .13, hz * .998, .89)
    }
    tone(bgm, at, 'sine', note(26), 5.4, .28, note(26), .18)
    tone(bgm, at, 'sine', note(melody[bar]), 3.6, .107, note(melody[bar]), .33)
  }
  if (position === 0 || position === 2) {
    tone(bgm, at, 'sine', 115, .68, position === 0 ? .41 : .22, 42)
  }
  const key = chord[[0, 2, 1, 2][position]]
  tone(bgm, at, 'triangle', note(key - 12), 1.6, .21, note(key - 12), .055)
  if (position === 3) {
    tone(bgm, at + beatSeconds / 2, 'triangle', note(key + 12), 1.9, .067)
  }
}
