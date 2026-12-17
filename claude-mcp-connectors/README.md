# Claude MCP connectors for DeepSeek Harness

This configuration-only bundle converts two MCP servers declared by Anthropic's official external Claude plugins into native DeepSeek Harness `@deepseek-ai/dsh-mcp-client` rows. It uses DeepSeek Harness's own MCP client — no Claude Code runtime is involved.

> **Read before using:** Context7 sends your queries to a hosted service. Playwright controls a real Chrome browser and its tool set includes `browser_run_code_unsafe`, which its own description calls RCE-equivalent in the Playwright process, plus page reads and form filling. Use it only on sites and data you are authorized to access, prefer a dedicated browser profile/test site, and review its generated `.playwright-mcp/` snapshots before sharing them. Do not point either server at secrets you would not share with that service.

## Rows and tools

| Row id / serverName | Source | Transport | Tool loading | Tools observed |
|---|---|---|---|---|
| `claude-mcp-context7` / `context7` | Upstash Context7 (`external_plugins/context7`) | streamable HTTP to `https://mcp.context7.com/mcp` | eager | `mcp__context7__resolve-library-id`, `mcp__context7__query-docs` |
| `claude-mcp-playwright` / `playwright` | Microsoft Playwright MCP (`external_plugins/playwright`) | stdio: `npx -y @playwright/mcp@0.0.87` | on-demand | 25 browser tools; first use loads chosen tools with `mcp__playwright__load_tools` |

### Context7

Ask about a library and the model calls `mcp__context7__resolve-library-id` then `mcp__context7__query-docs` to get version-specific documentation from Context7. The upstream `.mcp.json` used `https://mcp.context7.com/mcp?client=claude-code-plugin`; a live probe against that URL returned **HTTP 401 with an OAuth challenge** (the Claude client supplies OAuth). This bundle drops the `client` query parameter: `https://mcp.context7.com/mcp` completed the MCP initialize handshake anonymously in testing. No OAuth or API-key configuration is included. Anonymous use shares public rate limits; to use a Context7 plan, add your own API key header/credential reference following Context7's documentation and reload the row.

### Playwright

The tools are loaded on demand to keep the tool list small. Call `mcp__playwright__load_tools` with exact names such as `browser_navigate`, `browser_snapshot` and `browser_close`, then call the loaded tools. Loading tools affects only the calling agent; resumed sessions and subagents start without them.

The upstream declaration used `npx @playwright/mcp@latest`. Here it is pinned to `@playwright/mcp@0.0.87` and called with `npx -y` so a non-interactive start cannot hang on a prompt. On first start npm may download the package; the server uses the installed Chrome browser (Chrome must be installed locally). It writes page snapshots to `.playwright-mcp/` in the session working directory. The Playwright server exposes powerful tools — including navigation, form filling, JavaScript evaluation and `browser_run_code_unsafe` (RCE-equivalent in the Playwright process, as its own description warns). Use it on sites and data you are authorized to access.

## Configuration

`cordis.patch.yml` inserts the two rows. Important fields:

- `serverName`, `transport`, `url` (Context7) or `command` + `args` (Playwright).
- `toolLoading: eager` for Context7 and `toolLoading: on-demand` for Playwright.
- `startupTimeoutMs: 30000` for Context7 and `180000` for Playwright; `toolCallTimeoutMs: 180000` for Playwright.
- `reconnect.enabled: true`, `maxAttempts: 3` for both.

No local dependencies are required for this bundle; the MCP client implementation is shipped with the DSH runtime (validated with DSH 0.3.0-rc.3). The source of each server is not copied into the bundle. The upstream license copy is `LICENSE.upstream` (see `NOTICE.md`).

Disable or remove `claude-mcp-context7` / `claude-mcp-playwright` rows or the bundle in **Plugins** to disconnect the servers. Since `npx` may have cached the Playwright package under the npm cache, that shared cache is not removed with the bundle.

## Verification

See [docs/VERIFICATION.md](../docs/VERIFICATION.md). In live testing, the Context7 tool resolved React and returned React `useState` documentation, and Playwright loaded `browser_navigate`, navigated to `https://example.com`, reported the page title and snapshot, then closed the browser. A direct probe of the upstream Context7 URL is also recorded there.
