// Reports the raw and gzipped size of the published entry files.
// Run after `pnpm build`. In GitHub Actions the table is also added to the job summary.
import { appendFileSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const files = ['dist/index.js', 'dist/index.cjs', 'dist/styles.css']

const kb = (bytes) => `${(bytes / 1000).toFixed(1)} kB`

const rows = files.map((file) => {
  const source = readFileSync(file)
  return { file, raw: source.length, gzip: gzipSync(source, { level: 9 }).length }
})

const table = [
  '| File | Raw | Gzip |',
  '| --- | --- | --- |',
  ...rows.map(({ file, raw, gzip }) => `| \`${file}\` | ${kb(raw)} | ${kb(gzip)} |`),
  '',
  'Peer dependencies (react, react-dom, motion, xstate, @radix-ui/react-dialog) are not included.',
].join('\n')

console.log(table)

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Package size\n\n${table}\n`)
}
