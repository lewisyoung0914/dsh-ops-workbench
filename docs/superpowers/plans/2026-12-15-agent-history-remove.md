# 从插件历史里移除会话 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 让运维工作台 Agent 面板的历史下拉可以逐条移除与整台服务器清空，只改插件自己记录的 localStorage 指针。

**Architecture:** 把历史状态转移提成模块级纯函数 `dropAgentHistory`，由 `AgentPanel` 调用后用
`setMap` / `setSessionId` 落地；下拉每一行改成「选择按钮 + 移除按钮」的并排结构，底部加一条就地
确认的「清空」。测试用 Node 加载真实的 `client.js`（打桩 `window.__ModuleLoader__` 与 `react`），
再按函数名抽取纯函数源码执行。

**Tech Stack:** 纯 JavaScript（浏览器模块加载器 `window.__ModuleLoader__`）、React（`h()` 工厂）、
`node:test` 作为测试运行器、localStorage。

**Spec:** `docs/superpowers/specs/2026-12-15-agent-history-remove-design.md`

## Global Constraints

- 只改 `client.js`；不改 `index.js`、`lib/`、`cordis.patch.yml`、`inject` 列表。
- 不调用 DSH 的归档/删除接口，不触碰 DSH 会话数据。
- `localStorage` 写失败不得影响面板使用。
- `active` 必须始终指向现存条目或 `null`。
- 新文案必须同时进 `zh` 与 `en` 两份 locale 对象（`client.js` 内联，不是 `locale/*.json`）。
- 新增的测试与 spec/plan 文档不得进入 npm 发布包。

## Review Focus

- 移除「非当前」条目时，当前会话与正在进行的回合不受任何影响 —— 面板仍显示原会话。
- 移除「当前」条目且仍有其它条目时，面板切到剩余第一条，输入框草稿与附件清空，不出现「正在准备会话…」卡死。
- 移除最后一条后，不留下指向已删 id 的 `active`，且不会因为 `sessionId` 仍为旧值而反复报错。
- 清空全部后下拉关闭、入口按钮消失，且能立即回到可对话状态（自动新建一条）。
- `localStorage` 抛异常（隐私模式/配额满）时，移除操作本身仍生效于当前页面生命周期。

---

### Task 1: 纯函数 `dropAgentHistory` 与测试骨架

**Files:**
- Create: `test/client-bundle.test.mjs`
- Modify: `client.js`（在 `saveAgentMap` 之后，约 4606 行）
- Modify: `package.json`（`scripts.test`）

**Interfaces:**
- Produces: `dropAgentHistory(entry, id)` → `{ ids: string[], active: string | null }`；
  `entry` 形状为 `{ ids?: string[], active?: string | null }`，允许 `undefined`。

- [ ] **Step 1: 写失败的测试**

`test/client-bundle.test.mjs` 必须：
1. 用 `readFileSync` 读 `client.js`，用 `new Function('window', 'document', source)` 执行，
   其中 `window.__ModuleLoader__.load({ id, factory })` 捕获 `factory(require)` 的返回值，
   `require('react')` 返回含 `Component`、`createElement`、`useCallback`、`useEffect`、
   `useMemo`、`useRef`、`useState` 的桩。
2. 断言 `loaded.inject` 含 `remote`、`remote.userQuestions`、`remote.session`、
   `remote.workspace`、`remote.permissionPresets`，`typeof loaded.apply === 'function'`。
3. 按名字抽取 `dropAgentHistory` 源码（从 `function dropAgentHistory(` 起做花括号配平），
   用 `new Function(declaration + '; return dropAgentHistory')()` 取得函数。
4. 用 `node:test` 断言：

```js
assert.deepEqual(dropAgentHistory({ ids: ['a', 'b'], active: 'a' }, 'b'), { ids: ['a'], active: 'a' })
assert.deepEqual(dropAgentHistory({ ids: ['a', 'b'], active: 'b' }, 'b'), { ids: ['a'], active: 'a' })
assert.deepEqual(dropAgentHistory({ ids: ['a'], active: 'a' }, 'a'), { ids: [], active: null })
assert.deepEqual(dropAgentHistory({ ids: ['a'], active: 'a' }, 'zzz'), { ids: ['a'], active: 'a' })
assert.deepEqual(dropAgentHistory(undefined, 'a'), { ids: [], active: null })
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test`
Expected: 失败，报 `dropAgentHistory` 抽取不到（`declaration` 为空或函数未定义）。

- [ ] **Step 3: 实现 `dropAgentHistory`**

在 `client.js` 的 `saveAgentMap` 之后加入纯函数：把 `entry.ids` 过滤成字符串数组、去掉 `id`，
`active` 若等于 `id` 则取过滤后的第一条（无则 `null`），否则保留原 `active`（若它不在剩余
列表里也要落成第一条或 `null`）。同时在 `package.json` 加 `"test": "node --test test/"`。

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test`
Expected: 全部通过。

- [ ] **Step 5: 提交**

```bash
git add test/client-bundle.test.mjs client.js package.json
git commit -m "test: 覆盖历史移除的状态转移，提取 dropAgentHistory"
```

### Task 2: 下拉里的移除与清空

**Files:**
- Modify: `client.js`（locale `zh`/`en`、CSS、`AgentPanel`）

**Interfaces:**
- Consumes: Task 1 的 `dropAgentHistory(entry, id)`。

- [ ] **Step 1: 加 locale 键（`zh` 与 `en` 各一组）**

`'agent.removeHistory'`（从历史移除 / Remove from history）、`'agent.clearHistory'`
（清空历史 / Clear history）、`'agent.clearHistoryConfirm'`（确认清空 / Confirm clear）、
`'agent.historyRemoved'`（已从历史移除 / Removed from history）、
`'agent.historyCleared'`（已清空历史 / History cleared）。`en` 里保留 `agent.history`
的既有键位不动。

- [ ] **Step 2: 加 CSS**

`.sc-agent-history-row{display:flex;align-items:center;gap:2px}`、
`.sc-agent-history-remove{...}`（hover 才 `opacity:1`，`trash` 图标 12px，颜色
`--dsw-alias-state-error-primary`）、`.sc-agent-history-clear{...}` 与
`.sc-agent-history-confirm{display:flex;gap:4px;padding:4px 6px}`，颜色/圆角沿用相邻菜单项。

- [ ] **Step 3: 接上状态与处理函数**

在 `AgentPanel` 里加 `const [clearArmed, setClearArmed] = useState(false)` 与
`removeHistory(id)` / `clearHistory()`：都先 `dropAgentHistory(entry, id)` 得到下一个
`{ ids, active }`，`setMap` 写入 `[server.id]`，若 `id === sessionId` 则
`setSessionId(active)` 并清空 `draft` / `attachments`；`clearHistory` 额外
`setHistoryOpen(false)`、`setClearArmed(false)`；两者都 `showToast(t('agent.historyRemoved'))`
或 `'agent.historyCleared'`。

- [ ] **Step 4: 改下拉结构**

每个 `historyIds` 行变成 `sc-agent-history-row`，内含原来的
`sc-agent-history-item` 按钮与一个 `sc-agent-history-remove` 按钮
（`title`/`aria-label` 用 `t('agent.removeHistory')`，`onClick` 停止冒泡后
`removeHistory(id)`）。菜单末尾在 `historyIds.length > 1` 时给出
`sc-agent-history-clear`；`clearArmed` 为真时该位置换成
`sc-agent-history-confirm`（确认 / 取消两个按钮）。

- [ ] **Step 5: 跑测试与语法检查**

Run: `npm test` 与 `node --check client.js`
Expected: 都通过（模块仍能加载、inject 列表未变）。

- [ ] **Step 6: 提交**

```bash
git add client.js
git commit -m "feat: 历史下拉支持逐条移除与清空"
```

- [ ] **Step 7: 真机自查（记录结果后再提交发布相关改动）**

重启 DSH 桌面端，打开运维工作台 → Agent 面板 → 历史下拉，逐项确认：移除非当前条目后当前
会话不变；移除当前条目后切到剩余条目；移除到只剩一条时下拉消失；清空需要二次确认且清空后
自动新建一条可对话会话；最后在控制台执行 `Object.defineProperty(Storage.prototype, 'setItem',
{ value() { throw new Error('quota') } })` 后再移除一条，确认面板不报错且当下仍能用。把每项
结果写进本次回复。

### Task 3: 发布前核对与版本

**Files:**
- Modify: `package.json`（`version`、`files`）

- [ ] **Step 1: 收紧发布白名单**

`files` 里把 `"docs"` 改成 `"docs/DETAIL.md"` 与 `"docs/screenshots"`，确保
`docs/superpowers/**` 与 `test/**` 不进发布包。

- [ ] **Step 2: 核对包内容**

Run: `npm pack --dry-run`
Expected: 列出 29 个文件，无 `test/`、无 `docs/superpowers/`、`docs/DETAIL.md` 与
`docs/screenshots/*` 仍在。

- [ ] **Step 3: 升版本并提交**

`version` 改为 `1.7.0`（新增功能），然后：

```bash
git add package.json
git commit -m "chore: 1.7.0"
```

发布（`npm publish`）与推送由需求方确认后再执行，不包含在本计划内。
