const FADE_SECONDS = 0.15
const ENTER_SCALE = 0.96

export const SNAP_BACK = { type: 'spring', duration: 0.35, bounce: 0.25 } as const

/** With reduced motion nothing scales or fades; the window appears and disappears. */
export function getPresence(isReducedMotion: boolean | null, hasScale: boolean) {
  const hidden =
    hasScale && !isReducedMotion ? { opacity: 0, scale: ENTER_SCALE } : { opacity: 0 }
  return {
    initial: isReducedMotion ? false : hidden,
    animate: { opacity: 1, scale: 1 },
    exit: hidden,
    transition: { duration: isReducedMotion ? 0 : FADE_SECONDS },
  } as const
}
