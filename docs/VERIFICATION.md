# 验证记录（DeepSeek Harness 0.3.0-rc.2 / 0.3.0-rc.3 / Windows）

本记录来自移植与测试过程中的真实运行结果，并已去除个人目录、会话 ID 等本机信息。开源整理后又做了一轮“重新生成配置 → 重新加载 → 复测”，见文末。

**当前适配基线（2026-12-17）**：当前 `main` 在 DeepSeek Harness Desktop **0.3.0-rc.3** 上的复验见第 8 节。第 1–7 节保留 2026-12-16 的 **0.3.0-rc.2** 历史验证记录；当前 `main` 的 `engines.dsh` 为 `^0.3.0-rc.3`，不再声明支持 rc.2。

**测试环境：** Windows + PowerShell；DeepSeek Harness Desktop 0.3.0-rc.2（`DSH_PROFILE=desktop`）；Node v24.16.0；pnpm 11.28.5；Python 3.11.9；上游 Claude 插件快照提交 `2495147df4e7bba2ecf3365c8ddd2a5e0e3bf7c5`（2026-12-15）。

> 下面写“通过”的只是实际做过的检查；没有列出的能力没有宣称通过。安装本身不等于端到端验证。

## 1. 版本与安装状态

| 检查 | 结果 |
|---|---|
| `cordis_inspect` Host `Runtime.getVersion` | `{"version":"0.3.0-rc.2"}` |
| 5 个 bundle 安装（`plugin_manager install_bundle`，绝对目录） | 返回 `enabled:true, changed:true, application:"applied"`，`warnings:[]` |
| 新增的 8 个 Loader 行（`plugin_manager list_plugins`） | `include:claude-dev-workflow-skills`、`include:claude-security-guidance-hooks`、`include:claude-lsp`、`include:claude-lsp-stdio`、`include:claude-lsp-tool`、`include:claude-mcp-context7`、`include:claude-mcp-playwright`、`include:claude-learning-toolkit-skills` 均 `enabled:true, fiberPhase:"active"` |

**安装中遇到并修复的问题（保留作为移植经验）：**

1. `claude-security-guidance` 首次安装后为 `application:"failed"`：本地 link bundle 自己的依赖 `@deepseek-ai/dsh-hooks-claude-code` 没有自动装入（pnpm 不安装被链接包的依赖）。在 bundle 目录执行 `pnpm install --ignore-scripts` 把依赖装进该 bundle 的 `node_modules` 后，再 `set_plugin` 该行 → `application:"applied"`，`fiberPhase:"active"`。这也是仓库提供 `node scripts/setup.mjs` 和安装说明的原因。
2. security-guidance 第一次 hook 结果 `exitCode:1`：Windows 上 DSH shell service 用 **PowerShell** 执行 hook 命令，而配置最初用了 Bash 的 `VAR=0 command` 语法。改成 PowerShell `$env:...; & 'python.exe' '...py'` 并关闭-开启该行后成功；测试时最近 35 条 `hook/result` 全部 `exitCode:0`。

## 2. 技能（claude-dev-workflow + claude-learning-toolkit）

- 安装后技能目录出现并新增 14 个条目：`code-review`、`feature-dev`、`code-simplifier`、`pr-review`、`frontend-design`、`commit`、`commit-push-pr`、`clean-gone`、`claude-md-improver`、`learning-mode`、`explanatory-mode`、`build-mcp-server`、`build-mcp-app`、`build-mcpb`。
- 调用 `skill` 工具加载 `code-review` 成功：返回 `<skill_content name="code-review">`，base directory 指向 `claude-dev-workflow/skills/code-review`，正文 5,196 字符（含文件行等）。
- 本地 provider 自测（Node 模拟 `ctx.skills.registerProvider`）：
  - dev-workflow：`list()` 9 个候选、`complete:true`；9 个 `get()` 都返回带标题的正文。
  - learning-toolkit：5 个候选；`build-mcp-app` 19,100 字符、`build-mcp-server` 11,864、`build-mcpb` 7,782、`learning-mode` 3,098、`explanatory-mode` 1,028。
- 静态校验：14 个技能 frontmatter 的 name 均为 kebab-case，description 均 <500 字符；两个 bundle 的 `skills/index.json` 与 `SKILL.md` 名称一致。

**未验证**：没有在真实 Git 仓库上完整运行 `feature-dev`、`pr-review`、`code-review` 的多 subagent 流程；只验证了技能目录、加载与 provider。`gh` 没有出现在 PowerShell PATH 中，因此 PR/评论流程没有执行。

## 3. security-guidance hooks

- 直接脚本测试（PowerShell 管道传 JSON，`hook_event_name:"PostToolUse"`, `tool_name:"edit"`，`tool_input.new_string` 含 `subprocess.run(user_input, shell=True)`）：输出
  `{"metrics":{"pattern_hits":1,"rule_id":10,"rule_mask":1024},"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"[from security-guidance@claude-code-plugins plugin]\n\n⚠️ Security Warning: Using subprocess with shell=True enables command injection. …"}}`。
- **真实 DSH 工具触发**：调用 `write` 写入一个包含 `os.system("echo " + user_input)` 的临时 Python 文件；随后收到系统注入的上下文消息：
  > `[from security-guidance@claude-code-plugins plugin]`  
  > `⚠️ Security Warning: os.system() runs a shell and is a command-injection sink. Use subprocess.run([...]) with a list of arguments instead. …`
- 该会话日志出现成对的 `hook/invoked`（`point:"PostToolUse"`, `dialect:"claude-code"`, `matcher:"write|edit"`）与 `hook/result`（`exitCode:0`）。`UserPromptSubmit` 的基线 hook 绑定同款命令。
- DSH 桥：`@deepseek-ai/dsh-hooks-claude-code@0.3.0-rc.2` 与 `@deepseek-ai/dsh-hook-protocol@0.3.0-rc.2`（npm）。
- 只启用模式规则与基线；**LLM 差异审查、commit/push 审查、key scan 默认禁用**（`ENABLE_CODE_SECURITY_REVIEW=0` 等，需要 Anthropic 凭据，未测）。不覆盖 `apply_patch` 和 shell 重定向；只提示，不阻止。

## 4. LSP（原生 `lsp` 工具）

使用 Node v24.16.0、`typescript-language-server@6.1.0` + `typescript@6.0.3`、`pyright@1.1.414`，由 `@deepseek-ai/dsh-lsp-stdio@0.3.0-rc.2` 启动。测试文件为临时目录中的 `sample.ts`、`sample.py`。

| 查询 | 结果 |
|---|---|
| TS `goToDefinition`，`sample.ts` 6:10（`greet(...)` 调用） | `sample.ts:1:17`（函数声明） |
| TS `hover`，`sample.ts` 1:17 | `function greet(name: string): string`（typescript 代码块） |
| TS `findReferences`，`sample.ts` 1:17 | `sample.ts:1:17` 与 `sample.ts:6:10` |
| Python `goToDefinition`，`sample.py` 6:12（`greet(...)` 调用） | `sample.py:1:5`（函数声明） |

- **故障与修复**：第一次 TS 查询被服务器拒绝：`Could not find a valid TypeScript installation…`。在 bundle 的 `node_modules` 安装 `typescript@6.0.3` 后上述 TS 查询全部通过。
- `node claude-language-servers/check.mjs` 输出 4 个 OK：Node 运行时、TS 服务器入口、Pyright 入口、TypeScript 编译器。
- `cordis_inspect Tool.listTools` 中可见 `lsp` 工具及其 4 个 operation；返回名称 `lsp`。
- **未验证**：Go/Rust/Java/C/C++ 等其它语言（服务器未安装，未配置）；没有实际测试 `goToImplementation`（工具存在，但本会话只做了 definition/hover/references 与 Python definition）。

## 5. MCP：Context7 与 Playwright

- `claude-mcp-context7`、`claude-mcp-playwright` 两行均为 active；`cordis_inspect Tool.listTools` 起初只看到 `mcp__playwright__load_tools`，Context7 没有工具。
- **Context7 诊断**：直接 POST 上游 `.mcp.json` 的 URL `https://mcp.context7.com/mcp?client=claude-code-plugin` → HTTP **401**，`www-authenticate: Bearer resource_metadata=...`，错误 `Authentication required`；改为 `https://mcp.context7.com/mcp` → HTTP **200** `text/event-stream`，`serverInfo.name: Context7`。随后修改 bundle patch，关闭再开启 `include:claude-mcp-context7`，重新连上。
- 修复后工具列表包含 `mcp__context7__resolve-library-id`、`mcp__context7__query-docs`、`mcp__playwright__load_tools`；上下文出现 Context7 的服务器说明。
- **Context7 调用**：`resolve-library-id(libraryName:"React", query:"How do I use the useState hook in React 19?")` 返回 `/react/react` 等 5 个结果；`query-docs(libraryId:"/react/react", query:"Show the basic useState hook usage example.")` 返回 React `useState`/`createRoot` 示例等文档。
- **Playwright 调用**：`mcp__playwright__load_tools(tools:["browser_navigate","browser_snapshot","browser_close"])` → `Loaded: ...`；`mcp__playwright__browser_navigate(url:"https://example.com")` 返回 `Page URL: https://example.com/`、`Page Title: Example Domain` 和 snapshot 路径；`mcp__playwright__browser_close()` 返回 `No open tabs...` / `await browser.close()`。
- 服务器：Context7 托管 `streamable-http`，工具 eager；Playwright stdio 命令 `npx -y @playwright/mcp@0.0.87`，工具 on-demand；Playwright 启动/调用超时 180s，两行 `reconnect.maxAttempts:3`。
- **未验证**：匿名限额下的长期稳定性、API key/OAuth 配置、Playwright 其他 22 个工具、外部网站登录/写入场景。

## 6. 静态与资源检查

- 5 个 `package.json`、10 个 locale JSON、`cordis.patch.yml`、skill 索引全部解析成功；每个 bundle 的 `icon.svg` 通过 XML 解析；`engines.dsh` 均为 `^0.3.0-rc.2`。
- `node --check` 通过 dev-workflow、learning-toolkit 的 `index.js`；security hook 的 Python `py_compile` 通过。
- 各 bundle 的 locale `meta.title`/`meta.description` 在 en/zh 中都非空。
- 上游来源与改动写入各 bundle `NOTICE.md`，许可证在 `LICENSE.upstream` / `skills/frontend-design/LICENSE.txt`。
- **未验证**：Plugin Manager 渲染效果（没有浏览器控制，未截图），图标在明暗主题下的观感。已做一次静态 UX 审阅，并据此在 5 个 README 顶部补充副作用/安全/路径提醒、在 README/locale 说明输出风格只对当前会话生效。

## 7. 开源整理后的复验（2026-12-16）

把本机绝对路径改为由 `scripts/setup.mjs` 生成后，重新执行并验证：

- `node scripts/setup.mjs` 成功：用运行 setup 的 Node 路径和 bundle 内 `node_modules` 入口重写了两个生成的 `cordis.patch.yml`；`python.exe --version` 为 Python 3.11.9。
- 重新关闭再开启 `include:claude-lsp-stdio`，再调用 `lsp` 的 TS `goToDefinition`（`sample.ts:6:10`）仍返回 `sample.ts:1:17`。
- 重新关闭再开启 `include:claude-security-guidance-hooks`，用 `write` 写一个含 `os.system("echo " + user_input)` 的临时文件，仍收到同一条 `Security Warning: os.system() runs a shell and is a command-injection sink…`。
- `node scripts/validate.mjs` 通过：manifest、locale、图标、技能索引、隐私扫描（无个人路径/用户名）与必备仓库文件。
- 通过 `git`/`.gitignore` 预检确认：`node_modules/`、两个生成的 `cordis.patch.yml`、`.env`、日志、`.playwright-mcp/`、`__pycache__/` 都不会进入待提交文件。

完整命令与限制以 [README](../README.md) 和本文件为准。任何“已转换”都不等于“已完整重现原 Claude Code 功能”；逐项差异请看各 bundle README。

## 8. DSH 0.3.0-rc.3 适配复验（2026-12-17）

**测试环境：** Windows + PowerShell；DeepSeek Harness Desktop **0.3.0-rc.3**（`DSH_PROFILE=desktop`）；用于 `setup.mjs` 与 LSP 子进程的 Node v24.16.0；pnpm 11.28.5；Python 3.11.9。

### 升级时发现的问题

只升级 DSH 后，Plugins 页面里 5 个 bundle 的总开关和 `plugin_manager list_bundles` 仍显示 `enabled:true, installed:true`，但 `plugin_manager list_plugins` 显示以下 4 行是 `enabled:false, fiberPhase:null`，且 `Tool.listTools` 中没有 `lsp`：

- `include:claude-lsp`、`include:claude-lsp-stdio`、`include:claude-lsp-tool`
- `include:claude-security-guidance-hooks`

原因是这两个 bundle 的 DSH 依赖仍固定在 `0.3.0-rc.2`。rc.3 的兼容预检会按每个 Loader 行的包清单检查 `engines.dsh` 或 DSH peerDependencies；这些 rc.2 包精确要求 `0.3.0-rc.2`，因此被 rc.3 逐行禁用。**bundle 总开关显示开启，不代表里面的能力已加载；rc.2 上的验证结果也不能直接当作 rc.3 兼容证明。**

修复：将 `claude-language-servers` 的 `@deepseek-ai/dsh-lsp`、`@deepseek-ai/dsh-lsp-stdio`、`@deepseek-ai/dsh-tool-lsp` 和 `claude-security-guidance` 的 `@deepseek-ai/dsh-hooks-claude-code`、`@deepseek-ai/dsh-hook-protocol` 精确升级到 `0.3.0-rc.3`，重新生成锁文件；5 个 bundle 的 `engines.dsh` 更新为 `^0.3.0-rc.3`。安装新依赖后 DSH 报告 `restart-required`（`package-moved`）；完全退出并重新打开 Desktop 后复验如下。

### 复验结果

| 检查 | 结果 |
|---|---|
| `cordis_inspect` Host `Runtime.getVersion` | `0.3.0-rc.3` |
| 5 个 bundle（`list_bundles` / profile `package.json`） | `enabled:true, installed:true`，5 个均在 profile bundle 列表中 |
| 本地 8 个 Loader 行（`plugin_manager list_plugins`） | `claude-dev-workflow-skills`、`claude-security-guidance-hooks`、`claude-mcp-context7`、`claude-mcp-playwright`、`claude-learning-toolkit-skills`、`claude-lsp`、`claude-lsp-stdio`、`claude-lsp-tool` 全部 `enabled:true, fiberPhase:"active"` |
| 工具注册（`cordis_inspect Tool.listTools`） | 出现 `lsp`（4 个 operation）、`mcp__context7__resolve-library-id`、`mcp__context7__query-docs`、`mcp__playwright__load_tools` |
| 技能调用 | `skill` 成功加载 `code-review`（`claude-dev-workflow`）与 `build-mcp-server`（`claude-learning-toolkit`）；静态索引仍为 9 + 5 = 14 个技能 |
| LSP / TypeScript | `goToDefinition`：`sample.ts:6:10` → `sample.ts:1:17`；`hover`：`sample.ts:1:17` → `function greet(name: string): string` |
| LSP / Python | `goToDefinition`：`sample.py:6:12` → `sample.py:1:5` |
| MCP / Context7 | `resolve-library-id("React", …)` 返回 `/react/react` 等结果；`query-docs("/react/react", …)` 返回 `useState` + `createRoot` 示例 |
| MCP / Playwright | `mcp__playwright__load_tools` 加载 `browser_navigate` 与 `browser_close`；导航 `https://example.com` 返回 `Example Domain` 与快照；`browser_close` 成功 |
| security-guidance | 用 `write` 写入含 `os.system("echo " + value)` 的临时 Python 文件后，真实收到 `⚠️ Security Warning: os.system() runs a shell and is a command-injection sink…`，未拦截工具调用 |
| 静态校验 | `node scripts/validate.mjs`：`OK: 5 bundles, 14 skills`，manifest、locale、图标、技能索引与隐私扫描通过 |

**本轮未重复验证：** 多 subagent 的完整工作流、security-guidance 的 Anthropic 凭据相关审查层、Playwright 的其余工具、长时稳定性，以及 Linux/macOS。详见第 1–7 节的未验证项；它们在 rc.3 下同样没有被宣称通过。
