import { afterEach, expect, it, vi } from 'vitest'
import { gainFor, Sound } from './sound'
import { pitchRatio, playHit } from './synth'

vi.mock('./synth', { spy: true })

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('limits random attack pitch to +/-6%', () => {
  expect(pitchRatio(0)).toBeCloseTo(.94)
  expect(pitchRatio(.5)).toBeCloseTo(1)
  expect(pitchRatio(1)).toBeCloseTo(1.06)
})

it('maps each volume to a bounded gain and respects mute', () => {
  expect(gainFor({ enabled: true, volume: 68 })).toBeCloseTo(.68)
  expect(gainFor({ enabled: false, volume: 68 })).toBe(0)
  expect(gainFor({ enabled: true, volume: 101 })).toBe(1)
  expect(gainFor({ enabled: true, volume: -1 })).toBe(0)
})

it('unlocks from the gesture, retries a suspended context, and detaches cleanly', async () => {
  const { createMixer, playBeat } = await import('./synth')
  const doc = new EventTarget()
  const close = vi.fn()
  const start = vi.fn()
  const resume = vi.fn()
  const gain = () => ({ gain: { value: 0, cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() } })
  const mixer = { bgm: gain(), se: gain() }
  vi.mocked(createMixer).mockReturnValue(mixer as unknown as ReturnType<typeof createMixer>)
  vi.mocked(playBeat).mockImplementation(() => {})
  vi.mocked(playHit).mockImplementation(() => {})
  vi.stubGlobal('document', doc)
  vi.stubGlobal('window', { setInterval: vi.fn(() => 1), clearInterval: vi.fn() })
  vi.stubGlobal('AudioContext', class {
    state = 'suspended'
    currentTime = 0
    resume() {
      resume()
      if (resume.mock.calls.length > 1) this.state = 'running'
      return Promise.resolve()
    }
    createBuffer() {}
    createBufferSource() { return { connect() {}, start } }
    close = close
  })

  const sound = new Sound()
  const ready = vi.fn()
  const detach = sound.attach(ready)
  expect(createMixer).not.toHaveBeenCalled()
  doc.dispatchEvent(new Event('pointerdown'))
  expect(resume).toHaveBeenCalledOnce()
  expect(start).toHaveBeenCalledOnce()
  doc.dispatchEvent(new Event('touchend'))
  expect(ready).toHaveBeenLastCalledWith(true)
  expect(createMixer).toHaveBeenCalledOnce()
  expect(playBeat).toHaveBeenCalledOnce()
  sound.setLevels({ bgm: { enabled: false, volume: 50 }, se: { enabled: true, volume: 72 } })
  expect(mixer.bgm.gain.setTargetAtTime).toHaveBeenCalledWith(0, 0, .012)
  expect(mixer.se.gain.setTargetAtTime).toHaveBeenCalledWith(.72, 0, .012)
  const hit = { kind: 'sacred', tier: 4, hand: 'main', damage: 500, killed: false, overkill: 0 } as const
  sound.hit(hit)
  sound.setLevels({ bgm: { enabled: true, volume: 50 }, se: { enabled: false, volume: 72 } })
  sound.hit(hit)
  expect(playHit).toHaveBeenCalledOnce()
  detach()
  expect(close).toHaveBeenCalledOnce()
  doc.dispatchEvent(new Event('click'))
  expect(resume).toHaveBeenCalledTimes(2)
})
