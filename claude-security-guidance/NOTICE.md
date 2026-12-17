# Upstream notice

The hook scripts, pattern data and most hook logic in `assets/security-guidance/hooks/` are copied from Anthropic's official `security-guidance` Claude Code plugin, version **2.0.27**, at upstream git commit `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5` (2026-12-15). Upstream project: <https://github.com/anthropics/claude-plugins-official>.

The upstream plugin is Apache Licensed 2.0; a copy is at `LICENSE.upstream`.

Changes made for DeepSeek Harness:

- `hooks.dsh.json` is a new, reduced hook configuration using DSH tool matcher names (`write|edit`) and a Windows PowerShell invocation of Python. The original `hooks.json` is retained untouched in the copied hooks directory for reference but is not loaded by this bundle.
- `security_reminder_hook.py` maps DSH's lowercase `write`/`edit` tool names to the upstream `Write`/`Edit` names before the upstream event dispatch runs. Bash/pwsh mapping is also present for future configurations.
- The bundle uses `@deepseek-ai/dsh-hooks-claude-code@0.3.0-rc.3` and `@deepseek-ai/dsh-hook-protocol@0.3.0-rc.3` to run supported Claude command hooks on DSH interception points.
- By default the LLM-based Stop/commit/push review and the Agent SDK bootstrap are disabled; the active configuration only uses pattern rules and the working-tree baseline.
