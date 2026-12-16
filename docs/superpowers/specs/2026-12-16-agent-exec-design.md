# Agent 执行命令（exec）— 设计

日期：2026-12-16
状态：方案 C 已由需求方选定，待设计确认

## 意图与原因

插件当前对 Agent 只暴露只读动作（`server_console` 的 action 枚举），但底层
`SshPool.exec` 本来就是通用执行器，工作台 UI 的终端也能手动跑任意命令。需求方要
Agent 能通过插件**正式**执行命令——不是绕过工具层自己写脚本——并要求权限边界：
连接级总开关、白名单免确认、白名单外逐次确认。

## 目标

- `server_console` 新增 `exec` 动作：`command` 必填，`timeoutMs` 可选（1s–120s，默认 20s），
  返回 `exitCode` / `signal` / `stdout` / `stderr` 及截断标记。
- 连接配置新增两个字段：`execEnabled`（默认 false）与 `execAllow`（命令前缀列表，默认空）。
- 策略：未开启 → 拒绝；已开启且命令命中白名单且不含 shell 控制符 → 直接执行；
  其余 → 走 DSH 原生审批（`ctx.approval.request`，`approval/asked` + `approval/decided`
  入会话日志），仅 `allowed-once` 放行，`rejected`/`cancelled`/`unavailable` 一律拒绝。
- 旧连接记录缺这两个字段时按 `false` / `[]` 读取，不改变既有只读行为。

## 非目标 / 反向目标

- 不新增 UI 的手动命令输入框（终端 tab 已有）。
- 不做流式输出、PTY、stdin 交互、sudo/密码交互；命令是一次性非交互执行。
- 不改 `SshPool.exec` 的语义；不新增 HTTP 路由（`exec` 只给 Agent 工具）。
- 不改变终端 tab、文件操作、其它只读 action 的权限。
- 不承诺「无审批服务的环境也能执行」：拿不到 `approval` 就拒绝。

## 约束

- 白名单只做**前缀匹配且边界处必须是空白或命令结束**；命令里出现
  `; & | $ < > ( ) { }`、反引号或换行时永不自动放行（必须走审批），白名单条目本身也
  不允许含这些字符——否则 `docker ps` 会顺带放行 `docker ps ; rm -rf /`。
- 命令长度上限 4000 字符；空命令、含 NUL 的命令判为非法。
- 审批理由必须同时带上服务器名/主机与完整命令；`reason` 给模型侧看，
  `displayReason` 给界面看（en/zh）。
- 工具结果里的 stdout 最多 100_000 字符、stderr 最多 20_000 字符，显式标记截断。
- `createTool(service, ctx)`：`ctx.get('approval')` 取不到时按拒绝处理（fail closed）。

## 考虑过的方案

1. **每次确认（A）** — 任何 exec 都弹原生确认；最简单，但高频只读命令每次都要点。
2. **白名单免确认（B）** — 命中直接跑，未命中拒绝；无逐次可见性，开错一条白名单就是静默任意执行。
3. **组合（选中，C）** — 连接级开关默认关 + 白名单内免确认 + 白名单外逐次审批。
   多两个配置字段和一段表单 UI，换来「默认不可用、逐次可见、常用命令不烦」。

## 设计

### Host

- 新文件 `lib/exec-policy.js`（纯函数，无 IO）：
  - `normalizeExecAllow(value)`：接受字符串（按行切）或数组；trim、去空、去重、
    长度 ≤ 200、总数 ≤ 50、过滤含 NUL 或 shell 控制符的条目。
  - `evaluateExecPolicy(connection, command)` →
    `{ decision: 'deny' | 'invalid' | 'allow' | 'ask', reason? }`：
    1. `connection.execEnabled !== true` → `deny`（提示在连接设置里开启）；
    2. 非字符串/trim 后为空/长度 > 4000/含 NUL → `invalid`；
    3. 命令含 shell 控制符 → `ask`（无论白名单如何）；
    4. 依次匹配 `execAllow`：`command === pattern` 或
       `command.startsWith(pattern) && /\s/.test(command[pattern.length])` → `allow`；
    5. 否则 `ask`。
- `lib/store.js` 的 `normalizeConnection` 增加 `execEnabled: value.execEnabled === true`
  与 `execAllow: normalizeExecAllow(value.execAllow ?? existing?.execAllow)`。
- `lib/service.js` 新增 `async exec(server, command, { timeoutMs } = {})`：resolve →
  secret → `pool.exec(profile, secret, command, { timeoutMs: clamp(1000..120000, 默认 20000) })`，
  返回 `{ server: { id, name, host }, command, exitCode, signal, stdout, stderr, truncated, durationMs }`。
- `lib/tool.js`：`createTool(service, ctx)`；action 枚举加 `exec`，参数 `command`（maxLength 4000）
  与 `timeoutMs`（integer 1000–120000）；execute 第二个参数取 `exec`（`agent`/`callId`/`signal`）。
  执行前按上面策略判决；`ask` 时调用 `ctx.get('approval')?.request({ agent, toolName: 'server_console',
  callId, reason, displayReason, signal })`，结果非 `allowed-once` 即抛错拒绝；
  成功后截断输出并返回。工具描述同步说明「只有 exec 会改状态，且受连接开关/白名单/审批约束」。
- `index.js`：`createTool(service, ctx)`。

### Client

- `ConnectionForm` 增加：复选框「允许 Agent 执行命令」（`execEnabled`）与多行输入
  「免确认命令前缀，每行一条」（`execAllow`，提交时按行切分由 Host 归一化）；
  放在高级区域（`advanced`），初始展开条件加上 `execEnabled`/`execAllow` 非空；
  中英文案各 3 条（标签、提示、开关说明）。
- `listConnections` 返回的 profile 已带这两个字段，表单回填即可；不新增路由。
- 工作台里已有 `AgentQuestions` 会渲染 `intent.kind === 'approval'` 的提问卡片并提交
  选择——审批卡片能否在工作台面板内正常出现与提交需在真机验证；若不能，回退为
  「在 DSH 主界面确认」，再评估是否补面板内审批渲染（属于后续范围）。

## 留给实现者的判断

- 表单字段的具体排版、checkbox 样式复用现有类。
- 审批文案的措辞（保持「服务器 + 完整命令」信息不丢）。
- 截断后的提示文案。
