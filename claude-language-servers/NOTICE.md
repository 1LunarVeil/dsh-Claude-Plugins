# Upstream notice

This bundle converts the server declarations from Anthropic's official Claude Code plugins `typescript-lsp` (version 1.0.0) and `pyright-lsp` (version 1.0.0), both from the upstream repository at git commit `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5` (2026-12-15). Upstream project: <https://github.com/anthropics/claude-plugins-official>. Those plugin manifests are Apache-2.0 licensed; a copy of the repository license is at `LICENSE.upstream`.

The Claude `lspServers` entries (`command`, `args`, `extensionToLanguage`) were translated to DSH `dsh-lsp-stdio` `servers` entries. The command was changed from PATH-resolved `typescript-language-server` / `pyright-langserver` to the local Node runtime plus the installed server package entry files, so it works on Windows without `.cmd` shell wrappers. Full language mappings from the upstream plugins were preserved.

Runtime dependencies installed in this bundle's own `node_modules` (not copied upstream code):

- `typescript-language-server@6.1.0`
- `typescript@6.0.3` (compiler runtime required by typescript-language-server)
- `pyright@1.1.414`
- `@deepseek-ai/dsh-lsp@0.3.0-rc.3`
- `@deepseek-ai/dsh-lsp-stdio@0.3.0-rc.3`
- `@deepseek-ai/dsh-tool-lsp@0.3.0-rc.3`

DeepSeek Harness does not ship the LSP packages in the installed 0.3.0-rc.3 distribution, so they were obtained from the public npm registry at the same exact version. See each package's own license in `node_modules`. The bundle's patch and metadata are original work.
