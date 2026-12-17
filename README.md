# dsh-Claude-Plugins

> **Unofficial.** DeepSeek Harness adaptations of selected Anthropic Claude Code official plugins — skills, LSP, MCP connectors and security guidance hooks. Not affiliated with or endorsed by Anthropic, Upstash, Microsoft or the DeepSeek Harness maintainers.

选取 Claude Code 官方插件中**高频使用**的部分插件，转成 **DeepSeek Harness 0.3.0-rc.3 原生可用**的 bundle。它不是“加载任意 Claude 插件的兼容层”，而是 5 个经过整理与验证的精选移植。

## 兼容性

| 代码版本 | DeepSeek Harness Desktop | 验证日期 |
|---|---|---|
| 当前 `main`（本次更新） | **0.3.0-rc.3** | 2026-12-17，Windows + PowerShell |
| [初始提交 78ffbaf](https://github.com/1LunarVeil/dsh-Claude-Plugins/commit/78ffbafd679c7b06c6d4b7ceed5802da70d357da)（v0.1.0） | **0.3.0-rc.2** | 2026-12-16，Windows + PowerShell |

当前 `main` 的 5 个 bundle 均声明 `engines.dsh: "^0.3.0-rc.3"`；`claude-language-servers` 与 `claude-security-guidance` 使用的官方桥接包也固定为 `0.3.0-rc.3`，与 DSH 本体版本配套。DSH 的预发布版之间可能存在 API 或依赖差异：**rc.2 请使用初始提交，当前版本不声明支持 rc.2，也不保证兼容后续的 rc.4 等版本**。这里的“已验证”指 Windows + PowerShell 的 Desktop profile；其他平台未测试。

## 包含的 5 个 bundle

| Bundle 目录（本地包名） | 提供的能力 | 调用 |
|---|---|---|
| `claude-dev-workflow` (`@local/claude-dev-workflow`) | 9 个开发技能：`code-review`、`feature-dev`、`code-simplifier`、`pr-review`、`frontend-design`、`commit`、`commit-push-pr`、`clean-gone`、`claude-md-improver` | `/code-review 42`、`/feature-dev 加 OAuth 登录` 等 |
| `claude-learning-toolkit` (`@local/claude-learning-toolkit`) | 5 个常用技能：`learning-mode`、`explanatory-mode`、`build-mcp-server`、`build-mcp-app`、`build-mcpb` | `/learning-mode`、`/build-mcp-server` 等 |
| `claude-language-servers` (`@local/claude-language-servers`) | 原生 `lsp` 只读工具：定义 / 引用 / 实现 / 悬停；TypeScript/JavaScript 与 Python | 直接问代码语义，或调用 `lsp` 工具 |
| `claude-mcp-connectors` (`@local/claude-mcp-connectors`) | Context7（2 个文档查询工具，立即加载）与 Playwright（25 个浏览器工具，按需加载） | 问库文档时自动走 Context7；Playwright 先调用 `mcp__playwright__load_tools` |
| `claude-security-guidance` (`@local/claude-security-guidance`) | Anthropic `security-guidance` 模式规则：`write`/`edit` 后给出安全编码警告，并记录 Git 基线 | 自动运行；**仅提醒，不拦截** |

合计：14 个可调用技能、1 个 `lsp` 工具、2 个 MCP 服务器、1 组安全编码 hooks。

## 环境要求

- **已验证**：Windows + PowerShell 下的 DeepSeek Harness Desktop **0.3.0-rc.3**（2026-12-17，5 个 bundle）。当前所有 bundle 的 `engines.dsh` 均为 `^0.3.0-rc.3`；rc.2 对应上表的初始提交。
- 用于 `scripts/setup.mjs` 和 LSP 子进程的 Node.js **≥ 22.22.2**（实测 24.16.0；`typescript-language-server@6.1.0` 的要求）与 pnpm（实测 11.28.5）。DSH 0.3.0-rc.3 包自身的 `engines.node` 为 `^24.22.3 || >=26.13.1`；Desktop 使用其自带运行时。
- **claude-security-guidance** 的 hooks 在本版本仅支持 Windows：需要 `python.exe` 在 PATH 中（实测 Python 3.11.9）和 DSH 的 `@deepseek-ai/dsh-hooks-claude-code@0.3.0-rc.3` 桥接包（随 pnpm 安装）。
- 第一次使用 `claude-mcp-connectors` 需要网络；Playwright 会通过 `npx -y @playwright/mcp@0.0.87` 首次下载包，并使用本机 Chrome。Context7 使用匿名额度。
- 可选：`git`；`gh`（`commit-push-pr`、`code-review --comment` 需要）；Python 3 与 `typescript`/`pyright` 依赖由 setup 脚本自动处理。
- Linux/macOS 的 LSP、技能与 MCP 理论上可用但**未在本仓库测试**；`security-guidance` 的 hooks 仅在 Windows 生成配置。

## 新机器安装

```bash
git clone https://github.com/1LunarVeil/dsh-Claude-Plugins.git
cd dsh-Claude-Plugins

# 1) 只安装需要本地 node_modules 的两个 bundle（不提交到仓库）
pnpm --dir claude-language-servers install --ignore-scripts
pnpm --dir claude-security-guidance install --ignore-scripts

# 2) 为当前机器生成 Loader 配置（写到被 .gitignore 忽略的 cordis.patch.yml）
node scripts/setup.mjs

# 3) 静态自检
node scripts/validate.mjs
```

然后二选一：

- **DeepSeek Harness 界面**：在 **Plugins** 页选择 **Add plugin**，依次把 5 个 `claude-*` 目录作为本地 bundle 添加并启用。
- **Agent 工具**：在当前会话中调用 `plugin_manager install_bundle`，`target` 分别为这 5 个目录的绝对路径。

安装依赖前 `node scripts/setup.mjs` 会检查 LSP 入口文件并给出缺失提示；`node scripts/validate.mjs` 会检查 `cordis.patch.yml` 是否已经生成。

### 为什么要跑 setup？

DSH 的本地 bundle 通过 link 引用目录，但 pnpm 不会自动安装被链接 bundle 自己的依赖；另外两个 bundle 的配置必须指向当前机器的 Node 路径和 bundle 自身的 `node_modules`：

- `claude-language-servers/cordis.patch.yml`：生成 `command`（当前运行 setup 的 Node 可执行文件）和语言服务器入口的绝对路径。
- `claude-security-guidance/cordis.patch.yml`：生成 `configPath` 与 `pluginRoot` 的绝对路径。

这两个文件已写入 `.gitignore`，不会进入仓库。移动仓库、换 Node、重新安装依赖后，重新执行 `node scripts/setup.mjs`，然后在 Plugins 里把受影响的行关掉再打开（或重启 DSH），让其重新读取配置。`claude-language-servers/check.mjs` 可单独检查生成后的 LSP 路径：

```bash
node claude-language-servers/check.mjs
```

## 使用示例

```text
/code-review 123                         # 审 PR；没有 gh 会退回本地 git 并说明限制
/pr-review tests errors parallel         # 多专家审查当前修改
/feature-dev 给项目加导出 CSV 的功能      # 先澄清和设计，批准后才实现
/learning-mode                           # 进入边做边学的响应风格（当前会话）
/build-mcp-server                        # 学做 MCP 服务器
lsp: goToDefinition sample.ts:6:10       # 调用只读 lsp 工具（也可以是自然语言请求）
mcp__context7__resolve-library-id React  # 查最新库文档
```

- 所有技能都可以直接输入 `/技能名`；模型也会在任务匹配时通过 `skill` 工具加载。
- 输出风格技能（`learning-mode` / `explanatory-mode`）只在**当前会话**生效；新会话回到默认风格。
- 技能里的提交、推送、PR、评论、分支清理会操作真实 Git/GitHub；`clean-gone` 与项目记忆修改有确认步骤，其余依赖你的明确调用。先看各 bundle 的 README 顶部提醒。

## 重要限制

- 没有在真实仓库上端到端跑完 `code-review` / `feature-dev` / `pr-review` 的多 subagent 流程；已验证的是技能目录、`skill` 加载、提示词和 provider。完整使用还受 `gh` 权限影响。
- `security-guidance` 的 LLM 差异审查、commit/push 审查、实时密钥扫描默认**未启用**（需要 Anthropic 凭据和 Agent SDK）；仅启用并实测了模式警告和基线 hook。不覆盖 `apply_patch`、shell 重定向或 DSH 之外的改动。
- LSP 只配置了 TypeScript/JavaScript 与 Python；其他语言服务器未安装。`dsh-lsp-stdio` 任一命令缺失会导致该行全部服务器不注册。
- Playwright 的 25 个工具只实测了加载、导航、关闭；其中包含 `browser_run_code_unsafe`（其描述称 RCE-equivalent），请只在授权站点和隔离环境中使用。
- Plugin Manager 渲染 UI 和图标观感没有做截图级验证；只验证了 XML、locale 资源、安装元数据。静态 UX 审阅记录见 [docs/VERIFICATION.md](docs/VERIFICATION.md)。
- 当前以 GitHub 本地 bundle 形式分发，**尚未发布 npm**；`@local/*` 只是本地包名。将来发 npm 时应改成自己的 scope 并重新打包生成脚本。
- 上游 Anthropic 材料按 Apache-2.0 保留；本仓库原创部分按 MIT。详见 [NOTICE.md](NOTICE.md) 与 [LICENSE](LICENSE)。

## 目录结构

```text
.
├─ README.md / LICENSE / NOTICE.md / SECURITY.md / CONTRIBUTING.md
├─ docs/
│  ├─ VERIFICATION.md     # 实测证据、失败与修复记录、未验证项
│  └─ ECOSYSTEM.md        # 更多可执行 DSH 插件与 MCP 候选调研（第三方，未安装）
├─ scripts/
│  ├─ setup.mjs           # 生成机器相关的 cordis.patch.yml
│  └─ validate.mjs        # 静态验证 + 隐私扫描
├─ claude-dev-workflow/       # 9 个开发技能
├─ claude-learning-toolkit/    # 5 个常用技能
├─ claude-language-servers/    # LSP 三行 + node_modules + check.mjs
├─ claude-mcp-connectors/      # Context7 + Playwright
└─ claude-security-guidance/    # hooks 桥 + 上游 hook 脚本
```

每个 bundle 都有自己的 `README.md`（用法、平台、限制）、`NOTICE.md`（上游版本、改动、许可）、`locale/en.json` + `locale/zh.json`、`icon.svg` 与 `package.json`。开发/安全/归属细节见这些文件。

## 卸载与维护

- 在 DeepSeek Harness 的 **Plugins** 页关闭或移除对应 bundle；或对当前会话调用 `plugin_manager set_plugin`（例如 `target: include:claude-mcp-context7, enabled: false` 断开 Context7）。
- 移除 bundle 不会删除本仓库、npm 缓存的 Playwright 包，或上游 hook 写入用户目录的状态文件。
- 上游检查点在 `NOTICE.md`；升级上游 Anthropic 插件时保留来源与许可证，并重新跑验证。

## 验证与更多插件

- [docs/VERIFICATION.md](docs/VERIFICATION.md)：版本、已装行状态、技能加载、LSP 查询、Context7/Playwright 调用、security-guidance 实时警告与已知限制。
- [docs/ECOSYSTEM.md](docs/ECOSYSTEM.md)：从 8,400 条社区 DSH 插件索引中按 `engines.dsh` 筛出的兼容候选（按用途分组）以及外部 MCP 工具。均为第三方、未安装、未在本仓库实测，仅供发现与评估。
