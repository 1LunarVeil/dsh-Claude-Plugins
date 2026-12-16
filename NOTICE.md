# Notices and third-party attribution

`dsh-Claude-Plugins` is an **unofficial** community adaptation for DeepSeek Harness (DSH). It is not affiliated with, sponsored by, or endorsed by Anthropic, Upstash, Microsoft, or the DeepSeek Harness maintainers. “Claude”, “Claude Code”, “Context7”, “Playwright”, “DeepSeek Harness” and other names are used only to describe the material being adapted or connected.

## License scope

- Original code, scripts, documentation and the adapters in this repository are released under the MIT License in `LICENSE` (Copyright © 2026 dsh-Claude-Plugins contributors).
- Prompt text, agent role prompts, skill text, hook scripts and other material adapted or copied from Anthropic's official Claude Code plugins remain under the **Apache License 2.0**. Each bundle keeps a copy as `LICENSE.upstream` (and `claude-dev-workflow/skills/frontend-design/LICENSE.txt` for the upstream frontend-design skill). Their `NOTICE.md` files record the source plugin, version, commit and the changes made for DSH.

## Upstream Anthropic plugins

Upstream repository: <https://github.com/anthropics/claude-plugins-official>  
Upstream snapshot used: commit `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5` (2026-12-15).

| Our bundle | Adapted from | Version | Files |
|---|---|---|---|
| `claude-dev-workflow` | `code-review` | 1.0.1 | `skills/code-review` |
| | `feature-dev` | 1.0.1 | `skills/feature-dev`, role prompts in `references/agents` |
| | `code-simplifier` | 1.0.0 | `skills/code-simplifier` |
| | `pr-review-toolkit` | 1.0.1 | `skills/pr-review`, role prompts in `references/agents` |
| | `frontend-design` | 1.1.1 | `skills/frontend-design` |
| | `commit-commands` | 1.0.1 | `skills/commit`, `skills/commit-push-pr`, `skills/clean-gone` |
| | `claude-md-management` | 1.0.0 | `skills/claude-md-improver` and its references |
| `claude-learning-toolkit` | `learning-output-style` | 1.0.1 | `skills/learning-mode` |
| | `explanatory-output-style` | 1.0.1 | `skills/explanatory-mode` |
| | `mcp-server-dev` | not declared | `skills/build-mcp-server`, `skills/build-mcp-app`, `skills/build-mcpb` and references |
| `claude-security-guidance` | `security-guidance` | 2.0.27 | `assets/security-guidance/hooks/` (Python hook, patterns and helpers) |
| `claude-language-servers` | `typescript-lsp` | 1.0.0 | server declarations translated to DSH LSP config |
| | `pyright-lsp` | 1.0.0 | server declarations translated to DSH LSP config |
| `claude-mcp-connectors` | `external_plugins/context7` (Upstash) | n/a | MCP endpoint declaration |
| | `external_plugins/playwright` (Microsoft) | n/a | MCP server declaration |

The per-bundle `NOTICE.md` files contain more detail on changes (prompt rewrites for DSH tools, hook tool-name mapping, URL/protocol adjustments and so on). Upstream material is used under Apache-2.0; the upstream copyright and license notices must be kept when redistributing it.

## Runtime dependencies (not vendored in this repository)

Dependencies are installed by the user with pnpm and are not committed. See each bundle's `package.json` / `pnpm-lock.yaml` for exact versions and integrity data.

- `@deepseek-ai/dsh-lsp`, `@deepseek-ai/dsh-lsp-stdio`, `@deepseek-ai/dsh-tool-lsp` — DeepSeek Harness, 0.3.0-rc.2
- `@deepseek-ai/dsh-hooks-claude-code`, `@deepseek-ai/dsh-hook-protocol` — DeepSeek Harness, 0.3.0-rc.2
- `typescript-language-server@6.1.0`, `typescript@6.0.3`, `pyright@1.1.414` — language servers/tools; see their packages for licenses
- Context7 is a hosted service by Upstash; Playwright MCP is provided by Microsoft (`@playwright/mcp@0.0.87` is downloaded through `npx` at runtime). Their server code is not included in this repository and their own terms and privacy policies apply.

## No warranty

Everything here is provided “as is”. Security and automation plugins can execute local commands, modify files, browse the web and operate on Git/GitHub. Only use them on systems and targets you are authorized to test.
