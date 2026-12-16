---
name: pr-review
description: Comprehensive review of local changes or a pull request using Anthropic's official pr-review-toolkit prompts. Invoke /pr-review [all|comments|tests|errors|types|code|simplify] [parallel]. Spawns specialist subagents for comments, tests, error handling, types, general code quality and simplification, then aggregates findings by severity.
---

# Comprehensive PR review

Run a multi-aspect review of the current changes using specialist prompts adapted from Anthropic's official `pr-review-toolkit` plugin. The user's text after `/pr-review` selects aspects and an execution mode.

## Arguments

- Optional aspects: `comments`, `tests`, `errors`, `types`, `code`, `simplify`; default is all applicable aspects. `all` is also accepted.
- Optional `parallel`: run the selected subagents at the same time. Default is sequential so each report is easy to follow.
- If the user gives a PR number or URL, review that PR's diff. Otherwise review the working tree changes (`git diff`, staged diff and untracked files) and say which scope you used.

## Workflow

1. **Inspect scope.** Run `git status` and `git diff --stat`; use `gh pr view`/`gh pr diff` when a PR is named and `gh` is available. Identify changed files and their types. Read `AGENTS.md` and `CLAUDE.md` files that apply to the changed paths.
2. **Choose applicable aspects.**
   - `code` — general code review for project guidelines, bugs, security and quality (always applicable).
   - `tests` — test coverage quality and completeness when tests or new behavior changed.
   - `comments` — accuracy and maintainability of added or changed comments/docs.
   - `errors` — silent failures, swallowed exceptions, bad fallbacks and missing error propagation when error handling changed.
   - `types` — type design, invariants, encapsulation when types were added or changed.
   - `simplify` — clarity and maintainability polish; run after the review aspects pass or when the user asks for it. This one may edit code; the review aspects must stay read-only.
3. **Launch subagents.** Read the matching role prompt from `references/agents/` and pass its role instructions plus the changed files, the scope and the applicable `AGENTS.md`/`CLAUDE.md` rules in the `subagent` task. The files are `code-reviewer.md`, `pr-test-analyzer.md`, `comment-analyzer.md`, `silent-failure-hunter.md`, `type-design-analyzer.md` and `code-simplifier.md`. Do not rely on fixed Claude model names. For `parallel`, issue multiple `subagent` calls in one assistant message; otherwise run them one at a time. Subagents do not see this conversation, so include everything they need.
4. **Aggregate.** Present:
   - **Critical issues** (must fix before merge)
   - **Important issues** (should fix)
   - **Suggestions** (nice to have)
   - **Strengths** (what is done well)
   For every finding include the specialist, `path:line`, the concrete problem, and the recommended action. Drop duplicates and unsupported guesses.
5. **Action plan.** Finish with a short ordered plan: fix critical issues first, then important ones, consider suggestions, and re-run the relevant review after fixes.

## Notes

- If `gh` is unavailable or there is no PR, review the local diff and state the limitation.
- The `simplify` subagent may make code changes; all other specialists only report.
- Do not claim a review aspect ran if its subagent failed. Report the failure and the aspects that did complete.
