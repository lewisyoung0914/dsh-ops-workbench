# Agent 执行命令（exec）— 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 给 `server_console` 增加受控的 `exec` 动作：连接级总开关（默认关）+ 白名单免确认 + 其余逐次走 DSH 原生审批。

**Architecture:** 策略判定是纯函数（`lib/exec-policy.js`），由 Host 工具在调用 `service.exec` 前执行；连接字段进 `normalizeConnection`/`publicConnection`，客户端表单只负责读写这两个字段；审批走 `ctx.get('approval').request(...)`，只有 `allowed-once` 才执行。

**Tech Stack:** Node ESM（Host `lib/`）、`node:test`、浏览器端 React（`h()`，单文件 `client.js`）、DSH `ctx.approval` 服务。

**Spec:** `docs/superpowers/specs/2026-12-16-agent-exec-design.md`

## Global Constraints

- 命令含 `; & | $ < > ( ) { }`、反引号或回车/换行时永不自动放行（字符类：分号、`&`、`|`、`$`、反引号、`<`、`>`、`(`、`)`、`{`、`}`、`\r`、`\n`）；白名单条目不接受这些字符。
- 白名单匹配：`command === pattern` 或 `command.startsWith(pattern)` 且 `command[pattern.length]` 是空白。
- 命令长度上限 4000，空/含 NUL 为非法；`timeoutMs` 整数钳制到 1000–120000，默认 20000。
- 审批：`deny`/`invalid` 直接抛错；`ask` 必须拿到审批服务的 `allowed-once`，否则抛错且不得调用 `service.exec`。
- 审批 request 携带 `agent`、`toolName: 'server_console'`、`callId`、`reason`（含服务器名/主机与完整命令）、`displayReason`（en/zh）、`signal`。
- 工具返回 stdout 最多 100_000 字符、stderr 最多 20_000 字符，各自带截断标记。
- 旧连接记录缺字段按 `execEnabled: false`、`execAllow: []` 处理；`publicConnection` 必须带出这两个字段。
- 所有现有测试（`test/client-bundle.test.mjs` 10 个用例）保持绿；`npm test` 用 `node --test "test/**/*.test.mjs"`。

## Review Focus

- 白名单绕过：`docker ps ; rm -rf /`、`docker ps && ...`、`docker ps\nrm ...`、`docker ps $(...)`、反引号、管道、`docker psx`（前缀粘连）都必须落到 `ask`，不能 `allow`。
- 审批缺失/抛错/返回 `rejected`/`cancelled`/`unavailable`/未知值 → 拒绝且绝不执行命令。
- 关闭开关的连接（或旧记录无字段）→ 拒绝，绝不执行；`publicConnection` 不能把开关或白名单丢掉。
- 超时或大输出：超时以错误返回；stdout/stderr 截断时有显式标记。
- 工作台 Agent 面板里能看到并提交审批卡片，最终以 `allowed-once` 放行（真机自查，写进本任务报告）。

---

### Task 1: 策略纯函数 + 连接字段

**Files:**
- Create: `lib/exec-policy.js`
- Create: `test/host-exec-policy.test.mjs`
- Modify: `lib/store.js`（`normalizeConnection`、`publicConnection`）

**Interfaces:**
- Produces:
  - `normalizeExecAllow(value) -> string[]`
  - `evaluateExecPolicy(connection, command) -> { decision: 'deny'|'invalid'|'allow'|'ask', reason?: string }`
  - `clampExecTimeout(value) -> number`
  - `normalizeConnection` 结果与 `publicConnection` 结果增加 `execEnabled: boolean`、`execAllow: string[]`

- [ ] **Step 1: 写失败的测试** — `test/host-exec-policy.test.mjs` 用 `node:test` + `assert/strict` 覆盖：

```js
// evaluateExecPolicy
execEnabled: false, allow: ['ps'] -> decision 'deny'
{ execEnabled: true, execAllow: [] } + ''            -> 'invalid'
{ execEnabled: true, execAllow: [] } + 'a\0b'        -> 'invalid'
{ execEnabled: true, execAllow: [] } + 'x'.repeat(4001) -> 'invalid'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps -a'    -> 'allow'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps'       -> 'allow'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker psx'      -> 'ask'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps ; rm -rf /' -> 'ask'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps && id' -> 'ask'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps | sh'  -> 'ask'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps $(id)' -> 'ask'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps `id`'  -> 'ask'
{ execEnabled: true, execAllow: ['docker ps'] } + 'docker ps\nrm x' -> 'ask'
{ execEnabled: true, execAllow: ['ps'] } + 'uptime'                 -> 'ask'
// normalizeExecAllow
'ps\n  docker ps \nps\n\n' -> ['ps', 'docker ps']（去空、trim、去重）
'ps; rm' / 'a`b' / '$x' / 超 200 字符 / 含 NUL 的条目被丢弃；最多保留 50 条
[ 'ps' ] 数组入参等价；非字符串非数组 -> []
// clampExecTimeout
undefined -> 20000; 'abc' -> 20000; 0 -> 1000; 999999 -> 120000; 5000.9 -> 5000
// store
normalizeConnection({ host:'h', username:'u' }) -> execEnabled false, execAllow []
normalizeConnection({ host:'h', username:'u', execEnabled:true, execAllow:'ps\ndocker ps' })
  -> execEnabled true, execAllow ['ps','docker ps']
publicConnection(同结构) 带出 execEnabled/execAllow
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test`
Expected: 新用例因模块/函数不存在失败，旧的 10 个仍通过。

- [ ] **Step 3: 实现 `lib/exec-policy.js` 与 `lib/store.js` 字段**

按 Global Constraints 实现三个导出函数；`normalizeConnection` 用
`execEnabled: value.execEnabled === true`、`execAllow: normalizeExecAllow(value.execAllow ?? existing?.execAllow)`；
`publicConnection` 增加 `execEnabled: connection.execEnabled === true`、`execAllow: Array.isArray(connection.execAllow) ? connection.execAllow : []`。

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test` → 全绿。

- [ ] **Step 5: 提交**

```bash
git add lib/exec-policy.js lib/store.js test/host-exec-policy.test.mjs
git commit -m "feat: 连接级执行策略纯函数与开关字段"
```

### Task 2: `service.exec`、`exec` action 与审批

**Files:**
- Create: `test/host-tool-exec.test.mjs`
- Modify: `lib/service.js`、`lib/tool.js`、`index.js:31`

**Interfaces:**
- Consumes: Task 1 的 `evaluateExecPolicy`、`clampExecTimeout`。
- Produces: `service.exec(server, command, { timeoutMs } = {}) -> Promise<{ server: {id,name,host}, command, exitCode, signal, stdout, stderr, truncated, durationMs }>`；
  `createTool(service, ctx)`；`execute(args, exec)` 第二个参数使用 `exec.agent`/`exec.callId`/`exec.signal`。

- [ ] **Step 1: 写失败的测试** — `test/host-tool-exec.test.mjs`：

```js
// schema：description 提到 exec 与审批；action enum 含 'exec'；properties 有 command 与 timeoutMs
// 假 service：{ resolve: async () => profile, exec: async (server, command, opts) => {...记录调用...} }
// 假 ctx：{ get: (name) => name === 'approval' ? { request: async (req) => { calls.push(req); return outcome } } : undefined }
```

用例：
1. 开关关闭 → `execute({ action:'exec', server:'s', command:'ps' }, exec)` 拒绝，`service.exec` 未被调用，审批未被请求。
2. `execEnabled:true, execAllow:['docker ps']`, command `'docker ps -a'` → 成功，审批未被请求，返回值含 `exitCode/stdout/stderr`。
3. 同上但 command `'docker ps ; rm -rf /'` + 审批返回 `'allowed-once'` → 审批被请求一次，`req.toolName === 'server_console'`、`req.agent === exec.agent`、`req.callId === exec.callId`、`req.reason` 同时包含 `'docker ps ; rm -rf /'` 与 profile 的 host、`req.displayReason.en` 与 `.zh` 存在；随后 `service.exec` 被调用。
4. 审批返回 `'rejected'`（以及 `'cancelled'`、`'unavailable'`、`'bogus'`）→ 拒绝且 `service.exec` 未被调用。
5. `ctx.get('approval')` 返回 `undefined`（ask 路径）→ 拒绝且未执行。
6. 输出截断：service 返回 100_001 字符 stdout 与 20_001 字符 stderr → 结果分别被截到 100_000/20_000 且 `stdoutTruncated/stderrTruncated` 为 true；未超长时标记为 false。
7. `timeoutMs: 999999` 时 `service.exec` 收到的 `timeoutMs` 为 120000；缺省为 20000。

- [ ] **Step 2: 运行测试确认失败** → 新文件因 `createTool` 签名/action 不存在失败。

- [ ] **Step 3: 实现**

- `lib/service.js`：新增
  `async exec(server, command, { timeoutMs } = {})`：`await this.ready` → `resolve` → `secretFor` →
  `this.pool.exec(profile, secret, command, { timeoutMs: clampExecTimeout(timeoutMs) })`，
  计时并返回 Global Constraints 里的形状（`exitCode: result.code`，`signal: result.signal`，另带原始 `truncated`）。
- `lib/tool.js`：`createTool(service, ctx)`；枚举加 `'exec'`；`command` 参数 `maxLength: 4000`；
  `timeoutMs` 参数 integer 1000–120000；description 更新为「除 exec 外只读；exec 受连接开关、白名单与审批约束」。
  `execute(args, exec)` 中 `exec` 分支：
  `const profile = await service.resolve(server)` →
  `const verdict = evaluateExecPolicy(profile, command)` →
  `deny`/`invalid`：`throw new Error(verdict.reason)` →
  `ask`：取 `ctx.get('approval')`，无则抛错；`outcome = await approval.request({...})`；`outcome !== 'allowed-once'` 抛错 →
  `const data = await service.exec(server, command, { timeoutMs: clampExecTimeout(args?.timeoutMs) })` →
  截断 stdout/stderr 并返回 `{ server: data.server, command, exitCode, signal, stdout, stderr, stdoutTruncated, stderrTruncated, outputTruncated: data.truncated, durationMs }`。
- `index.js`：`createTool(service, ctx)`。

- [ ] **Step 4: 运行测试确认通过** → `npm test` 全绿；`node --check lib/tool.js`。

- [ ] **Step 5: 提交**

```bash
git add lib/service.js lib/tool.js index.js test/host-tool-exec.test.mjs
git commit -m "feat: server_console 增加受审批约束的 exec"
```

### Task 3: 连接表单字段

**Files:**
- Modify: `client.js`（`zh`/`en` locale、`ConnectionForm`）

- [ ] **Step 1: 加 locale 键（`zh`/`en` 各三条）**

`'form.execEnabled'`（允许 Agent 执行命令 / Allow the Agent to run commands）、
`'form.execEnabledHint'`（开启后 Agent 才能通过 server_console 的 exec 执行命令；白名单外的命令每次都要你确认 / …）、
`'form.execAllow'`（免确认命令前缀，每行一条 / Command prefixes that skip confirmation, one per line）与
`'form.execAllowHint'`（前缀完整匹配到空白或命令结束才算命中；含 ; & | $ < > ( ) { } 等控制符的命令永不免确认 / …）。
（共四条键，两种语言。）

- [ ] **Step 2: 表单状态、提交、高级区**

`form` 初值加 `execEnabled: server?.execEnabled === true`、`execAllow: Array.isArray(server?.execAllow) ? server.execAllow.join('\n') : ''`；
`advanced` 初值加上 `server?.execEnabled || (server?.execAllow?.length ?? 0) > 0`；
`draft()` 带 `execEnabled: form.execEnabled`、`execAllow: form.execAllow`；
高级区加复选框（`type:'checkbox'`，`checked`/`onChange` 用 `setForm` + `setDirty(true)`）与
多行输入（复用 `sc-textarea`，`id="sc-field-exec-allow"`），沿用 `qpsCommand` 的标签/提示结构。

- [ ] **Step 3: 验证**

Run: `npm test`（bundle 仍能加载、10 个用例绿）与 `node --check client.js`。

- [ ] **Step 4: 提交**

```bash
git add client.js
git commit -m "feat: 连接表单增加 Agent 执行命令开关与免确认前缀"
```

- [ ] **Step 5: 真机自查（写进报告）**

重启 DSH，打开连接编辑：默认无开关勾选；勾选并填 `docker ps` 保存后重新打开仍在。用 Agent 对一台开启了开关的服务器：
① `docker ps` 直接返回；② `ps aux ; id` 弹审批，拒绝则不执行、允许一次则执行；③ 关闭开关后同样命令直接报错不弹审批。
记录工作台面板里审批卡片是否出现并可提交（若只在 DSH 主界面出现，如实记录）。

### Task 4: 版本与发布包

**Files:**
- Modify: `package.json`

- [ ] **Step 1:** `version` 改 `1.8.0`；`npm pack --dry-run` 确认仍是 29 个文件、无 `test/`、无 `docs/superpowers/`。
- [ ] **Step 2:** 提交 `chore: 1.8.0`。

推送与 `npm publish` 由需求方确认后再做，不在本计划内。
