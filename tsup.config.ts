import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: ['react', 'react-dom'],
  // Plain CSS file shipped next to the JS; consumers import 'modal-kit/styles.css'.
  onSuccess: 'cp src/styles.css dist/styles.css',
})
