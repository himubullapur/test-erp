/**
 * Export docs/diagrams/*.mmd → PNG + SVG in docs/diagrams/images/
 * Run: node scripts/export-diagrams.mjs
 */
import { execSync } from 'node:child_process'
import { readdirSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'docs', 'diagrams')
const outDir = join(srcDir, 'images')
const config = join(root, 'docs', 'mermaid-config.json')

if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true })

const files = readdirSync(srcDir).filter((f) => f.endsWith('.mmd')).sort()

for (const file of files) {
  const base = file.replace(/\.mmd$/, '')
  const input = join(srcDir, file)
  for (const ext of ['png', 'svg']) {
    const output = join(outDir, `${base}.${ext}`)
    const cmd = `npx --yes @mermaid-js/mermaid-cli@11.4.0 -i "${input}" -o "${output}" -c "${config}" -b transparent -s 2`
    console.log(`→ ${base}.${ext}`)
    execSync(cmd, { stdio: 'inherit', cwd: root })
  }
}

console.log(`\nDone. ${files.length} diagrams → docs/diagrams/images/`)
