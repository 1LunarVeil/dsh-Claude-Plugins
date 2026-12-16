---
name: clean-gone
description: Safely cleans local branches whose upstream was deleted ([gone]), including associated Git worktrees, converted from Anthropic's official commit-commands plugin. Lists candidates and asks for confirmation before any force removal. Use only when the user explicitly asks to prune [gone] branches.
---

# Clean up [gone] branches safely

This is the destructive member of the official commit-commands plugin. The original ran a `git branch -D` pipeline immediately; this DeepSeek Harness adaptation always lists candidates and asks for explicit confirmation before deleting anything.

1. **List.** Run `git branch -vv` and identify local branches whose tracking information says `[gone]`. Branches prefixed with `+` have a linked worktree. Run `git worktree list --porcelain` and map any linked worktree to its branch.
2. **Report and confirm.** Show the branch names, their last commit, upstream, and any worktree paths that would be removed. Ask the user to confirm. If no branches are marked `[gone]`, say no cleanup is needed and stop. Do not delete anything before the user confirms.
3. **Handle worktrees.** For each confirmed branch with a linked worktree, remove that worktree only if it is clearly the one for this branch and is not the main worktree. Prefer `git worktree remove <path>` (without `--force`). If it is dirty, report that and ask separately before forcing.
4. **Delete.** After confirmation use `git branch -d <branch>` first. If Git refuses because the branch is not merged, explain why and ask again before using `git branch -D <branch>`.
5. **Report** every removed worktree and branch, and anything skipped or refused. Never touch remote branches.
