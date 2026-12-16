---
name: commit-push-pr
description: Commits current changes, pushes a feature branch and opens a GitHub pull request with gh, converted from Anthropic's official commit-commands plugin. Use when explicitly asked to commit, push and open a PR or invoked as /commit-push-pr. Requires an authenticated gh CLI and a GitHub remote; never force-pushes.
---

# Commit, push and open a pull request

The user explicitly invoked this workflow. Follow the `commit` skill's safety checks for inspecting and staging changes. Before any push or PR creation, show the branch, commit, base branch and planned PR title to the user and get confirmation unless their request already clearly authorized all of those external side effects.

1. **Check prerequisites.** Run `git status`, `git branch --show-current`, `git remote -v`, `gh --version` and `gh auth status`. If `gh` is missing or not authenticated, create the commit if it is safe, but do not push and do not fabricate a PR; explain exactly what is still needed.
2. **Protect the base branch.** If the current branch is `main`, `master` or the repository's default branch, create a descriptive feature branch first (`git switch -c <name>`). Never commit directly to the default branch as part of this workflow.
3. **Review and commit.** Read both staged and unstaged diffs, exclude secrets and unrelated changes, stage by path, and create one focused commit with a message that matches the repository's style. Follow the repository's `AGENTS.md` / `CLAUDE.md` rules.
4. **Push without force.** Run `git push -u origin HEAD`. Never use `--force` or `--force-with-lease` here.
5. **Open the pull request.** Run `gh pr create --fill --base <default-branch>` when the PR does not exist yet, or edit the title and body with clear summary, testing and risk sections. Use a real heredoc or body file for a multiline body. If a PR for the branch already exists, show its URL instead of creating a duplicate.
6. **Report.** Return the commit hash, branch name, PR URL, and any checks you ran or could not run.
