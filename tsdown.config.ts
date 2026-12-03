import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  dts: true,
  clean: true,
  sourcemap: true,
  // Plain CSS file shipped next to the JS; consumers import 'modal-kit/styles.css'.
  copy: ['src/styles.css'],
})
