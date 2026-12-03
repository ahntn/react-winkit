const FADE_SECONDS = 0.15
const ENTER_SCALE = 0.96

/** With reduced motion nothing scales or fades; the window appears and disappears. */
export const getPresence = (isReducedMotion: boolean | null, hasScale: boolean) => {
  const hidden =
    hasScale && !isReducedMotion ? { opacity: 0, scale: ENTER_SCALE } : { opacity: 0 }
  return {
    initial: isReducedMotion ? false : hidden,
    animate: { opacity: 1, scale: 1 },
    exit: hidden,
    transition: { duration: isReducedMotion ? 0 : FADE_SECONDS },
  } as const
}
