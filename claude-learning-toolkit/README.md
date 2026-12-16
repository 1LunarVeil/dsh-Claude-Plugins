# Claude learning toolkit for DeepSeek Harness

Five on-demand DeepSeek Harness skills adapted from three Anthropic official Claude Code plugins: learning and explanatory response styles plus MCP server development guides, without changing the default behaviour of every session.

## Included skills

| Skill | Invoke | Adapted from | Purpose |
|---|---|---|---|
| `learning-mode` | `/learning-mode` | `learning-output-style` 1.0.1 | Ask the user to write short (5–10 line) meaningful code contributions at decision points, explain trade-offs and combine interactive learning with explanatory insight. |
| `explanatory-mode` | `/explanatory-mode` | `explanatory-output-style` 1.0.1 | Add brief educational `★ Insight` notes about implementation choices and codebase patterns while staying focused on the task. |
| `build-mcp-server` | `/build-mcp-server` | `mcp-server-dev` | Design an MCP server: use-case questions, deployment model (remote HTTP vs local stdio/MCPB), tool design, auth and handoff to the other two guides. |
| `build-mcp-app` | `/build-mcp-app` | `mcp-server-dev` | Build an MCP app with interactive UI/widgets: MCP UI resources, iframe sandboxing, payload budgets, widget templates. |
| `build-mcpb` | `/build-mcpb` | `mcp-server-dev` | Package a local MCP server as an MCPB bundle; manifest schema, local security and distribution. |

The two output styles were **always-on SessionStart hooks** upstream. In this conversion they are opt-in skills: invoke one when you want that response style. The loaded skill remains in the session's context, but a new session starts in the normal DSH style unless you invoke it again. This avoids silently changing every session's tone. They change instructions only — they do not grant tools or change permissions.

The `mcp-server-dev` skills are largely copied with their `references/` files. They are general MCP design guidance; Claude-specific host features (Claude apps/connectors, MCP App rendering, elicitation support, MCPB installation) are not guaranteed by DeepSeek Harness. Each skill begins with this caveat. Use DSH's own `@deepseek-ai/dsh-mcp-client` to connect built servers (see the MCP bundle).

## Files and operation

`index.js` is a tiny Host skill provider that registers the five Markdown files under `skills/`; `cordis.patch.yml` inserts row `claude-learning-toolkit-skills` (`@local/claude-learning-toolkit`). `skills/index.json` is the provider's catalog; `skills/<name>/references/` holds the upstream MCP guide references. `locale/` and `icon.svg` supply Plugin Manager metadata.

Disable the row or bundle in **Plugins** to hide the skills. Removing this bundle only removes your profile's link; the upstream repository is untouched.

## Verification

See [docs/VERIFICATION.md](../docs/VERIFICATION.md) for the live skill-catalog check and loads. Source attribution and changes are in `NOTICE.md`; upstream license is `LICENSE.upstream`.
