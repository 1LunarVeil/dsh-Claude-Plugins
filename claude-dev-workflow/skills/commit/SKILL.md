---
name: commit
description: Creates one clean git commit from the current repository changes, converted from Anthropic's official commit-commands plugin. Use when explicitly asked to commit or invoked as /commit. Reviews status and diffs, excludes secrets and unrelated files, stages the right files and writes a focused message.
---

# Create a git commit

The user explicitly invoked the commit workflow. Turn the current changes into one clean commit; do not push and do not amend an existing commit unless the user asked.

1. **Inspect the repository.** Run `git status --short`, `git diff --stat`, `git diff` (unstaged) and `git diff --cached` (staged). Read `git branch --show-current` and `git log --oneline -10` to match the repository's message style.
2. **Check for safety.** Look through every diff you are about to include for credentials, private keys, `.env` files, tokens, large generated artifacts, local editor state and unrelated changes. Never stage these. If the user already staged something suspicious, warn them and stop before committing.
3. **Stage deliberately.** Stage the relevant paths by explicit path (`git add -- <paths>`). If there are unrelated unstaged changes, leave them unstaged. Do not use `git add -A` blindly.
4. **Write the message.** Use an imperative subject of at most about 72 characters, then a short body explaining what changed and why. Follow the repository's existing convention. Do not claim tests passed unless they did.
5. **Commit.** Create the commit (for example with a heredoc or multiple `-m` arguments). If there is nothing to commit, report that instead.
6. **Report.** Show the commit hash and subject, the files included, and anything deliberately left out.
