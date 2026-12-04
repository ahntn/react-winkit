import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  Modal,
  ModalProvider,
  useModals,
  type ModalControls,
  type ModalResult,
  type Modals,
} from '..'

type DemoProps = { name: string; isModal?: boolean; shouldCloseOnEscape?: boolean }

function Demo(props: DemoProps & ModalControls<string>) {
  const { name, close, isModal = true, shouldCloseOnEscape = true } = props
  return (
    <Modal title={name} isModal={isModal} shouldCloseOnEscape={shouldCloseOnEscape}>
      <button onClick={() => close(`${name} done`)}>Finish {name}</button>
    </Modal>
  )
}

// jsdom has no pointer capture; headers call it when pressed.
beforeAll(() => {
  Element.prototype.setPointerCapture = () => {}
})

const renderManager = () => {
  const handle: { modals?: Modals } = {}
  const onReady = (modals: Modals) => {
    handle.modals = modals
  }
  function Page(props: { onReady: (modals: Modals) => void }) {
    props.onReady(useModals())
    return (
      <main>
        <button>Opener</button>
      </main>
    )
  }
  const view = render(
    <ModalProvider>
      <Page onReady={onReady} />
    </ModalProvider>,
  )
  const open = (props: DemoProps) => {
    let result: Promise<ModalResult<string>> | undefined
    act(() => {
      result = handle.modals?.open(Demo, props)
    })
    if (!result) {
      throw new Error('provider not mounted')
    }
    return result
  }
  return { ...view, open, handle, user: userEvent.setup() }
}

// Lower dialogs are aria-hidden behind a modal, hence `hidden: true`.
const queryDialog = (name: string) => screen.queryByRole('dialog', { name, hidden: true })
const expectGone = (name: string) => waitFor(() => expect(queryDialog(name)).toBeNull())
const layerOf = (name: string) =>
  queryDialog(name)?.closest<HTMLElement>('.rw-viewport')?.style.zIndex
const isScrollLocked = () => document.body.hasAttribute('data-scroll-locked')
const getOpener = () => screen.getByRole('button', { name: 'Opener', hidden: true })

describe('three stacked modals', () => {
  it('closes them top-down, restoring focus and releasing scroll at the end', async () => {
    const { open, user } = renderManager()
    getOpener().focus()
    const results = [open({ name: 'One' })]
    results.push(open({ name: 'Two' }))
    results.push(open({ name: 'Three' }))
    expect(isScrollLocked()).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Finish Three' }))
    await expect(results[2]).resolves.toEqual({
      status: 'closed',
      value: 'Three done',
    })
    expect(isScrollLocked()).toBe(true)
    expect(queryDialog('Two')?.contains(document.activeElement)).toBe(true)

    await user.keyboard('{Escape}')
    await expect(results[1]).resolves.toEqual({ status: 'dismissed' })
    expect(isScrollLocked()).toBe(true)
    expect(queryDialog('One')?.contains(document.activeElement)).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Close' }))
    await expect(results[0]).resolves.toEqual({ status: 'dismissed' })
    await waitFor(() => expect(isScrollLocked()).toBe(false))
    expect(getOpener()).toHaveFocus()
  })
})

describe('windows', () => {
  afterEach(() => vi.restoreAllMocks())

  const openWindows = () => {
    const view = renderManager()
    void view.open({ name: 'First', isModal: false })
    void view.open({ name: 'Second', isModal: false })
    return view
  }

  it('does not lock scroll', () => {
    openWindows()
    expect(isScrollLocked()).toBe(false)
  })

  it('opens each window offset from the others', async () => {
    // jsdom has no layout; without a viewport every offset is clamped to zero.
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000)
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800)
    openWindows()
    await waitFor(() =>
      expect(queryDialog('Second')?.style.transform).toBe(
        'translateX(32px) translateY(32px)',
      ),
    )
    expect(queryDialog('First')?.style.transform).toBe('none')
  })

  it('keeps every window open when another window or the page is clicked', async () => {
    const { user } = openWindows()
    await user.click(screen.getByRole('heading', { name: 'First' }))
    await user.click(screen.getByRole('heading', { name: 'Second' }))
    await user.click(screen.getByRole('main'))
    expect(queryDialog('First')).not.toBeNull()
    expect(queryDialog('Second')).not.toBeNull()
  })

  it('brings a clicked window to the front', async () => {
    const { user } = openWindows()
    expect(Number(layerOf('Second')?.match(/\+ (\d)/)?.[1])).toBe(1)
    await user.click(screen.getByRole('heading', { name: 'First' }))
    expect(layerOf('First')).toContain('+ 1')
    expect(layerOf('Second')).toContain('+ 0')
  })

  // Radix orders layers by mount time, so on its own it would close "Second" here.
  it('sends Escape to the front window, not the last mounted one', async () => {
    const { user } = openWindows()
    await user.click(screen.getByRole('button', { name: 'Finish First' }).parentElement!) // the body always has a parent
    await user.keyboard('{Escape}')
    await expectGone('First')
    expect(queryDialog('Second')).not.toBeNull()
  })

  it('does not close a modal when a window above it is clicked', async () => {
    const { open, user } = renderManager()
    void open({ name: 'Under' })
    void open({ name: 'Above', isModal: false })
    await user.click(screen.getByRole('heading', { name: 'Above' }))
    expect(queryDialog('Under')).not.toBeNull()
    expect(queryDialog('Above')).not.toBeNull()
  })
})

describe('rules', () => {
  it('does not let Escape pass through a front entry that ignores it', async () => {
    const { open, user } = renderManager()
    void open({ name: 'Under' })
    void open({ name: 'Locked', shouldCloseOnEscape: false })
    await user.keyboard('{Escape}')
    expect(queryDialog('Under')).not.toBeNull()
    expect(queryDialog('Locked')).not.toBeNull()
  })

  it('dismisses everything with dismissAll', async () => {
    const { open, handle } = renderManager()
    const results = Promise.all([open({ name: 'One' }), open({ name: 'Two' })])
    act(() => handle.modals?.dismissAll())
    await expect(results).resolves.toEqual([
      { status: 'dismissed' },
      { status: 'dismissed' },
    ])
  })

  it('settles pending promises when the provider unmounts', async () => {
    const { open, unmount } = renderManager()
    const result = open({ name: 'One' })
    unmount()
    await expect(result).resolves.toEqual({ status: 'dismissed' })
  })

  it('returns focus to an explicit opener', async () => {
    const { handle, user } = renderManager()
    act(() => {
      void handle.modals?.open(Demo, { name: 'One' }, { opener: getOpener() })
    })
    await user.keyboard('{Escape}')
    await expectGone('One')
    await waitFor(() => expect(getOpener()).toHaveFocus())
  })
})
