# Upstream notice

This bundle adapts prompt material from Anthropic's official Claude Code plugin repository at upstream git commit `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5` (2026-12-15). Upstream project: <https://github.com/anthropics/claude-plugins-official>.

Source plugins and versions (from each plugin's `.claude-plugin/plugin.json`):

| Source plugin | Version | Used for |
|---|---|---|
| `code-review` | 1.0.1 | `skills/code-review` |
| `feature-dev` | 1.0.1 | `skills/feature-dev` and its agent role prompts |
| `code-simplifier` | 1.0.0 | `skills/code-simplifier` |
| `pr-review-toolkit` | 1.0.1 | `skills/pr-review` and its agent role prompts |
| `frontend-design` | 1.1.1 | `skills/frontend-design` (body and LICENSE.txt retained) |
| `commit-commands` | 1.0.1 | `skills/commit`, `skills/commit-push-pr`, `skills/clean-gone` |
| `claude-md-management` | 1.0.0 | `skills/claude-md-improver` and its references |

Upstream files are licensed under the Apache License 2.0 (a copy is kept as `LICENSE.upstream`; `skills/frontend-design/LICENSE.txt` is the upstream per-skill copy).

Changes for DeepSeek Harness: prompts were rewritten or trimmed to use native `subagent`, `ask_user_question`, task, filesystem and shell tools instead of Claude Code commands, agent types, fixed Claude model tiers and `$ARGUMENTS` substitution; slash-command prompts became loadable skills; PR commenting was reduced to an opt-in summary-level `gh pr comment`; destructive branch cleanup now requires explicit confirmation; project memory handling covers both `CLAUDE.md` and `AGENTS.md`. No upstream scripts or hooks are executed by this bundle.
