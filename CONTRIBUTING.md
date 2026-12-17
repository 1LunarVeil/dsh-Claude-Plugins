# Contributing

Issues and pull requests are welcome.

## Before opening a PR

1. Read the relevant upstream license and keep attribution. Adapted material must keep its `NOTICE.md`, `LICENSE.upstream` and source/version/commit information. Don't remove attribution to make a bundle look original.
2. Never commit machine-specific values: personal home-directory paths, absolute repository paths, API keys, session IDs, `.env`, logs, `.playwright-mcp/` output or `node_modules/`.
3. If a config needs an absolute path, generate it from `scripts/setup.mjs` (and add its output to `.gitignore`) instead of committing it.
4. Run `node scripts/setup.mjs` then `node scripts/validate.mjs`. Report what you actually tested; a catalog entry or an install is not end-to-end proof.
5. For a changed/new bundle: include `README.md`, `NOTICE.md`, `locale/en.json`, `locale/zh.json`, `icon.svg`, `package.json` (`dsh.bundle.patch`, `engines.dsh`) and a working `cordis.patch.yml` or generator. Update the root README table if you add/remove a bundle.

## Scope

This repository is a curated collection of **DeepSeek Harness-native adaptations**. It is not a generic Claude Code compatibility runtime and does not claim that arbitrary Claude plugins will load unchanged. New conversions should fit DSH's actual extension points and be tested against a version listed in the compatibility table in [README](README.md).

Useful contributions: Windows/macOS/Linux portability, making `claude-security-guidance` cross-platform, upstream Claude plugin updates, additional LSP server templates, and accurate tests. Please avoid adding unrelated third-party code or modifying your local upstream `claude-plugins-official` checkout.
