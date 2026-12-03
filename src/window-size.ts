import type { Size } from './geometry'

export const getViewport = (): Size => ({
  width: document.documentElement.clientWidth,
  height: document.documentElement.clientHeight,
})

/**
 * Layout size, unaffected by the enter animation's scale. offsetWidth alone is rounded to
 * an integer, which can fix a window a fraction too narrow and wrap its text.
 */
export const getLayoutSize = (element: HTMLElement | null): Size => {
  if (!element) {
    return { width: 0, height: 0 }
  }
  const computed = getComputedStyle(element)
  return {
    // jsdom computes no layout, hence the fallback.
    width: parseFloat(computed.width) || element.offsetWidth,
    height: parseFloat(computed.height) || element.offsetHeight,
  }
}
