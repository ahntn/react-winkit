import { getLayerStyle } from './layer-style'

describe('getLayerStyle', () => {
  it('returns an empty object when layer is undefined', () => {
    expect(getLayerStyle(undefined)).toEqual({})
  })

  it('returns a calc zIndex for layer 0', () => {
    expect(getLayerStyle(0)).toEqual({ zIndex: 'calc(var(--mk-z) + 0)' })
  })

  it('returns a calc zIndex for a positive layer', () => {
    expect(getLayerStyle(3)).toEqual({ zIndex: 'calc(var(--mk-z) + 3)' })
  })
})
