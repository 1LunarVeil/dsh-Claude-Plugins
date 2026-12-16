# Upstream notice

Converted from Anthropic's official `claude-plugins-official` marketplace (git commit `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5`, 2026-12-15), specifically:

- `external_plugins/context7` by Upstash: `.mcp.json` declares the hosted HTTP endpoint `https://mcp.context7.com/mcp?client=claude-code-plugin`; README describes anonymous use with optional `CONTEXT7_API_KEY`.
- `external_plugins/playwright` by Microsoft: `.mcp.json` declares `npx @playwright/mcp@latest`.

Upstream project: <https://github.com/anthropics/claude-plugins-official>. The repository license copy is `LICENSE.upstream`; the MCP servers themselves are maintained by Upstash / Microsoft and their own terms apply.

DeepSeek Harness adaptation: the Claude `.mcp.json` declarations became `@deepseek-ai/dsh-mcp-client` Loader rows. The Context7 URL drops the upstream `?client=claude-code-plugin` query parameter: a live probe showed that variant returns HTTP 401 with an OAuth challenge, while `https://mcp.context7.com/mcp` completes the MCP initialize handshake anonymously. OAuth authorization is not configured in this bundle. The Playwright package was pinned to `@playwright/mcp@0.0.87` and invoked with `npx -y` in non-interactive mode. Context7 uses eager tool loading; Playwright uses on-demand tool loading and longer startup/tool timeouts. No server code was copied into this bundle.
