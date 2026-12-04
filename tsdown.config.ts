import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2022',
  dts: true,
  clean: true,
  sourcemap: true,
  // Plain CSS file shipped next to the JS; consumers import 'react-winkit/styles.css'.
  copy: ['src/styles.css'],
})
