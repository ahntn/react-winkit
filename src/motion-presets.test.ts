import { getPresence } from './motion-presets'

describe('getPresence', () => {
  it('fades and scales the window by default', () => {
    expect(getPresence(false, true).exit).toEqual({ opacity: 0, scale: 0.96 })
  })

  it('never scales the backdrop', () => {
    expect(getPresence(false, false).exit).toEqual({ opacity: 0 })
  })

  it('is instant and unscaled with reduced motion', () => {
    const presence = getPresence(true, true)
    expect(presence.initial).toBe(false)
    expect(presence.exit).toEqual({ opacity: 0 })
    expect(presence.transition.duration).toBe(0)
  })
})
