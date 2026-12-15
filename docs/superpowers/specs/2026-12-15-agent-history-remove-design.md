# 从插件历史里移除会话 — 设计

日期：2026-12-15
状态：已与需求方确认（选择「只从插件历史里移除」）

## 意图与原因

运维工作台右侧 Agent 面板的历史下拉只增不减：每台服务器最多记 8 个 sessionId，存在
`localStorage` 的 `server-console:agent-sessions:v1`。旧会话堆积后无法清理，下拉变长且
难以辨认。需求方要的是「列表清爽」，明确不要求删除 DSH 侧数据。

## 目标

- 历史下拉中逐条移除条目，并提供「清空这台服务器的历史」。
- 删除当前打开的条目时，面板平滑切换到剩余条目，不出现空白或半死状态。
- 操作有可见反馈（toast），不提供撤销。

## 非目标 / 反向目标

- 不归档、不删除 DSH 的会话与日志；不调用 `ctx.workspaces.archiveSession`。
- 不改 Host 侧（`index.js`、`lib/`），不改 `dsh.client.inject` 与 `inject` 列表。
- 不做「真正从磁盘删除」；DSH 没有这个公开接口，ACP 的 `session/delete` 在 DSH 侧也是映射成归档。

## 约束

- 只改 `client.js` 一个文件（加上测试与清单）。
- 下拉本来只在 `historyIds.length > 1` 时出现；移除到只剩 1 条时下拉和入口按钮都会消失，属预期。
- `localStorage` 写失败必须不影响面板使用（现有 `saveAgentMap` 已吞掉异常）。
- 历史里同一 id 只出现一次；`active` 必须始终指向现存条目或 `null`。

## 考虑过的方案

1. **只从插件历史移除（选中）** — 只动 localStorage 里的指针，零风险，DSH 里的会话照旧可见可恢复；代价是「移除」不可逆，除非该会话再次出现在列表里。
2. **调用 DSH 归档** — `ctx.workspaces.archiveSession(id)` 可从各处历史隐藏且可恢复；代价是会话正在运行时会被拒绝（需先停），要新增 `workspaces` 注入，且归档会影响 DSH 全局而不只是本插件，超出「列表清爽」的诉求。
3. **真正删除数据** — 直接在 Host 侧删 session 日志与存储行；DSH 无公开接口，需要绕过框架，风险与范围都远超本次需求。

## 设计

- **纯函数**：`dropAgentHistory(entry, id)` 负责计算下一个 `{ ids, active }`，放在
  `loadAgentMap/saveAgentMap` 旁边，便于在没有 React 的环境里测试。
  - 移除后 `active` 若指向被移除项，则取剩余第一条；否则保持不变。
  - `entry` 缺失或形状不对时按空历史处理。
- **交互**：每行右侧一个 hover 才显形的垃圾桶按钮；下拉底部「清空这台服务器的历史」，
  点击后就地变成「确认清空 / 取消」，避免弹窗。
- **切换**：`removeHistory(id)` 先算新状态，再 `setMap`；若删的是当前会话，`setSessionId`
  到新的 active，一条不剩时置 `null`（沿用现有「无会话即新建」的 effect）。
- **反馈**：`showToast` 提示「已从历史移除 / 已清空历史」。
- **文案**：用「从历史移除」而非「删除会话」，避免误解为数据删除。

## 留给实现者的判断

- 行内按钮的尺寸、图标大小、与 `sc-agent-history-item` 的间距，按现有 28px 圆形按钮与
  7px 圆角菜单项的比例定。
- toast 的 tone（默认/成功）沿用现有 `useToast` 用法。
