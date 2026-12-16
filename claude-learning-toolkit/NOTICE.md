# Upstream notice

Adapted from Anthropic's official Claude Code plugins at upstream git commit `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5` (2026-12-15), upstream project <https://github.com/anthropics/claude-plugins-official>:

| Source plugin | Manifest version | Used for |
|---|---|---|
| `learning-output-style` | 1.0.1 | `skills/learning-mode` — the `additionalContext` text from its `SessionStart` hook |
| `explanatory-output-style` | 1.0.1 | `skills/explanatory-mode` — the `additionalContext` text from its `SessionStart` hook |
| `mcp-server-dev` | not declared | `skills/build-mcp-server`, `skills/build-mcp-app` and `skills/build-mcpb`, including their reference files |

The upstream material is Apache-2.0 (`LICENSE.upstream`). Changes for DeepSeek Harness:

- The two output-style hooks (which are always-on in Claude Code) became model/user-invocable skills that load on demand; the instruction text is preserved, and the hook scripts are not used at runtime.
- `mcp-server-dev` skill bodies and references were copied with a short disclaimer noting Claude-specific host features may not apply to DSH. Frontmatter was replaced with DSH-compatible name/description fields.
- A small Host provider (`index.js`) registers all five skills bundled under `skills/`.
