---
name: claude-md-improver
description: Audits CLAUDE.md and AGENTS.md repository instructions against Anthropic's official claude-md-management quality rubric, prints a scored quality report, and only after approval makes targeted edits. Use when the user asks to audit, improve or update project memory files.
---

# Project memory improver

Audit and improve the instruction files a coding agent loads in this repository. This is adapted from Anthropic's official `claude-md-management` plugin so it works for both `CLAUDE.md` and `AGENTS.md`, which DeepSeek Harness loads as project instructions.

**This skill can write to instruction files, but only after presenting a quality report and receiving explicit user approval.**

## Phase 1 — Discovery

Use `glob` to find `**/CLAUDE.md`, `**/AGENTS.md`, `**/.claude.local.md` and `**/.claude/CLAUDE.md` (up to a reasonable cap). Also check the repository root and user-level instruction file if relevant. Do not follow symlinks outside the workspace. Typical locations:

| Type | Location | Purpose |
|---|---|---|
| Project root | `./CLAUDE.md` or `./AGENTS.md` | Primary shared project context |
| Local overrides | `./.claude.local.md` or `AGENTS.local.md` | Personal, gitignored notes |
| Package-specific | `./packages/*/CLAUDE.md` or `AGENTS.md` | Module-level context in a monorepo |
| Subdirectory | nested location | Feature or domain context |

## Phase 2 — Quality assessment

For each found file, read it and inspect the repository enough to verify its claims (commands, paths, architecture, environment). Evaluate with `references/quality-criteria.md` and the quick rubric below.

| Criterion | Weight | Check |
|---|---|---|
| Commands and workflows | High | Are build/test/dev/lint commands present and still correct? |
| Architecture clarity | High | Can an agent understand the structure and entry points? |
| Non-obvious patterns | Medium | Are gotchas and conventions documented? |
| Conciseness | Medium | No verbose explanations or restating what is obvious? |
| Currency | High | Does it reflect the current codebase? |
| Actionability | High | Are instructions executable rather than vague? |

Grades: A 90–100 comprehensive/current/actionable, B 70–89 good with gaps, C 50–69 basic, D 30–49 sparse or outdated, F 0–29 missing or severely outdated.

## Phase 3 — Report before editing

Always output the quality report before any update. For each file show its score and grade, a criterion table, specific issues with evidence, and recommended additions. Start with a summary: files found, average score, files needing update. Do not modify anything yet.

## Phase 4 — Targeted updates

After the report, ask for confirmation. Then make only targeted edits, following `references/update-guidelines.md` and `references/templates.md`:

- Add commands and workflows you verified in this repository.
- Add non-obvious gotchas, package relationships, working test approaches and configuration quirks.
- Remove or correct stale instructions and failed commands.
- Avoid restating the code, generic advice, one-off fixes and verbose prose.
- Show the proposed diff and why it helps before applying it. Preserve the existing structure and the user's wording unless it is wrong.

## Phase 5 — Apply and verify

After approval, apply changes with the `edit` tool, preserving unrelated content. Re-read the result and point out any claim you could not verify. Summarize which files changed and why.
