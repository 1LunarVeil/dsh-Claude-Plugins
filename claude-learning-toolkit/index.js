/**
 * Host skill provider for the Claude learning toolkit bundle.
 *
 * The skills are ordinary Markdown instructions stored beside this module. They are
 * registered as one bundled provider so they are available in every workspace and
 * appear in the model catalog only as short name + description summaries.
 */
import { readFile } from 'node:fs/promises'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const PROVIDER_NAME = 'claude-learning-toolkit'
const SKILLS_ROOT = fileURLToPath(new URL('./skills/', import.meta.url))
const MANIFEST_URL = new URL('./skills/index.json', import.meta.url)
const manifest = JSON.parse(await readFile(MANIFEST_URL, 'utf8'))

const summarize = (entry) => {
  const directory = join(SKILLS_ROOT, entry.dir)
  return {
    name: entry.name,
    description: entry.description,
    invocation: {
      modelInvocable: entry.invocation?.modelInvocable !== false,
      userInvocable: entry.invocation?.userInvocable !== false,
    },
    provider: PROVIDER_NAME,
    source: 'bundled',
    rank: 600,
    resourceBase: { kind: 'directory', path: directory.split(sep).join('/') },
    locator: join(directory, 'SKILL.md'),
  }
}

const candidates = manifest.map(summarize)
const byName = new Map(candidates.map((candidate) => [candidate.name, candidate]))

function stripFrontmatter(raw) {
  return raw.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/u, '').trim()
}

const provider = {
  name: PROVIDER_NAME,
  async list() {
    return { candidates, complete: true }
  },
  async get(candidate) {
    const selected = byName.get(candidate.name)
    if (!selected) return undefined
    const raw = await readFile(selected.locator, 'utf8')
    const { rank: _rank, locator: _locator, ...summary } = selected
    return { ...summary, content: stripFrontmatter(raw) }
  },
}

export const name = 'claude-learning-toolkit-skills'
export const inject = ['skills']

export function apply(ctx) {
  ctx.skills.registerProvider(() => provider)
}
