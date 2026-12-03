import { createModalStore } from './modal-store'

const setup = (...isModal: boolean[]) => {
  const store = createModalStore<string>()
  const opened = isModal.map((value, index) => {
    const entry = store.open(`entry ${index}`)
    store.configure(entry.id, { isModal: value, shouldCloseOnEscape: true })
    return entry
  })
  const ids = opened.map((entry) => entry.id)
  const backToFront = () =>
    [...store.getSnapshot()].sort((a, b) => a.layer - b.layer).map((entry) => entry.id)
  return { store, opened, ids, backToFront }
}

describe('lifecycle', () => {
  it('goes open, closing, then removed, resolving with the value', async () => {
    const { store, opened } = setup(true)
    const { id, result } = opened[0]! // setup() opened exactly one
    store.close(id, 'yes')
    expect(store.getSnapshot()[0]?.status).toBe('closing')
    store.exited(id)
    expect(store.getSnapshot()).toEqual([])
    await expect(result).resolves.toEqual({ status: 'closed', value: 'yes' })
  })

  it('keeps the first outcome', async () => {
    const { store } = setup()
    const { id, result } = store.open('a')
    store.dismiss(id)
    store.close(id, 'too late')
    store.exited(id)
    await expect(result).resolves.toEqual({ status: 'dismissed' })
  })

  it('ignores EXITED while open', () => {
    const { store, ids } = setup(true)
    store.exited(ids[0]!) // setup() opened exactly one
    expect(store.getSnapshot()).toHaveLength(1)
  })

  it('settles everything on destroy', async () => {
    const { store, opened } = setup(true, false)
    store.destroy()
    expect(store.getSnapshot()).toEqual([])
    await expect(Promise.all(opened.map((entry) => entry.result))).resolves.toEqual([
      { status: 'dismissed' },
      { status: 'dismissed' },
    ])
  })
})

describe('stack rules', () => {
  it('reuses the lowest free cascade slot', () => {
    const store = createModalStore<string>()
    const slots = () => store.getSnapshot().map((entry) => entry.slot)
    const first = store.open('a')
    store.open('b')
    expect(slots()).toEqual([0, 1])
    store.dismiss(first.id)
    store.exited(first.id)
    store.open('c')
    expect(slots()).toEqual([1, 0])
  })

  it('brings a window to the front without reordering mount order', () => {
    const { store, ids, backToFront } = setup(false, false, false)
    const [a, b, c] = ids
    store.bringToFront(a!) // setup() opened three
    expect(backToFront()).toEqual([b, c, a])
    expect(store.getSnapshot().map((entry) => entry.id)).toEqual(ids)
    expect(store.getFrontId()).toBe(a)
  })

  it('never moves a window across a modal', () => {
    const { store, ids, backToFront } = setup(false, false, true, false)
    const [a, b, modal, c] = ids
    store.bringToFront(a!) // setup() opened four
    expect(backToFront()).toEqual([b, a, modal, c])
  })

  it('never moves a modal', () => {
    const { store, ids, backToFront } = setup(true, false)
    store.bringToFront(ids[0]!) // setup() opened two
    expect(backToFront()).toEqual(ids)
  })

  it('does not let Escape pass a front entry that ignores it', () => {
    const { store, ids } = setup(true, true)
    store.configure(ids[1]!, { isModal: true, shouldCloseOnEscape: false }) // opened two
    store.escape()
    expect(store.getSnapshot().map((entry) => entry.status)).toEqual(['open', 'open'])
  })

  it('skips closing entries when picking the front', () => {
    const { store, ids } = setup(true, true)
    store.dismiss(ids[1]!) // setup() opened two
    expect(store.getFrontId()).toBe(ids[0])
  })
})
