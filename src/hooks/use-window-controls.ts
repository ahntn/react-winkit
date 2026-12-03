import type { ModalProps } from '../modal-props'
import { useGeometryGestures } from './use-geometry-gestures'
import { useKeyboardGeometry } from './use-keyboard-geometry'
import { useMediaQuery } from './use-media-query'
import { useWindowGeometry } from './use-window-geometry'

const DEFAULT_SHEET_BREAKPOINT = 640

/** Everything about where a window is and how the user moves it. */
export function useWindowControls(props: ModalProps) {
  const { sheetBreakpoint = DEFAULT_SHEET_BREAKPOINT } = props
  // "Below the breakpoint": 640 means 639px and narrower. 0 never matches.
  const isSheet = useMediaQuery(`(max-width: ${sheetBreakpoint - 1}px)`)
  const geometry = useWindowGeometry(props, isSheet)
  const { style, windowRef, headerRef } = geometry
  const gestures = useGeometryGestures(geometry, props)
  const keyboardHandlers = useKeyboardGeometry(geometry, props)

  return { isSheet, style, windowRef, headerRef, ...gestures, keyboardHandlers }
}
