import { useState } from 'react'

import type { ModalProps } from '../modal-props'
import { useGeometryGestures } from './use-geometry-gestures'
import { useKeyboardGeometry } from './use-keyboard-geometry'
import { useMediaQuery } from './use-media-query'
import { useWindowGeometry } from './use-window-geometry'

const DEFAULT_SHEET_BREAKPOINT = 640

/** Everything about where a window is and how the user moves it. */
export const useWindowControls = (props: ModalProps) => {
  const { sheetBreakpoint = DEFAULT_SHEET_BREAKPOINT } = props
  // "Below the breakpoint": 640 means 639px and narrower. 0 never matches.
  const isSheet = useMediaQuery(`(max-width: ${sheetBreakpoint - 1}px)`)
  // Maximizing is pure CSS over the stored geometry, so restoring needs no bookkeeping.
  const [isMaximizeRequested, setIsMaximizeRequested] = useState(false)
  const canToggleMaximize = props.canMaximize === true && !isSheet
  const isMaximized = canToggleMaximize && isMaximizeRequested
  const isFixed = isSheet || isMaximized
  const toggleMaximize = canToggleMaximize
    ? () => setIsMaximizeRequested((current) => !current)
    : undefined
  const geometry = useWindowGeometry(props, isFixed)
  const { style, windowRef } = geometry
  const gestures = useGeometryGestures(geometry, props)
  const keyboardHandlers = useKeyboardGeometry(geometry, props)

  return {
    isSheet,
    isMaximized,
    isFixed,
    toggleMaximize,
    style,
    windowRef,
    ...gestures,
    keyboardHandlers,
  }
}
