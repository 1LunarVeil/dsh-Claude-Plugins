# 更多可执行插件：候选清单与调研

> 调研时间：2026-12-16（Asia/Shanghai）。本文件中的社区插件**均未在本仓库的参考环境中安装或运行**；版本和兼容性来自社区索引快照，属于“根据声明可兼容”的候选，安装前仍应读源码/README 并在隔离配置或备份上测试。本仓库提供的 5 个 bundle 见 [README](../README.md)，其实测记录见 [VERIFICATION](VERIFICATION.md)。
>
> **历史调研说明**：下面关于社区索引数量、兼容筛选和候选版本的记录基于 DSH `0.3.0-rc.2`（2026-12-15 的索引快照），没有按 `0.3.0-rc.3` 重新计算；它不代表当前 DSH 版本下的兼容结论。当前仓库自身适配的版本见 [README 的兼容性表](../README.md#兼容性)。

## 1. 如何浏览 DSH 原生插件

DSH 0.3.0-rc.2 不自带默认插件市场，插件市场只是一个 JSON 索引。官方说明见 [Plugin indexes](https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market.md)：开启 *Custom plugin indexes* bundle 后，在 **Plugins → Discover → Add index source** 添加索引 URL。索引源需要自己配置，DSH 不自带。

本次抓取并解析的社区索引：

- **Awesome DSH Plugin 索引**：`https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json`（npm 包 [dsh-plugin-catalog](https://www.npmjs.com/package/dsh-plugin-catalog)，来自 [awesome-dsh-plugin.com](https://awesome-dsh-plugin.com)，另有 `plugins.json` 容纳 15,841 条带星标的目录记录）。索引共 8,400 个插件；按 DSH 的实际兼容判定（`semver.satisfies(runtime, engines.dsh, {includePrerelease:true})`，来自 `dsh-app-boot/lib/index.js`）有 **3,162 个插件至少一个版本明确兼容 0.3.0-rc.2**，4,444 个未声明 `engines.dsh`（需要自行判断），其余明确不兼容。索引是第三方内容，DSH 只校验格式，不审核描述、来源或代码。
- **Chengze 索引**（`@chengze/dsh-plugins-market`）的 3 个插件最新版本均声明 `>=0.2.1-rc.5 <0.3.0`，**不兼容 0.3.0-rc.2**，不建议作为当前索引源。
- 另一个目录 [yzfly/awesome-dsh-skills](https://github.com/yzfly/awesome-dsh-skills) 收录 DSH Skills（自称跟踪 1,353 个仓库、839 个通过 SKILL.md 校验），适合找技能包；不是插件索引，条目需逐个核验。
- 当前 DSH 官方安装版自身还随附了一批可选模块（voice、read-aloud、plugin market、forge、connectors、inspector、timeline、terminal、cot-translation、session titles 等，多数已启用）；`plugin_manager list_bundles` 可看完整列表。

安装候选时建议固定版本 (`包名@版本`)，先在测试 profile 验证；安全类插件会执行本机命令、访问网络或读写会话数据，**只做已授权测试**，高风险任务放入独立 VM/容器。

## 2. 原生 DSH 插件：安全 / 红队 / CTF

以下版本均来自索引中**明确接受 0.3.0-rc.2 的版本**（除非备注“未声明”）。星标数是 2026-12-15 的社区目录快照。

| npm 包 @ 兼容版本 | `engines.dsh`（摘录） | 用途 | 来源 / 说明 |
|---|---|---|---|
| `dsh-pentester@10.4.2` | `^0.3.0-rc.1` | PTES 多 Agent 渗透测试编排；宣称内置 1011 个技能、19 个专家 Agent；Docker/Kali 隔离工具；可接 Burp MCP | [fb0sh/dsh-pentester](https://github.com/fb0sh/dsh-pentester)（159★）。需要 Docker 或 SSH/Kali 运行时，权限大，先读 README。 |
| `dsh-redteam-mode@0.15.1` | `>=0.1.0-rc.6` | 红队交战模式：规划者和信息收集、漏洞发现、利用、内网等角色；本地 SQLite 事实库 | [Jueze-2019/dsh-redteam-mode](https://github.com/Jueze-2019/dsh-redteam-mode)（326★）。仅限已授权目标。 |
| `dsh-defend@0.4.3` | 多个区间，含 `>=0.2.2-0 <0.4.0-0` | 在 pre-step / pre-execute / post-execute 拦截 prompt injection、越狱、密钥泄露和危险删除命令 | [PerryLink/dsh-defend](https://github.com/PerryLink/dsh-defend)（34★）。适合给高权限会话加护栏。 |
| `dsh-permission-rules@0.9.0` | `>=0.2.2-0 <0.4.0-0` | Claude Code 风格的 allow/deny/ask YAML 规则，可按工具名、参数、工作区路径和 agent 身份匹配并审计 | [PerryLink/dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)（137★）。 |
| `dsh-rea-pro@1.0.5` | `>=0.2.2-rc.2` | 挂载 REA 逆向工程 MCP 工具集；安装后默认关闭，开关在输入框 chip | [AcuteSZW/dsh-rea-pro](https://github.com/AcuteSZW/dsh-rea-pro)（102★）。运行时会准备 Node/JDK/Ghidra 等自包含依赖，首次使用较重。 |
| `dsh-redteam-model`（GitHub 安装） | 索引无该包 | 十个 redteam 工作模式（渗透、代码审计、二进制、攻防、CTF 等）+ 运行时插件 | [SeaOf0/dsh-redteam-model](https://github.com/SeaOf0/dsh-redteam-model)（957★，目录记录无 npm 包）。未纳入索引兼容性判定，安装前核对 README 的 DSH 版本要求。 |
| `@dhicoc/dsh-reverse-skill`（GitHub 安装） | 索引 npm 版为旧版 | 88 个 `SKILL.md` 的逆向/授权渗透/安全研究技能包 | [dhicoc/dsh-reverse-skill](https://github.com/dhicoc/dsh-reverse-skill)（609★）。README 明确要求 `dsh plugin add github:dhicoc/dsh-reverse-skill#v1.2.1` 从 GitHub 装；npm 旧版会被兼容性检查拒绝。 |
| `@howmp/dsh-pentest@0.1.0-rc.37` | **未声明** | 授权渗透测试模式：目标、探索线索、验证、资产/漏洞视图（Web + SQLite） | [howmp/dsh-pentest](https://github.com/howmp/dsh-pentest)（627★）；[npm 页](https://www.npmjs.com/package/@howmp/dsh-pentest)。引擎未声明，需先备份/单独 profile 试装。 |
| `dsh-ctf-solve-teach@1.0.5` | **未声明** | 教学优先的 CTF 解题技能：讲解模式、工具选择和原理，产出可复现 writeup | [Wangxiaolu0716/ctf-solve-teach](https://github.com/Wangxiaolu0716/ctf-solve-teach)（4★）。适合 CTF 学习。 |
| `dsh-secure-audit@0.3.0` | **未声明** | 只读安全合规：prompt-injection 检测、中文 PII 脱敏、本地配置审计与可复现报告 | [PensiveFei/dsh-secure-audit](https://github.com/PensiveFei/dsh-secure-audit)（87★）。 |

## 3. 原生 DSH 插件：全栈开发 / 工程效率

| npm 包 @ 兼容版本 | 用途 | 来源 / 说明 |
|---|---|---|
| `dsh-context@0.95.3` | 上下文组成、历史演化、token/成本/缓存洞察、技能与工具加载统计、多 Agent 协作视图 | [bowenliang123/dsh-context](https://github.com/bowenliang123/dsh-context)（5,622★，目录称“官方推荐”，兼容范围明确含 `>=0.3.0-rc.2`）。 |
| `dsh-ops@0.5.8` | 给 Windows 上的 DSH 提供 bash、PowerShell 7 与高性能 Rust 工具，降低 token 消耗 | [T-Auto/dsh-ops](https://github.com/T-Auto/dsh-ops)（6,371★，兼容范围精确列出 `0.3.0-rc.2`）。会改变 shell 工具链，先读 README。 |
| `dsh-better-sidebar@0.35.1` | 全功能侧栏工作台：文件预览编辑、终端、Git、子 agent，可注册新标签 | [omdsh-dev/DSH-better-sidebar](https://github.com/omdsh-dev/DSH-better-sidebar)（5,497★，`>=0.3.0-rc.1 <0.4.0`）。 |
| `@nanmicoder/dsh-agent-teams@0.1.34` | 多 Agent 团队协作（共享任务板） | [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams)（3,345★）。 |
| `dsh-github-flow@0.9.0` | 包装本机 `gh` CLI 的 19 个工具/100+ 动作：PR、Issue、Actions、Release、Projects 等；写操作可要求审批 | [ItQianChen/dsh-github-flow](https://github.com/ItQianChen/dsh-github-flow)（26★）。需要 PATH 中已安装并登录的 `gh`。 |
| `@michengai/dsh-code-review@1.0.21` | `/review`、`/review-status`、`/review-cancel`，启独立原生子 agent 审查选定 Git 范围 | [MichengAI/dsh-code-review](https://github.com/MichengAI/dsh-code-review)（19★）。可与本仓库的 `code-review` 技能互补。 |
| `dsh-qa-skills`（最新 `0.6.0`，**未声明引擎**） | 10 个 QA 技能：需求分析、测试策略、用例编写与评审、Playwright E2E、API 自动化 | [fishzjp/qa-skills](https://github.com/fishzjp/qa-skills)（74★）。 |
| `dsh-db-tool@1.9.47` | 聊天式多数据库管理：MySQL、PostgreSQL、GaussDB、MongoDB、Redis、Oracle 等 | [mengqi1436/dsh-db-tool](https://github.com/mengqi1436/dsh-db-tool)（10★，兼容 `>=0.3.0-rc.1 <0.4.0-0`）。授权和误操作风险自评。 |
| `dsh-sql@0.9.6` | SQLite/MySQL/PostgreSQL 的 list/query/exec/schema/stats/health 工具，带只读保护 | [STARDUSTLC666/dsh-sql](https://github.com/STARDUSTLC666/dsh-sql)（10★，`>=0.2.2-rc.3`）。 |
| `dsh-free-search@1.2.5` | 多引擎网页搜索（42 个引擎，部分免 key），带故障切换 | [DDDMUC/dsh-free-search](https://github.com/DDDMUC/dsh-free-search)（2,134★）。 |
| `dsh-mnemon@0.5.69` | 跨会话本地长期记忆、项目文档与语义召回、知识图谱、侧栏 UI | [omdsh-dev/dsh-mnemon](https://github.com/omdsh-dev/dsh-mnemon)（1,265★）。会持久化会话信息，注意隐私。 |
| `@michengai/dsh-skills-manager@1.5.15` | 在设置里管理本地 DSH 技能、查看共享 Agent 技能 | [MichengAI/dsh-skills-manager](https://github.com/MichengAI/dsh-skills-manager)（678★）。 |
| `dsh-config-manager@0.16.0` | 一键备份/导入/迁移 DSH 配置、插件、MCP、技能和工作区；默认排除密钥，也可 AES-256-GCM 加密 | [xiajiajun516/dsh-config-manager](https://github.com/xiajiajun516/dsh-config-manager)（449★）。装很多插件前值得先用。 |
| `dsh-agent-compare@4.0.0` | 并排比较 2–6 个回答、文件或实时页面，可选盲评，应用前审查差异 | [lijiaqi-AI-Product-Manager/dsh-agent-compare](https://github.com/lijiaqi-AI-Product-Manager/dsh-agent-compare)（582★，兼容范围含 `=0.3.0-rc.2`）。适合模型/Prompt 学习。 |
| `dsh-bash-native@0.4.3` | Windows 原生（Rust）POSIX bash 执行器，不依赖 WSL/MSYS；支持三层权限策略与持久终端 | [SpookyWaste/dsh-bash-native](https://github.com/SpookyWaste/dsh-bash-native)（32★）。会替换 shell 执行栈，先读迁移说明。 |
| `@tomowang/dsh-tui@0.11.0` | 基于 pi-tui 的全屏终端客户端：会话回放/恢复、流式回答、审批、模型/权限/计划/目标管理 | [tomowang/dsh-tui](https://github.com/tomowang/dsh-tui)（27★，`^0.3.0-rc.1`）。 |

## 4. 原生 DSH 插件：AI 学习 / 研究

| npm 包 @ 兼容版本 | 用途 | 来源 / 说明 |
|---|---|---|
| `@ggboy123/dsh-paper-reader@1.20.2` | 论文阅读工作台：书库 + PDF 阅读器 + 导师式伴读；回答引用可点击页码，严格导师预设含阅读计划、分节辅导、测验 | [GGboya/dsh-paper-reader](https://github.com/GGboya/dsh-paper-reader)（72★，显式支持 `>=0.3.0-rc.1 <0.4.0-0`）。 |
| `@changfenhuang/dsh-genui@0.18.2` | 在回答中渲染布局、图表、表单、测验、Mermaid、3D 场景，并把操作事件回传模型 | [omdsh-dev/dsh-genui](https://github.com/omdsh-dev/dsh-genui)（1,157★，兼容区间覆盖 `0.3.0-rc.2`）。适合做交互学习。 |
| `clearai-dsh@0.6.0` | 证据校验的研究 Agent 预设：每一步仅由系统验证观察推进，高等级断言交独立评估器 | [Clearailhc/clearai-dsh](https://github.com/Clearailhc/clearai-dsh)（668★）。 |
| `oh-my-dsh-slim@0.8.11` | 按角色/任务类型分配模型和 token 预算，为架构、UI/UX、探索等派出专门子 agent | [ninipa/oh-my-dsh-slim](https://github.com/ninipa/oh-my-dsh-slim)（23★）。 |
| `@michengai/dsh-agency-agents`（目录名 dsh-agency-agents） | 域专家名册，作为子 agent 运行，父会话保留任务与最终回答 | [MichengAI/dsh-agency-agents](https://github.com/MichengAI/dsh-agency-agents)（315★）；安装前以可用的 npm 版本为准。 |
| `dsh-deja@0.25.6` | 跨 45+ 编码 Agent 的本地会话记忆与上下文恢复（读取既有 Claude Code/Codex 等记录） | [vshulcz/deja-vu](https://github.com/vshulcz/deja-vu/tree/main/extensions/dsh)（1,920★）。隐私敏感，按需启用。 |

## 5. 直接可接入的外部 MCP（不是原生 DSH 包，需要用 `dsh-mcp-client` 配置）

本仓库的 [claude-mcp-connectors](../claude-mcp-connectors/README.md) 给出了配置型 bundle 的可工作模板（Context7 + Playwright）。以下同样是高价值候选：

| MCP 服务器 | 方向 | 说明 / 来源 |
|---|---|---|
| [GitHub MCP Server](https://github.com/github/github-mcp-server) | 全栈协作 | GitHub 官方 MCP；仓库、Issue、PR、Actions 等。需 GitHub PAT 或 OAuth 权限；可远程或本地 Docker。 |
| [Serena](https://github.com/oraios/serena) | 代码智能 | 基于 LSP 的语义检索、符号导航、重构和编辑；原 `external_plugins/serena` 就是它。需要 Python/uv 环境。 |
| [Semgrep MCP](https://pypi.org/project/semgrep-mcp/) | 安全扫描 | `uvx semgrep-mcp`，提供 semgrep_scan、scan_directory、规则列表与自定义规则、结果分析。 |
| [Burp Suite MCP Server](https://github.com/PortSwigger/mcp-server) | Web 渗透 | PortSwigger 官方 Burp 扩展；HTTP/HTTP2 请求、代理历史、Collaborator（Pro）。需本地 Burp 与扩展。 |
| [aiptx/aiptx-mcp](https://github.com/aiptx/aiptx-mcp) | 安全工具集 | 汇集 40+ 安全 MCP（Nmap、Burp、Nuclei、Shodan、BloodHound、Semgrep、Trivy 等）。README 自身警告命令注入与高权限风险；仅在隔离环境使用。 |
| [MCP-Kali-Server](https://pypi.org/project/mcp-kali-server/0.1.0/) | Kali/CTF | 将 MCP 客户端连到 Kali API，可执行 nmap、sqlmap、msf、gobuster 等；另有 Go 重写 kali-mcp-go。务必放独立 Kali VM，只针对授权靶场。 |
| MCP 官方参考服务器 | 学习/基础 | [Example servers](https://modelcontextprotocol.io/examples)：Filesystem、Git、Memory、Sequential Thinking 等，适合学习 MCP 工具设计和本地试跑。 |
| [Official MCP Registry](https://registry.modelcontextprotocol.io/) | 发现更多 | 官方注册表，可查维护者、版本、仓库与安装说明；接入前仍需核对平台与 DSH 的 stdio/HTTP 兼容性。 |

接入方法：写一个配置型 bundle，用 `@deepseek-ai/dsh-mcp-client` 行设置 `serverName`、`transport`（`stdio` 或 `streamable-http`），stdio 填 `command`/`args`，远程填 `url`/`headers`；工具多时设 `toolLoading: on-demand`。本仓库在 DSH 0.3.0-rc.2 上已验证该客户端可用于 Context7 与 Playwright。

## 6. Claude 官方 marketplace 里还没落地的候选

上游仓库 [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) 的 `.claude-plugin/marketplace.json`（整理时的快照）有 316 条，其中 55 条是仓库内 source（该快照共有 57 个插件目录：43 个 `plugins` + 14 个 `external_plugins`，其中 `claude-for-manufacturing` 与 `example-plugin` 不在 marketplace 的仓库内列表里），其余 **261 条是远程 `git-subdir`/`url` 源**，目前不能直接加载进 DSH，也不在本次整理范围。值得下一批转换的条目（按 marketplace 描述）：

- 安全：`semgrep`、`sonarqube`、`42crunch-api-security-testing`、`auth0`、`crowdsec`、`snyk` 相关（如有）、`jfrog`、`sonatype-guide`、`stackhawk-api`、`stackhawk-hawkscan`、`vanta`、`zscaler`。
- 全栈/数据库/运维：`supabase`、`mongodb`、`mongodb-atlas`、`prisma`、`neon`、`sentry`、`clickhouse`、`cockroachdb`、`cloud-sql-postgresql`、`railway`、`netlify-skills`、`browser-use`、`chrome-devtools-mcp`、`greptile`、`gitkraken`。
- AI/数据：`pinecone`、`brightdata-plugin`、`unreal-engine-skills-for-claude-code`、`duckdb-skills`、`data-agent-kit` 等。

这些条目需要先从各自 Git 仓库拉取并核对许可证/版本，再把 commands/agents/skills/hooks/MCP 依赖映射到 DSH（参照本次转换的 README 与 NOTICE）。 marketplace 列表只是目录，不是安装或安全审计结论。

## 7. 数据来源与复核

- 社区插件索引（2026-12-16 抓取解析）：<https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json>，包信息见 [dsh-plugin-catalog](https://www.npmjs.com/package/dsh-plugin-catalog)。
- 带星标与描述的目录：<https://awesome-dsh-plugin.com/plugins.json> 与 <https://awesome-dsh-plugin.com>。
- 官方插件市场说明：[Plugin indexes](https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market.md)。
- 兼容性规则：DSH 0.3.0-rc.2 的 `dsh-app-boot` 使用 `semver.satisfies(runtimeVersion, range, { includePrerelease: true })`；本清单按同一规则筛选。
- 本仓库自身能力的实测记录：[VERIFICATION.md](VERIFICATION.md)。
