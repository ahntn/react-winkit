import { useState } from 'react'

import { Modal, type Rect } from '../src'

const LABELS = [
  ['x', 'Offset x'],
  ['y', 'Offset y'],
  ['width', 'Width'],
  ['height', 'Height'],
] as const

export function MeasuredWindow() {
  const [isOpen, setIsOpen] = useState(false)
  const [rect, setRect] = useState<Rect>()
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open a window
      </button>
      <dl className="title-block">
        {LABELS.map((entry) => {
          const [key, label] = entry
          return (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{rect ? Math.round(rect[key]) : '–'}</dd>
            </div>
          )
        })}
      </dl>
      <p>Values appear after the first move or resize.</p>
      <Modal
        title="Rename file"
        isModal={false}
        hasBackdrop={false}
        sheetBreakpoint={0}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        onGeometryChange={(next) => setRect(next)}
      >
        <p>Drag the header, or resize from any edge.</p>
      </Modal>
    </>
  )
}
