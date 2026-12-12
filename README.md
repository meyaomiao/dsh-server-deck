# DSH Server Deck 🖧

**DeepSeek Harness 的服务器运维工作台** —— 浅/深双主题卡片仪表盘（实时状态 / CPU / 内存与磁盘绝对容量 / 网速 / 告警）、多标签保活 xterm.js 终端、联动十字线趋势视图（CPU / 内存 / 磁盘 / 网速）、SFTP 文件管理、SSH 本地端口转发、按需主机诊断与命令片段多机批量执行。

[![Awesome DSH Plugin](https://awesome-dsh-plugin.com/badge.svg)](https://awesome-dsh-plugin.com)
[![dsh-plugin](https://img.shields.io/badge/dsh-plugin-4d6bfe)](https://github.com/topics/dsh-plugin)
[![npm](https://img.shields.io/npm/v/dsh-server-deck)](https://www.npmjs.com/package/dsh-server-deck)
[![license](https://img.shields.io/badge/license-MIT-green)](./LICENSE)

## 🤝 合作伙伴

### DeepClub 深云

<a href="https://deepclub.net">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/deepclub-banner-zh-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/deepclub-banner-zh-light.png">
    <img src="docs/assets/deepclub-banner-zh-dark.png" alt="DeepClub 深云 · 统一大模型 API 网关 deepclub.net" width="760">
  </picture>
</a>

**[DeepClub 深云](https://deepclub.net)** —— 统一大模型 API 网关（`https://deepclub.net/v1`）：一把 API 密钥直连 Claude Opus 5.5、GPT-6.2、Gemini 4、DeepSeek V4.1、GLM-5.3；原生兼容 OpenAI、Anthropic Messages 与 Gemini 接口，100% 完整保留思维链、零系统提示词掺水、429 与故障秒级无感容灾，按量计费、零数据留存（ZDR）。

### 米云 MIYUN

<a href="https://momotoken.win"><img src="docs/assets/miyun-banner.png" alt="米云 MIYUN · 多模型 AI API 聚合平台 momotoken.win" width="760"></a>

**[米云 MIYUN](https://momotoken.win)** —— 多模型 AI API 聚合平台：稳定不降智，模型上线快又多；统一 API 接入、按量使用、余额集中管理。

## ⭐ 欢迎点星收藏

如果 server-deck 帮到了你，欢迎到 [GitHub 仓库](https://github.com/meyaomiao/dsh-server-deck) 点个 Star ⭐，让更多 DSH 用户看到它。问题与建议请提 Issue。

## 📋 兼容性

| 插件版本 | 状态 | 对应 DSH |
|---|---|---|
| **0.6.x**（当前主线） | ✅ | 覆盖 `0.2.1-rc.5`、`0.2.2-rc.1` ~ `0.2.2-rc.5`、`0.2.3-alpha.2` ~ `0.2.3-alpha.4` 及后续 `0.2.x`，并支持 `0.3.0-alpha.1` 起的 `0.3.x`。`0.2.3-alpha.2+` 与 `0.3.x` 由 WebServer 将已准入的所有者 Peer 传给 REST 与 PTY；`0.2.1-rc.5` ~ `0.2.2-rc.5` 继续使用 `requestRejection()`。 |
| 0.3.x / 0.4.x | 历史版本 | 旧 DSH 原生右侧栏；建议同时升级 DSH 和插件，以获得本次终端及鉴权修复 |
| 0.2.x | 历史版本 | DSH ≤ 0.1.2-rc.1；better-sidebar 页签或独立抽屉 |

### 本次升级功能变化

- **底层性能与探针引擎**：零 `sleep 1` 差分探针（真实 SSH RTT + 跨平台绝对内存/磁盘字节）、按主机独立 compaction（消除多机压缩饥饿）、mtime 内存缓存与 60s 节流月流量落盘、Windows `probeMode` 缓存、离线指数退避（10s→30s→60s→120s）与逐机增量刷新；跳板机连接引用计数复用、私钥内容 `(path, mtimeMs)` 缓存；`/metrics` 默认 `1h` 并行查询且非阻塞后台 sar 回填；SSH `Include` 递归展开（含防环与深度上限 3）；防抖离线/阈值告警引擎与 AI 工具 `server_deck_metrics`、`server_deck_sftp_list`、`server_deck_sftp_read`。
- **浅/深双主题与多终端保活 UI**：全量映射到 DSH 0.2.x `--dsw-alias-*` 令牌与线性 SVG 图标；切回卡片/趋势不再销毁终端会话，顶部活动终端条支持多主机/同主机多标签一键切换；终端内置 rAF+80ms 防抖缩放、无碰撞 `\x00resize:` 控制帧、重连、字号持久化、清屏、浅/深终端配色、Ctrl/Cmd+F 搜索与片段快捷发送；卡片支持搜索/标签筛选/排序/置顶、绝对容量、跳板标记、备注、内联二次确认删除与保存前连通性测试；趋势图支持 `useMemo` + O(log N) 二分查找、同机联动十字线、网速 RX/TX 双线图及全局/单机暂停记录；原生侧栏消费 `useTabInfo().tab.visible` 自动暂停轮询并在标题显示离线红标。
- **运维工作台扩展（零新增运行时依赖）**：内置 SFTP 文件管理器（浏览/拖拽上传/下载/在线文本编辑/新建目录/重命名/安全删除）、SSH 本地回环端口转发（127.0.0.1 / ::1）、按需主机诊断面板（全分区磁盘、Top CPU/MEM 进程、Docker 容器、systemd 异常单元、监听端口与「复制排障上下文给 AI」）、命令片段库与多机并发批量执行。
- **导入、跳板与鉴权**：SSH 配置导入支持 `Include` 展开与先预览再确认；REST 与 PTY 全量保持仅回环访问并通过宿主 `auth: 'required'` / `requestRejection()` 鉴权。

<p align="center">
  <img src="docs/screenshots/dashboard.png" width="420" alt="服务器卡片仪表盘">
</p>

## ✨ 功能一览

### 卡片式服务器仪表盘
每台服务器一张卡,**状态一目了然**:

| 元素 | 说明 |
|---|---|
| 🟢🟡🔴⚪ 状态点 | 在线(带呼吸光晕)/ 离线 / 探测中 / 未知；原生侧栏标题实时显示离线红标或在线绿点 |
| 摘要与筛选 | 顶部 `在线 X/Y · 离线 Z` 摘要、告警中心与桌面通知开关、搜索（主机名/IP/用户/标签/备注）、标签筛选、排序（默认/离线优先/CPU 高→低/名称）与置顶收藏 |
| 系统与元数据 | OS 名称、运行时长、核数、真实 SSH 延迟、`via <跳板名>` 徽标与主机备注 |
| 三条用量条 | CPU · 内存 · 磁盘（支持绝对容量如 `62% · 9.9/16G`），<60% 绿 / ≥60% 黄 / ≥85% 红 |
| 网速 / 本月 | 实时 ↓接收 / ↑发送（差分零等待计算）；本机日历月累计流量。跳过 lo / docker / veth 等虚拟口 |
| 快捷操作 | 终端、文件（SFTP）、详情（Inspect）、测试、编辑、内联二次确认删除 |

自动刷新周期可选 **手动 / 10s / 15s / 30s / 60s**(读主机侧快照,不再现场 SSH);「刷新」按钮强制立即探测一轮。

### 📈 趋势视图
卡片与趋势两个独立视图互相切换。每台主机展示 **CPU / 内存 / 磁盘 / 网速(RX/TX 双线)** 四张独立趋势图，悬停任意图表时同主机四张图同步联动十字线：

| 项 | 说明 |
|---|---|
| 窗口 | 1 小时(滚动,默认)/ 24 小时(滚动)/ 一周 / 一个月(本地自然日 0 点起,含今天)/ 自定义(≤31 天) |
| 粒度 | 自动 / 10s / 30s / 1m / 5m / 15m / 1h;单次查询上限 1200 点,超限自动升档 |
| 性能与交互 | `useMemo` 路径缓存 + O(log N) 二分查找悬停 + 框内防裁剪 tooltip + 全局/单机暂停记录开关 |
| 采集 | 主机侧常驻,默认 10s(可选 30s / 1m / 5m),离线指数退避;离线也记一条用于画断档 |
| 落盘 | `<DSH_HOME || ~/.dsh>/server-deck-metrics/{hostId}/`:raw 3h、1m 24h、15m 7d、1h 31d、`net-month.json`（60s 节流 + 卸载 flush）；按主机独立 compaction；删除主机级联清理 |
| 历史回填 | 窗口早于本地记录时,后台非阻塞触发 `sar -u` / `sar -r`(sysstat)回填 CPU / 内存，不阻塞 HTTP 响应 |

打开「服务器」页签 → 点工具栏「📈 趋势」。窗口默认 1 小时滚动;「24 小时」也是滚动过去 24 小时,不是当天 0 点起。刚启用时图上可能只有右侧一小段,等几个采集周期就会铺开。

<p align="center">
  <img src="docs/screenshots/trend.png" width="420" alt="趋势视图:每机三张独立 CPU / 内存 / 磁盘图">
</p>

### ⌨ 多标签保活交互终端
xterm.js 全功能终端:5000 行回滚、256 色、rAF+80ms 防抖尺寸同步、无碰撞 `\x00resize:` 控制帧。返回卡片/趋势时终端保持后台存活，顶部活动终端条可一键切回或在同一主机新建多个标签；内置重连、字号缩放、清屏、浅/深配色切换、`Ctrl/Cmd+F` 缓冲搜索与命令片段快捷发送。

### 🗂️ SFTP 文件管理 / 🔀 端口转发 / 🩺 主机诊断 / ⚡ 片段与批量执行
- **SFTP 文件管理**：面包屑路径导航、目录优先列表、拖拽与选文件上传（≤16 MB）、文件下载、≤512 KB 文本在线编辑保存（自动识别二进制防损坏）、新建目录、重命名与安全删除（拒绝非空目录与根目录）。
- **SSH 本地端口转发**：严格仅绑定回环 `127.0.0.1` / `::1`，支持持久化定义、一键启停、活跃连接计数与复制本地地址；删除主机或插件卸载时自动清理。
- **按需主机诊断（Inspect）**：零后台轮询，打开时按需采集全部分区磁盘、Top 10 CPU/内存进程（自动脱敏命令行凭据）、Docker 容器、systemd 异常单元与监听端口，一键「复制排障上下文给 AI」。
- **命令片段与多机批量执行**：内置 6 条只读巡检预设 + 自定义片段 CRUD；支持按主机或按标签勾选多台服务器，并发（上限 4）下发只读命令并折叠展示每机退出码、耗时与输出。

<p align="center">
  <img src="docs/screenshots/terminal.png" width="420" alt="交互终端">
</p>

### ⤓ 一键导入 `~/.ssh/config`
解析标准 ssh config(Host / HostName / User / Port / IdentityFile / ProxyJump)。点击「导入」后先显示候选预览，勾选并确认后才写入台账：
- 标明通配条目、缺少用户名、已存在项与无效配置的处理原因；
- 跳过 Git 托管平台密钥别名(如 `Host github.com-xxx` / `User git`)；
- 多别名行(`Host 1.2.3.4 prod-gw`)优先取语义化别名做展示名；
- 自动包含选中主机需要的跳板；已有主机可经确认补齐缺失关联，冲突或循环不会静默变成直连；
- 检测后配置发生变化时要求重新预览，避免确认与实际写入不一致。

支持递归展开 SSH `Include` 指令（含通配符、防环与深度上限 3）；`Match` 与通配默认值仍不自动展开，预览会说明这些限制；无法表达的连接配置显示原因并禁选。

<p align="center">
  <img src="docs/screenshots/import-preview.png" width="380" alt="导入 SSH 配置：候选预览、跳过原因与勾选确认">
</p>

### ＋ 手动添加主机
密码 / 私钥文件（自动扫描 `~/.ssh` 候选路径提供补全，不读取私钥内容）/ SSH Agent 三种认证；支持备注字段、可选跳板机，并在表单内提供保存前「测试连接」按钮即时反馈延迟。

<p align="center">
  <img src="docs/screenshots/add-host.png" width="420" alt="添加服务器表单">
</p>

## 🔀 三种挂载方式

| 环境 | 形态 |
|---|---|
| DSH 提供官方原生右侧栏 | 优先注册「服务器」原生页签 |
| 原生栏不可用且安装 [dsh-better-sidebar](https://github.com/omdsh-dev/DSH-better-sidebar) | 注册侧边栏「服务器」页签，按可见状态刷新 |
| 两种页签均不可用 | 独立右侧面板，支持展开/收起与拖动宽度 |

官方侧栏与可选 better-sidebar 通过动态子插件等待；页签就绪时自动收起独立面板，避免双入口。客户端声明 `slots` 和 `connection` 服务。

## 📦 安装

```bash
# 方式〇:npm 安装(推荐)
dsh plugin --profile web add dsh-server-deck

# 方式一:从 GitHub 直接装(dsh CLI,免 npm)
dsh plugin --profile web add github:meyaomiao/dsh-server-deck

# 方式二:克隆后本地挂载
git clone https://github.com/meyaomiao/dsh-server-deck.git
cd dsh-server-deck && pnpm install && pnpm build
dsh plugin --profile web add .
```

安装后**重启 `dsh web`**(host 半新增了路由与常驻采集器),浏览器 Ctrl+F5 强刷。侧边栏「+」菜单出现「服务器」页签即成功。

## 🔐 安全模型

- 所有 API 与 PTY 升级路由通过 DSH Connection 检查已认证 cookie、Host 与 Origin，并额外仅允许回环地址(127.0.0.1/::1)；缺少宿主鉴权 API 时返回不可用，不降为匿名访问；
- 密码 / 私钥口令单独存放 `~/.dsh/server-deck.secrets.json`(0600),台账文件不含秘密,**API 响应永不回传**;
- 删除主机仅移出台账并断开连接池,不会在远端执行任何操作;
- 对话工具 `server_deck_hosts` / `server_deck_exec` / `server_deck_metrics` / `server_deck_sftp_list` / `server_deck_sftp_read` 走同一条 SSH 连接池做非交互查询/下发，其中 `metrics` 与 `sftp_*` 为严格只读工具且带输出截断保护；
- 指标采集：Linux / macOS / BSD 走只读 POSIX sh 探针（固定交给 `/bin/sh`，不经过登录壳；Linux 读 `/proc`，FreeBSD/OpenBSD 读 `sysctl`，macOS Darwin 回退）。Windows OpenSSH 无 sh 时再跑一次 `powershell.exe -EncodedCommand`（CIM）。解析失败的字段显示「—」。

## 🏗️ 架构

```
┌─ Client(lib/client.js)──────────────────┐   ┌─ Host(lib/index.js)─────────────────────┐
│ 官方原生栏/better-sidebar 页签 ⇄ 独立抽屉 │◄──│ /server-deck/api/*  REST(仅回环)         │
│ React 卡片网格 / 趋势图 / 表单 / xterm.js │WS▶│ /server-deck/ws/pty ws↔ssh2 PTY 桥      │
└─────────────────────────────────────────┘   │ ssh2 连接池 · 台账 ~/.dsh/*.json         │
                                              │ MetricRecorder 常驻采集(默认 10s)        │
                                              └─────────────────────────────────────────┘
```

## 🛠️ 开发

```bash
pnpm install
pnpm build       # esbuild:server bundle + client bundle(ModuleLoader 包装)
pnpm typecheck   # tsc --noEmit
pnpm test        # 单元、HTTP/WS 鉴权、真实 SSH 跳板和回归测试；Node 20/22/24
pnpm exec playwright install chromium
pnpm test:ui     # 真实 React/xterm 浏览器布局与导入确认交互
```

核心发版链路见 [docs/core-flows.md](./docs/core-flows.md)。

改仓库前先读 [CONTRIBUTING.md](./CONTRIBUTING.md)（Issue → 分支 → Draft PR）。思考原则见 [AI-ISSUE-WORKFLOW.md](./AI-ISSUE-WORKFLOW.md)。

## License

[MIT](LICENSE)
