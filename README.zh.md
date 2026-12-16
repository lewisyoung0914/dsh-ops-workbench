[English](README.md) | **中文**

# 运维工作台 · dsh-ops-workbench

给 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 用的服务器巡检面板：把 SSH 巡检、systemd、Kubernetes、Docker、文件管理、QPS、错误日志，以及一个绑定当前服务器的 DSH Agent 对话，收进侧边栏的一个面板里。

**巡检部分默认全部只读** —— 不会启动、停止、重启或删除任何服务。只有在你显式开启某台连接的 Agent 命令执行后，工具才会多出 `exec` 动作：命中的白名单前缀直接执行，其余命令每次都要等你确认。文件页通过 SFTP 直接读写服务器文件，能力等同于你的 SSH 账号，只有你在那里显式操作时才会改动服务器。

![概览](docs/screenshots/overview.png)

## 功能一览

| 模块 | 内容 |
|---|---|
| 连接管理 | 添加、编辑、删除服务器；名称、地址、端口、用户名、密码或私钥、备注；保存前「测试连接」显示主机名、系统版本、登录用户与握手耗时 |
| 概览 | CPU 使用率与用户态/系统态/IO 等待拆分、内存与 Swap、磁盘挂载点、网络收发速率、负载、运行时间、高 CPU 进程；CPU 趋势图悬停显示采样时刻与数值 |
| Kubernetes | 自动读取 kubeconfig；节点（状态、角色、版本、内网 IP、Pod 数、CPU/内存用量）与命名空间（Pod 状态计数）；点命名空间进入独立 Pods 页，Pod 行提供详情与日志 |
| Docker | 引擎版本、宿主系统、存储驱动；运行中/暂停/已停止容器数与镜像数；容器列表含镜像、状态、CPU、内存、网络收发、端口、进程数，支持搜索与行内日志；磁盘占用按需查询 |
| 文件 | 面板第三列上半部分：浏览服务器目录、面包屑跳转、按名称过滤；点开文件后目录栏收窄到左边、右侧打开带标签页的编辑器或图片预览，可同时打开多个文件。文本文件可编辑保存（冲突提示）、下载、上传（多选与拖拽）、新建文件夹、重命名、删除（目录需确认递归）。走 SFTP，不需要在服务器上装任何东西 |
| 文件上下文 | 在文件行或编辑器里右键，把整个文件或选中的行加到 Agent 上下文；发送时按 `ssh://用户@主机/路径#L12-L24` 附在消息末尾 |
| 终端 | 面板第三列下半部分：直接在该服务器上打开交互式 shell，可同时开多个（最多 6 个，标签切换），支持 Ctrl+C、Tab、方向键、粘贴与窗口尺寸同步；文件列表与终端之间可拖动调整高度 |
| 服务 | 全部 systemd 服务与运行中/失败/未运行汇总；按名称或描述搜索；详情含主进程、内存、任务数、启动时间、单元文件和最近日志 |
| QPS | 自动检测 Nginx 访问日志或 Kubernetes API Server 指标，也可为单个连接配置一条返回计数值的只读命令；停留在此页时每 5 秒采样并绘制折线 |
| 错误日志 | 系统 error 级日志、指定 systemd 服务日志、Nginx 错误日志；支持行数、关键字过滤与自动刷新 |
| Agent 对话 | 面板左侧内置 DSH Agent：使用当前 profile 默认的模型、技能、工具与权限体系；会话绑定服务器，切换服务器即切换会话 |

## 界面

面板从左到右分四块：**Agent 对话 · 服务器列表 · 文件与终端 · 数据面板**。第三块上下分栏，上面是文件浏览，下面是 SSH 终端，中间的分隔条可以拖动；四块之间的宽度也都能拖，宽度和终端高度都会记住。数据面板可以用标题栏的 `›` 收起成一条竖条，点竖条上的按钮再展开；服务器列表同样可以收起。

> 下列图片是按插件实际结构、间距和配色渲染的界面示意（`docs/screenshots/make_shots.py`），数据取自真实主机，但不是运行时截图。

### 概览

一次巡检拿到主机全貌：四张指标卡（CPU、内存、磁盘、网络）给出概览值，CPU 趋势图保留最近 180 个采样点，下方并列「高 CPU 进程」与「磁盘挂载点」——前者回答「谁在吃 CPU」，后者回答「哪块盘要满了」。

![概览](docs/screenshots/overview.png)

- 指标每 5 秒采样，顶部时间戳标明采集时刻
- 进程表按 CPU 降序，磁盘按用量排序，超过 75% 的挂载点进度条转为警示色
- 内核、负载、运行时间等系统信息与进程表同屏，不用来回切

### Kubernetes

自动读取主机上的 kubeconfig，把集群压成两张表：节点表和命名空间表。

![Kubernetes](docs/screenshots/kubernetes.png)

- 节点行显示状态、角色、版本、内网 IP、Pod 数，以及来自 metrics-server 的 CPU/内存占比条
- 命名空间行按 Pod / 运行中 / 等待中 / 失败计数，点进去是该命名空间的 Pod 列表
- 没有 metrics-server 时用量显示 `—`，其余信息照常展示

### Docker

引擎信息、四条统计、可搜索的容器表。

![Docker](docs/screenshots/docker.png)

- 容器行含镜像、状态、CPU、内存、网络收发、端口映射，点行或「查看日志」拉取 `docker logs --tail`
- 列表与用量分两次请求：清单约 1.6 秒返回，CPU/内存随后补齐（实测 92 个容器）
- `docker system df` 磁盘占用要点「查询磁盘占用」才执行，不会拖慢每次刷新
- 已停止容器没有 stats，CPU/内存列显示 `—`

### 文件与终端

第三列固定显示，和右侧数据面板同屏；上下的文件浏览器与终端之间可以拖动分隔条调整高度。

![文件与终端](docs/screenshots/files.png)

点开文件后不再是弹窗：目录栏收窄留在左边，右侧是带标签页的编辑区，关掉最后一个标签后目录栏自动恢复全宽。

![文件编辑器](docs/screenshots/files-edit.png)

- 面板内多标签：同时打开多个文件，标签上有文件名、未保存圆点和关闭按钮；点标签切换，关掉脏文件会二次确认
- 文本文件直接在标签里编辑（左侧带行号，滚动同步），`Ctrl/⌘+S` 保存；打开后文件被别处改过会提示「覆盖」或「重新加载」，不会悄悄盖掉别人的改动
- 图片（png/jpg/gif/webp/bmp/ico/avif/svg）在标签里直接预览，带棋盘格背景
- 目录栏与编辑区之间的分隔条可以拖动，宽度会记住
- 上传支持多选和拖拽，同名文件先确认再覆盖；下载直接落到浏览器默认下载目录
- 新建文件夹、重命名、删除（目录需要勾选「递归删除」）都有二次确认
- 终端是真实的 SSH shell：命令在服务器上以你的账号执行，`Ctrl+C`、`Tab` 补全、方向键、粘贴都可用，窗口尺寸会随分栏变化同步给远端
- 右键文件行 = 整个文件加入上下文；在编辑器里右键 = 当前行或选中的行（跨行会自动算出范围）。加进去的条目显示在 Agent 输入框上方，点 `×` 可以去掉；发送时会作为 `ssh://guozhi@host/path#L12-L24` 附在消息末尾，Agent 拿到路径和行号后可以用 `server_console` 读回内容。同一菜单里还有复制/粘贴与「复制引用」
- 终端可以多开：标题栏的 `+` 新建一个 shell，标签栏切换、`×` 关闭，最多同时 6 个；每个标签是独立的会话，后台标签的输出会在切回时补齐
- 单文件上传/下载上限 32 MB，面板内预览上限 2 MB；二进制文件只提供下载
- 终端输出按纯文本渲染（去掉了 ANSI 转义），`vim`、`top` 这类全屏程序不适合在里面跑

### 服务与日志
systemd 单元总览，加上按行数、来源、关键字过滤的日志视图。

![服务](docs/screenshots/services.png)

- 单元状态用「运行中 / 已停止 / 未启动 / 失败」区分，失败单元在汇总里单独计数
- 服务详情包含主进程、内存、任务数、启动时间、单元文件路径
- 错误日志支持系统级、单个服务、Nginx 三种来源

### Agent 对话

面板左侧是真正的 DSH Agent，不是聊天小部件：它和普通会话共用模型、技能、工具和权限体系，只是把工作目录固定在插件自己的 workspace 里。

![Agent 对话](docs/screenshots/agent.png)

- 会话绑定服务器：切换服务器就切换会话，每个服务器的上下文互不污染
- Agent 可以直接调用 `server_console` 工具去查这台主机，不用你贴命令输出
- 需要你拍板时，询问卡片出现在输入框上方，选完即可继续
- 对话内容会出现在 DSH 侧边栏，归在「运维工作台」这一组下

## 安装

### 从源码目录安装（开发用）

```sh
git clone https://github.com/lewisyoung0914/dsh-ops-workbench.git
cd dsh-ops-workbench
npm ci
```

然后在 DSH 里：**插件 → 添加插件 → 选择该目录**。安装后侧边栏出现「服务器」图标。

> 插件以链接方式安装，运行时从源码目录解析依赖，所以先执行 `npm ci` 装好 `ssh2`。

### 从插件市场安装

在 DSH 的 **插件 → 插件市场 → 发现** 里搜索 `ops-workbench`，或直接安装包名 `dsh-ops-workbench`。

## 使用

1. 点侧边栏「服务器」进入面板，点「添加服务器」填写主机、端口、用户名和密码或私钥。
2. 可先点「测试连接」确认凭据，再保存。
3. 在左侧选择服务器，用「概览 / Kubernetes / Docker / 服务 / QPS / 错误日志」标签查看数据；第三列固定显示文件与终端。
4. 左侧 Agent 栏会自动为该服务器准备会话，输入问题即可。
5. Agent 栏与服务器列表之间、服务器列表与详情之间有可拖拽分隔条，宽度写入 localStorage；服务器列表可收起。

## Agent 工具

Host 侧注册了一个工具 `server_console`，Agent 可以在对话里直接调用。除 `exec` 外全部只读；`exec` 按连接开启、默认关闭：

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
| `files` | 列出远程目录 | `server`、`path` |
| `file-read` | 读取远程文本文件 | `server`、`path` |
| `logs` | 系统/服务/Nginx 错误日志 | `server`、`source`、`unit`、`lines` |
| `exec` | 执行一条非交互命令（仅在已开启该功能的连接上可用；白名单前缀免确认，其余每次由你批准） | `server`、`command`、`timeoutMs` |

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
| GET | `/files` `/file` `/file-download` | 目录列表、读取文件、下载 |
| POST | `/file-save` `/file-upload` `/file-mkdir` `/file-rename` `/file-delete` | 写入、上传、新建、重命名、删除 |
| POST | `/terminal-open` `/terminal-input` `/terminal-resize` `/terminal-close` | 打开、写入、调整尺寸、关闭终端会话 |
| GET | `/terminal-output` | 拉取终端增量输出 |
| GET | `/logs` | 日志读取 |

## 数据与安全

- 密码、私钥、私钥口令使用 AES-256-GCM 加密存放在 `$DSH_HOME/storages/server-console/secrets.json`，密钥文件为同目录的 `secret.key`。
- 连接元数据在同目录的 `connections.json`，不含明文密钥。
- 加密密钥与数据位于同一用户目录，安全性依赖操作系统账户权限，请确保 DSH 主目录只对你的账户可读。
- 面板的巡检功能只调用固定的只读命令：`/proc`、`df`、`ps`、`systemctl show/list-units`、`journalctl`、`tail`、`wc`、`kubectl get`/`logs`、`docker info/version/ps/stats/system df/logs`。它们唯一会跑的可变命令是你自己配置的 QPS 命令；Agent 的 `exec` 是单独的开关，不开启就没有。
- 文件页通过 SFTP 使用你的 SSH 身份直接读写，能做的和你用这个账号登录后一样：没有 sudo 提权，也没有 `chown`、`chmod` 之类的额外能力，越权会被服务器直接拒绝。
- 文件页的写入请求都要带请求标记并通过 DSH 连接认证；Agent 侧的 `files`（列目录）和 `file-read`（读文件）仍然是只读的，只有在你为该连接开启 `exec` 并通过白名单/逐次审批后，Agent 才能改动服务器。
- 终端是完整的交互式 shell，权限与你的 SSH 账号一致，没有 sudo 提权；`terminal-*` 接口同样要求请求标记与 DSH 连接认证，Agent 侧没有暴露任何终端动作。
- 终端会话保存在 Host 进程内存里，30 分钟无操作自动回收；超过 6 个时按最近使用时间淘汰最久没动的那个。
- Kubernetes 与 Docker 只提供查看，没有删除、重启、扩缩容或 exec。
- Host 侧接口只接受带请求标记、且已通过 DSH 连接认证的调用；跨站请求无法携带该标记。
- Agent 对话是真实的 DSH 会话，运行在插件自己的 workspace（`$DSH_HOME/storages/server-console/workspace`）中，DSH 侧边栏会把它们归到一组。

## 目录结构

```
index.js            Host 入口：服务、HTTP bridge、Agent 工具
lib/
  service.js        ServerConsole：连接解析、凭据、各采集入口
  store.js          连接与密钥存储（AES-256-GCM）
  ssh.js            ssh2 连接池、命令执行、错误归类
  collect.js        主机 / systemd / Kubernetes / Docker / QPS / 日志采集与解析
  files.js          SFTP 文件操作：列表、读写、新建、重命名、删除、上传下载
  terminal.js       交互式终端会话：PTY 打开、增量输出、输入、尺寸同步、回收
  routes.js         /api/server-console/* 路由
  tool.js           server_console 工具定义
client.js           Client 侧面板（React，单文件 bundle，含样式与中英文文案）
locale/             市场展示用的中英文标题与描述
docs/DETAIL.md      详细设计与使用说明
docs/screenshots/   README 用的界面渲染图与生成脚本
icon.svg            插件图标
cordis.patch.yml    本地安装使用的 Cordis patch
```

## 开发

```sh
npm ci
node --check client.js
python docs/screenshots/make_shots.py   # 重新生成 README 图片
```

- Host 侧改动（`lib/`、`index.js`）后，在 DSH 里停用再启用插件即可生效。
- Client 侧改动（`client.js`）刷新页面加载新 bundle；开发时若同时运行 `pnpm run dev:web`，client 插件支持热更新。
- 版本号在 `package.json`；包名是 `dsh-ops-workbench`。

## 已知限制

- 仅支持 SSH 密码或私钥认证，暂不支持跳板机、SSH Agent 和双因素交互登录。
- 不校验主机指纹（known_hosts），首次连接前请确认地址可信。
- Kubernetes 页需要主机上有 `kubectl` 和可读的 kubeconfig；没有 metrics-server 时节点用量显示 `—`。
- Docker 页需要主机上有 `docker`，且 SSH 用户能访问 `/var/run/docker.sock`；`docker stats` 只覆盖运行中的容器。
- QPS 依赖单调递增的计数，日志轮转或计数重置时该次采样会显示为 0。
- 主机指标为采样值，CPU 与网络来自约 400ms 的两次 `/proc` 读取。
- 文件页单个文件上传与下载上限 32 MB，面板内预览上限 2 MB；图片、PDF、压缩包等二进制文件只提供下载，不做内联预览。
- 文件编辑不做自动合并：保存时比对修改时间，变了就提示覆盖或重新加载。
- 文件操作需要 SSH 用户对该路径有相应权限，只读目录或 root 拥有的文件会提示权限不足。
- 终端输出按纯文本渲染，ANSI 颜色与光标被去掉；`vim`、`top`、`htop` 这类全屏交互程序显示会乱。
- 终端以约 250ms 轮询拉取输出，交互延迟比本地终端略高。

## 更新记录

- **1.6.0** — 新增「加到上下文」：文件行或编辑器选区右键即可把文件/行号引用加进 Agent 上下文，随消息一起发送。
- **1.5.2** — 修复终端提示符被反复重绘：轮询游标没有跟着写回，每次都会从 0 重新拉全量输出。
- **1.5.1** — 终端渲染改为屏幕模型：支持 `\e[K`/`\e[P`/`\e[X` 等擦除与光标移动序列（退格能真正删掉字符），并显示跟随输入位置的块状光标。
- **1.5.0** — 终端支持多开：`+` 新建、标签切换与关闭，每个标签独立会话，最多 6 个（Host 侧按 LRU 淘汰）；插件更名为「运维工作台 / Ops Workbench」。
- **1.4.0** — 布局改为四列（Agent / 服务器 / 文件与终端 / 数据面板）；新增交互式 SSH 终端（打开、输入、尺寸同步、关闭，共 5 个接口）；文件页从标签页移到第三列，目录栏 + 多标签编辑器/图片预览，与终端上下分栏、可拖动。
- **1.3.0** — 新增文件管理页：目录浏览、文本编辑（冲突检测）、下载、上传（多选/拖拽）、新建文件夹、重命名、删除；`server_console` 增加 `files` / `file-read`；新增 8 个文件接口。
- **1.2.0** — 新增 Docker 面板（容器清单、渐进式用量加载、按需磁盘占用、容器日志）；`server_console` 增加 `docker` / `docker-logs`；会话归入独立 workspace；修复面板滚动条可见性；Agent 面板支持 `ask_user_question` 询问卡片。
- **1.1.0** — Kubernetes 面板、QPS、错误日志、Agent 对话与权限选择器。

## License

MIT
