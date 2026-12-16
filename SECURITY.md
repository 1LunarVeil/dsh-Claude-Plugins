# Security policy

## Scope and risk

`dsh-Claude-Plugins` adapts coding-assistant and security tooling. Several components execute arbitrary local commands or act on external services:

- **security-guidance hooks** run a Python process after DSH `write`/`edit` calls and read/write local state. They are **advisory only** and do not block tools. The LLM-based reviews are disabled by default.
- **Playwright MCP** can control a real browser and exposes `browser_run_code_unsafe` (RCE-equivalent in the Playwright process, by its own description), page reads and form filling.
- **Dev-workflow skills** can commit, push, open pull requests, post comments and delete local branches. `clean-gone` asks for confirmation before deleting.
- **LSP** launches local language-server processes.
- Plugin code and hooks run with the same permissions as your DeepSeek Harness profile. Review the code and test in a disposable repository/profile first.

Use the tools only on systems, accounts and targets you are authorized to test. No component here is a sandbox.

## Reporting a vulnerability

Please do not disclose a security issue in a public issue with exploit details. Use GitHub's **Security → Report a vulnerability** private advisory for this repository (if enabled), or open a minimal issue asking for a private contact channel. Include: affected bundle/version, DSH version, reproduction steps, impact and suggested mitigation. We aim to acknowledge reports and credit reporters unless anonymity is requested.

## Known limitations that are not vulnerabilities

- Pattern warnings can miss issues and produce false positives. They are not a security boundary or a replacement for code review/testing.
- The security-guidance hook bridge only supports a subset of Claude Code hook events; LLM review, commit review and key scan are disabled by default.
- Test fixtures or documentation may contain deliberately vulnerable-looking code snippets for demonstration. Do not run them.
- Third-party MCP servers have their own security model and terms; report server issues to their maintainers.
