# Changelog

## 0.6.2

- 适配 DSH `0.3.0-alpha.1`：`peerDependencies` 扩展为 `... || >=0.3.0-alpha.1 <0.4.0-0`，开发依赖同步到 `@deepseek-ai/dsh-* 0.3.0-alpha.1` 与 `@deepseek-ai/cordis 4.2.0-alpha.4`。`0.3.0-alpha.1` 中 `webServer`（`register` / `registerUpgrade` / `registerFallback`）、`tools`、`systemPrompt`、`connection` 的服务签名与 `0.2.3-alpha.*` 一致，REST 与 PTY 的 `auth: 'required'` 语义未变，因此无需改动调用代码，仅放宽准入范围即可在 0.3 宿主加载。

## 0.6.1

- 文档：在 `README.md` 新增 DeepClub 深云双主题宣传横幅（自动适配 GitHub 明暗主题，静态资源收录于 `docs/assets/`），并同步更新兼容表主线版本号至 `0.6.x`。

## 0.6.0

- 适配 DSH `0.2.3-alpha.2` ~ `0.2.3-alpha.4` 及后续 `0.2.x`（同步覆盖 `0.2.2-rc.1` ~ `0.2.2-rc.5`）：REST 与 PTY 显式声明 `auth: 'required'`，直接使用 WebServer 已准入的所有者 Peer，不在路由内部二次鉴权；`0.2.1-rc.5` ~ `0.2.2-rc.5` 保留 `requestRejection()` 回退。两条路由仍仅允许回环访问，缺少有效鉴权、非所有者或已撤销身份时拒绝请求。`peerDependencies` 扩展为 `^0.2.1-rc.5 || ^0.2.2-rc.1 || ^0.2.3-alpha.2`。Closes #47（基于 #48）。
- **Batch 1 — 后端性能、差分探针、告警引擎与核心 API**：
  - 修复 `MetricStore` 单标量 `lastCompactAt` 导致的压缩饥饿（改为按主机独立 `Map`），新增 `m1`/`m15`/`h1` 基于 `(mtimeMs, size)` 的内存缓存、已建目录 `Set` 缓存、`net-month.json` 60s 节流落盘 + 跨月/卸载 `flushAll()`，以及 `DSH_HOME` 目录覆盖支持。
  - 新增零 `sleep 1` 的快速 POSIX 探针与差分 CPU / 网速计算（返回真实 SSH RTT 与跨平台内存/磁盘绝对字节数），缓存每机 `probeMode` 避免 Windows 重复探针失败，加入离线指数退避（10s→30s→60s→120s）与逐机增量快照更新。
  - 新增防抖离线与资源阈值告警引擎 `AlertTracker`（`GET /alerts`、`PATCH /alerts/config`，持久化于 `alerts-config.json`）。
  - `HostPool` 复用多目标共享的跳板机连接（引用计数安全清理）并按 `(path, mtimeMs, size)` 缓存私钥文件；`pty.ts` 支持无碰撞 `\x00resize:` / 二进制 `0x01` 控制帧及严格三键 JSON 兼容；SSH 配置导入支持 `Include` 递归展开（防环、深度上限 3）。
  - 修复 `GET /metrics` 默认窗口为 `1h`、后台非阻塞触发 `sar` 回填并并行查询多主机；新增 `POST /hosts/test-unsaved`、`GET /ssh-keys`、丰富 `server_deck_hosts` 与只读 AI 工具 `server_deck_metrics`。
- **Batch 2 — 浅/深双主题、多终端保活与交互全面升级**：
  - 全量清理暗色硬编码与 `filter:brightness(1.15)` / `color-scheme:dark`，映射到 DSH 0.2.x `--dsw-alias-*` 令牌；新增 28 个线性 SVG 图标替换原始字符；卡片删除改为内联二次确认；状态横幅可手动关闭且成功提示 4 秒自动消失。
  - 实现多终端保活标签页（切回卡片/趋势通过 CSS 隐藏保持 SSH PTY 存活，顶部活动终端条支持多机/同机多标签一键切回）；`TerminalPane` 内置 rAF+80ms 防抖缩放、无碰撞 `\x00resize:` 控制帧、断线重连、持久化字号与浅/深终端配色、清屏、`Ctrl/Cmd+F` 缓冲搜索与命令片段快捷发送。
  - 卡片视图新增在线/离线摘要条、告警条与桌面通知开关、搜索、标签筛选、排序、置顶收藏、绝对容量显示、`via <跳板名>`、备注；主机表单新增备注、`~/.ssh` 私钥自动补全与保存前「测试连接」；趋势图支持 `useMemo` + O(log N) 二分查找、同主机四图联动十字线、网速 RX/TX 双线图及全局/单机暂停记录；原生右侧栏接入 `useTabInfo().tab.visible` 自动暂停轮询与标题离线红标。
- **Batch 3 — SFTP、端口转发、按需诊断与片段批量执行（零新增运行时依赖）**：
  - SFTP 文件管理器（浏览/上传/下载/在线编辑/新建目录/重命名/安全删除 + 只读 AI 工具 `server_deck_sftp_list`、`server_deck_sftp_read`）。
  - SSH 本地端口转发（严格仅绑定 `127.0.0.1` / `::1`，启停、连接计数、删机与卸载自动清理）。
  - 按需主机诊断面板（多分区磁盘、Top 10 CPU/MEM 进程并脱敏凭据、Docker 容器、systemd 异常单元、监听端口、一键复制 Markdown 排障上下文给 AI）。
  - 命令片段库（6 条内置只读预设 + 自定义 CRUD）与多机并发批量执行（并发上限 4，折叠展示每机退出码与输出）。

## 0.5.0

升级：先将 DSH 更新到 `0.2.1-rc.5` 或更新的 0.2.1 版本，再更新本插件并重启宿主。新版使用宿主请求鉴权与 WebSocket carrier，旧的未验证授权 API 不再列为兼容版本。

- 导入 SSH 配置改为先检测预览、勾选确认后写入；显示已有/无效/跳过原因，包含必要跳板依赖，配置变化时重新检测；补齐旧台账跳板关联及标准 ProxyJump 解析。#34。
- 支持手工与导入配置的 ProxyJump 跳板链，保留原贡献者实现；修复链路快速断开、并发/待连接清理，以及修改/删除跳板后旧连接未失效的问题；显式清除凭据可正确持久化。#27、#35（基于 #28）。
- 桌面终端使用 transport 基址与宿主 `connection.openWebSocket`；浏览器、HTTPS 和部署路径下的终端地址正确。#26（关联 #25）。
- REST 与 PTY 接入 DSH 的身份、Host 和 Origin 校验，保留回环范围；补齐断连晚到 shell、卸载及异步初始化的资源清理。#31。
- 停止采集时取消排队探针和异步后续步骤，防止退出后重连剩余主机；重启采集使用独立批次。#40。
- 主机名称留空时按表单提示使用 `user@host`，编辑清空后的默认名也能正确保存。#41。
- 样式注入时声明插件归属，根据 DOM 状态纠正归属或重建标签，避免旧客户端 HMR 误删与删除后无法恢复。#24。
- 终端使用普通 flex 布局并只显示一个表头；长标题省略，窄容器隐藏 endpoint，其他视图工具栏保留。#29。
- 终端内容区使用与 xterm 字体匹配的深色背景，浅色/透明/深色宿主主题下都清晰可读，表头继续跟随宿主。#44。
- 对齐并验证 DSH `0.2.1-rc.5` 依赖与客户端注入声明，补稳定 guide id；测试支持 Node 20/22/24，并纳入真实浏览器回归与冻结依赖发布。#30。

## 0.4.1

- peer 白名单补 DSH `0.1.7-rc.2` / `0.2.0-rc.1` / `0.2.0-rc.2` / `0.2.1-rc.1` / `0.2.1-rc.2`：rc 预发布不被既有 `>=`/`^` 范围覆盖，安装报警告（运行时不受影响）。Closes #22.

## 0.4.0

- 卡片新增实时网速（↓接收 / ↑发送）与当月流量累计。Linux 双快照 `/proc/net/dev`，Darwin/BSD `netstat -ibn`，Windows CIM 网卡差分；lo / docker / veth / br- / tun / wg 等虚拟口跳过，Proxmox `vmbr*` 与 Windows `vEthernet` 计入。Closes #20.
- 月流量落盘 `~/.dsh/server-deck-metrics/{hostId}/net-month.json`：主机重启续计，计数器回绕跳过该段增量，换月清零；删主机级联清理。

## 0.3.2

- 对话工具 `server_deck_hosts` / `server_deck_exec`：对台账主机非交互 SSH 下发（不走卡片 xterm，不暴露浏览器 REST）。Closes #16.
- Windows OpenSSH：命令包一层 EncodedCommand + 内层 `cmd.exe /c`；已指定 cmd/powershell/pwsh 则不包装。

## 0.3.1

- Windows OpenSSH：POSIX 探针拿不到 CPU/内存时再跑 `powershell.exe -EncodedCommand`（CIM），卡片能出系统名 / CPU / 内存 / 磁盘。Closes #14.
- FreeBSD / OpenBSD：无 `/proc` 时读 `kern.cp_time` 与 `hw.physmem`。
- Linux / macOS 路径不变；有 CPU 或内存时不打 PowerShell。

## 0.3.0

- DSH 0.1.5-rc.1 / 0.1.5-rc.2：页签优先注册官方原生右侧栏；better-sidebar 降为旧宿主回退。
- 官方已有的赞踩、交付文件卡不画。
- README：兼容表与点星引导前置。0.2.x 进入维护态（DSH ≤ 0.1.2-rc.1）。

## 0.2.3

- Broader server compatibility: probes run in `/bin/sh` (not the login shell), so fish/zsh hosts still report OS and CPU / memory / disk. Linux reads `/proc` instead of GNU `top`/`free` (Ubuntu, Debian, RHEL, Alpine, Arch/CachyOS). macOS Darwin fallbacks unchanged. Closes #10.

## 0.2.2

- Compatible with DeepSeek Harness `0.1.2-rc.1` (also `0.1.1-rc.2` / `0.1.2-alpha.4`). Use `dsh-better-sidebar@0.18.0` when mounting as a sidebar tab.
- Test gate: committed ModuleLoader client id and cordis.patch.yml insert.name must equal package.json name.

## 0.2.1

- Fix client ModuleLoader registration id: use `package.json` `name` (`dsh-server-deck`) instead of the leftover `@dsh-abilities/server-deck`. DSH Desktop 2.0.5 requires the ids to match or the plugin fails to load. Closes #1.

## 0.2.0

- 独立「趋势」视图与卡片视图切换:每台主机 CPU / 内存 / 磁盘三张独立 SVG 趋势图,展示最新值与窗口均值(悬停看最高 / 最低 / 样本数)。
- 时间窗口:1 小时(滚动,默认)/ 24 小时(滚动)/ 一周 / 一个月(按本地自然日 0 点对齐,含今天)/ 自定义(≤31 天)。
- 展示粒度:自动 / 10s / 30s / 1m / 5m / 15m / 1h;单次查询上限 1200 点,超限自动升档。
- 主机侧常驻采集(默认 10s,可选 30s / 1m / 5m),与面板是否打开无关;离线也记一条用于画断档。
- 时序落盘 `~/.dsh/server-deck-metrics/{hostId}/`(raw 3h / 1m 24h / 15m 7d / 1h 31d);删除主机级联清理。
- 查询窗口早于本地记录时,自动从服务器 sysstat(`sar -u` / `sar -r`)回填历史 CPU / 内存(限频 10 分钟;磁盘容量无法回填)。
- `GET /status` 改为读采集快照;`?force=1` 才立即探测;趋势图 hover 竖线 + 悬浮数值卡。

## 0.1.1

- Compatible with DeepSeek Harness `0.1.2-alpha.4` (also `0.1.1-rc.2`).
- Drop `@deepseek-ai/dsh-client-runtime` from `dsh.client.inject` — that package was removed in DSH 0.1.2-alpha.1. Client still dual-mounts via nested `betterSidebar` fiber.
- Peer `@deepseek-ai/dsh-host-webserver` is now `0.1.1-rc.2 || >=0.1.2-alpha.2` so npm semver accepts the alpha line.

## 0.1.0

- Card dashboard per connected host: status, OS, uptime, cores, latency, CPU / memory / disk meters.
- Click a card to open an xterm.js interactive terminal (WebSocket ↔ ssh2 shell).
- Import hosts from `~/.ssh/config` (skips wildcards and git-hosting aliases).
- Dual mount: dsh-better-sidebar tab, or a standalone collapsible right drawer.
- Loopback-only API and PTY routes; secrets in `~/.dsh/server-deck.secrets.json` (0600).
