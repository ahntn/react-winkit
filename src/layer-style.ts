/** Lifts a managed window and its backdrop to its place in the stack. */
export const getLayerStyle = (layer: number | undefined) =>
  layer === undefined ? {} : { zIndex: `calc(var(--rw-z) + ${layer})` }
