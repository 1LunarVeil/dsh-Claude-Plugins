#!/usr/bin/env node
/**
 * Lightweight repository validation (no dependencies).
 * It checks every bundle manifest, locale, icon, skill index and basic privacy hygiene.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const errors = []
const warnings = []
const ok = (condition, message) => {
  if (!condition) errors.push(message)
}
const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    errors.push(`JSON parse failed: ${path.relative(root, file)} (${error.message})`)
    return undefined
  }
}

const packageDirs = fs.readdirSync(root).filter((name) => {
  const dir = path.join(root, name)
  return name.startsWith('claude-') && fs.statSync(dir).isDirectory()
})

let skillCount = 0
for (const name of packageDirs) {
  const dir = path.join(root, name)
  const manifest = readJson(path.join(dir, 'package.json'))
  if (!manifest) continue
  const patchRelative = manifest.dsh?.bundle?.patch
  ok(typeof patchRelative === 'string', `${name}: package.json has no dsh.bundle.patch`)
  if (typeof patchRelative === 'string') {
    ok(fs.existsSync(path.join(dir, patchRelative)), `${name}: missing ${patchRelative} (run node scripts/setup.mjs)`)
  }
  ok(typeof manifest.engines?.dsh === 'string' && manifest.engines.dsh.length > 0, `${name}: missing engines.dsh`)
  ok(fs.existsSync(path.join(dir, 'README.md')), `${name}: README.md missing`)
  ok(fs.existsSync(path.join(dir, 'NOTICE.md')), `${name}: NOTICE.md missing`)
  ok(fs.existsSync(path.join(dir, 'icon.svg')), `${name}: icon.svg missing`)
  for (const lang of ['en', 'zh']) {
    const locale = readJson(path.join(dir, 'locale', `${lang}.json`))
    if (locale) {
      ok(typeof locale.meta?.title === 'string' && locale.meta.title.length > 0, `${name}: locale/${lang}.json missing meta.title`)
      ok(typeof locale.meta?.description === 'string' && locale.meta.description.length > 0, `${name}: locale/${lang}.json missing meta.description`)
    }
  }
  const indexFile = path.join(dir, 'skills', 'index.json')
  if (fs.existsSync(indexFile)) {
    const entries = readJson(indexFile) || []
    for (const entry of entries) {
      const skillFile = path.join(dir, 'skills', entry.dir, 'SKILL.md')
      ok(fs.existsSync(skillFile), `${name}: missing ${path.relative(root, skillFile)}`)
      if (fs.existsSync(skillFile)) {
        const text = fs.readFileSync(skillFile, 'utf8')
        ok(text.startsWith('---') && text.includes(`name: ${entry.name}`), `${name}: bad frontmatter in ${entry.dir}`)
        ok(typeof entry.description === 'string' && entry.description.length < 500, `${name}: description too long for ${entry.name}`)
        skillCount += 1
      }
    }
  }
}

// Privacy scan over the files intended for publication (generated files and dependencies excluded).
// Build the patterns from pieces so this validator never matches its own source.
const privacyPatterns = [
  new RegExp('C:' + '[\\\\/]Users', 'i'),
  new RegExp('[\\\\/]Users[\\\\/][^\\\\/\\s]+'),
  new RegExp('D:' + '[\\\\/]MCP', 'i'),
  new RegExp('some' + '-need', 'i'),
  new RegExp('341' + '53'),
]
const generated = new Set([
  path.join('claude-language-servers', 'cordis.patch.yml'),
  path.join('claude-security-guidance', 'cordis.patch.yml'),
])
const walk = (dir, relative = '') => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === '.playwright-mcp' || entry.name === '__pycache__') continue
    const rel = path.join(relative, entry.name)
    if (generated.has(rel)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(full, rel)
      continue
    }
    if (!/\.(md|json|ya?ml|mjs|js|txt|svg)$/i.test(entry.name)) continue
    if (entry.name === 'pnpm-lock.yaml') continue
    const text = fs.readFileSync(full, 'utf8')
    for (const pattern of privacyPatterns) {
      if (pattern.test(text)) errors.push(`privacy pattern ${pattern} found in ${rel}`)
    }
  }
}
walk(root)

for (const required of ['README.md', 'LICENSE', '.gitignore', 'SECURITY.md', 'NOTICE.md', 'docs/VERIFICATION.md', 'docs/ECOSYSTEM.md', 'scripts/setup.mjs']) {
  ok(fs.existsSync(path.join(root, required)), `repository file missing: ${required}`)
}

if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length})`)
  for (const error of errors) console.error(`- ${error}`)
  process.exit(1)
}
for (const warning of warnings) console.warn(`warning: ${warning}`)
console.log(`OK: ${packageDirs.length} bundles, ${skillCount} skills; manifests, locales, icons, skill index and privacy scan passed.`)
console.log('This is a static check. Use docs/VERIFICATION.md and a live DSH profile for runtime proof.')
