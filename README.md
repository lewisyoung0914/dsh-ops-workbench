# 服务器控制台 · server-console

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 用的服务器巡检面板：把 SSH 巡检、systemd、Kubernetes、Docker、QPS、错误日志，以及一个绑定当前服务器的 DSH Agent 对话，收进侧边栏的一个面板里。**所有远程命令都是只读的**，不会启动、停止或修改服务器上的任何东西。

## 功能

| 模块 | 内容 |
|---|---|
| 连接管理 | 添加、编辑、删除服务器；保存名称、地址、端口、用户名、密码或私钥、备注；保存前可「测试连接」，显示主机名、系统版本、登录用户和握手耗时 |
| 概览 | CPU 使用率与用户态/系统态/IO 等待拆分、内存与 Swap、磁盘挂载点、网络收发速率、负载、运行时间、高 CPU 进程；CPU 趋势图按时间轴绘制，悬停显示采样时刻与数值 |
| Kubernetes | 自动读取 kubeconfig，展示节点（状态、角色、版本、内网 IP、Pod 数、CPU/内存用量）与命名空间（Pod 状态计数）；点命名空间进入独立 Pods 页，Pod 行提供「详情 / 日志」 |
| Docker | 引擎版本、宿主系统、存储驱动；运行中/暂停/已停止容器数与镜像数；容器列表含镜像、状态、CPU、内存、网络收发、端口、进程数，支持按容器名/镜像搜索；行内查看容器日志；磁盘占用按需查询 |
| 服务 | 全部 systemd 服务，汇总运行中/失败/未运行；按服务名或描述搜索；服务详情含主进程、内存、任务数、启动时间、单元文件和最近日志 |
| QPS | 自动检测 Nginx 访问日志或 Kubernetes API Server 指标，也可为单个连接配置一条返回计数值的只读命令；停留在此页时每 5 秒采样并绘制折线 |
| 错误日志 | 系统 error 级日志、指定 systemd 服务的日志、Nginx 错误日志；支持行数、关键字过滤与自动刷新 |
| Agent 对话 | 面板最左侧内置 DSH Agent：使用当前 profile 的默认模型、技能、工具和权限体系；会话绑定服务器，切换服务器即切换会话 |

## 安装

### 从源码目录安装（开发用）

```sh
git clone https://github.com/lewisyoung0914/dsh-server-console.git
cd dsh-server-console
npm ci
```

然后在 DSH 里：**插件 → 添加插件 → 选择该目录**。安装后侧边栏出现「服务器」图标。

> 插件以链接方式安装，运行时从源码目录解析依赖，所以先执行 `npm ci` 装好 `ssh2`。

### 从插件市场安装

在 DSH 的 **插件 → 插件市场 → 发现** 里搜索 `server-console`，或直接安装包名 `dsh-server-console`。

## 使用

1. 点侧边栏「服务器」进入面板，点「添加服务器」填写主机、端口、用户名和密码或私钥。
2. 可先点「测试连接」确认凭据，再保存。
3. 在左侧选择服务器，用「概览 / Kubernetes / Docker / 服务 / QPS / 错误日志」标签查看数据。
4. 左侧 Agent 栏会自动为该服务器准备会话，输入问题即可；需要权限确认时，确认卡片出现在输入框上方。
5. Agent 栏与服务器列表之间、服务器列表与详情之间有可拖拽分隔条，宽度写入 localStorage；服务器列表可收起。

### Docker 页的加载顺序

容器数量多的时候（实测 90~140 个容器的主机），列表和用量分两次请求：

| 请求 | 内容 | 实测耗时 |
|---|---|---|
| `/api/server-console/docker` | 引擎信息 + 容器清单 | ~1.6s |
| `/api/server-console/docker-usage` | `docker stats`（CPU/内存/网络/进程） | ~2.4s，列表出来后自动补齐 |
| `/api/server-console/docker-disk` | `docker system df` 磁盘占用 | 点「查询磁盘占用」才执行 |

清单每 30 秒刷新，用量最多每分钟刷新一次，磁盘占用只在手动点击时查询。

## Agent 工具

Host 侧注册了一个只读工具 `server_console`，Agent 可以在对话里直接调用：

| action | 说明 | 关键参数 |
|---|---|---|
| `list` | 列出已保存的服务器 | — |
| `overview` | 主机健康快照（CPU、内存、磁盘、网络、载荷、进程） | `server` |
| `services` | systemd 单元状态汇总 | `server` |
| `service` | 单个 unit 的详情与最近日志 | `server`、`unit` |
| `qps` | 采样请求速率 | `server` |
| `kubernetes` | 节点、命名空间、Pod 摘要 | `server` |
| `kubernetes-pod-logs` | 指定 Pod 的最近日志 | `server`、`namespace`、`pod`、`lines` |
| `docker` | 容器清单与资源占用 | `server` |
| `docker-logs` | 指定容器最近日志 | `server`、`container`、`lines` |
| `logs` | 系统/服务/Nginx 错误日志 | `server`、`source`、`unit`、`lines` |

## HTTP 接口

Host 侧通过 DSH 的 `connection.fetch` 注册，前缀 `/api/server-console`，全部只读：

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/state` | 连接列表与插件工作区路径 |
| POST | `/save` | 新增或更新连接（需 `x-dsh-server-console: 1` 请求标记） |
| POST | `/delete` | 删除连接 |
| POST | `/test` | 测试 SSH 凭据 |
| GET | `/overview` `/services` `/service` `/qps` | 主机与服务巡检 |
| GET | `/kubernetes` `/kube-pod-logs` | Kubernetes 读取 |
| GET | `/docker` `/docker-usage` `/docker-disk` `/docker-logs` | Docker 读取 |
| GET | `/logs` | 日志读取 |

## 数据与安全

- 密码、私钥、私钥口令使用 AES-256-GCM 加密后存放在 `$DSH_HOME/storages/server-console/secrets.json`，密钥文件为同目录的 `secret.key`。
- 连接元数据在同目录的 `connections.json`，不含明文密钥。
- 加密密钥与数据位于同一用户目录，安全性依赖操作系统账户权限，请确保 DSH 主目录只对你的账户可读。
- 面板只调用固定的只读命令：`/proc`、`df`、`ps`、`systemctl show/list-units`、`journalctl`、`tail`、`wc`、`kubectl get`/`logs`、`docker info/version/ps/stats/system df/logs`。唯一的可变命令是你自己配置的 QPS 命令。
- Kubernetes 与 Docker 只提供查看，没有删除、重启、扩缩容或 exec。
- Host 侧接口只接受带请求标记、且已通过 DSH 连接认证的调用；跨站请求无法携带该标记。
- Agent 面板里的对话是真实的 DSH 会话，运行在插件自己的 workspace（`$DSH_HOME/storages/server-console/workspace`）中，DSH 侧边栏会把它们归到一组。

## 目录结构

```
index.js            Host 入口：服务、HTTP bridge、Agent 工具
lib/
  service.js        ServerConsole：连接解析、凭据、各采集入口
  store.js          连接与密钥存储（AES-256-GCM）
  ssh.js            ssh2 连接池、命令执行、错误归类
  collect.js        主机 / systemd / Kubernetes / Docker / QPS / 日志采集与解析
  routes.js         /api/server-console/* 路由
  tool.js           server_console 工具定义
client.js           Client 侧面板（React，单文件 bundle，含样式与中英文文案）
locale/             市场展示用的中英文标题与描述
docs/DETAIL.md      详细设计与使用说明
icon.svg            插件图标
cordis.patch.yml    本地安装使用的 Cordis patch
```

## 开发

```sh
npm ci
node --check client.js
```

- Host 侧改动（`lib/`、`index.js`）后，在 DSH 里停用再启用插件即可生效。
- Client 侧改动（`client.js`）刷新页面加载新 bundle；开发时若同时运行 `pnpm run dev:web`，client 插件支持热更新。
- 版本号在 `package.json`；本地开发包名是 `@local/server-console`，市场发布包名是 `dsh-server-console`。

## 已知限制

- 仅支持 SSH 密码或私钥认证，暂不支持跳板机、SSH Agent 和双因素交互登录。
- 不校验主机指纹（known_hosts），首次连接前请确认地址可信。
- Kubernetes 页需要主机上有 `kubectl` 和可读的 kubeconfig；没有 metrics-server 时节点用量显示 —。
- Docker 页需要主机上有 `docker`，且 SSH 用户能访问 `/var/run/docker.sock`；`docker stats` 只覆盖运行中的容器，已停止容器不显示 CPU/内存。
- QPS 依赖单调递增的计数，日志轮转或计数重置时该次采样会显示为 0。
- 主机指标为采样值，CPU 与网络来自约 400ms 的两次 `/proc` 读取。

## 更新记录

- **1.2.0** — 新增 Docker 面板（容器清单、渐进式用量加载、按需磁盘占用、容器日志）；`server_console` 增加 `docker` / `docker-logs`；会话归入独立 workspace；修复面板滚动条可见性；Agent 面板支持 `ask_user_question` 询问卡片。
- **1.1.0** — Kubernetes 面板、QPS、错误日志、Agent 对话与权限选择器。

## License

MIT
