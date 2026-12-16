---
name: code-review
description: High-signal pull request review adapted from Anthropic's official code-review plugin. Use for /code-review [PR number|URL] [--comment] or when asked to review a PR or branch diff. It fetches the PR, checks review scope, runs independent reviewer and verifier subagents, and reports only validated bugs and CLAUDE.md/AGENTS.md violations. --comment posts one summary comment with gh.
---

# High-signal code review

Review the pull request the user names, or the pull request for the current branch. If there is no PR, review the current branch against its merge base. The user's text after `/code-review` is the argument: a PR number or URL, plus optionally `--comment`.

This workflow is adapted from Anthropic's official `code-review` plugin. It keeps the independent-review and false-positive filtering discipline, while using DeepSeek Harness tools (`subagent`, `ask_user_question`, `read`, `grep`, `glob`, `pwsh`/`bash`) instead of Claude Code tools or fixed model tiers.

## Ground rules

- Use the repository's own conventions. Read the root `AGENTS.md` and `CLAUDE.md`, and any scoped file that governs a changed path. DeepSeek Harness loads both names as project instructions. Follow a more specific scoped file over the root file.
- Only call a tool if it serves the review. Do not make exploratory calls to test whether tools work. Tell every subagent the same.
- `subagent` calls are independent. To review in parallel, put several `subagent` calls in one assistant message. Give each subagent the complete task and relevant file paths because it may not share your context. Do not rely on Claude model names such as haiku, sonnet or opus; use a fast setting when a subagent call offers one, otherwise use the defaults.
- Reviewer subagents are read-only. Only the main agent may post a comment, and only when `--comment` was provided.
- If `gh` is unavailable or unauthenticated, fall back to local git information and say what could not be fetched. Never invent PR metadata or line numbers.

## Procedure

1. **Fetch the pull request.** If the user named a PR, run `gh pr view <ref> --json title,body,state,isDraft,author,files,comments,url,baseRefName,headRefName` and `gh pr diff <ref>`. Otherwise run `gh pr view --json ...` and `gh pr diff` for the current branch, falling back to `git diff` against the merge base. Stop and report if the PR is closed, is a draft, is an automated or obviously trivial change, or the current user already reviewed it. Still review AI-generated PRs. Remember the PR title, description, URL, base branch and changed files.
2. **Find applicable instructions.** List every `CLAUDE.md` and `AGENTS.md` that applies to a changed file (root plus ancestor directories). Read the relevant ones and quote exact rules when citing them.
3. **Summarize the change.** Inspect the diff and affected code. Write a short summary of intent, behavior changes and risk areas for yourself and the reviewers.
4. **Run four independent reviews.** Launch these in parallel (four `subagent` calls in one message) and give each the PR title/description/URL, the diff or instructions to fetch it, and the applicable instruction paths:
   - *Guidelines reviewer A* — audit CLAUDE.md/AGENTS.md compliance for the first half of the changed files. Only rules scoped to a file (or its parent directories) count.
   - *Guidelines reviewer B* — the same for the second half.
   - *Bug reviewer A* — inspect only the diff for definite bugs: syntax errors, type errors, missing imports, unresolved references, or logic that is certainly wrong. Flag only significant issues.
   - *Bug reviewer B* — inspect code introduced by the diff for definite security problems, incorrect logic, race conditions, data loss or broken error handling. Flag only significant issues.
   Tell every reviewer to return a list of issues, each with file:line, the reason it was flagged, evidence, and severity. Prompt them to be adversarial and not pad the list.
5. **Validate every candidate.** For each distinct issue from step 4, launch one independent verifier subagent with the description, the relevant snippet, and context. The verifier must try to disprove the finding by reading the code, checking definitions and call sites, and confirming the rule applies. Report only issues the verifier confirms with high confidence. Drop anything that is pre-existing, intentional, already handled, only a style nitpick, or would require speculation about inputs or state.
6. **Filter and report.** Keep only validated issues. Group them as **Critical**, **Important** or **Minor**. For each, give `path:line`, the concrete failure or violated rule, evidence, and the smallest sound fix. If nothing survives, say: `No issues found. Checked for bugs and CLAUDE.md/AGENTS.md compliance.` Do not post anything unless `--comment` was present.
7. **Optional comment.** With `--comment`, write a short summary with `gh pr comment <ref> --body-file <temp-file>` (or `gh pr comment --body-file` for the current branch). Before publishing, show the exact comment and target PR in your reply and get the user's confirmation unless the request explicitly asked to post it. This posts one summary-level comment, not inline comments. Remove the temporary file afterward. Stop without posting if `gh` is unavailable or the user did not pass `--comment`.

## Do not flag

- Pre-existing problems.
- Something that looks wrong but is actually correct.
- Pedantic style preferences a senior engineer would not raise, or anything a formatter/linter already catches.
- Subjective improvements or missing tests unless a repository rule explicitly requires them.
- A rule the code explicitly silences with a valid, documented ignore.
