import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'
import * as axeMatchers from 'vitest-axe/matchers'
import { afterEach, expect } from 'vitest'

// Animations finish immediately; their look is checked in a real browser.
MotionGlobalConfig.skipAnimations = true

expect.extend(axeMatchers)
afterEach(cleanup)
