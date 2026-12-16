# Claude development workflow for DeepSeek Harness

This is a native DeepSeek Harness **bundle** built from seven Anthropic Claude Code official plugins that are frequently used in day-to-day development. It does not load Claude Code plugins directly: the original prompts were converted to nine on-demand DSH skills, registered by a small Host provider.

> **Side effects to review:** `commit` creates a commit; `commit-push-pr` commits, pushes and opens a GitHub PR; `code-review --comment` publishes a comment on the PR; `clean-gone` deletes local branches and worktrees after explicit confirmation; `pr-review simplify` and `code-simplifier` edit code. Check the planned branch, files, comment and target before running these skills on a real repository. The push/comment skills call `gh`; the `clean-gone` and project-memory update flows have built-in confirmation gates, the others rely on your explicit invocation. Try them on a test repository first.

## Included skills

| Skill | Invoke | Adapted from | What it does |
|---|---|---|---|
| `code-review` | `/code-review [PR number\|URL] [--comment]` | `code-review` | High-signal PR review with independent reviewers and verifier subagents; opt-in summary comment with `gh`. |
| `feature-dev` | `/feature-dev <feature request>` | `feature-dev` | Discover, ask questions, compare architectures, wait for approval, implement, then review. |
| `code-simplifier` | `/code-simplifier [paths]` | `code-simplifier` | Behavior-preserving simplification of recently changed code. |
| `pr-review` | `/pr-review [all\|comments\|tests\|errors\|types\|code\|simplify] [parallel]` | `pr-review-toolkit` | Specialist review subagents aggregated into a severity-ranked report. |
| `frontend-design` | `/frontend-design <brief>` | `frontend-design` | Intentional visual direction, typography, layout and copy guidance. |
| `commit` | `/commit` | `commit-commands` | Inspect diffs, exclude secrets/unrelated files and create one clean commit. |
| `commit-push-pr` | `/commit-push-pr` | `commit-commands` | Commit, push a feature branch and open a GitHub PR with `gh`. |
| `clean-gone` | `/clean-gone` | `commit-commands` | List `[gone]` branches and worktrees, ask for confirmation, then clean safely. |
| `claude-md-improver` | `/claude-md-improver` | `claude-md-management` | Score and improve `CLAUDE.md` / `AGENTS.md` repository instructions, only after approval. |

The model can also load a skill through the `skill` tool when the task matches its description. Skill text lives under `skills/<name>/SKILL.md`; references and original role prompts live beside it under `references/`.

## Usage notes

- Type `/code-review 42`, `/feature-dev add OAuth login` or any other name above in the composer. The text after the name is passed to the skill as the argument/request.
- The PR and commit skills need `git`. PR skills also need the GitHub CLI (`gh`) authenticated against the repository. If `gh` is missing, they state the limitation and fall back to local git information; they never invent PR metadata.
- Subagent orchestration uses DSH's `subagent` tool. Fixed Claude model tiers (`haiku`/`sonnet`/`opus`) from the originals were removed; the calling agent may choose a faster model if its subagent tool offers one.
- `code-review --comment` posts **one summary-level** PR comment. Inline review comments from the Claude original are not implemented.
- `clean-gone` is intentionally safer than the upstream command: it lists candidates and waits for explicit confirmation, prefers non-force worktree removal and `git branch -d`, and asks again before `-D`.
- `frontend-design` retains its upstream `LICENSE.txt` and full text. `code-simplifier` is one of the original specialist agents; its role prompt is also available to `pr-review`.

## Install and enable

The bundle is already installed in the `desktop` profile with `plugin_manager` `install_bundle`. Its only Loader row is `claude-dev-workflow-skills` (package `@local/claude-dev-workflow`). Disable that row or the bundle in **Plugins** to remove all nine skills.

Files: `index.js` (Host provider), `cordis.patch.yml` (inserts the provider row), `skills/` (catalog and Markdown), `locale/` (metadata), `icon.svg`, README and NOTICE.

## Verification

See [docs/VERIFICATION.md](../docs/VERIFICATION.md) and [README](../README.md) for live checks (provider rows, catalog contents, skill loads and example runs). Installation alone is not claimed as proof of every workflow.

## Source and license

Adapted from Anthropic's official Claude Code plugins at commit `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5`; see `NOTICE.md`. Upstream material is Apache-2.0 (`LICENSE.upstream`).
