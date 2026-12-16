#!/usr/bin/env node
/**
 * Generate the machine-specific Loader patches for dsh-Claude-Plugins.
 *
 * Two bundles cannot ship a fixed cordis.patch.yml:
 *   - claude-language-servers needs the absolute path of the Node executable
 *     and of its bundled language-server entry files.
 *   - claude-security-guidance needs an absolute configPath and pluginRoot.
 *
 * The generated files are ignored by git. Re-run this script whenever the
 * repository, Node, or the installed dependencies move.
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const slash = (value) => value.replaceAll('\\', '/')
const nodeExecutable = process.execPath
const lspDir = path.join(root, 'claude-language-servers')

const lspEntries = {
  typescript: path.join(lspDir, 'node_modules', 'typescript-language-server', 'lib', 'cli.mjs'),
  pyright: path.join(lspDir, 'node_modules', 'pyright', 'langserver.index.js'),
  typescriptCompiler: path.join(lspDir, 'node_modules', 'typescript', 'package.json'),
}

let missing = 0
for (const [label, file] of Object.entries(lspEntries)) {
  if (fs.existsSync(file)) continue
  missing += 1
  console.error(`[claude-language-servers] missing ${label}: ${file}`)
}
if (missing > 0) {
  console.error('\nInstall the bundle dependencies first (from the repository root):')
  console.error('  pnpm --dir claude-language-servers install --ignore-scripts')
  console.error('  pnpm --dir claude-security-guidance install --ignore-scripts')
  console.error('Then run: node scripts/setup.mjs')
  process.exit(1)
}

const extensionToLanguage = {
  typescript: {
    '.ts': 'typescript',
    '.tsx': 'typescriptreact',
    '.js': 'javascript',
    '.jsx': 'javascriptreact',
    '.mts': 'typescript',
    '.cts': 'typescript',
    '.mjs': 'javascript',
    '.cjs': 'javascript',
  },
  python: {
    '.py': 'python',
    '.pyi': 'python',
  },
}

const lspPatch = [
  {
    insert: [
      { id: 'claude-lsp', name: '@deepseek-ai/dsh-lsp' },
      {
        id: 'claude-lsp-stdio',
        name: '@deepseek-ai/dsh-lsp-stdio',
        config: {
          servers: {
            typescript: {
              command: slash(nodeExecutable),
              args: [slash(lspEntries.typescript), '--stdio'],
              extensionToLanguage: extensionToLanguage.typescript,
            },
            python: {
              command: slash(nodeExecutable),
              args: [slash(lspEntries.pyright), '--stdio'],
              extensionToLanguage: extensionToLanguage.python,
            },
          },
        },
      },
      { id: 'claude-lsp-tool', name: '@deepseek-ai/dsh-tool-lsp', config: {} },
    ],
  },
]

fs.writeFileSync(
  path.join(lspDir, 'cordis.patch.yml'),
  `${JSON.stringify(lspPatch, null, 2)}\n`,
  'utf8',
)
console.log(`wrote claude-language-servers/cordis.patch.yml (Node: ${nodeExecutable})`)

const securityDir = path.join(root, 'claude-security-guidance')
if (process.platform === 'win32') {
  const securityPatch = [
    {
      insert: [
        {
          id: 'claude-security-guidance-hooks',
          name: '@deepseek-ai/dsh-hooks-claude-code',
          config: {
            configPath: slash(path.join(securityDir, 'hooks.dsh.json')),
            pluginRoot: slash(path.join(securityDir, 'assets', 'security-guidance')),
            defaultTimeoutMs: 60000,
          },
        },
      ],
    },
  ]
  fs.writeFileSync(
    path.join(securityDir, 'cordis.patch.yml'),
    `${JSON.stringify(securityPatch, null, 2)}\n`,
    'utf8',
  )
  console.log('wrote claude-security-guidance/cordis.patch.yml')

  const python = spawnSync('python.exe', ['--version'], { encoding: 'utf8' })
  if (python.error || python.status !== 0) {
    console.warn(
      '\n[warning] python.exe was not found on PATH. The security-guidance hook command uses',
    )
    console.warn('python.exe from PATH. Install Python 3 and make sure python.exe is reachable,')
    console.warn('or edit the command in claude-security-guidance/hooks.dsh.json.')
  } else {
    console.log(`found Python: ${(python.stdout || python.stderr || '').trim()}`)
  }
} else {
  console.warn(
    '\n[skip] claude-security-guidance is currently Windows-only (its hook command uses',
  )
  console.warn('Windows PowerShell). No cordis.patch.yml was generated for it on this platform.')
}

console.log('\nNext steps:')
console.log('1. In DeepSeek Harness, open Plugins and add each claude-* directory as a local bundle.')
console.log('2. Or install with plugin_manager install_bundle using the absolute bundle directory.')
console.log('3. After changing generated configs, toggle the affected Loader row off and on.')
console.log('4. Run: node scripts/validate.mjs')
