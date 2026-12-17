window.__ModuleLoader__.load({
  id: 'dsh-ops-workbench',
  factory(require) {
    const React = require('react')
    const { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } = React
    const h = React.createElement
    const NS = 'server-console'

    const zh = {
      'panel.title': '运维工作台',
      'panel.subtitle': '连接、状态与 Agent',
      'rail.empty': '还没有服务器',
      'rail.emptyHint': '添加一台服务器，查看状态、Kubernetes、Docker、服务、QPS 和错误日志。',
      'rail.add': '添加服务器',
      'rail.collapse': '收起服务器列表',
      'rail.expand': '展开服务器列表',
      'rail.resizeWidth': '调整服务器列表宽度',
      'agent.resizeWidth': '调整 Agent 对话宽度',
      'rail.count': '台服务器',
      'common.refresh': '刷新',
      'common.cancel': '取消',
      'common.save': '保存',
      'common.delete': '删除',
      'common.edit': '编辑',
      'common.close': '关闭',
      'common.showAll': '展开全部',
      'common.collapse': '收起',
      'common.retry': '重试',
      'common.loading': '加载中…',
      'common.auto': '自动刷新',
      'common.on': '开',
      'common.off': '关',
      'common.search': '搜索',
      'common.unknown': '未知',
      'common.none': '无',
      'common.updated': '更新于',
      'common.viewLogs': '查看日志',
      'common.details': '详情',
      'status.online': '在线',
      'status.offline': '连接失败',
      'status.unknown': '未检测',
      'tabs.overview': '概览',
      'tabs.kubernetes': 'Kubernetes',
      'tabs.docker': 'Docker',
      'tabs.files': '文件',
      'tabs.services': '服务',
      'tabs.qps': 'QPS',
      'tabs.logs': '错误日志',
      'overview.cpuTrend': 'CPU 趋势',
      'overview.samples': '个采样点',
      'overview.collecting': '正在积累采样…',
      'overview.autoSample': '每 5 秒自动采样',
      'k8s.cluster': 'Kubernetes 集群',
      'k8s.nodes': '节点',
      'k8s.namespaces': '命名空间',
      'k8s.pods': 'Pod',
      'k8s.failedPods': '失败 Pod',
      'k8s.unavailable': '未检测到可用的 Kubernetes 集群',
      'k8s.unavailableHint': '需要主机上存在 kubectl 和可读的 kubeconfig（例如 /etc/kubernetes/admin.conf）。',
      'k8s.loadFailed': 'Kubernetes 读取失败',
      'k8s.ready': '就绪',
      'k8s.node': '节点名',
      'k8s.status': '状态',
      'k8s.roles': '角色',
      'k8s.version': '版本',
      'k8s.ip': '内网 IP',
      'k8s.podCount': 'Pod 数',
      'k8s.namespace': '命名空间',
      'k8s.running': '运行中',
      'k8s.pending': '等待中',
      'k8s.age': '存在时间',
      'k8s.pod': 'Pod 名',
      'k8s.readyLabel': '就绪容器',
      'k8s.restarts': '重启',
      'k8s.filterNamespace': '筛选命名空间',
      'k8s.allNamespaces': '全部命名空间',
      'k8s.actions': '操作',
      'k8s.viewPods': '查看 Pods',
      'k8s.details': '详情 / 日志',
      'k8s.backToNamespaces': '返回命名空间',
      'k8s.podLogs': 'Pod 日志',
      'k8s.noLogs': '当前没有日志输出',
      'k8s.morePods': '个 Pod 未显示，可用命名空间筛选',
      'k8s.metricsOn': '含 metrics-server 用量',
      'k8s.metricsOff': '未安装 metrics-server，用量显示 —',
      'docker.engine': 'Docker 引擎',
      'docker.version': '版本',
      'docker.driver': '存储驱动',
      'docker.os': '宿主系统',
      'docker.unavailable': '未检测到可用的 Docker 服务',
      'docker.unavailableHint': '需要主机上安装 Docker，且当前 SSH 用户能访问 docker.sock（可把用户加入 docker 组，或改用有权限的账号）。',
      'docker.loadFailed': 'Docker 读取失败',
      'docker.containers': '容器',
      'docker.running': '运行中',
      'docker.paused': '暂停',
      'docker.stopped': '已停止',
      'docker.images': '镜像',
      'docker.container': '容器名',
      'docker.image': '镜像',
      'docker.state': '状态',
      'docker.cpu': 'CPU',
      'docker.memory': '内存',
      'docker.net': '网络 I/O',
      'docker.ports': '端口',
      'docker.logs': '容器日志',
      'docker.noLogs': '当前没有日志输出',
      'docker.searchPlaceholder': '搜索容器名或镜像',
      'docker.noMatch': '没有匹配的容器',
      'docker.disk': '磁盘占用',
      'docker.diskType': '类型',
      'docker.diskCount': '数量',
      'docker.diskSize': '大小',
      'docker.diskReclaimable': '可回收',
      'docker.diskHint': 'docker system df 需要统计所有镜像层，比较慢；需要时再点按钮查询。',
      'docker.loadDisk': '查询磁盘占用',
      'docker.usageLoading': '正在采集用量…',
      'docker.usageFailed': '用量采集超时，可点刷新重试',
      'docker.id': '容器 ID',
      'docker.createdAt': '创建时间',
      'docker.summaryCpu': 'CPU 合计',
      'docker.summaryPids': '进程数',
      'docker.empty': '主机上还没有容器',
      'docker.loadFailedHint': '无法读取容器列表，请确认 Docker 守护进程正在运行。',
      'overview.uptime': '运行时间',
      'overview.load': '负载',
      'overview.cores': '核心',
      'overview.cpu': 'CPU',
      'overview.cpuUsage': '使用率',
      'overview.memory': '内存',
      'overview.disk': '磁盘',
      'overview.network': '网络',
      'overview.processes': '高 CPU 进程',
      'overview.system': '系统',
      'overview.used': '已用',
      'overview.available': '可用',
      'overview.total': '总量',
      'overview.swap': 'Swap',
      'overview.rx': '接收',
      'overview.tx': '发送',
      'overview.user': '用户态',
      'overview.systemMode': '系统态',
      'overview.iowait': 'IO 等待',
      'overview.mount': '挂载点',
      'overview.mounts': '个挂载点',
      'overview.nics': '个网卡',
      'overview.procs': '个进程',
      'overview.noData': '暂无数据',
      'overview.collectFailed': '采集失败',
      'overview.cache': '缓存',
      'overview.pid': 'PID',
      'overview.process': '进程',
      'overview.cpuShort': 'CPU',
      'overview.memShort': '内存',
      'overview.host': '主机',
      'overview.kernel': '内核',
      'overview.arch': '架构',
      'overview.userLabel': '登录用户',
      'overview.uptimeShort': '已运行',
      'overview.loadShort': '负载',
      'overview.coresShort': '核心',
      'unit.day': '天',
      'unit.hour': '小时',
      'unit.minute': '分',
      'services.running': '运行中',
      'services.failed': '失败',
      'services.inactive': '未运行',
      'services.activating': '启动中',
      'services.deactivating': '停止中',
      'services.exited': '已退出',
      'services.dead': '已停止',
      'services.active': '活跃',
      'services.total': '总计',
      'services.searchPlaceholder': '搜索服务名或描述',
      'services.unit': '服务',
      'services.state': '状态',
      'services.description': '描述',
      'services.actions': '操作',
      'services.noMatch': '没有匹配的服务',
      'services.detail': '服务详情',
      'services.mainPid': '主进程',
      'services.memory': '内存',
      'services.tasks': '任务数',
      'services.started': '启动时间',
      'services.loadState': '加载状态',
      'services.fragment': '单元文件',
      'services.recentLogs': '最近日志',
      'services.inactiveHint': '该服务当前未运行',
      'qps.current': '当前 QPS',
      'qps.reqPerSec': '次/秒',
      'qps.source': '数据来源',
      'qps.delta': '采样增量',
      'qps.total': '累计计数',
      'qps.window': '采样耗时',
      'qps.history': '最近采样',
      'qps.unavailable': '未找到可用的 QPS 数据源',
      'qps.failed': 'QPS 读取失败',
      'qps.unavailableHint': '安装 Nginx，或在连接设置中填写一个返回计数值的只读命令。',
      'qps.source.nginx': 'Nginx 访问日志',
      'qps.source.kubernetes': 'Kubernetes API Server',
      'qps.source.custom': '自定义命令',
      'qps.source.none': '未检测到',
      'qps.hint': '通过两次采样之间的计数差计算速率；停留在本页时每 5 秒采样一次。',
      'qps.sampling': '正在采样…',
      'qps.redetect': '重新检测',
      'qps.samples': '个采样点',
      'qps.peak': '峰值 QPS',
      'qps.peakHint': '最近采样',
      'logs.source': '日志来源',
      'logs.system': '系统错误',
      'logs.service': '服务日志',
      'logs.nginx': 'Nginx 错误',
      'logs.unit': '服务单元',
      'logs.lines': '行数',
      'logs.filter': '过滤日志',
      'logs.empty': '没有日志',
      'logs.noMatch': '没有匹配的日志',
      'logs.noUnits': '未找到 systemd 服务',
      'logs.noUnitsHint': '该主机可能没有运行 systemd，或当前用户无权读取服务列表。',
      'logs.hintService': '服务日志来自 journalctl，包含该单元最近的记录。',
      'logs.hintNginx': '读取 /var/log/nginx/error.log 的末尾内容。',
      'logs.failed': '读取日志失败',
      'logs.hint': '系统错误来自 journalctl 的 error 级别日志。',
      'logs.pickUnit': '选择一个服务单元',
      'logs.path': '文件',
      'agent.title': 'Agent 对话',
      'context.addFile': '加到上下文（整个文件）',
      'context.addLine': '加到上下文（当前行）',
      'context.addRange': '加到上下文（选中行）',
      'context.copyRef': '复制引用',
      'context.copy': '复制',
      'context.paste': '粘贴',
      'context.copyPath': '复制路径',
      'context.hint': '发送时附在消息里',
      'context.remove': '移除',
      'context.added': '已加到 Agent 上下文',
      'context.copied': '已复制',
      'agent.preparing': '正在准备会话…',
      'agent.thinking': '思考过程',
      'agent.process': '思考与工具调用',
      'agent.toolCall': '运行命令',
      'agent.toolResult': '工具结果',
      'agent.copy': '复制',
      'agent.history': '历史对话',
      'agent.removeHistory': '从历史移除',
      'agent.clearHistory': '清空历史',
      'agent.clearHistoryConfirm': '确认清空',
      'agent.historyRemoved': '已从历史移除',
      'agent.historyCleared': '已清空历史',
      'agent.newSession': '新对话',
      'agent.attachFile': '添加文件',
      'agent.uploading': '上传中',
      'agent.uploadFailed': '上传失败',
      'agent.removeFile': '移除文件',
      'agent.sessionFallback': '会话',
      'permission.label': 'DSH 权限',
      'permission.loading': '权限…',
      'permission.readOnly': '仅可查看',
      'permission.workspaceWrite': '工作区内修改',
      'permission.fullAccess': '完全权限',
      'permission.autoReview': '自动审查',
      'permission.hint': '切换当前 DSH 会话的权限预设',
      'permission.switch': '切换权限',
      'permission.unavailable': '权限目录不可用',
      'permission.failed': '切换权限失败',
      'permission.notSupported': '当前 Host 不支持权限切换',
      'permission.confirmTitle': '确认切换权限',
      'permission.confirmBody': '完全权限允许 Agent 修改工作区之外的文件；请确认你理解风险。',
      'permission.confirmAction': '确认切换',
      'permission.switching': '切换中…',
      'agent.boundHint': '会话绑定到当前服务器；切换服务器会切换会话',
      'agent.empty': '和这台服务器的 DSH Agent 对话',
      'agent.emptyHint': '可以使用 DSH 的模型、技能、工具与权限；Agent 会通过 server_console 工具检查该服务器（默认只读，可在连接设置里开启执行命令）。',
      'agent.placeholder': '询问这台服务器，Enter 发送',
      'agent.send': '发送',
      'agent.sending': '发送中…',
      'agent.stop': '停止',
      'agent.running': 'Agent 正在执行…',
      'agent.loadOlder': '加载更早的对话',
      'agent.loadingOlder': '正在加载更早的对话…',
      'agent.answer': '提交',
      'agent.chooseOption': '请先选择一个选项或填写回答',
      'agent.customAnswer': '输入回答',
      'agent.permissionRequest': '需要你的确认',
      'agent.question': '需要你的选择',
      'agent.answerNotAccepted': '回答没有被接受，问题可能已经结束',
      'agent.failed': '失败',
      'agent.done': '完成',
      'agent.createFailed': '创建会话失败',
      'form.addTitle': '添加服务器',
      'form.editTitle': '编辑服务器',
      'form.name': '名称',
      'form.namePlaceholder': '例如：生产 Web 01',
      'form.host': '主机',
      'form.hostPlaceholder': 'IP 或域名',
      'form.port': '端口',
      'form.username': '用户名',
      'form.auth': '认证方式',
      'form.authPassword': '密码',
      'form.authKey': '私钥',
      'form.password': '密码',
      'form.passwordKeep': '留空表示不修改已保存的密码',
      'form.privateKey': '私钥内容',
      'form.privateKeyPlaceholder': '-----BEGIN OPENSSH PRIVATE KEY-----',
      'form.passphrase': '私钥口令',
      'form.optional': '可选',
      'form.note': '备注',
      'form.qpsCommand': 'QPS 命令',
      'form.qpsCommandHint': '可选。返回单个计数值的只读命令，插件会采样两次计算速率。留空则自动检测 Nginx 或 Kubernetes。',
      'form.execEnabled': '允许 Agent 执行命令',
      'form.execEnabledHint': '开启后 Agent 才能通过 server_console 的 exec 执行命令；白名单外的命令每次都需要你确认。',
      'form.execAllow': '免确认命令前缀',
      'form.execAllowHint': '每行一条，按前缀匹配（到空白或命令结束才算命中）。含分号、管道、重定向、$、反引号、换行等控制符的命令永远不走免确认。',
      'form.advanced': '高级选项',
      'form.test': '测试连接',
      'form.testing': '正在连接…',
      'form.testOk': '连接成功',
      'form.saving': '保存中…',
      'form.saveFailed': '保存失败',
      'form.required': '请填写必填项',
      'form.secretRequired': '请填写密码或私钥',
      'form.testFailed': '连接失败',
      'form.discard': '放弃未保存的修改？',
      'form.deleteTitle': '删除服务器',
      'form.deleteBody': '删除后，保存的主机信息和加密凭据都会从本机移除。',
      'form.deleteConfirm': '确认删除',
      'form.deleting': '删除中…',
      'form.security': '密码使用 AES-256-GCM 加密保存在本机 DSH 数据目录。',
      'toast.saved': '已保存',
      'toast.deleted': '已删除',
      'files.up': '上级',
      'files.home': '主目录',
      'files.newFolder': '新建文件夹',
      'files.upload': '上传',
      'files.searchPlaceholder': '搜索当前目录',
      'files.name': '名称',
      'files.size': '大小',
      'files.modified': '修改时间',
      'files.mode': '权限',
      'files.actions': '操作',
      'files.items': '项',
      'files.empty': '这个目录是空的',
      'files.emptyHint': '把文件拖到这里即可上传',
      'files.noMatch': '没有匹配的条目',
      'files.folder': '文件夹',
      'files.file': '文件',
      'files.symlink': '符号链接',
      'files.brokenLink': '失效链接',
      'files.download': '下载',
      'files.rename': '重命名',
      'files.delete': '删除',
      'files.newFolderTitle': '新建文件夹',
      'files.newFolderPlaceholder': '文件夹名称',
      'files.renameTitle': '重命名',
      'files.renamePlaceholder': '新的名称',
      'files.deleteTitle': '删除条目',
      'files.deleteRecursive': '递归删除目录及其中所有内容',
      'files.deleteHint': '删除后无法恢复',
      'files.uploadTitle': '上传文件',
      'files.uploadHint': '可多选，单个文件最大 32 MB',
      'files.uploading': '正在上传',
      'files.dropHere': '松开即可上传到当前目录',
      'files.editorTitle': '编辑文件',
      'files.saved': '已保存',
      'files.unsaved': '有未保存的修改',
      'files.discard': '放弃修改',
      'files.keepEditing': '继续编辑',
      'files.closeTitle': '放弃未保存的修改？',
      'files.conflict': '文件在打开后被其他程序修改过',
      'files.overwrite': '覆盖',
      'files.reload': '重新加载',
      'files.binaryTitle': '二进制文件，无法预览',
      'files.binaryHint': '可以下载到本地打开',
      'files.tooLarge': '文件超过 2 MB，无法在面板内预览',
      'files.loadFailed': '加载目录失败',
      'files.readFailed': '读取文件失败',
      'files.saveFailed': '保存失败',
      'files.downloaded': '已下载',
      'files.uploaded': '已上传',
      'files.deleted': '已删除',
      'files.renamed': '已重命名',
      'files.created': '已创建',
      'files.overwriteTitle': '文件已存在',
      'files.overwriteMessage': '同名文件已存在，是否覆盖？',
      'files.skip': '跳过',
      'files.tooBigLocal': '文件超过 32 MB，无法上传',
      'files.workspaceNote': '可读写：这里直接操作服务器上的文件',
      'terminal.title': '终端',
      'terminal.hint': '点击终端后直接输入；支持 Ctrl+C / Tab / 方向键 / 粘贴',
      'terminal.connecting': '正在连接…',
      'terminal.closed': '连接已结束',
      'terminal.restart': '重新连接',
      'terminal.clear': '清屏',
      'terminal.new': '新建终端',
      'terminal.close': '关闭终端',
      'terminal.empty': '没有打开的终端',
      'terminal.limit': '最多同时开 6 个终端',
      'files.resizeList': '调整目录栏宽度',
      'files.pickFile': '选择一个文件',
      'files.pickFileHint': '点击左侧文件即可在这里打开，支持多个标签页',
      'files.resizeWidth': '调整文件列宽度',
      'files.resizeHeight': '调整终端高度',
      'main.collapse': '收起右侧面板',
      'main.expand': '展开右侧面板',
      'error.fileNotFound': '文件或目录不存在',
      'error.filePermission': '权限不足，当前 SSH 用户无法完成该操作',
      'error.fileExists': '目标已存在',
      'error.fileTooLarge': '文件超过大小上限',
      'error.isDirectory': '目标是目录',
      'error.notDirectory': '目标不是目录',
      'error.directoryNotEmpty': '目录非空',
      'error.invalidName': '名称无效',
      'error.noSpace': '目标磁盘空间不足',
      'error.readOnly': '目标文件系统只读',
      'error.auth': '认证失败，请检查用户名、密码或私钥',
      'error.timeout': '连接超时，请检查地址、端口和网络',
      'error.refused': '端口拒绝连接，请确认 SSH 服务已启动',
      'error.dns': '主机名无法解析',
      'error.invalidKey': '私钥格式无法解析',
      'error.connectionLost': 'SSH 连接已断开',
      'error.commandTimeout': '远程命令执行超时',
      'error.secretMissing': '该服务器尚未保存凭据，请先编辑并保存',
      'error.unitNotFound': '未找到该服务',
      'error.invalidKubeName': 'Kubernetes 资源名无效',
      'error.kubeUnavailable': 'kubectl 不可用',
      'error.invalidContainer': '容器名无效',
      'error.dockerUnavailable': 'Docker 不可用',
      'error.serverNotFound': '未找到服务器',
      'error.loadFailed': '加载失败',
      'error.tabFailed': '这个标签页渲染失败',
      'error.saveFailed': '保存失败',
      'error.deleteFailed': '删除失败',
      'error.stateFailed': '无法读取服务器列表',
      'error.hostUnreachable': '无法连接本地 Host 服务',
    }

    const en = {
      'panel.title': 'Ops Workbench',
      'panel.subtitle': 'Connections, health, and Agent',
      'rail.empty': 'No servers yet',
      'rail.emptyHint': 'Add a server to inspect health, Kubernetes, Docker, services, QPS, and error logs.',
      'rail.add': 'Add server',
      'rail.collapse': 'Collapse server list',
      'rail.expand': 'Expand server list',
      'rail.resizeWidth': 'Resize server list',
      'agent.resizeWidth': 'Resize Agent chat',
      'rail.count': 'servers',
      'common.refresh': 'Refresh',
      'common.cancel': 'Cancel',
      'common.save': 'Save',
      'common.delete': 'Delete',
      'common.edit': 'Edit',
      'common.close': 'Close',
      'common.showAll': 'Show all',
      'common.collapse': 'Collapse',
      'common.retry': 'Retry',
      'common.loading': 'Loading…',
      'common.auto': 'Auto refresh',
      'common.on': 'On',
      'common.off': 'Off',
      'common.search': 'Search',
      'common.unknown': 'Unknown',
      'common.none': 'None',
      'common.updated': 'Updated',
      'common.viewLogs': 'View logs',
      'common.details': 'Details',
      'status.online': 'Online',
      'status.offline': 'Connection failed',
      'status.unknown': 'Not checked',
      'tabs.overview': 'Overview',
      'tabs.kubernetes': 'Kubernetes',
      'tabs.docker': 'Docker',
      'tabs.files': 'Files',
      'tabs.services': 'Services',
      'tabs.qps': 'QPS',
      'tabs.logs': 'Error logs',
      'overview.cpuTrend': 'CPU trend',
      'overview.samples': 'samples',
      'overview.collecting': 'Collecting samples…',
      'overview.autoSample': 'sampled every 5s',
      'k8s.cluster': 'Kubernetes cluster',
      'k8s.nodes': 'Nodes',
      'k8s.namespaces': 'Namespaces',
      'k8s.pods': 'Pods',
      'k8s.failedPods': 'Failed pods',
      'k8s.unavailable': 'No reachable Kubernetes cluster detected',
      'k8s.unavailableHint': 'kubectl and a readable kubeconfig (for example /etc/kubernetes/admin.conf) are required on the host.',
      'k8s.loadFailed': 'Could not read Kubernetes data',
      'k8s.ready': 'ready',
      'k8s.node': 'Node',
      'k8s.status': 'Status',
      'k8s.roles': 'Roles',
      'k8s.version': 'Version',
      'k8s.ip': 'Internal IP',
      'k8s.podCount': 'Pods',
      'k8s.namespace': 'Namespace',
      'k8s.running': 'Running',
      'k8s.pending': 'Pending',
      'k8s.age': 'Age',
      'k8s.pod': 'Pod',
      'k8s.readyLabel': 'Ready',
      'k8s.restarts': 'Restarts',
      'k8s.filterNamespace': 'Filter namespace',
      'k8s.allNamespaces': 'All namespaces',
      'k8s.actions': 'Actions',
      'k8s.viewPods': 'View Pods',
      'k8s.details': 'Details / logs',
      'k8s.backToNamespaces': 'Back to namespaces',
      'k8s.podLogs': 'Pod logs',
      'k8s.noLogs': 'No log output',
      'k8s.morePods': 'pods hidden; filter by namespace',
      'k8s.metricsOn': 'metrics-server usage included',
      'k8s.metricsOff': 'metrics-server unavailable; usage is —',
      'docker.engine': 'Docker engine',
      'docker.version': 'Version',
      'docker.driver': 'Storage driver',
      'docker.os': 'Host OS',
      'docker.unavailable': 'No reachable Docker daemon detected',
      'docker.unavailableHint': 'Docker must be installed on the host and the SSH user must be able to read docker.sock (add the user to the docker group, or use an account with access).',
      'docker.loadFailed': 'Could not read Docker data',
      'docker.containers': 'Containers',
      'docker.running': 'Running',
      'docker.paused': 'Paused',
      'docker.stopped': 'Stopped',
      'docker.images': 'Images',
      'docker.container': 'Container',
      'docker.image': 'Image',
      'docker.state': 'State',
      'docker.cpu': 'CPU',
      'docker.memory': 'Memory',
      'docker.net': 'Network I/O',
      'docker.ports': 'Ports',
      'docker.logs': 'Container logs',
      'docker.noLogs': 'No log output',
      'docker.searchPlaceholder': 'Search container or image',
      'docker.noMatch': 'No matching containers',
      'docker.disk': 'Disk usage',
      'docker.diskType': 'Type',
      'docker.diskCount': 'Count',
      'docker.diskSize': 'Size',
      'docker.diskReclaimable': 'Reclaimable',
      'docker.diskHint': 'docker system df walks every image layer and is slow; load it only when needed.',
      'docker.loadDisk': 'Check disk usage',
      'docker.usageLoading': 'Collecting usage…',
      'docker.usageFailed': 'Usage timed out; refresh to retry',
      'docker.id': 'Container ID',
      'docker.createdAt': 'Created',
      'docker.summaryCpu': 'CPU total',
      'docker.summaryPids': 'Processes',
      'docker.empty': 'This host has no containers yet',
      'docker.loadFailedHint': 'The container list could not be read; verify the Docker daemon is running.',
      'overview.uptime': 'Uptime',
      'overview.load': 'Load',
      'overview.cores': 'Cores',
      'overview.cpu': 'CPU',
      'overview.cpuUsage': 'Usage',
      'overview.memory': 'Memory',
      'overview.disk': 'Disk',
      'overview.network': 'Network',
      'overview.processes': 'Top CPU processes',
      'overview.system': 'System',
      'overview.used': 'Used',
      'overview.available': 'Available',
      'overview.total': 'Total',
      'overview.swap': 'Swap',
      'overview.rx': 'Receive',
      'overview.tx': 'Transmit',
      'overview.user': 'User',
      'overview.systemMode': 'System',
      'overview.iowait': 'IO wait',
      'overview.mount': 'Mount',
      'overview.mounts': 'mounts',
      'overview.nics': 'interfaces',
      'overview.procs': 'processes',
      'overview.noData': 'No data',
      'overview.collectFailed': 'Collection failed',
      'overview.cache': 'Cache',
      'overview.pid': 'PID',
      'overview.process': 'Process',
      'overview.cpuShort': 'CPU',
      'overview.memShort': 'MEM',
      'overview.host': 'Host',
      'overview.kernel': 'Kernel',
      'overview.arch': 'Arch',
      'overview.userLabel': 'User',
      'overview.uptimeShort': 'Uptime',
      'overview.loadShort': 'Load',
      'overview.coresShort': 'Cores',
      'unit.day': 'd',
      'unit.hour': 'h',
      'unit.minute': 'm',
      'services.running': 'Running',
      'services.failed': 'Failed',
      'services.inactive': 'Inactive',
      'services.activating': 'Starting',
      'services.deactivating': 'Stopping',
      'services.exited': 'Exited',
      'services.dead': 'Stopped',
      'services.active': 'Active',
      'services.total': 'Total',
      'services.searchPlaceholder': 'Search service or description',
      'services.unit': 'Service',
      'services.state': 'State',
      'services.description': 'Description',
      'services.actions': 'Actions',
      'services.noMatch': 'No matching services',
      'services.detail': 'Service details',
      'services.mainPid': 'Main PID',
      'services.memory': 'Memory',
      'services.tasks': 'Tasks',
      'services.started': 'Started',
      'services.loadState': 'Load state',
      'services.fragment': 'Unit file',
      'services.recentLogs': 'Recent logs',
      'services.inactiveHint': 'This service is not running',
      'qps.current': 'Current QPS',
      'qps.reqPerSec': 'req/s',
      'qps.source': 'Source',
      'qps.delta': 'Requests in sample',
      'qps.total': 'Total counter',
      'qps.window': 'Sample window',
      'qps.history': 'Recent samples',
      'qps.unavailable': 'No QPS source detected',
      'qps.failed': 'Failed to read QPS',
      'qps.unavailableHint': 'Install Nginx, or set a read-only command that returns a counter in the connection settings.',
      'qps.source.nginx': 'Nginx access log',
      'qps.source.kubernetes': 'Kubernetes API Server',
      'qps.source.custom': 'Custom command',
      'qps.source.none': 'Not detected',
      'qps.hint': 'Rate is derived from the counter delta between two samples; it samples every 5 seconds while this tab is open.',
      'qps.sampling': 'Sampling…',
      'qps.redetect': 'Detect again',
      'qps.samples': 'samples',
      'qps.peak': 'Peak QPS',
      'qps.peakHint': 'Recent samples',
      'logs.source': 'Log source',
      'logs.system': 'System errors',
      'logs.service': 'Service log',
      'logs.nginx': 'Nginx errors',
      'logs.unit': 'Service unit',
      'logs.lines': 'Lines',
      'logs.filter': 'Filter logs',
      'logs.empty': 'No log entries',
      'logs.noMatch': 'No matching log entries',
      'logs.noUnits': 'No systemd services found',
      'logs.noUnitsHint': 'The host may not run systemd, or the current user cannot read the unit list.',
      'logs.hintService': 'Service logs come from journalctl for the selected unit.',
      'logs.hintNginx': 'Reads the end of /var/log/nginx/error.log.',
      'logs.failed': 'Failed to read logs',
      'logs.hint': 'System errors come from journalctl at error priority.',
      'logs.pickUnit': 'Select a service unit',
      'logs.path': 'File',
      'agent.title': 'Agent chat',
      'context.addFile': 'Add whole file to context',
      'context.addLine': 'Add this line to context',
      'context.addRange': 'Add selected lines to context',
      'context.copyRef': 'Copy reference',
      'context.copy': 'Copy',
      'context.paste': 'Paste',
      'context.copyPath': 'Copy path',
      'context.hint': 'Sent along with the message',
      'context.remove': 'Remove',
      'context.added': 'Added to the agent context',
      'context.copied': 'Copied',
      'agent.preparing': 'Preparing session…',
      'agent.thinking': 'Reasoning',
      'agent.process': 'Reasoning & tools',
      'agent.toolCall': 'Run command',
      'agent.toolResult': 'Tool result',
      'agent.copy': 'Copy',
      'agent.history': 'Conversation history',
      'agent.removeHistory': 'Remove from history',
      'agent.clearHistory': 'Clear history',
      'agent.clearHistoryConfirm': 'Confirm clear',
      'agent.historyRemoved': 'Removed from history',
      'agent.historyCleared': 'History cleared',
      'agent.newSession': 'New conversation',
      'agent.attachFile': 'Attach file',
      'agent.uploading': 'Uploading',
      'agent.uploadFailed': 'Upload failed',
      'agent.removeFile': 'Remove file',
      'agent.sessionFallback': 'Session',
      'permission.label': 'DSH permissions',
      'permission.loading': 'Permissions…',
      'permission.readOnly': 'Read only',
      'permission.workspaceWrite': 'Workspace write',
      'permission.fullAccess': 'Full access',
      'permission.autoReview': 'Auto review',
      'permission.hint': 'Switch the permission preset for the current DSH session',
      'permission.switch': 'Switch permission',
      'permission.unavailable': 'Permission catalog unavailable',
      'permission.failed': 'Failed to switch permission',
      'permission.notSupported': 'This host does not support permission switching',
      'permission.confirmTitle': 'Confirm permission switch',
      'permission.confirmBody': 'Full access allows the Agent to modify files outside the workspace. Make sure you understand the risk.',
      'permission.confirmAction': 'Switch',
      'permission.switching': 'Switching…',
      'agent.boundHint': 'This chat is bound to the selected server; switching servers switches the session',
      'agent.empty': 'Chat with a DSH Agent about this server',
      'agent.emptyHint': 'Uses DSH models, skills, tools, and permissions. The Agent inspects this server through the server_console tool (read-only unless command execution is enabled in the connection settings).',
      'agent.placeholder': 'Ask this server, Enter to send',
      'agent.send': 'Send',
      'agent.sending': 'Sending…',
      'agent.stop': 'Stop',
      'agent.running': 'Agent is working…',
      'agent.loadOlder': 'Load earlier messages',
      'agent.loadingOlder': 'Loading earlier messages…',
      'agent.answer': 'Submit',
      'agent.chooseOption': 'Choose an option or type an answer first',
      'agent.customAnswer': 'Type an answer',
      'agent.permissionRequest': 'Your confirmation is needed',
      'agent.question': 'Your answer is needed',
      'agent.answerNotAccepted': 'The answer was not accepted — the question may have ended',
      'agent.failed': 'failed',
      'agent.done': 'done',
      'agent.createFailed': 'Could not create a session',
      'form.addTitle': 'Add server',
      'form.editTitle': 'Edit server',
      'form.name': 'Name',
      'form.namePlaceholder': 'e.g. Production Web 01',
      'form.host': 'Host',
      'form.hostPlaceholder': 'IP or hostname',
      'form.port': 'Port',
      'form.username': 'Username',
      'form.auth': 'Authentication',
      'form.authPassword': 'Password',
      'form.authKey': 'Private key',
      'form.password': 'Password',
      'form.passwordKeep': 'Leave blank to keep the saved password',
      'form.privateKey': 'Private key',
      'form.privateKeyPlaceholder': '-----BEGIN OPENSSH PRIVATE KEY-----',
      'form.passphrase': 'Key passphrase',
      'form.optional': 'Optional',
      'form.note': 'Note',
      'form.qpsCommand': 'QPS command',
      'form.qpsCommandHint': 'Optional read-only command that prints one counter. It is sampled twice to compute the rate. Leave blank to auto-detect Nginx or Kubernetes.',
      'form.execEnabled': 'Allow the Agent to run commands',
      'form.execEnabledHint': 'When on, the Agent can run commands through server_console exec; commands outside the allowlist ask you every time.',
      'form.execAllow': 'Command prefixes that skip confirmation',
      'form.execAllowHint': 'One per line, matched as a prefix ending at whitespace or the end of the command. Commands containing shell control characters (semicolons, pipes, redirects, $, backticks, newlines) never skip confirmation.',
      'form.advanced': 'Advanced',
      'form.test': 'Test connection',
      'form.testing': 'Connecting…',
      'form.testOk': 'Connected',
      'form.saving': 'Saving…',
      'form.saveFailed': 'Save failed',
      'form.required': 'Fill in the required fields',
      'form.secretRequired': 'Enter a password or private key',
      'form.testFailed': 'Connection failed',
      'form.discard': 'Discard unsaved changes?',
      'form.deleteTitle': 'Delete server',
      'form.deleteBody': 'The saved host information and encrypted credentials are removed from this machine.',
      'form.deleteConfirm': 'Delete',
      'form.deleting': 'Deleting…',
      'form.security': 'Passwords are encrypted with AES-256-GCM in the local DSH data directory.',
      'toast.saved': 'Saved',
      'toast.deleted': 'Deleted',
      'files.up': 'Up',
      'files.home': 'Home',
      'files.newFolder': 'New folder',
      'files.upload': 'Upload',
      'files.searchPlaceholder': 'Filter this folder',
      'files.name': 'Name',
      'files.size': 'Size',
      'files.modified': 'Modified',
      'files.mode': 'Mode',
      'files.actions': 'Actions',
      'files.items': 'items',
      'files.empty': 'This folder is empty',
      'files.emptyHint': 'Drop files here to upload them',
      'files.noMatch': 'Nothing matches that filter',
      'files.folder': 'Folder',
      'files.file': 'File',
      'files.symlink': 'Symbolic link',
      'files.brokenLink': 'Broken link',
      'files.download': 'Download',
      'files.rename': 'Rename',
      'files.delete': 'Delete',
      'files.newFolderTitle': 'New folder',
      'files.newFolderPlaceholder': 'Folder name',
      'files.renameTitle': 'Rename',
      'files.renamePlaceholder': 'New name',
      'files.deleteTitle': 'Delete entry',
      'files.deleteRecursive': 'Delete the folder and everything inside it',
      'files.deleteHint': 'This cannot be undone',
      'files.uploadTitle': 'Upload files',
      'files.uploadHint': 'Select several files; 32 MB each at most',
      'files.uploading': 'Uploading',
      'files.dropHere': 'Release to upload into this folder',
      'files.editorTitle': 'Edit file',
      'files.saved': 'Saved',
      'files.unsaved': 'Unsaved changes',
      'files.discard': 'Discard changes',
      'files.keepEditing': 'Keep editing',
      'files.closeTitle': 'Discard unsaved changes?',
      'files.conflict': 'The file changed on the server after you opened it',
      'files.overwrite': 'Overwrite',
      'files.reload': 'Reload',
      'files.binaryTitle': 'Binary file, no preview',
      'files.binaryHint': 'Download it to open locally',
      'files.tooLarge': 'File is larger than 2 MB and cannot be previewed here',
      'files.loadFailed': 'Could not load the folder',
      'files.readFailed': 'Could not read the file',
      'files.saveFailed': 'Save failed',
      'files.downloaded': 'Downloaded',
      'files.uploaded': 'Uploaded',
      'files.deleted': 'Deleted',
      'files.renamed': 'Renamed',
      'files.created': 'Created',
      'files.overwriteTitle': 'File already exists',
      'files.overwriteMessage': 'A file with the same name exists. Overwrite it?',
      'files.skip': 'Skip',
      'files.tooBigLocal': 'File is larger than 32 MB and cannot be uploaded',
      'files.workspaceNote': 'Read-write: these are the files on the server',
      'terminal.title': 'Terminal',
      'terminal.hint': 'Click the terminal and type; Ctrl+C, Tab, arrows and paste all work',
      'terminal.connecting': 'Connecting…',
      'terminal.closed': 'Session ended',
      'terminal.restart': 'Reconnect',
      'terminal.clear': 'Clear',
      'terminal.new': 'New terminal',
      'terminal.close': 'Close terminal',
      'terminal.empty': 'No terminal open',
      'terminal.limit': 'Up to 6 terminals at once',
      'files.resizeList': 'Resize the folder pane',
      'files.pickFile': 'Pick a file',
      'files.pickFileHint': 'Click a file on the left to open it here; tabs stack up',
      'files.resizeWidth': 'Resize the file column',
      'files.resizeHeight': 'Resize the terminal',
      'main.collapse': 'Collapse the right panels',
      'main.expand': 'Expand the right panels',
      'error.fileNotFound': 'File or folder not found',
      'error.filePermission': 'Permission denied for the SSH user',
      'error.fileExists': 'Target already exists',
      'error.fileTooLarge': 'File exceeds the size limit',
      'error.isDirectory': 'Target is a directory',
      'error.notDirectory': 'Target is not a directory',
      'error.directoryNotEmpty': 'Directory is not empty',
      'error.invalidName': 'Invalid name',
      'error.noSpace': 'No space left on the target disk',
      'error.readOnly': 'Target filesystem is read-only',
      'error.auth': 'Authentication failed; check the username, password, or key',
      'error.timeout': 'Connection timed out; check the address, port, and network',
      'error.refused': 'Connection refused; check that SSH is running',
      'error.dns': 'Host could not be resolved',
      'error.invalidKey': 'The private key could not be parsed',
      'error.connectionLost': 'The SSH connection was lost',
      'error.commandTimeout': 'The remote command timed out',
      'error.secretMissing': 'This server has no saved credential yet; edit and save it first',
      'error.unitNotFound': 'Service not found',
      'error.invalidKubeName': 'Invalid Kubernetes resource name',
      'error.kubeUnavailable': 'kubectl is unavailable',
      'error.invalidContainer': 'Invalid container name',
      'error.dockerUnavailable': 'Docker is unavailable',
      'error.serverNotFound': 'Server not found',
      'error.loadFailed': 'Failed to load',
      'error.tabFailed': 'This tab failed to render',
      'error.saveFailed': 'Failed to save',
      'error.deleteFailed': 'Failed to delete',
      'error.stateFailed': 'Could not read the server list',
      'error.hostUnreachable': 'Could not reach the local Host service',
    }

    const CSS = `
      .sc-root{height:100%;min-height:0;display:flex;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);overflow:hidden}
      .sc-rail{width:252px;flex:0 0 252px;display:flex;flex-direction:column;background:var(--dsw-specific-sidebar-fill);min-height:0;overflow:hidden;transition:width .2s cubic-bezier(.25,.8,.3,1),flex-basis .2s cubic-bezier(.25,.8,.3,1),opacity .2s ease}
      .sc-rail.is-collapsed{width:0!important;flex-basis:0!important;opacity:0;border:0;pointer-events:none}
      .sc-splitter-rail{transition:flex-basis .2s cubic-bezier(.25,.8,.3,1),width .2s cubic-bezier(.25,.8,.3,1),opacity .2s ease}
      .sc-splitter-rail.is-hidden{flex:0 0 0!important;width:0!important;opacity:0;pointer-events:none}
      .sc-rail-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:16px 14px 8px}
      .sc-eyebrow{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
      .sc-rail-list{flex:1;min-height:0;overflow:auto;padding:4px 8px 10px;display:flex;flex-direction:column;gap:2px}
      .sc-server-row{display:flex;align-items:flex-start;gap:2px;border-radius:9px;transition:background .12s ease}
      .sc-server-row:hover{background:var(--dsw-alias-bg-layer-2)}
      .sc-server-row.is-active{background:var(--dsw-alias-bg-layer-1);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l2)}
      .sc-server{appearance:none;border:0;background:transparent;color:inherit;font:inherit;flex:1;min-width:0;text-align:left;display:flex;gap:9px;padding:9px 10px;border-radius:9px;cursor:pointer;align-items:flex-start}
      .sc-server-edit{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;flex:none;margin:6px 6px 0 0;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
      .sc-server-edit:hover{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
      .sc-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:none;margin-top:5px}
      .sc-dot.is-online{background:var(--dsw-alias-state-success-primary)}
      .sc-dot.is-offline{background:var(--dsw-alias-state-error-primary)}
      .sc-server-name{font-size:13px;font-weight:600;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sc-server-meta{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;font-variant-numeric:tabular-nums}
      .sc-rail-foot{padding:10px 12px 14px;border-top:1px solid var(--dsw-alias-border-l1)}
      .sc-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden;transition:flex-grow .2s cubic-bezier(.25,.8,.3,1),opacity .2s ease}
      .sc-splitter{flex:0 0 6px;width:6px;align-self:stretch;cursor:col-resize;position:relative;background:transparent;outline:none;z-index:2}
      .sc-splitter::after{content:'';position:absolute;top:0;bottom:0;left:2px;width:1px;background:var(--dsw-alias-border-l1);opacity:.75;transition:background .12s ease,opacity .12s ease}
      .sc-splitter:hover::after,.sc-splitter:focus-visible::after{background:var(--dsw-alias-brand-primary);opacity:1}
      .sc-splitter:focus-visible{box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}
      .sc-agent{width:340px;flex:0 0 340px;min-height:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1)}
      .sc-agent-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:14px 12px 8px;flex:none}
      .sc-agent-server{font-size:12.5px;font-weight:600;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
      .sc-agent-history{position:relative;flex:none}
      .sc-agent-history-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:50%;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
      .sc-agent-history-btn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
      .sc-agent-history-menu{position:absolute;right:0;top:calc(100% + 6px);z-index:20;width:218px;padding:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-overlay);box-shadow:0 8px 24px color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent)}
      .sc-agent-history-title{padding:4px 7px 5px;font-size:10px;color:var(--dsw-alias-label-secondary);font-weight:600}
      .sc-agent-history-item{display:flex;align-items:center;gap:6px;width:100%;padding:6px 7px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);font-size:11px;text-align:left;cursor:pointer}
      .sc-agent-history-item:hover{background:var(--dsw-alias-bg-layer-2)}
      .sc-agent-history-item.is-active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}
      .sc-agent-history-check{display:inline-flex;width:14px;flex:none;color:var(--dsw-alias-brand-primary)}
      .sc-agent-history-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sc-agent-history-row{display:flex;align-items:center;gap:2px;padding-right:2px}
      .sc-agent-history-row .sc-agent-history-item{flex:1;min-width:0}
      .sc-agent-history-remove{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;flex:none;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);opacity:0}
      .sc-agent-history-row:hover .sc-agent-history-remove,.sc-agent-history-remove:focus-visible{opacity:1}
      .sc-agent-history-row:focus-within .sc-agent-history-remove{opacity:1}
      .sc-agent-history-row:hover .sc-agent-history-remove:disabled{opacity:.3;cursor:not-allowed}
      .sc-agent-history-remove:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent);color:var(--dsw-alias-state-error-primary)}
      .sc-agent-history-clear{width:100%;margin-top:3px;padding:5px 7px;border:0;border-top:1px solid var(--dsw-alias-border-l1);border-radius:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;text-align:left}
      .sc-agent-history-clear:hover{color:var(--dsw-alias-state-error-primary)}
      .sc-agent-history-clear:disabled{opacity:.45;cursor:not-allowed}
      .sc-agent-history-confirm{display:flex;gap:4px;margin-top:3px;padding:4px 5px 2px;border-top:1px solid var(--dsw-alias-border-l1)}
      .sc-agent-history-confirm .sc-btn{flex:1;font-size:11px;padding:4px 6px}
      @media (hover: none){.sc-agent-history-row .sc-agent-history-remove{opacity:1}}
      .sc-agent-attachments{display:flex;flex-wrap:wrap;gap:4px;padding:0 2px 6px}
      .sc-agent-file{display:flex;align-items:center;gap:4px;max-width:100%;padding:4px 5px 4px 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-2);font-size:10.5px;color:var(--dsw-alias-label-secondary)}
      .sc-agent-file.is-error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);color:var(--dsw-alias-state-error-primary)}
      .sc-agent-file-name{max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sc-agent-file-state{font-size:9.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
      .sc-agent-file.is-error .sc-agent-file-state{color:var(--dsw-alias-state-error-primary)}
      .sc-agent-file-remove{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;padding:0;border:0;border-radius:4px;background:transparent;color:inherit;cursor:pointer}
      .sc-agent-file-remove:hover{background:var(--dsw-alias-bg-layer-1)}
      .sc-agent-context{display:flex;align-items:center;gap:5px;padding:0 12px 9px;font-size:10.5px;color:var(--dsw-alias-label-secondary);flex:none}
      .sc-agent-log{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:6px 10px 12px;display:flex;flex-direction:column;gap:8px;scrollbar-gutter:stable;overscroll-behavior:contain}
      .sc-agent-log > *{min-width:0;max-width:100%}
      .sc-root ::-webkit-scrollbar{width:10px;height:10px}
      .sc-root ::-webkit-scrollbar-track{background:transparent}
      .sc-root ::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 32%,transparent);border:2px solid transparent;background-clip:padding-box;border-radius:999px}
      .sc-root ::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 58%,transparent);border:2px solid transparent;background-clip:padding-box}
      .sc-root ::-webkit-scrollbar-corner{background:transparent}
      .sc-agent-log::-webkit-scrollbar{width:10px;height:10px}
      .sc-agent-log::-webkit-scrollbar-track{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 7%,transparent);border-radius:999px;margin:6px 0}
      .sc-agent-log::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 48%,transparent);border:2px solid transparent;background-clip:padding-box;border-radius:999px}
      .sc-agent-log::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 70%,transparent);border:2px solid transparent;background-clip:padding-box}
      .sc-agent-log::-webkit-scrollbar-thumb:active{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 82%,transparent);border:2px solid transparent;background-clip:padding-box}
      .sc-agent-log::-webkit-scrollbar-corner{background:transparent}
      @supports (-moz-appearance:none){.sc-agent-log{scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-secondary) 48%,transparent) transparent}}
      .sc-agent-empty,.sc-agent-loading{display:flex;flex-direction:column;gap:8px;padding:24px 8px;color:var(--dsw-alias-label-secondary);font-size:12px;text-align:center;align-items:center}
      .sc-agent-empty svg{color:var(--dsw-alias-label-secondary)}
      .sc-agent-loading{width:100%;align-items:stretch}
      .sc-agent-msg{display:flex;flex-direction:column;max-width:100%}
      .sc-agent-msg.user{align-items:flex-end;gap:3px;padding-top:4px}
      .sc-agent-bubble{max-width:92%;padding:9px 12px;border-radius:12px;font-size:12px;line-height:1.6;white-space:pre-wrap;word-break:break-word;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1)}
      .sc-agent-msg.user .sc-agent-bubble{max-width:88%;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-primary);border-bottom-right-radius:4px}
      .sc-agent-meta{display:flex;align-items:center;gap:5px;padding-right:2px;font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
      .sc-agent-copy{display:inline-flex;align-items:center;justify-content:center;width:22px;height:20px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
      .sc-agent-copy:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
      .sc-agent-msg.assistant{display:block;width:100%;padding:2px 2px 4px}
      .sc-agent-answer{font-size:12.5px;line-height:1.7;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
      .sc-agent-answer p{margin:0 0 8px}
      .sc-agent-answer p:last-child{margin-bottom:0}
      .sc-agent-answer h1,.sc-agent-answer h2,.sc-agent-answer h3,.sc-agent-answer h4,.sc-agent-answer h5,.sc-agent-answer h6{margin:10px 0 5px;line-height:1.4;font-weight:650}
      .sc-agent-answer h1{font-size:16px}.sc-agent-answer h2{font-size:15px}.sc-agent-answer h3{font-size:14px}.sc-agent-answer h4,.sc-agent-answer h5,.sc-agent-answer h6{font-size:12.5px}
      .sc-agent-answer ul,.sc-agent-answer ol{margin:5px 0 8px;padding-left:19px}
      .sc-agent-answer li{margin:2px 0}
      .sc-agent-answer a{color:var(--dsw-alias-brand-primary);text-decoration:underline;text-underline-offset:2px}
      .sc-agent-answer code{padding:1px 4px;border-radius:4px;background:var(--dsw-alias-bg-layer-2);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px}
      .sc-agent-answer pre,.sc-md-code{margin:7px 0;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base);overflow:auto;max-height:280px}
      .sc-agent-answer pre code,.sc-md-code code{padding:0;background:transparent;font-size:10.5px;line-height:1.55;white-space:pre}
      .sc-agent-answer blockquote{margin:7px 0;padding:2px 0 2px 10px;border-left:2px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}
      .sc-agent-answer hr{margin:10px 0;border:0;border-top:1px solid var(--dsw-alias-border-l1)}
      .sc-md-table-wrap{overflow:auto;margin:7px 0}
      .sc-md-table{border-collapse:collapse;width:100%;font-size:11px}
      .sc-md-table th,.sc-md-table td{border:1px solid var(--dsw-alias-border-l1);padding:4px 7px;text-align:left;vertical-align:top}
      .sc-md-table th{background:var(--dsw-alias-bg-layer-2);font-weight:600}
      .sc-agent-process{border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base);overflow:hidden}
      .sc-agent-process > summary{display:flex;align-items:center;gap:6px;padding:7px 9px;cursor:pointer;list-style:none;font-size:11px;color:var(--dsw-alias-label-secondary)}
      .sc-agent-process > summary::-webkit-details-marker{display:none}
      .sc-process-title{font-weight:600;color:var(--dsw-alias-label-primary)}
      .sc-process-count{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:var(--dsw-alias-bg-layer-2);font-size:9.5px}
      .sc-process-chevron{display:inline-flex;margin-left:auto;transition:transform .12s ease}
      .sc-agent-process[open] .sc-process-chevron{transform:rotate(90deg)}
      .sc-agent-process-body{border-top:1px solid var(--dsw-alias-border-l1);padding:2px 9px 5px}
      .sc-process-row{border-bottom:1px solid var(--dsw-alias-border-l1)}
      .sc-process-row:last-child{border-bottom:0}
      .sc-process-row > summary{display:flex;align-items:center;gap:6px;padding:6px 0;list-style:none;cursor:pointer;min-width:0}
      .sc-process-row > summary::-webkit-details-marker{display:none}
      .sc-process-icon{display:inline-flex;flex:none;color:var(--dsw-alias-label-secondary)}
      .sc-process-kind{flex:none;font-size:10.5px;color:var(--dsw-alias-label-secondary);font-weight:560}
      .sc-process-preview{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
      .sc-process-row.error .sc-process-kind,.sc-process-row.error .sc-process-preview{color:var(--dsw-alias-state-error-primary)}
      .sc-process-body{margin:0 0 7px 19px;padding:7px 8px;border-radius:6px;background:var(--dsw-alias-bg-layer-1);max-height:200px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:10.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
      .sc-agent-msg.is-streaming .sc-agent-answer{opacity:.78}
      .sc-agent-error{display:flex;align-items:flex-start;gap:6px;padding:7px 8px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:1.5}
      .sc-agent-running{display:flex;align-items:center;gap:6px;padding:4px 12px 0;font-size:11px;color:var(--dsw-alias-brand-primary);flex:none}
      .sc-agent-running .sc-btn{margin-left:auto;height:22px;padding:0 7px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
      .sc-agent-run-icon{display:inline-flex;align-items:center;justify-content:center}
      .sc-agent-more{align-self:center;font-size:11px}
      .sc-agent-questions{padding:0 10px 8px;display:flex;flex-direction:column;gap:6px;max-height:44%;overflow:auto;flex:none}
      .sc-question-card{border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 35%,transparent);border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 7%,transparent);padding:8px}
      .sc-question-head{display:flex;align-items:center;gap:5px;font-size:11px;font-weight:600;color:var(--dsw-alias-state-warn-primary);margin-bottom:6px}
      .sc-question+.sc-question{margin-top:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
      .sc-question-title{font-size:11.5px;line-height:1.5;font-weight:600}
      .sc-question-detail{font-size:10.5px;line-height:1.5;color:var(--dsw-alias-label-secondary);margin-top:3px;white-space:pre-wrap;max-height:72px;overflow:auto}
      .sc-question-options{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
      .sc-question-options .sc-btn{height:26px;font-size:11px;padding:0 8px}
      .sc-question-card .sc-input{height:28px;font-size:11px;margin-top:6px}
      .sc-agent-compose{flex:none;border-top:1px solid var(--dsw-alias-border-l1);padding:8px 10px 10px}
      .sc-agent-composer{border:1px solid var(--dsw-alias-border-l1);border-radius:18px;background:var(--dsw-alias-bg-base);padding:10px 9px 7px;transition:border-color .12s ease,box-shadow .12s ease}
      .sc-agent-composer:focus-within{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent)}
      .sc-agent-input{display:block;width:100%;height:24px;min-height:24px;max-height:140px;padding:0 4px;border:0;outline:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:1.55;resize:none;overflow:auto}
      .sc-agent-input::placeholder{color:var(--dsw-alias-label-tertiary)}
      .sc-agent-input:disabled{opacity:.6}
      .sc-agent-toolbar{display:flex;align-items:center;gap:6px;margin-top:5px}
      .sc-agent-plus{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:50%;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);cursor:pointer;flex:none}
      .sc-agent-plus:hover:not(:disabled){background:var(--dsw-alias-bg-layer-1)}
      .sc-agent-plus:disabled{opacity:.4;cursor:not-allowed}
      .sc-permission{position:relative;display:inline-flex;min-width:0}
      .sc-agent-permission{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:13px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10.5px;white-space:nowrap;cursor:pointer;min-width:0}
      .sc-agent-permission:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
      .sc-agent-permission:disabled{cursor:default;opacity:.65}
      .sc-agent-permission.is-static{cursor:default}
      .sc-agent-permission-label{overflow:hidden;text-overflow:ellipsis;max-width:92px}
      .sc-permission-chevron{display:inline-flex;flex:none;transform:rotate(90deg);transition:transform .12s ease}
      .sc-permission-chevron.is-open{transform:rotate(-90deg)}
      .sc-permission-menu{position:absolute;left:0;bottom:calc(100% + 6px);z-index:20;width:220px;padding:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-overlay);box-shadow:0 8px 24px color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent)}
      .sc-permission-option{display:flex;align-items:flex-start;gap:6px;width:100%;padding:6px 7px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer}
      .sc-permission-option:hover{background:var(--dsw-alias-bg-layer-2)}
      .sc-permission-option.is-active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}
      .sc-permission-check{display:inline-flex;align-items:center;justify-content:center;width:14px;height:17px;flex:none;color:var(--dsw-alias-brand-primary)}
      .sc-permission-copy{display:flex;flex-direction:column;gap:1px;min-width:0}
      .sc-permission-name{font-size:11px;font-weight:560;line-height:1.4}
      .sc-permission-desc{font-size:10px;line-height:1.4;color:var(--dsw-alias-label-secondary);white-space:normal}
      .sc-permission-error{position:absolute;left:0;bottom:calc(100% + 6px);width:max-content;max-width:236px;padding:3px 6px;border-radius:5px;background:var(--dsw-alias-state-error-primary);color:#fff;font-size:10px;display:none}
      .sc-permission-loading{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px;font-size:11px;color:var(--dsw-alias-label-secondary)}
      .sc-permission-loading.error{color:var(--dsw-alias-state-error-primary);align-items:flex-start;flex-direction:column}
      .sc-permission-loading .sc-btn{height:24px;font-size:10.5px;padding:0 7px}
      .sc-permission:has(.sc-permission-error) .sc-agent-permission{border-color:var(--dsw-alias-state-error-primary)}
      .sc-permission-warning{display:flex;gap:10px;align-items:flex-start}
      .sc-permission-warning svg{color:var(--dsw-alias-state-warn-primary);flex:none;margin-top:1px}
      .sc-permission-warning-title{font-size:13px;font-weight:600;margin-bottom:4px}
      .sc-permission-warning-text{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
      .sc-agent-send{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;margin-left:auto;padding:0;border:0;border-radius:50%;background:var(--dsw-alias-brand-primary);color:#fff;cursor:pointer;flex:none}
      .sc-agent-send svg{stroke:#fff}
      .sc-agent-send:hover:not(:disabled){filter:brightness(1.08)}
      .sc-agent-send:disabled{opacity:.32;cursor:not-allowed}
      .sc-head{padding:18px 26px 0;flex:none}
      .sc-head-inner{max-width:1180px;margin:0 auto;width:100%}
      .sc-head-row{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
      .sc-head-title{display:flex;align-items:center;gap:10px;min-width:0}
      .sc-title{font-size:19px;font-weight:650;margin:0;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sc-sub{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:2px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:min(680px,60vw)}
      .sc-actions{display:flex;align-items:center;gap:6px;flex:none}
      .sc-tabs{display:flex;gap:2px;margin-top:16px;border-bottom:1px solid var(--dsw-alias-border-l1);overflow:auto}
      .sc-tab{appearance:none;background:transparent;border:0;border-bottom:2px solid transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;padding:8px 12px 9px;cursor:pointer;display:flex;align-items:center;gap:7px;margin-bottom:-1px;white-space:nowrap}
      .sc-tab:hover{color:var(--dsw-alias-label-primary)}
      .sc-tab.is-active{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-brand-primary);font-weight:600}
      .sc-body{flex:1;min-height:0;overflow:auto;padding:18px 26px 30px}
      .sc-inner{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
      .sc-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:16px}
      .sc-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
      .sc-card-title{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600}
      .sc-card-title svg{color:var(--dsw-alias-label-secondary)}
      .sc-muted{color:var(--dsw-alias-label-secondary);font-size:12px}
      .sc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
      .sc-grid-3{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:14px}
      .sc-hero{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;padding:2px 2px 4px}
      .sc-hero-main{display:flex;align-items:center;gap:12px;min-width:0}
      .sc-hero-icon{width:40px;height:40px;border-radius:11px;background:var(--dsw-alias-bg-layer-2);display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-brand-primary);flex:none}
      .sc-hero-host{font-size:15px;font-weight:600}
      .sc-hero-os{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:2px}
      .sc-hero-stats{display:flex;gap:24px;flex-wrap:wrap}
      .sc-hero-stat .k{font-size:11px;color:var(--dsw-alias-label-secondary);margin-bottom:3px}
      .sc-hero-stat .v{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}
      .sc-big{font-size:30px;font-weight:650;letter-spacing:-.02em;line-height:1.1;font-variant-numeric:tabular-nums}
      .sc-unit{font-size:12px;color:var(--dsw-alias-label-secondary);font-weight:500;margin-left:4px}
      .sc-bar{height:7px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;display:flex}
      .sc-bar-fill{height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary)}
      .sc-bar-fill.warn{background:var(--dsw-alias-state-warn-primary)}
      .sc-bar-fill.error{background:var(--dsw-alias-state-error-primary)}
      .sc-bar-fill.success{background:var(--dsw-alias-state-success-primary)}
      .sc-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:10px}
      .sc-legend .item{display:flex;align-items:center;gap:5px}
      .sc-swatch{width:7px;height:7px;border-radius:2px;background:var(--dsw-alias-brand-primary)}
      .sc-row{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px}
      .sc-row+.sc-row{margin-top:9px}
      .sc-row-label{display:flex;align-items:center;gap:7px;min-width:0;color:var(--dsw-alias-label-secondary)}
      .sc-row-value{font-variant-numeric:tabular-nums;font-weight:600;font-size:12px;white-space:nowrap}
      .sc-disk+.sc-disk{margin-top:13px}
      .sc-disk-top{display:flex;justify-content:space-between;gap:10px;font-size:12px;margin-bottom:5px}
      .sc-disk-mount{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sc-disk-meta{color:var(--dsw-alias-label-secondary);font-size:11px;margin-top:2px}
      .sc-ts-wrap{position:relative;width:100%}
      .sc-ts{width:100%;height:auto;display:block;overflow:visible;margin-top:10px;--sc-ts-color:var(--dsw-alias-brand-primary);cursor:crosshair;pointer-events:all}
      .sc-ts .grid{stroke:var(--dsw-alias-border-l1);stroke-width:1;stroke-dasharray:3 4;vector-effect:non-scaling-stroke}
      .sc-ts .axis{fill:var(--dsw-alias-label-secondary);font-size:10px;font-variant-numeric:tabular-nums}
      .sc-ts .line{fill:none;stroke:var(--sc-ts-color);stroke-width:2;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
      .sc-ts .area{fill:var(--sc-ts-color);opacity:.10;stroke:none}
      .sc-ts .last{fill:var(--sc-ts-color);stroke:var(--dsw-alias-bg-layer-1);stroke-width:1.5;vector-effect:non-scaling-stroke}
      .sc-ts .hover-line{stroke:var(--dsw-alias-label-secondary);stroke-width:1;stroke-dasharray:2 3;vector-effect:non-scaling-stroke;opacity:.7}
      .sc-ts .hover-dot{fill:var(--sc-ts-color);stroke:var(--dsw-alias-bg-layer-1);stroke-width:1.5;vector-effect:non-scaling-stroke}
      .sc-ts-tooltip{position:absolute;transform:translate(-50%,-115%);min-width:86px;padding:5px 7px;border-radius:7px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);box-shadow:0 4px 14px color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent);pointer-events:none;z-index:3}
      .sc-ts-tooltip .time{font-size:10px;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}
      .sc-ts-tooltip .value{font-size:13px;font-weight:650;margin-top:1px;white-space:nowrap;font-variant-numeric:tabular-nums}
      .sc-ts-empty{height:100px;display:flex;align-items:center;justify-content:center;gap:8px;color:var(--dsw-alias-label-secondary);font-size:12px}
      .sc-mini-metric{display:flex;align-items:center;gap:8px;font-size:11px;font-variant-numeric:tabular-nums;min-width:110px}
      .sc-mini-metric .sc-bar{flex:1;height:5px}
      .sc-k8s-page-head{display:flex;align-items:center;gap:12px;padding:2px 0 4px}
      .sc-k8s-page-head > div{flex:1;min-width:0}
      .sc-k8s-page-head .sc-hero-host{font-size:17px}
      .sc-kube-logs{margin:8px 0 0;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base);max-height:360px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.55}
      .sc-table-wrap{overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
      .sc-table{width:100%;border-collapse:collapse;font-size:12.5px}
      .sc-table th{position:sticky;top:0;z-index:1;text-align:left;font-weight:600;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);padding:9px 12px;background:var(--dsw-alias-bg-layer-1);border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
      .sc-table td{padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);vertical-align:middle}
      .sc-table tr:last-child td{border-bottom:0}
      .sc-table tbody tr:hover td{background:var(--dsw-alias-bg-layer-2)}
      .sc-table tbody tr.is-click{cursor:pointer}
      .sc-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px}
      .sc-link{appearance:none;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;padding:0;cursor:pointer;text-align:left}
      .sc-link:hover{text-decoration:underline}
      .sc-truncate{max-width:440px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sc-pill{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;line-height:1.6;white-space:nowrap}
      .sc-pill.success{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 13%,transparent)}
      .sc-pill.error{color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 12%,transparent)}
      .sc-pill.warn{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent)}
      .sc-pill.idle{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2)}
      .sc-btn{height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;transition:background .12s ease,border-color .12s ease}
      .sc-btn:hover{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2)}
      .sc-btn.primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:#fff}
      .sc-btn.primary:hover{filter:brightness(1.05)}
      .sc-btn.ghost{background:transparent;border-color:transparent}
      .sc-btn.ghost:hover{background:var(--dsw-alias-bg-layer-2)}
      .sc-btn.danger{color:var(--dsw-alias-state-error-primary)}
      .sc-btn.danger:hover{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}
      .sc-btn:disabled{opacity:.55;cursor:default}
      .sc-iconbtn{width:30px;padding:0;justify-content:center}
      .sc-input,.sc-select{height:34px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);border-radius:8px;padding:0 10px;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none;width:100%;box-sizing:border-box}
      .sc-input:focus,.sc-select:focus,.sc-textarea:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px var(--dsw-alias-brand-primary)}
      .sc-input::placeholder,.sc-textarea::placeholder{color:var(--dsw-alias-label-secondary);opacity:.8}
      .sc-textarea{height:auto;min-height:88px;padding:8px 10px;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.55;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);border-radius:8px;color:var(--dsw-alias-label-primary);outline:none;width:100%;box-sizing:border-box}
      .sc-segmented{display:inline-flex;padding:2px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);gap:2px}
      .sc-segmented button{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;padding:4px 9px;border-radius:6px;cursor:pointer}
      .sc-segmented button.is-on{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 1px 2px color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent)}
      .sc-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
      .sc-toolbar .sc-input{width:auto;min-width:180px;flex:1}
      .sc-toolbar .sc-select{width:auto;min-width:120px}
      .sc-spacer{flex:1}
      .sc-mobile-picker{display:none}
      .sc-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:56px 20px;text-align:center;color:var(--dsw-alias-label-secondary)}
      .sc-empty-icon{width:46px;height:46px;border-radius:13px;background:var(--dsw-alias-bg-layer-2);display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-secondary);margin-bottom:4px}
      .sc-empty-title{font-size:14px;font-weight:600;color:var(--dsw-alias-label-primary)}
      .sc-skeleton{border-radius:10px;background:var(--dsw-alias-bg-layer-2);animation:sc-pulse 1.4s ease-in-out infinite}
      @keyframes sc-pulse{0%,100%{opacity:1}50%{opacity:.55}}
      .sc-error{display:flex;align-items:flex-start;gap:9px;padding:11px 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,transparent);border-radius:10px;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:1.55}
      .sc-error svg{flex:none;margin-top:1px}
      .sc-overlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 64%,transparent);backdrop-filter:blur(2px)}
      .sc-modal{width:min(560px,100%);max-height:calc(100vh - 48px);overflow:auto;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);border-radius:14px;box-shadow:0 24px 64px color-mix(in srgb,var(--dsw-alias-label-primary) 16%,transparent)}
      .sc-modal.wide{width:min(780px,100%)}
      .sc-modal-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px 0}
      .sc-modal-title{font-size:15px;font-weight:650;margin:0}
      .sc-modal-body{padding:16px 18px}
      .sc-modal-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 18px 18px;flex-wrap:wrap;position:sticky;bottom:0;background:var(--dsw-alias-bg-overlay);border-top:1px solid var(--dsw-alias-border-l1)}
      .sc-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      .sc-field{display:flex;flex-direction:column;gap:6px;min-width:0}
      .sc-field.full{grid-column:1/-1}
      .sc-label{font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-secondary)}
      .sc-hint{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.55}
      .sc-check{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap}
      .sc-check input{accent-color:var(--dsw-alias-brand-primary);width:14px;height:14px;margin:0}
      .sc-rail .sc-empty{padding:40px 10px}
      .sc-rail .sc-empty .sc-empty-icon{width:38px;height:38px}
      .sc-testbox{margin-top:12px;padding:10px 12px;border-radius:9px;font-size:12px;line-height:1.6;display:flex;gap:8px;align-items:flex-start}
      .sc-testbox.ok{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent);color:var(--dsw-alias-state-success-primary);border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,transparent)}
      .sc-testbox.bad{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);color:var(--dsw-alias-state-error-primary);border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 28%,transparent)}

      .sc-qps-hero{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap}
      .sc-qps-number{font-size:46px;font-weight:650;letter-spacing:-.035em;font-variant-numeric:tabular-nums;line-height:1}
      .sc-statgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:16px}
      .sc-stat{border:1px solid var(--dsw-alias-border-l1);border-radius:9px;padding:9px 10px;background:var(--dsw-alias-bg-base)}
      .sc-stat .k{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-bottom:4px}
      .sc-stat .v{font-size:13px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .sc-logbox{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden;display:flex;flex-direction:column}
      .sc-loghead{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:11.5px;color:var(--dsw-alias-label-secondary)}
      .sc-loglist{overflow:auto;max-height:calc(100vh - 330px);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.65}
      .sc-logline{display:grid;grid-template-columns:150px minmax(0,1fr);gap:10px;padding:4px 12px;border-bottom:1px solid var(--dsw-alias-border-l1)}
      .sc-logline:last-child{border-bottom:0}
      .sc-logline:hover{background:var(--dsw-alias-bg-layer-2)}
      .sc-logtime{color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}
      .sc-logmsg{white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary)}
      .sc-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;margin-bottom:14px}
      .sc-detail-item .k{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-bottom:2px}
      .sc-detail-item .v{font-size:12.5px;font-weight:600;word-break:break-word}
      .sc-toast{position:fixed;right:24px;bottom:24px;z-index:1100;padding:10px 14px;border-radius:9px;font-size:12px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);box-shadow:0 8px 24px color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent);color:var(--dsw-alias-label-primary);max-width:360px}
      .sc-toast.error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent);color:var(--dsw-alias-state-error-primary)}
      @keyframes sc-pulse{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}
      .sc-breadcrumb{display:flex;align-items:center;gap:1px;flex-wrap:wrap;font-size:12px;min-height:30px}
      .sc-crumb{border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;padding:3px 5px;border-radius:6px;cursor:pointer;max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sc-crumb:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
      .sc-crumb.is-current{color:var(--dsw-alias-label-primary);font-weight:600;cursor:default}
      .sc-crumb.is-current:hover{background:transparent}
      .sc-crumb-sep{color:var(--dsw-alias-label-secondary);opacity:.55;padding:0 1px}
      .sc-file-name{display:flex;align-items:center;gap:8px;min-width:0}
      .sc-file-name .sc-link{max-width:560px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:inline-block;text-align:left}
      .sc-file-icon{display:inline-flex;flex:none;color:var(--dsw-alias-label-secondary)}
      .sc-file-icon.is-dir{color:var(--dsw-alias-brand-primary)}
      .sc-file-actions{display:flex;gap:2px;justify-content:flex-end;flex-wrap:wrap}
      .sc-editor{display:flex;flex-direction:column;gap:10px}
      .sc-editor-meta{display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
      .sc-editor textarea{width:100%;min-height:52vh;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.6;padding:12px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);tab-size:2;box-sizing:border-box}
      .sc-editor textarea:focus{outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent);outline-offset:-1px}
      .sc-editor-warn{font-size:11.5px;color:var(--dsw-alias-state-warn-primary,#b26a00);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
      .sc-drop{margin-top:10px;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;padding:16px;text-align:center;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
      .sc-drop.is-over{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}
      .sc-file-toast{position:fixed;right:24px;bottom:24px;z-index:1100;padding:10px 14px;border-radius:9px;font-size:12px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);box-shadow:0 8px 24px color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent);color:var(--dsw-alias-label-primary);max-width:360px}
      .sc-file-toast.error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent);color:var(--dsw-alias-state-error-primary)}
      .sc-files-col{display:flex;flex-direction:column;min-width:0;flex:0 0 auto;border-right:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);min-height:0;transition:flex-grow .2s cubic-bezier(.25,.8,.3,1)}
      .sc-files-pane{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden}
      .sc-files-pane > .sc-files-drag{flex:1 1 0;min-height:0;min-width:0;display:flex;flex-direction:column;overflow:hidden}
      .sc-files-split{position:relative;display:flex;flex-direction:row;align-items:stretch;height:100%;min-height:0;min-width:0;overflow:hidden}
      .sc-files-list{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden;flex:1 1 auto}
      .sc-files-split.has-editor .sc-files-list{flex:0 1 auto;max-width:55%}
      .sc-scroll-list{max-height:260px;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:0;padding-right:4px}
      .sc-scroll-list.is-expanded{max-height:none}
      .sc-scroll-table{max-height:260px;overflow-y:auto}
      .sc-scroll-table::-webkit-scrollbar{width:10px;height:10px}
      .sc-scroll-table::-webkit-scrollbar-track{background:var(--dsw-alias-bg-layer-2);border-radius:6px}
      .sc-scroll-table::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 45%,transparent);border-radius:6px}
      .sc-scroll-list::-webkit-scrollbar{width:10px}
      .sc-scroll-list::-webkit-scrollbar-track{background:var(--dsw-alias-bg-layer-2);border-radius:6px}
      .sc-scroll-list::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 45%,transparent);border-radius:6px}
      .sc-scroll-list::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 65%,transparent)}
      .sc-files-list-inner{display:flex;flex-direction:column;gap:6px;min-height:0;height:100%;overflow:hidden;padding:8px 10px 0}
      .sc-files-table{flex:1 1 0;min-height:0;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base)}
      .sc-files-table .sc-table{margin:0;table-layout:fixed}
      .sc-files-table .sc-link{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sc-files-table .sc-table td,.sc-files-table .sc-table th{padding:6px 8px}
      .sc-files-table .sc-table tbody tr.is-open{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,transparent)}
      .sc-files-table::-webkit-scrollbar{width:10px;height:10px}
      .sc-files-table::-webkit-scrollbar-track{background:var(--dsw-alias-bg-layer-2);border-radius:6px}
      .sc-files-table::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 45%,transparent);border-radius:6px}
      .sc-files-table::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 65%,transparent)}
      .sc-splitter-filelist{flex:0 0 6px;width:6px}
      .sc-file-editor{flex:1 1 0;min-width:0;min-height:0;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);overflow:hidden;border-left:1px solid var(--dsw-alias-border-l1)}
      .sc-file-tabs{display:flex;align-items:stretch;gap:2px;padding:4px 6px 0;overflow-x:auto;flex:none;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}
      .sc-file-tab{display:flex;align-items:center;gap:6px;max-width:230px;padding:5px 5px 5px 9px;font-size:11.5px;color:var(--dsw-alias-label-secondary);border:1px solid transparent;border-bottom:0;border-radius:8px 8px 0 0;cursor:pointer;white-space:nowrap;flex:none}
      .sc-file-tab:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
      .sc-file-tab.is-active{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l1);font-weight:600}
      .sc-file-tab-name{overflow:hidden;text-overflow:ellipsis;max-width:160px}
      .sc-file-tab-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-brand-primary);flex:none}
      .sc-file-tab-close{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;border:0;background:transparent;color:inherit;opacity:.55;border-radius:4px;cursor:pointer;flex:none}
      .sc-file-tab-close:hover{opacity:1;background:color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent)}
      .sc-file-scroll{flex:1 1 0;min-height:0;overflow:auto;padding:8px 10px;display:flex;flex-direction:column;gap:6px}
      .sc-file-image{flex:1 1 0;min-height:0;overflow:auto;display:flex;align-items:center;justify-content:center;padding:10px;background:repeating-conic-gradient(rgba(0,0,0,0) 0% 25%,#f4f5f7 0% 50%) 50%/16px 16px}
      .sc-file-image img{max-width:100%;max-height:100%;object-fit:contain;border-radius:4px}
      .sc-file-code{flex:1 1 auto;min-height:0;display:flex;align-items:stretch;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;background:var(--dsw-alias-bg-base)}
      .sc-file-code:focus-within{border-color:var(--dsw-alias-brand-primary)}
      .sc-file-gutter{flex:0 0 auto;min-width:40px;padding:8px 6px 8px 8px;text-align:right;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:18px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);overflow:hidden;user-select:none}
      .sc-file-lineno{height:18px;line-height:18px}
      .sc-file-textarea{flex:1 1 auto;min-height:120px;min-width:0;resize:none;border:0;border-radius:0;padding:8px 10px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:18px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);outline:none;tab-size:4;white-space:pre;overflow:auto}
      .sc-file-foot{flex:none;display:flex;align-items:center;gap:8px;padding:5px 8px;border-top:1px solid var(--dsw-alias-border-l1);font-size:10.5px;color:var(--dsw-alias-label-secondary)}
      .sc-file-foot-meta{display:flex;align-items:center;gap:8px;min-width:0;flex:1;overflow:hidden;white-space:nowrap}
      .sc-file-foot-meta > span{overflow:hidden;text-overflow:ellipsis}
      .sc-file-empty{flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;padding:16px}
      .sc-drop-veil{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);border:2px dashed var(--dsw-alias-brand-primary);border-radius:10px;font-size:12px;color:var(--dsw-alias-brand-primary);pointer-events:none}
      .sc-hsplit{height:8px;flex:0 0 8px;cursor:row-resize;position:relative;background:transparent}
      .sc-hsplit::after{content:'';position:absolute;left:0;right:0;top:3px;height:1px;background:var(--dsw-alias-border-l1)}
      .sc-hsplit:hover::after,.sc-hsplit:focus-visible::after{background:var(--dsw-alias-brand-primary);height:2px}
      .sc-term{display:flex;flex-direction:column;min-height:0;min-width:0;flex:1 1 auto;width:100%;background:#0f1115;color:#d7dbe3;border-top:1px solid var(--dsw-alias-border-l1)}
      .sc-term-head{display:flex;align-items:center;gap:6px;padding:5px 8px;font-size:10.5px;color:#93a0b4;border-bottom:1px solid #232833;flex:none}
      .sc-term-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sc-term-dot{width:7px;height:7px;border-radius:50%;background:#3ecf8e;flex:none}
      .sc-term-dot.is-off{background:#8a93a3}
      .sc-term-btn{border:0;background:transparent;color:#93a0b4;cursor:pointer;padding:2px 4px;border-radius:5px;display:inline-flex}
      .sc-term-btn:hover{background:#1d2430;color:#d7dbe3}
      .sc-term-btn:disabled{opacity:.4;cursor:default}
      .sc-term-tabs{display:flex;align-items:center;gap:4px;padding:3px 6px;overflow-x:auto;flex:none;border-bottom:1px solid #232833;background:#12151b}
      .sc-term-tab{display:flex;align-items:center;gap:5px;padding:2px 3px 2px 7px;border-radius:6px;font-size:10.5px;color:#93a0b4;cursor:pointer;white-space:nowrap;flex:none;border:1px solid transparent}
      .sc-term-tab:hover{color:#d7dbe3}
      .sc-term-tab.is-active{background:#1d2430;color:#e6ebf3;border-color:#2b3444}
      .sc-term-tab .sc-term-dot{width:6px;height:6px}
      .sc-term-tab-name{max-width:120px;overflow:hidden;text-overflow:ellipsis}
      .sc-term-tab-x{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;padding:0;border:0;border-radius:4px;background:transparent;color:inherit;opacity:.6;cursor:pointer}
      .sc-term-tab-x:hover{opacity:1;background:#2b3444}
      .sc-term-empty{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#6f7b8d;font-size:11px}
      .sc-ctxmenu{position:fixed;z-index:200;min-width:190px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);box-shadow:0 10px 30px rgba(15,23,42,.22);display:flex;flex-direction:column;gap:2px}
      .sc-ctxmenu-item{display:flex;align-items:center;gap:7px;padding:6px 9px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);font-size:11.5px;text-align:left;cursor:pointer}
      .sc-ctxmenu-item:hover{background:var(--dsw-alias-bg-layer-2)}
      .sc-ctxmenu-sep{height:1px;margin:3px 4px;background:var(--dsw-alias-border-l1)}
      .sc-ctx-chips{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin:0 2px 7px}
      .sc-ctx-chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:2px 3px 2px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-size:10.5px;color:var(--dsw-alias-label-secondary)}
      .sc-ctx-chip-name{max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .sc-ctx-chip-x{display:inline-flex;align-items:center;justify-content:center;width:13px;height:13px;padding:0;border:0;border-radius:4px;background:transparent;color:inherit;cursor:pointer;opacity:.7}
      .sc-ctx-chip-x:hover{opacity:1;background:var(--dsw-alias-bg-layer-3)}
      .sc-ctx-chips-hint{font-size:10px;color:var(--dsw-alias-label-tertiary)}
      .sc-term-caret{background:#7ee2a8;color:#0b0e13;border-radius:1px;animation:sc-term-blink 1.05s steps(1) infinite}
      @keyframes sc-term-blink{0%,55%{opacity:1}56%,100%{opacity:.18}}
      .sc-term-wait{color:#6f7b8d}
      .sc-term-out{flex:1 1 auto;min-height:0;overflow:auto;margin:0;padding:6px 9px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11.5px;line-height:1.5;white-space:pre-wrap;word-break:break-word;cursor:text;outline:none;tab-size:4}
      .sc-term-out:focus{box-shadow:inset 0 0 0 1px #2f6fed}
      .sc-term-error{flex:none;padding:4px 9px;font-size:11px;color:#ff9a9a;border-top:1px solid #232833}
      .sc-term-hint{flex:none;padding:4px 9px;font-size:10px;color:#6f7b8d;border-top:1px solid #232833}
      @media(max-width:1320px){.sc-files-col,.sc-splitter-files{display:none}}
      .sc-main.is-collapsed{position:relative;width:0;flex:0 0 0;padding:0;border:0;overflow:hidden;opacity:0}
      .sc-edge-slot{position:relative;width:0;flex:0 0 0;align-self:stretch;z-index:9;overflow:visible}
      .sc-edge{position:absolute;top:50%;transform:translateY(-50%);z-index:8;display:flex}
      .sc-edge.is-left{left:0}
      .sc-edge.is-right{right:0}
      .sc-edge-handle{width:18px;height:64px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:0 9px 9px 0;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,var(--dsw-alias-bg-base));box-shadow:0 2px 8px rgba(15,23,42,.16)}
      .sc-edge.is-right .sc-edge-handle{border-radius:9px 0 0 9px}
      .sc-edge-handle:hover{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,var(--dsw-alias-bg-base))}
      @media(max-width:1180px){.sc-agent{width:300px;flex-basis:300px}}
      @media(max-width:980px){.sc-grid,.sc-grid-3{grid-template-columns:1fr}.sc-rail{width:220px;flex-basis:220px}.sc-statgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:900px){.sc-agent,.sc-splitter-agent{display:none}}
      @media(max-width:720px){.sc-rail{display:none}.sc-splitter-rail{display:none}.sc-mobile-picker{display:flex;gap:8px;align-items:center;padding:12px 16px 0}.sc-mobile-picker .sc-select{flex:1}.sc-head,.sc-body{padding-left:16px;padding-right:16px}.sc-form{grid-template-columns:1fr}.sc-logline{grid-template-columns:1fr;gap:0}}
      @media(prefers-reduced-motion:reduce){.sc-skeleton{animation:none}.sc-server,.sc-btn,.sc-bar-fill,.sc-seg span{transition:none}}
    `

    function clamp(value, min = 0, max = 100) {
      return Math.max(min, Math.min(max, Number(value) || 0))
    }

    function formatBytes(value, digits = 1) {
      const bytes = Number(value)
      if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
      const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
      let index = 0
      let current = bytes
      while (current >= 1024 && index < units.length - 1) {
        current /= 1024
        index += 1
      }
      const fixed = index === 0 ? 0 : digits
      return `${current.toFixed(fixed)} ${units[index]}`
    }

    function formatRate(value) {
      return `${formatBytes(value)}/s`
    }

    function formatFileTime(value) {
      const ms = Number(value)
      if (!Number.isFinite(ms) || ms <= 0) return '—'
      const date = new Date(ms)
      const pad = (part) => String(part).padStart(2, '0')
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
    }

    function fileToBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const result = String(reader.result ?? '')
          const comma = result.indexOf(',')
          resolve(comma >= 0 ? result.slice(comma + 1) : '')
        }
        reader.onerror = () => reject(reader.error ?? new Error('read failed'))
        reader.readAsDataURL(file)
      })
    }

    const FILE_MAX_TRANSFER = 32 * 1024 * 1024

    function formatDuration(seconds, t) {
      const total = Math.max(0, Math.floor(Number(seconds) || 0))
      const days = Math.floor(total / 86400)
      const hours = Math.floor((total % 86400) / 3600)
      const minutes = Math.floor((total % 3600) / 60)
      const day = t ? t('unit.day') : 'd'
      const hour = t ? t('unit.hour') : 'h'
      const minute = t ? t('unit.minute') : 'm'
      if (days > 0) return `${days}${day} ${hours}${hour}`
      if (hours > 0) return `${hours}${hour} ${minutes}${minute}`
      return `${minutes}${minute}`
    }

    function formatNumber(value) {
      const number = Number(value)
      if (!Number.isFinite(number)) return '—'
      return number.toLocaleString('en-US')
    }

    function formatQps(value) {
      const number = Number(value)
      if (!Number.isFinite(number)) return '—'
      return number >= 100 ? number.toFixed(0) : number >= 10 ? number.toFixed(1) : number.toFixed(2)
    }

    function formatClock(value) {
      if (!value) return '—'
      const text = String(value)
      if (/^\d{4}-\d{2}-\d{2}T/.test(text)) {
        const date = new Date(text)
        if (!Number.isNaN(date.getTime())) {
          return date.toLocaleTimeString('zh-CN', { hour12: false })
        }
      }
      return text
    }

    function logTime(value) {
      if (!value) return ''
      let text = String(value)
      if (/^\d{4}-\d{2}-\d{2}T/.test(text)) text = text.replace('T', ' ').slice(5, 19)
      return text
    }

    function statusText(t, status) {
      if (status === 'online') return t('status.online')
      if (status === 'offline') return t('status.offline')
      return t('status.unknown')
    }

    let translate = (key) => key

    const ERROR_KEYS = {
      AUTH_FAILED: 'error.auth',
      TIMEOUT: 'error.timeout',
      CONNECTION_REFUSED: 'error.refused',
      DNS_FAILED: 'error.dns',
      SERVER_NOT_FOUND: 'error.serverNotFound',
      SECRET_MISSING: 'error.secretMissing',
      SECRET_REQUIRED: 'form.secretRequired',
      UNIT_NOT_FOUND: 'error.unitNotFound',
      INVALID_KUBE_NAME: 'error.invalidKubeName',
      KUBE_UNAVAILABLE: 'error.kubeUnavailable',
      INVALID_CONTAINER: 'error.invalidContainer',
      DOCKER_UNAVAILABLE: 'error.dockerUnavailable',
      INVALID_KEY: 'error.invalidKey',
      CONNECTION_LOST: 'error.connectionLost',
      COMMAND_TIMEOUT: 'error.commandTimeout',
      FILE_NOT_FOUND: 'error.fileNotFound',
      FILE_PERMISSION: 'error.filePermission',
      FILE_EXISTS: 'error.fileExists',
      FILE_TOO_LARGE: 'error.fileTooLarge',
      IS_A_DIRECTORY: 'error.isDirectory',
      NOT_A_DIRECTORY: 'error.notDirectory',
      DIRECTORY_NOT_EMPTY: 'error.directoryNotEmpty',
      INVALID_NAME: 'error.invalidName',
      NO_SPACE: 'error.noSpace',
      READ_ONLY: 'error.readOnly',
    }

    async function api(name, body) {
      const url = new URL(`api/server-console/${name}`, document.baseURI)
      const init = { method: body === undefined ? 'GET' : 'POST', headers: { 'x-dsh-server-console': '1' } }
      if (body !== undefined) {
        init.headers['content-type'] = 'application/json'
        init.body = JSON.stringify(body)
      }
      let response
      try {
        response = await fetch(url, init)
      } catch {
        throw new Error(translate('error.hostUnreachable'))
      }
      let payload = null
      try {
        payload = await response.json()
      } catch {
        // keep null
      }
      if (!response.ok || !payload?.ok) {
        const code = payload?.error?.code
        const fallback = payload?.error?.message || `HTTP ${response.status}`
        throw new Error(code && ERROR_KEYS[code] ? translate(ERROR_KEYS[code]) : fallback)
      }
      return payload.data
    }

    const ICON_PATHS = {
      server: [
        h('rect', { key: 'a', x: 3, y: 4, width: 18, height: 7, rx: 2 }),
        h('rect', { key: 'b', x: 3, y: 15, width: 18, height: 5, rx: 2 }),
        h('path', { key: 'c', d: 'M7 7.5h.01M7 17.5h.01' }),
      ],
      plus: h('path', { d: 'M12 5v14M5 12h14' }),
      refresh: [h('path', { key: 'a', d: 'M20 11a8 8 0 1 0-2.3 5.7' }), h('path', { key: 'b', d: 'M20 4v7h-7' })],
      edit: [h('path', { key: 'a', d: 'M12 20h9' }), h('path', { key: 'b', d: 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z' })],
      trash: [h('path', { key: 'a', d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6' })],
      close: h('path', { d: 'M18 6 6 18M6 6l12 12' }),
      search: [h('circle', { key: 'a', cx: 11, cy: 11, r: 7 }), h('path', { key: 'b', d: 'M20 20l-3.5-3.5' })],
      cpu: [
        h('rect', { key: 'a', x: 6, y: 6, width: 12, height: 12, rx: 2 }),
        h('path', { key: 'b', d: 'M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4' }),
      ],
      memory: [
        h('rect', { key: 'a', x: 3, y: 7, width: 18, height: 10, rx: 2 }),
        h('path', { key: 'b', d: 'M7 7v10M12 7v10M17 7v10' }),
      ],
      disk: [
        h('ellipse', { key: 'a', cx: 12, cy: 5, rx: 8, ry: 3 }),
        h('path', { key: 'b', d: 'M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5' }),
        h('path', { key: 'c', d: 'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3' }),
      ],
      network: [
        h('rect', { key: 'a', x: 3, y: 3, width: 6, height: 6, rx: 1 }),
        h('rect', { key: 'b', x: 15, y: 15, width: 6, height: 6, rx: 1 }),
        h('path', { key: 'c', d: 'M9 6h6a3 3 0 0 1 3 3v6' }),
      ],
      activity: h('path', { d: 'M3 12h4l3-8 4 16 3-8h4' }),
      logs: [h('path', { key: 'a', d: 'M8 6h13M8 12h13M8 18h13' }), h('path', { key: 'b', d: 'M3 6h.01M3 12h.01M3 18h.01' })],
      terminal: [h('path', { key: 'a', d: 'm7 8 4 4-4 4' }), h('path', { key: 'b', d: 'M13 16h4' })],
      check: h('path', { d: 'M20 6 9 17l-5-5' }),
      alert: [h('path', { key: 'a', d: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z' }), h('path', { key: 'b', d: 'M12 9v4M12 17h.01' })],
      key: [h('circle', { key: 'a', cx: 7.5, cy: 15.5, r: 4.5 }), h('path', { key: 'b', d: 'M10.7 12.3 21 2M16 7l3 3M18 5l3 3' })],
      lock: [h('rect', { key: 'a', x: 4, y: 11, width: 16, height: 10, rx: 2 }), h('path', { key: 'b', d: 'M8 11V7a4 4 0 0 1 8 0v4' })],
      info: [h('circle', { key: 'a', cx: 12, cy: 12, r: 9 }), h('path', { key: 'b', d: 'M12 11v5M12 8h.01' })],
      collapse: h('path', { d: 'M15 18l-6-6 6-6' }),
      expand: h('path', { d: 'M9 18l6-6-6-6' }),
      grid: [h('rect', { key: 'a', x: 3, y: 3, width: 7, height: 7, rx: 1.5 }), h('rect', { key: 'b', x: 14, y: 3, width: 7, height: 7, rx: 1.5 }), h('rect', { key: 'c', x: 3, y: 14, width: 7, height: 7, rx: 1.5 }), h('rect', { key: 'd', x: 14, y: 14, width: 7, height: 7, rx: 1.5 })],
      docker: [
        h('rect', { key: 'a', x: 4, y: 9.5, width: 4.6, height: 4.6, rx: 1 }),
        h('rect', { key: 'b', x: 9.7, y: 9.5, width: 4.6, height: 4.6, rx: 1 }),
        h('rect', { key: 'c', x: 15.4, y: 9.5, width: 4.6, height: 4.6, rx: 1 }),
        h('path', { key: 'd', d: 'M2.5 15.6h19' }),
      ],
      chevron: h('path', { d: 'm9 6 6 6-6 6' }),
      arrowLeft: [h('path', { key: 'a', d: 'M19 12H5' }), h('path', { key: 'b', d: 'm12 19-7-7 7-7' })],
      copy: [h('rect', { key: 'a', x: 9, y: 9, width: 12, height: 12, rx: 2 }), h('path', { key: 'b', d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' })],
      send: [h('path', { key: 'a', d: 'M12 19V5' }), h('path', { key: 'b', d: 'm5 12 7-7 7 7' })],
      stopSquare: h('rect', { x: 7, y: 7, width: 10, height: 10, rx: 2, fill: 'currentColor', stroke: 'none' }),
      file: [h('path', { key: 'a', d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z' }), h('path', { key: 'b', d: 'M14 2v6h6' })],
      history: [h('path', { key: 'a', d: 'M3 12a9 9 0 1 0 3-6.7' }), h('path', { key: 'b', d: 'M3 4v5h5' }), h('path', { key: 'c', d: 'M12 7v5l3 2' })],
      folder: h('path', { d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' }),
      upload: [h('path', { key: 'a', d: 'M12 16V4' }), h('path', { key: 'b', d: 'm7 9 5-5 5 5' }), h('path', { key: 'c', d: 'M5 20h14' })],
      download: [h('path', { key: 'a', d: 'M12 4v12' }), h('path', { key: 'b', d: 'm7 11 5 5 5-5' }), h('path', { key: 'c', d: 'M5 20h14' })],
      home: [h('path', { key: 'a', d: 'm3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z' }), h('path', { key: 'b', d: 'M9 21v-8h6v8' })],
      arrowUp: [h('path', { key: 'a', d: 'M12 19V5' }), h('path', { key: 'b', d: 'm5 12 7-7 7 7' })],
    }

    function Icon({ name, size = 16 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        ICON_PATHS[name] ?? ICON_PATHS.server,
      )
    }

    function PanelIcon({ size = 20, active }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: active ? 2 : 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('rect', { x: 3, y: 4.5, width: 18, height: 6.5, rx: 2 }),
        h('rect', { x: 3, y: 14, width: 18, height: 5.5, rx: 2 }),
        h('path', { d: 'M7 7.7h.01M7 16.7h.01' }),
      )
    }

    function Dot({ status }) {
      return h('span', { className: `sc-dot ${status === 'online' ? 'is-online' : status === 'offline' ? 'is-offline' : ''}` })
    }

    function Pill({ tone = 'idle', children, title }) {
      return h('span', { className: `sc-pill ${tone}`, title }, children)
    }

    function Bar({ value, tone = '', height }) {
      return h(
        'div',
        { className: 'sc-bar', style: height ? { height } : undefined },
        h('div', { className: `sc-bar-fill ${tone}`, style: { width: `${clamp(value)}%` } }),
      )
    }

    function Card({ title, icon, right, children, style }) {
      return h(
        'section',
        { className: 'sc-card', style },
        h(
          'div',
          { className: 'sc-card-head' },
          h('div', { className: 'sc-card-title' }, icon ? h(Icon, { name: icon }) : null, title),
          right ?? null,
        ),
        children,
      )
    }

    function Empty({ icon = 'server', title, hint, action }) {
      return h(
        'div',
        { className: 'sc-empty' },
        h('div', { className: 'sc-empty-icon' }, h(Icon, { name: icon, size: 22 })),
        title ? h('div', { className: 'sc-empty-title' }, title) : null,
        hint ? h('div', { style: { maxWidth: 420, fontSize: 12, lineHeight: 1.6 } }, hint) : null,
        action ?? null,
      )
    }

    function ErrorBox({ message, onRetry, retryLabel }) {
      return h(
        'div',
        { className: 'sc-error', role: 'alert' },
        h(Icon, { name: 'alert', size: 15 }),
        h('div', { style: { flex: 1 } }, message),
        onRetry ? h('button', { className: 'sc-btn ghost', onClick: onRetry }, retryLabel ?? '重试') : null,
      )
    }

    function loadSeries(key) {
      try {
        const raw = localStorage.getItem(key)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed.filter((item) => Number.isFinite(item?.time) && Number.isFinite(item?.value)).slice(-180)
      } catch {
        return []
      }
    }

    function loadLayoutNumber(key, fallback, min, max) {
      try {
        const raw = localStorage.getItem(key)
        if (raw === null || raw === '') return fallback
        const value = Number(raw)
        if (!Number.isFinite(value)) return fallback
        return Math.max(min, Math.min(max, value))
      } catch {
        return fallback
      }
    }

    function saveSeries(key, samples) {
      try {
        localStorage.setItem(key, JSON.stringify(samples.slice(-180)))
      } catch {
        // storage may be unavailable; the live series still works
      }
    }

    function appendPoint(samples, point, limit = 180) {
      const next = samples.filter((item) => point.time - item.time > 1500)
      next.push(point)
      return next.slice(-limit)
    }

    function formatTimeShort(time) {
      const date = new Date(time)
      if (!Number.isFinite(date.getTime())) return '—'
      return date.toLocaleTimeString('zh-CN', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    }

    function niceMax(value) {
      const number = Math.max(1, Number(value) || 0)
      const magnitude = 10 ** Math.floor(Math.log10(number))
      const normalized = number / magnitude
      const step = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10
      return step * magnitude
    }

    function TimeSeriesChart({ samples, height = 170, unit = '', tooltipUnit, maxValue, ariaLabel, color }) {
      const [hover, setHover] = useState(null)
      const list = (samples ?? []).filter((item) => Number.isFinite(item?.time) && Number.isFinite(item?.value)).slice(-180)
      if (list.length === 0) {
        return h('div', { className: 'sc-ts-empty' }, h(Icon, { name: 'activity', size: 20 }), h('span', null, '—'))
      }
      const width = 720
      const pad = { left: 52, right: 16, top: 14, bottom: 26 }
      const values = list.map((item) => Math.max(0, Number(item.value) || 0))
      const top = maxValue ?? niceMax(Math.max(...values) * 1.2)
      const plotWidth = width - pad.left - pad.right
      const plotHeight = height - pad.top - pad.bottom
      const x = (index) => pad.left + (index / Math.max(1, values.length - 1)) * plotWidth
      const y = (value) => pad.top + plotHeight - (Math.min(top, value) / top) * plotHeight
      const points = values.map((value, index) => `${x(index).toFixed(1)},${y(value).toFixed(1)}`)
      if (points.length === 1) points.push(points[0])
      const line = `M${points.join(' L')}`
      const area = `${line} L${x(values.length - 1).toFixed(1)},${(pad.top + plotHeight).toFixed(1)} L${pad.left.toFixed(1)},${(pad.top + plotHeight).toFixed(1)} Z`
      const tickCount = 4
      const yTicks = Array.from({ length: tickCount + 1 }, (_, index) => (top / tickCount) * index)
      const timeIndexes = [...new Set([0, Math.floor((list.length - 1) / 2), list.length - 1])]
      const formatAxis = (value) => (value >= 100 ? Math.round(value) : value >= 10 ? Number(value.toFixed(0)) : Number(value.toFixed(1)))
      const hoverSample = hover === null ? null : list[hover.index]
      const onMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        if (!rect.width || !rect.height) return
        const scaledX = ((event.clientX - rect.left) / rect.width) * width
        const ratio = (scaledX - pad.left) / plotWidth
        const index = Math.max(0, Math.min(list.length - 1, Math.round(ratio * (list.length - 1))))
        setHover({ index, left: event.clientX - rect.left, top: event.clientY - rect.top })
      }
      return h(
        'div',
        { className: 'sc-ts-wrap' },
        h(
          'svg',
          {
            className: 'sc-ts',
            viewBox: `0 0 ${width} ${height}`,
            role: 'img',
            'aria-label': ariaLabel ?? 'time series',
            style: color ? { '--sc-ts-color': color } : undefined,
            onMouseMove: onMove,
            onMouseLeave: () => setHover(null),
          },
          yTicks.map((value, index) =>
            h('g', { key: `y${index}` },
              h('line', { className: 'grid', x1: pad.left, x2: width - pad.right, y1: y(value), y2: y(value) }),
              h('text', { className: 'axis', x: pad.left - 8, y: y(value) + 3.5, textAnchor: 'end' }, `${formatAxis(value)}${unit}`),
            ),
          ),
          timeIndexes.map((index) =>
            h('text', {
              key: `t${index}`,
              className: 'axis',
              x: x(index),
              y: height - 7,
              textAnchor: index === 0 ? 'start' : index === list.length - 1 ? 'end' : 'middle',
            }, formatTimeShort(list[index].time)),
          ),
          h('path', { className: 'area', d: area }),
          h('path', { className: 'line', d: line }),
          hover && hoverSample
            ? [
                h('line', { key: 'hover-line', className: 'hover-line', x1: x(hover.index), x2: x(hover.index), y1: pad.top, y2: pad.top + plotHeight }),
                h('circle', { key: 'hover-dot', className: 'hover-dot', cx: x(hover.index), cy: y(hoverSample.value), r: 4 }),
              ]
            : null,
          h('circle', { className: 'last', cx: x(values.length - 1), cy: y(values[values.length - 1]), r: 3.2 }),
          h('title', null, `${ariaLabel ?? ''} ${formatAxis(values[values.length - 1])}${unit} @ ${formatTimeShort(list[list.length - 1].time)}`),
        ),
        hoverSample
          ? h('div', {
              className: 'sc-ts-tooltip',
              style: { left: `${Math.max(56, Math.min(hover.left, 680))}px`, top: `${Math.max(8, hover.top - 10)}px` },
            },
              h('div', { className: 'time' }, formatTimeShort(hoverSample.time)),
              h('div', { className: 'value' }, `${Number(Number(hoverSample.value).toFixed(1))}${tooltipUnit ?? unit}`),
            )
          : null,
      )
    }

    function Modal({ title, onClose, children, footer, wide, closeLabel }) {
      const dialogRef = useRef(null)
      const closeRef = useRef(onClose)
      closeRef.current = onClose
      useEffect(() => {
        const previous = document.activeElement
        const node = dialogRef.current
        const items = () => [...(node?.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])') ?? [])]
        const preferred = node?.querySelector('[autofocus], input:not([disabled]), textarea:not([disabled]), select:not([disabled])')
        const first = preferred ?? items()[0]
        first?.focus?.()
        const onKey = (event) => {
          if (event.key === 'Escape') {
            if (document.activeElement?.tagName === 'TEXTAREA') return
            closeRef.current?.()
            return
          }
          if (event.key !== 'Tab') return
          const focusable = items()
          if (focusable.length === 0) return
          const firstItem = focusable[0]
          const lastItem = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === firstItem) {
            event.preventDefault()
            lastItem.focus()
          } else if (!event.shiftKey && document.activeElement === lastItem) {
            event.preventDefault()
            firstItem.focus()
          }
        }
        window.addEventListener('keydown', onKey)
        return () => {
          window.removeEventListener('keydown', onKey)
          previous?.focus?.()
        }
      }, [])
      return h(
        'div',
        {
          className: 'sc-overlay',
          role: 'presentation',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) onClose?.()
          },
        },
        h(
          'div',
          { ref: dialogRef, tabIndex: -1, className: `sc-modal${wide ? ' wide' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
          h(
            'div',
            { className: 'sc-modal-head' },
            h('h2', { className: 'sc-modal-title' }, title),
            h('button', { className: 'sc-btn ghost sc-iconbtn', onClick: onClose, 'aria-label': closeLabel ?? 'Close' }, h(Icon, { name: 'close' })),
          ),
          h('div', { className: 'sc-modal-body' }, children),
          footer ? h('div', { className: 'sc-modal-foot' }, footer) : null,
        ),
      )
    }

    function useToast() {
      const [toast, setToast] = useState(null)
      const timer = useRef(null)
      const show = useCallback((message, tone = 'ok') => {
        clearTimeout(timer.current)
        setToast({ message, tone })
        timer.current = setTimeout(() => setToast(null), 3200)
      }, [])
      useEffect(() => () => clearTimeout(timer.current), [])
      const node = toast
        ? h('div', { className: `sc-toast${toast.tone === 'error' ? ' error' : ''}`, role: 'status' }, toast.message)
        : null
      return [node, show]
    }

    function OverviewTab({ t, server, tick, onStatus, status }) {
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const [showAllDisks, setShowAllDisks] = useState(false)
      const [showAllNics, setShowAllNics] = useState(false)
      const seriesKey = `server-console:cpu:${server.id}`
      const [history, setHistory] = useState(() => loadSeries(seriesKey))
      const historyRef = useRef(history)
      const aliveRef = useRef(true)
      const statusRef = useRef(onStatus)
      statusRef.current = onStatus
      const lastTick = useRef(tick)

      const load = useCallback(async () => {
        try {
          const data = await api(`overview?id=${encodeURIComponent(server.id)}`)
          if (!aliveRef.current) return
          setState({ loading: false, data, error: null })
          const point = {
            time: Date.parse(data.collectedAt) || Date.now(),
            value: Number(data.cpu?.usagePct ?? 0),
          }
          const next = appendPoint(historyRef.current, point, 180)
          historyRef.current = next
          setHistory(next)
          saveSeries(seriesKey, next)
          statusRef.current?.('online', data.host?.hostname ?? '')
        } catch (error) {
          if (!aliveRef.current) return
          setState((current) => ({ ...current, loading: false, error: error.message }))
          statusRef.current?.('offline', '')
        }
      }, [server.id, seriesKey])

      useEffect(() => {
        aliveRef.current = true
        load()
        const timer = setInterval(load, 5000)
        return () => {
          aliveRef.current = false
          clearInterval(timer)
        }
      }, [load])

      useEffect(() => {
        if (tick !== lastTick.current) {
          lastTick.current = tick
          load()
        }
      }, [tick, load])

      if (state.loading && !state.data) {
        return h(
          'div',
          { className: 'sc-inner' },
          h('div', { className: 'sc-skeleton', style: { height: 64 } }),
          h('div', { className: 'sc-grid' }, [0, 1, 2, 3].map((key) => h('div', { key, className: 'sc-skeleton', style: { height: 178 } }))),
          h('div', { className: 'sc-skeleton', style: { height: 220 } }),
        )
      }

      if (!state.data) {
        return h(
          'div',
          { className: 'sc-inner' },
          h(ErrorBox, { message: state.error || t('overview.collectFailed'), onRetry: load, retryLabel: t('common.retry') }),
        )
      }

      const data = state.data
      const host = data.host
      const cpu = data.cpu
      const memory = data.memory
      const memPct = memory.total > 0 ? (memory.used / memory.total) * 100 : 0
      const swapPct = memory.swapTotal > 0 ? (memory.swapUsed / memory.swapTotal) * 100 : 0
      const loadAvg = host.load ?? []

      return h(
        'div',
        { className: 'sc-inner' },
        state.error
          ? h(ErrorBox, { message: `${t('overview.collectFailed')}: ${state.error}`, onRetry: load, retryLabel: t('common.retry') })
          : null,
        h(
          'div',
          { className: 'sc-hero' },
          h(
            'div',
            { className: 'sc-hero-main' },
            h('div', { className: 'sc-hero-icon' }, h(Icon, { name: 'server', size: 20 })),
            h(
              'div',
              { style: { minWidth: 0 } },
              h('div', { className: 'sc-hero-host' }, host.hostname || server.name),
              h('div', { className: 'sc-hero-os' }, [host.os?.pretty, host.kernel].filter(Boolean).join(' · ')),
            ),
            h(Pill, { tone: status === 'online' ? 'success' : status === 'offline' ? 'error' : 'idle' }, h(Dot, { status }), statusText(t, status)),
          ),
          h(
            'div',
            { className: 'sc-hero-stats' },
            h('div', { className: 'sc-hero-stat' }, h('div', { className: 'k' }, t('overview.uptime')), h('div', { className: 'v' }, formatDuration(host.uptimeSec, t))),
            h('div', { className: 'sc-hero-stat' }, h('div', { className: 'k' }, t('overview.load')), h('div', { className: 'v' }, loadAvg.length ? loadAvg.map((value) => Number(value).toFixed(2)).join(' / ') : '—')),
            h('div', { className: 'sc-hero-stat' }, h('div', { className: 'k' }, t('overview.cores')), h('div', { className: 'v' }, host.cores || '—')),
            h('div', { className: 'sc-hero-stat' }, h('div', { className: 'k' }, t('overview.userLabel')), h('div', { className: 'v' }, host.user || '—')),
          ),
        ),
        h(
          'div',
          { className: 'sc-grid' },
          h(
            Card,
            {
              title: t('overview.cpu'),
              icon: 'cpu',
              right: h('span', { className: 'sc-muted' }, `${host.cores || cpu.cores || 0} ${t('overview.cores')}`),
            },
            h('div', { className: 'sc-big' }, Number(cpu.usagePct ?? 0).toFixed(1), h('span', { className: 'sc-unit' }, '%')),
            h(
              'div',
              { className: 'sc-seg', style: { marginTop: 10 }, title: `${Number(cpu.usagePct ?? 0).toFixed(1)}%` },
              h('span', { style: { width: `${clamp(cpu.userPct)}%`, background: 'var(--dsw-alias-brand-primary)' } }),
              h('span', { style: { width: `${clamp(cpu.systemPct)}%`, background: 'var(--dsw-alias-state-warn-primary)' } }),
              h('span', { style: { width: `${clamp(cpu.iowaitPct)}%`, background: 'var(--dsw-alias-label-secondary)' } }),
            ),
            h(
              'div',
              { className: 'sc-legend' },
              h('span', { className: 'item' }, h('span', { className: 'sc-swatch' }), `${t('overview.user')} ${Number(cpu.userPct ?? 0).toFixed(1)}%`),
              h('span', { className: 'item' }, h('span', { className: 'sc-swatch', style: { background: 'var(--dsw-alias-state-warn-primary)' } }), `${t('overview.systemMode')} ${Number(cpu.systemPct ?? 0).toFixed(1)}%`),
              h('span', { className: 'item' }, h('span', { className: 'sc-swatch', style: { background: 'var(--dsw-alias-label-secondary)' } }), `${t('overview.iowait')} ${Number(cpu.iowaitPct ?? 0).toFixed(1)}%`),
            ),
            h('div', { className: 'sc-legend' }, h('span', { className: 'item' }, `${history.length} ${t('overview.samples')}`)),
          ),
          h(
            Card,
            { title: t('overview.memory'), icon: 'memory', right: h('span', { className: 'sc-muted' }, `${((memory.used / Math.max(1, memory.total)) * 100).toFixed(0)}%`) },
            h(
              'div',
              { className: 'sc-big' },
              formatBytes(memory.used),
              h('span', { className: 'sc-unit' }, `/ ${formatBytes(memory.total)}`),
            ),
            h('div', { style: { marginTop: 10 } }, h(Bar, { value: memPct, tone: memPct >= 90 ? 'error' : memPct >= 75 ? 'warn' : 'success' })),
            h(
              'div',
              { style: { marginTop: 14 } },
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('overview.available')), h('span', { className: 'sc-row-value' }, formatBytes(memory.available))),
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('overview.cache')), h('span', { className: 'sc-row-value' }, formatBytes(memory.cached))),
              h(
                'div',
                { className: 'sc-row' },
                h('span', { className: 'sc-row-label' }, t('overview.swap')),
                h('span', { className: 'sc-row-value' }, memory.swapTotal > 0 ? `${formatBytes(memory.swapUsed)} / ${formatBytes(memory.swapTotal)}` : t('common.none')),
              ),
            ),
            memory.swapTotal > 0
              ? h('div', { style: { marginTop: 10 } }, h(Bar, { value: swapPct, tone: swapPct >= 70 ? 'warn' : '' }))
              : null,
          ),
          h(
            Card,
            {
              title: t('overview.disk'),
              icon: 'disk',
              right: h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { className: 'sc-muted' }, `${data.disks.length} ${t('overview.mounts')}`),
                data.disks.length > 4
                  ? h('button', { className: 'sc-btn ghost', style: { fontSize: 11, padding: '2px 6px' }, onClick: () => setShowAllDisks((value) => !value) }, showAllDisks ? t('common.collapse') : t('common.showAll'))
                  : null,
              ),
            },
            data.disks.length === 0
              ? h('div', { className: 'sc-muted' }, t('overview.noData'))
              : h('div', { className: `sc-scroll-list${showAllDisks ? ' is-expanded' : ''}` },
                  data.disks.map((disk) =>
                    h(
                      'div',
                      { className: 'sc-disk', key: `${disk.filesystem}:${disk.mount}` },
                      h(
                        'div',
                        { className: 'sc-disk-top' },
                        h('span', { className: 'sc-disk-mount', title: disk.mount }, disk.mount),
                        h('span', { className: 'sc-row-value' }, `${Number(disk.usagePct ?? disk.usePct ?? 0).toFixed(0)}%`),
                      ),
                      h(Bar, { value: disk.usagePct ?? disk.usePct, tone: (disk.usagePct ?? 0) >= 90 ? 'error' : (disk.usagePct ?? 0) >= 80 ? 'warn' : 'success' }),
                      h('div', { className: 'sc-disk-meta' }, `${formatBytes(disk.used)} / ${formatBytes(disk.total)} · ${disk.filesystem}`),
                    ),
                  ),
                ),
          ),
          h(
            Card,
            {
              title: t('overview.network'),
              icon: 'network',
              right: h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                h('span', { className: 'sc-muted' }, `${data.network.interfaces.length} ${t('overview.nics')}`),
                data.network.interfaces.length > 3
                  ? h('button', { className: 'sc-btn ghost', style: { fontSize: 11, padding: '2px 6px' }, onClick: () => setShowAllNics((value) => !value) }, showAllNics ? t('common.collapse') : t('common.showAll'))
                  : null,
              ),
            },
            h(
              'div',
              { style: { display: 'flex', gap: 24 } },
              h('div', null, h('div', { className: 'sc-muted' }, t('overview.rx')), h('div', { className: 'sc-big', style: { fontSize: 22 } }, formatRate(data.network.rxRate))),
              h('div', null, h('div', { className: 'sc-muted' }, t('overview.tx')), h('div', { className: 'sc-big', style: { fontSize: 22 } }, formatRate(data.network.txRate))),
            ),
            h(
              'div',
              { className: `sc-scroll-list${showAllNics ? ' is-expanded' : ''}`, style: { marginTop: 14 } },
              data.network.interfaces.map((item) =>
                h(
                  'div',
                  { className: 'sc-row', key: item.name },
                  h('span', { className: 'sc-row-label sc-mono' }, item.name),
                  h('span', { className: 'sc-row-value' }, `↓ ${formatRate(item.rxRate)}  ↑ ${formatRate(item.txRate)}`),
                ),
              ),
            ),
          ),
        ),
        h(
          Card,
          {
            title: t('overview.cpuTrend'),
            icon: 'activity',
            right: h('span', { className: 'sc-muted' }, history.length > 1 ? `${formatTimeShort(history[history.length - 1].time)} · ${t('overview.autoSample')}` : t('overview.collecting')),
          },
          h(TimeSeriesChart, {
            samples: history,
            height: 210,
            unit: '%',
            maxValue: 100,
            ariaLabel: `${host.hostname || server.name} CPU`,
          }),
        ),
        h(
          'div',
          { className: 'sc-grid-3' },
          h(
            Card,
            { title: t('overview.processes'), icon: 'activity', right: h('span', { className: 'sc-muted' }, `${data.processes.length} ${t('overview.procs')}`) },
            h(
              'div',
              { className: 'sc-table-wrap sc-scroll-table', style: { border: 0, borderRadius: 0 } },
              h(
                'table',
                { className: 'sc-table' },
                h('thead', null, h('tr', null, h('th', null, t('overview.pid')), h('th', null, t('overview.process')), h('th', { style: { textAlign: 'right' } }, t('overview.cpuShort')), h('th', { style: { textAlign: 'right' } }, t('overview.memShort')))),
                h(
                  'tbody',
                  null,
                  data.processes.map((process) =>
                    h(
                      'tr',
                      { key: process.pid },
                      h('td', { className: 'sc-mono' }, process.pid),
                      h('td', null, h('span', { className: 'sc-truncate', style: { display: 'inline-block', maxWidth: 260 }, title: process.command }, process.command)),
                      h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, `${Number(process.cpuPct).toFixed(1)}%`),
                      h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, `${Number(process.memPct).toFixed(1)}%`),
                    ),
                  ),
                ),
              ),
            ),
          ),
          h(
            Card,
            { title: t('overview.system'), icon: 'info' },
            h(
              'div',
              null,
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('overview.host')), h('span', { className: 'sc-row-value sc-mono' }, host.hostname || '—')),
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('overview.kernel')), h('span', { className: 'sc-row-value sc-mono' }, host.kernel || '—')),
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('overview.arch')), h('span', { className: 'sc-row-value sc-mono' }, host.arch || '—')),
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('overview.uptimeShort')), h('span', { className: 'sc-row-value' }, formatDuration(host.uptimeSec, t))),
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('overview.loadShort')), h('span', { className: 'sc-row-value' }, loadAvg.length ? loadAvg.map((value) => Number(value).toFixed(2)).join(' / ') : '—')),
              h('div', { className: 'sc-row' }, h('span', { className: 'sc-row-label' }, t('common.updated')), h('span', { className: 'sc-row-value' }, formatClock(data.collectedAt))),
            ),
          ),
        ),
      )
    }

    function formatAge(value, t) {
      const time = typeof value === 'number' ? value : Date.parse(value)
      if (!Number.isFinite(time)) return '—'
      const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000))
      if (seconds < 3600) return `${Math.floor(seconds / 60)}${t('unit.minute')}`
      if (seconds < 86400) return `${Math.floor(seconds / 3600)}${t('unit.hour')}`
      return `${Math.floor(seconds / 86400)}${t('unit.day')}`
    }

    function KubePodModal({ t, server, pod, onClose }) {
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const load = useCallback(async () => {
        setState((current) => ({ ...current, loading: true, error: null }))
        try {
          const data = await api(`kube-pod-logs?id=${encodeURIComponent(server.id)}&namespace=${encodeURIComponent(pod.namespace)}&name=${encodeURIComponent(pod.name)}&lines=300`)
          setState({ loading: false, data, error: null })
        } catch (error) {
          setState((current) => ({ ...current, loading: false, error: error.message }))
        }
      }, [server.id, pod.namespace, pod.name])
      useEffect(() => { load() }, [load])
      return h(Modal, {
        title: `${pod.namespace} / ${pod.name}`,
        onClose,
        closeLabel: t('common.close'),
        wide: true,
        footer: h('div', { style: { display: 'flex', gap: 8, justifyContent: 'flex-end', width: '100%' } },
          h('button', { className: 'sc-btn', onClick: onClose }, t('common.close')),
        ),
      },
        h('div', { className: 'sc-detail-grid' },
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('k8s.namespace')), h('div', { className: 'v' }, pod.namespace)),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('k8s.node')), h('div', { className: 'v' }, pod.node || '—')),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('k8s.status')), h('div', { className: 'v' }, pod.phase)),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('k8s.readyLabel')), h('div', { className: 'v' }, pod.ready)),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('k8s.restarts')), h('div', { className: 'v' }, String(pod.restarts))),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('k8s.age')), h('div', { className: 'v' }, formatAge(pod.createdAt, t))),
        ),
        h('div', { className: 'sc-card-title', style: { marginTop: 4 } }, h(Icon, { name: 'logs', size: 14 }), t('k8s.podLogs')),
        state.error
          ? h('div', { style: { marginTop: 8 } }, h(ErrorBox, { message: state.error, onRetry: load, retryLabel: t('common.retry') }))
          : state.loading
            ? h('div', { className: 'sc-skeleton', style: { height: 220, marginTop: 8 } })
            : h('pre', { className: 'sc-kube-logs' }, (state.data?.lines ?? []).join('\n') || t('k8s.noLogs')),
      )
    }

    function KubernetesTab({ t, server, tick }) {
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const [selectedNamespace, setSelectedNamespace] = useState('')
      const [podDetail, setPodDetail] = useState(null)
      const aliveRef = useRef(true)
      const lastTick = useRef(tick)

      const load = useCallback(async () => {
        try {
          const data = await api(`kubernetes?id=${encodeURIComponent(server.id)}`)
          if (!aliveRef.current) return
          setState({ loading: false, data, error: null })
        } catch (error) {
          if (aliveRef.current) setState((current) => ({ ...current, loading: false, error: error.message }))
        }
      }, [server.id])

      useEffect(() => {
        aliveRef.current = true
        load()
        const timer = setInterval(load, 30000)
        return () => {
          aliveRef.current = false
          clearInterval(timer)
        }
      }, [load])

      useEffect(() => {
        if (tick !== lastTick.current) {
          lastTick.current = tick
          load()
        }
      }, [tick, load])

      if (state.loading && !state.data) {
        return h('div', { className: 'sc-inner' },
          h('div', { className: 'sc-skeleton', style: { height: 84 } }),
          h('div', { className: 'sc-skeleton', style: { height: 290 } }),
          h('div', { className: 'sc-skeleton', style: { height: 290 } }),
        )
      }
      const data = state.data
      if (!data || data.available === false) {
        return h('div', { className: 'sc-inner' },
          state.error ? h(ErrorBox, { message: state.error, onRetry: load, retryLabel: t('common.retry') }) : null,
          h(Empty, {
            icon: 'server',
            title: t('k8s.unavailable'),
            hint: data?.message || t('k8s.unavailableHint'),
            action: h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.retry')),
          }),
        )
      }
      const summary = data.summary
      if (selectedNamespace) {
        const namespaceInfo = (data.namespaces ?? []).find((item) => item.name === selectedNamespace)
        const namespacePods = (data.pods ?? []).filter((pod) => pod.namespace === selectedNamespace)
        const shownPods = namespacePods.slice(0, 400)
        return h(React.Fragment, null,
          h('div', { className: 'sc-inner' },
            state.error ? h(ErrorBox, { message: `${t('k8s.loadFailed')}: ${state.error}`, onRetry: load, retryLabel: t('common.retry') }) : null,
            h('div', { className: 'sc-k8s-page-head' },
              h('button', { className: 'sc-btn', onClick: () => setSelectedNamespace('') }, h(Icon, { name: 'collapse', size: 14 }), t('k8s.backToNamespaces')),
              h('div', { style: { minWidth: 0 } },
                h('div', { className: 'sc-hero-host' }, selectedNamespace),
                h('div', { className: 'sc-hero-os' }, `${namespacePods.length} ${t('k8s.pods')}${namespaceInfo ? ` · ${namespaceInfo.pods.running} ${t('k8s.running')} · ${namespaceInfo.status}` : ''}`),
              ),
              h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.refresh')),
            ),
            h(Card, {
              title: t('k8s.pods'),
              icon: 'activity',
              right: h('span', { className: 'sc-muted' }, `${shownPods.length} / ${namespacePods.length}`),
            },
              h('div', { className: 'sc-table-wrap', style: { border: 0 } },
                h('table', { className: 'sc-table' },
                  h('thead', null, h('tr', null,
                    h('th', null, t('k8s.pod')),
                    h('th', null, t('k8s.status')),
                    h('th', null, t('k8s.node')),
                    h('th', null, t('k8s.readyLabel')),
                    h('th', { style: { textAlign: 'right' } }, t('k8s.restarts')),
                    h('th', { style: { textAlign: 'right' } }, t('k8s.age')),
                    h('th', { style: { width: 100 } }, t('k8s.actions')),
                  )),
                  h('tbody', null, shownPods.map((pod) =>
                    h('tr', { key: pod.name },
                      h('td', { className: 'sc-mono', title: pod.name }, h('button', { className: 'sc-link', onClick: () => setPodDetail(pod) }, pod.name)),
                      h('td', null, h(Pill, { tone: pod.phase === 'Running' ? 'success' : pod.phase === 'Failed' ? 'error' : pod.phase === 'Pending' ? 'warn' : 'idle' }, pod.phase)),
                      h('td', { className: 'sc-mono' }, pod.node || '—'),
                      h('td', { className: 'sc-mono' }, pod.ready),
                      h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, pod.restarts),
                      h('td', { className: 'sc-muted', style: { textAlign: 'right' } }, formatAge(pod.createdAt, t)),
                      h('td', null, h('button', { className: 'sc-btn', onClick: () => setPodDetail(pod) }, t('k8s.details'))),
                    ),
                  )),
                ),
              ),
              namespacePods.length > shownPods.length ? h('div', { className: 'sc-hint', style: { marginTop: 8 } }, `+${namespacePods.length - shownPods.length}`) : null,
            ),
            h('div', { className: 'sc-hint' }, `${t('common.updated')} ${formatClock(data.collectedAt)}`),
          ),
          podDetail ? h(KubePodModal, { t, server, pod: podDetail, onClose: () => setPodDetail(null) }) : null,
        )
      }
      return h('div', { className: 'sc-inner' },
        state.error ? h(ErrorBox, { message: `${t('k8s.loadFailed')}: ${state.error}`, onRetry: load, retryLabel: t('common.retry') }) : null,
        h(
          'div',
          { className: 'sc-hero' },
          h('div', { className: 'sc-hero-main' },
            h('div', { className: 'sc-hero-icon' }, h(Icon, { name: 'server', size: 20 })),
            h('div', null,
              h('div', { className: 'sc-hero-host' }, t('k8s.cluster')),
              h('div', { className: 'sc-hero-os' }, [data.context, `${summary.nodes} ${t('k8s.nodes')}`, `${summary.namespaces} ${t('k8s.namespaces')}`].filter(Boolean).join(' · ')),
            ),
          ),
          h(Pill, { tone: summary.readyNodes === summary.nodes ? 'success' : 'warn' }, `${summary.readyNodes}/${summary.nodes} ${t('k8s.ready')}`),
        ),
        h(
          'div',
          { className: 'sc-statgrid', style: { marginTop: 0 } },
          h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('k8s.nodes')), h('div', { className: 'v' }, `${summary.readyNodes} / ${summary.nodes}`)),
          h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('k8s.namespaces')), h('div', { className: 'v' }, formatNumber(summary.namespaces))),
          h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('k8s.pods')), h('div', { className: 'v' }, `${summary.runningPods} / ${summary.pods}`)),
          h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('k8s.failedPods')), h('div', { className: 'v', style: { color: summary.failedPods > 0 ? 'var(--dsw-alias-state-error-primary)' : undefined } }, formatNumber(summary.failedPods))),
        ),
        h(Card, { title: t('k8s.nodes'), icon: 'server', right: h('span', { className: 'sc-muted' }, data.metricsAvailable ? t('k8s.metricsOn') : t('k8s.metricsOff')) },
          h('div', { className: 'sc-table-wrap', style: { border: 0 } },
            h('table', { className: 'sc-table' },
              h('thead', null, h('tr', null,
                h('th', null, t('k8s.node')),
                h('th', null, t('k8s.status')),
                h('th', null, t('k8s.roles')),
                h('th', null, t('k8s.version')),
                h('th', null, t('k8s.ip')),
                h('th', { style: { textAlign: 'right' } }, t('k8s.podCount')),
                h('th', { style: { width: 150 } }, 'CPU'),
                h('th', { style: { width: 150 } }, t('overview.memory')),
              )),
              h('tbody', null, (data.nodes ?? []).map((node) =>
                h('tr', { key: node.name },
                  h('td', null, h('strong', null, node.name)),
                  h('td', null, h(Pill, { tone: node.ready ? 'success' : 'error' }, node.status)),
                  h('td', null, (node.roles ?? []).join(', ')),
                  h('td', { className: 'sc-mono' }, node.version || '—'),
                  h('td', { className: 'sc-mono' }, node.internalIp || '—'),
                  h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, node.pods ?? 0),
                  h('td', null, h('div', { className: 'sc-mini-metric' }, h('span', null, node.cpuUsagePct === null ? '—' : `${node.cpuUsagePct}%`), h(Bar, { value: node.cpuUsagePct ?? 0, tone: (node.cpuUsagePct ?? 0) >= 85 ? 'warn' : 'success' }))),
                  h('td', null, h('div', { className: 'sc-mini-metric' }, h('span', null, node.memoryUsagePct === null ? '—' : `${node.memoryUsagePct}%`), h(Bar, { value: node.memoryUsagePct ?? 0, tone: (node.memoryUsagePct ?? 0) >= 85 ? 'warn' : 'success' }))),
                ),
              )),
            ),
          ),
        ),
        h(Card, { title: t('k8s.namespaces'), icon: 'logs', right: h('span', { className: 'sc-muted' }, `${summary.namespaces}`) },
          h('div', { className: 'sc-table-wrap', style: { border: 0 } },
            h('table', { className: 'sc-table' },
              h('thead', null, h('tr', null,
                h('th', null, t('k8s.namespace')),
                h('th', null, t('k8s.status')),
                h('th', { style: { textAlign: 'right' } }, t('k8s.pods')),
                h('th', { style: { textAlign: 'right' } }, t('k8s.running')),
                h('th', { style: { textAlign: 'right' } }, t('k8s.pending')),
                h('th', { style: { textAlign: 'right' } }, t('k8s.failedPods')),
                h('th', { style: { textAlign: 'right' } }, t('k8s.age')),
                h('th', { style: { width: 110 } }, t('k8s.actions')),
              )),
              h('tbody', null, (data.namespaces ?? []).map((item) =>
                h('tr', { key: item.name, className: 'is-click', onClick: () => setSelectedNamespace(item.name) },
                  h('td', null, h('button', { className: 'sc-link', onClick: (event) => { event.stopPropagation(); setSelectedNamespace(item.name) } }, item.name)),
                  h('td', null, h(Pill, { tone: item.status === 'Active' ? 'success' : 'idle' }, item.status)),
                  h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, item.pods.total),
                  h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, item.pods.running),
                  h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, item.pods.pending),
                  h('td', { className: 'sc-mono', style: { textAlign: 'right', color: item.pods.failed > 0 ? 'var(--dsw-alias-state-error-primary)' : undefined } }, item.pods.failed),
                  h('td', { className: 'sc-muted', style: { textAlign: 'right' } }, formatAge(item.createdAt, t)),
                  h('td', null, h('button', { className: 'sc-btn', onClick: (event) => { event.stopPropagation(); setSelectedNamespace(item.name) } }, t('k8s.viewPods'))),
                ),
              )),
            ),
          ),
        ),
        h('div', { className: 'sc-hint' }, `${t('common.updated')} ${formatClock(data.collectedAt)}`),
      )
    }

    function DockerStatePill({ t, container }) {
      const state = container.state
      if (state === 'running') return h(Pill, { tone: 'success' }, t('docker.running'))
      if (state === 'paused') return h(Pill, { tone: 'warn' }, t('docker.paused'))
      if (state === 'restarting') return h(Pill, { tone: 'warn' }, state)
      if (state === 'dead') return h(Pill, { tone: 'error' }, state)
      if (state === 'exited') return h(Pill, { tone: 'idle' }, t('docker.stopped'))
      return h(Pill, { tone: 'idle' }, state || '—')
    }

    function dockerMemoryText(container) {
      if (container.memUsed === null || container.memUsed === undefined) return '—'
      const used = formatBytes(container.memUsed)
      return container.memLimit ? `${used} / ${formatBytes(container.memLimit)}` : used
    }

    function DockerContainerModal({ t, server, container, onClose }) {
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const load = useCallback(async () => {
        setState((current) => ({ ...current, loading: true, error: null }))
        try {
          const data = await api(`docker-logs?id=${encodeURIComponent(server.id)}&container=${encodeURIComponent(container.name)}&lines=300`)
          setState({ loading: false, data, error: null })
        } catch (error) {
          setState((current) => ({ ...current, loading: false, error: error.message }))
        }
      }, [server.id, container.name])
      useEffect(() => { load() }, [load])
      return h(Modal, {
        title: container.name,
        onClose,
        closeLabel: t('common.close'),
        wide: true,
        footer: h('div', { style: { display: 'flex', gap: 8, justifyContent: 'flex-end', width: '100%' } },
          h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.refresh')),
          h('button', { className: 'sc-btn', onClick: onClose }, t('common.close')),
        ),
      },
        h('div', { className: 'sc-detail-grid' },
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.state')), h('div', { className: 'v' }, container.status || container.state)),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.image')), h('div', { className: 'v sc-mono' }, container.image || '—')),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.id')), h('div', { className: 'v sc-mono' }, container.id)),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.cpu')), h('div', { className: 'v' }, container.cpuPct === null || container.cpuPct === undefined ? '—' : `${container.cpuPct}%`)),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.memory')), h('div', { className: 'v' }, dockerMemoryText(container))),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.ports')), h('div', { className: 'v sc-mono' }, container.ports || '—')),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.net')), h('div', { className: 'v' }, `↓ ${formatBytes(container.netRx ?? 0)} · ↑ ${formatBytes(container.netTx ?? 0)}`)),
          h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('docker.createdAt')), h('div', { className: 'v' }, container.createdAt || '—')),
        ),
        h('div', { className: 'sc-card-title', style: { marginTop: 4 } }, h(Icon, { name: 'logs', size: 14 }), t('docker.logs')),
        state.error
          ? h('div', { style: { marginTop: 8 } }, h(ErrorBox, { message: state.error, onRetry: load, retryLabel: t('common.retry') }))
          : state.loading
            ? h('div', { className: 'sc-skeleton', style: { height: 220, marginTop: 8 } })
            : h('pre', { className: 'sc-kube-logs' }, (state.data?.lines ?? []).join('\n') || t('docker.noLogs')),
      )
    }

    function DockerTab({ t, server, tick }) {
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const [usage, setUsage] = useState({ loading: false, data: null, error: null })
      const [disk, setDisk] = useState({ loading: false, data: null, error: null })
      const [query, setQuery] = useState('')
      const [logsTarget, setLogsTarget] = useState(null)
      const aliveRef = useRef(true)
      const lastTick = useRef(tick)
      const inventoryRef = useRef(false)
      const usageRef = useRef(false)
      const diskRef = useRef(false)
      const lastUsageAt = useRef(0)

      const loadDisk = useCallback(async () => {
        if (diskRef.current) return
        diskRef.current = true
        setDisk((current) => ({ ...current, loading: true }))
        try {
          const data = await api(`docker-disk?id=${encodeURIComponent(server.id)}`)
          if (!aliveRef.current) return
          setDisk({ loading: false, data, error: null })
        } catch (error) {
          if (aliveRef.current) setDisk({ loading: false, data: null, error: error.message })
        } finally {
          diskRef.current = false
        }
      }, [server.id])

      const loadUsage = useCallback(async () => {
        if (usageRef.current) return
        usageRef.current = true
        lastUsageAt.current = Date.now()
        setUsage((current) => ({ ...current, loading: true }))
        try {
          const data = await api(`docker-usage?id=${encodeURIComponent(server.id)}`)
          if (!aliveRef.current) return
          setUsage({ loading: false, data, error: null })
        } catch (error) {
          if (aliveRef.current) setUsage({ loading: false, data: null, error: error.message })
        } finally {
          usageRef.current = false
        }
      }, [server.id])

      const load = useCallback(async () => {
        if (inventoryRef.current) return
        inventoryRef.current = true
        try {
          const data = await api(`docker?id=${encodeURIComponent(server.id)}`)
          if (!aliveRef.current) return
          setState({ loading: false, data, error: null })
          // The list is already on screen; CPU/memory arrive with the slower usage pass.
          if (data?.available) loadUsage()
        } catch (error) {
          if (aliveRef.current) setState((current) => ({ ...current, loading: false, error: error.message }))
        } finally {
          inventoryRef.current = false
        }
      }, [server.id, loadUsage])

      useEffect(() => {
        aliveRef.current = true
        load()
        const timer = setInterval(load, 30000)
        return () => {
          aliveRef.current = false
          clearInterval(timer)
        }
      }, [load])

      useEffect(() => {
        if (tick !== lastTick.current) {
          lastTick.current = tick
          load()
          // `docker stats` is expensive on large hosts; refresh it at most once a minute.
          if (Date.now() - lastUsageAt.current > 60000) loadUsage()
        }
      }, [tick, load, loadUsage])

      const usageById = useMemo(() => new Map((usage.data?.containers ?? []).map((item) => [item.id, item])), [usage.data])
      const containers = useMemo(
        () => (state.data?.containers ?? []).map((item) => ({ ...item, ...(usageById.get(item.id) ?? {}) })),
        [state.data, usageById],
      )
      const filtered = useMemo(() => {
        const value = query.trim().toLowerCase()
        if (!value) return containers
        return containers.filter((item) => item.name.toLowerCase().includes(value) || item.image.toLowerCase().includes(value))
      }, [containers, query])

      if (state.loading && !state.data) {
        return h('div', { className: 'sc-inner' },
          h('div', { className: 'sc-hint' }, t('common.loading')),
          h('div', { className: 'sc-skeleton', style: { height: 84 } }),
          h('div', { className: 'sc-skeleton', style: { height: 320 } }),
        )
      }
      const data = state.data
      if (!data || data.available === false) {
        return h('div', { className: 'sc-inner' },
          state.error ? h(ErrorBox, { message: state.error, onRetry: load, retryLabel: t('common.retry') }) : null,
          h(Empty, {
            icon: 'docker',
            title: t('docker.unavailable'),
            hint: data?.message || t('docker.unavailableHint'),
            action: h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.retry')),
          }),
        )
      }
      const summary = data.summary ?? {}
      const daemon = data.daemon ?? {}
      const usageReady = Boolean(usage.data)
      const usageCpu = usageReady ? containers.reduce((sum, item) => sum + (item.cpuPct ?? 0), 0) : null
      const usagePids = usageReady ? containers.reduce((sum, item) => sum + (item.pids ?? 0), 0) : null
      const usageState = usage.loading ? t('docker.usageLoading') : usage.error ? t('docker.usageFailed') : ''
      return h(React.Fragment, null,
        h('div', { className: 'sc-inner' },
          state.error ? h(ErrorBox, { message: `${t('docker.loadFailed')}: ${state.error}`, onRetry: load, retryLabel: t('common.retry') }) : null,
          h(
            'div',
            { className: 'sc-hero' },
            h('div', { className: 'sc-hero-main' },
              h('div', { className: 'sc-hero-icon' }, h(Icon, { name: 'docker', size: 20 })),
              h('div', null,
                h('div', { className: 'sc-hero-host' }, t('docker.engine')),
                h('div', { className: 'sc-hero-os' }, [
                  data.version ? `v${data.version}` : '',
                  daemon.os,
                  daemon.driver ? `${t('docker.driver')} ${daemon.driver}` : '',
                ].filter(Boolean).join(' · ') || '—'),
              ),
            ),
            h(Pill, { tone: (summary.running ?? 0) > 0 ? 'success' : 'idle' }, `${summary.running ?? 0}/${summary.total ?? 0} ${t('docker.running')}`),
          ),
          h(
            'div',
            { className: 'sc-statgrid', style: { marginTop: 0 } },
            h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('docker.running')), h('div', { className: 'v' }, `${summary.running ?? 0} / ${summary.total ?? 0}`)),
            h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('docker.stopped')), h('div', { className: 'v' }, formatNumber(summary.stopped ?? 0))),
            h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('docker.images')), h('div', { className: 'v' }, summary.images === null || summary.images === undefined ? '—' : formatNumber(summary.images))),
            h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('docker.summaryCpu')), h('div', { className: 'v' }, usageCpu === null ? (usage.loading ? '…' : '—') : `${usageCpu.toFixed(2)}%`)),
          ),
          h(
            'div',
            { className: 'sc-toolbar' },
            h('div', { style: { display: 'flex', gap: 8, alignItems: 'center' } },
              h(Pill, { tone: 'success' }, `${t('docker.running')} ${summary.running ?? 0}`),
              (summary.paused ?? 0) > 0 ? h(Pill, { tone: 'warn' }, `${t('docker.paused')} ${summary.paused}`) : null,
              h(Pill, { tone: 'idle' }, `${t('docker.stopped')} ${summary.stopped ?? 0}`),
              usagePids ? h(Pill, { tone: 'idle' }, `${t('docker.summaryPids')} ${usagePids}`) : null,
            ),
            h('div', { className: 'sc-spacer' }),
            h(
              'div',
              { style: { position: 'relative', minWidth: 220, flex: 1 } },
              h('input', {
                className: 'sc-input',
                style: { paddingLeft: 30 },
                placeholder: t('docker.searchPlaceholder'),
                'aria-label': t('docker.searchPlaceholder'),
                value: query,
                onChange: (event) => setQuery(event.target.value),
              }),
              h('span', { style: { position: 'absolute', left: 10, top: 10, color: 'var(--dsw-alias-label-secondary)', pointerEvents: 'none' } }, h(Icon, { name: 'search', size: 14 })),
            ),
            h('button', { className: 'sc-btn', onClick: () => { loadUsage(); load() } }, h(Icon, { name: 'refresh', size: 14 }), t('common.refresh')),
          ),
          h(Card, {
            title: t('docker.containers'),
            icon: 'docker',
            right: h('span', { className: 'sc-muted' }, `${filtered.length} / ${containers.length}`),
          },
            h('div', { className: 'sc-table-wrap', style: { border: 0, maxHeight: 'calc(100vh - 400px)' } },
              h('table', { className: 'sc-table' },
                h('thead', null, h('tr', null,
                  h('th', null, t('docker.container')),
                  h('th', null, t('docker.image')),
                  h('th', null, t('docker.state')),
                  h('th', { style: { width: 130 } }, t('docker.cpu')),
                  h('th', { style: { width: 190 } }, t('docker.memory')),
                  h('th', { style: { width: 170 } }, t('docker.net')),
                  h('th', null, t('docker.ports')),
                  h('th', { style: { width: 90 } }, t('k8s.actions')),
                )),
                h('tbody', null,
                  filtered.length === 0
                    ? h('tr', null, h('td', { colSpan: 8 }, h(Empty, { icon: query.trim() ? 'search' : 'docker', title: query.trim() ? t('docker.noMatch') : t('docker.empty') })))
                    : filtered.map((container) =>
                        h('tr', { key: container.id, className: 'is-click', onClick: () => setLogsTarget(container) },
                          h('td', null, h('button', { className: 'sc-link', onClick: (event) => { event.stopPropagation(); setLogsTarget(container) } }, container.name)),
                          h('td', null, h('div', { className: 'sc-truncate', style: { maxWidth: 260 }, title: container.image }, container.image || '—')),
                          h('td', null, h(DockerStatePill, { t, container })),
                          h('td', null, h('div', { className: 'sc-mini-metric' },
                            h('span', null, container.cpuPct === null || container.cpuPct === undefined ? (usage.loading ? '…' : '—') : `${Number(container.cpuPct).toFixed(2)}%`),
                            h(Bar, { value: container.cpuPct ?? 0, tone: (container.cpuPct ?? 0) >= 80 ? 'warn' : 'success' }),
                          )),
                          h('td', null, h('div', { className: 'sc-mini-metric' },
                            h('span', { style: { fontSize: 11 } }, dockerMemoryText(container)),
                            h(Bar, { value: container.memPct ?? 0, tone: (container.memPct ?? 0) >= 85 ? 'warn' : 'success' }),
                          )),
                          h('td', { className: 'sc-muted sc-mono', style: { fontSize: 11 } }, container.netRx === null || container.netRx === undefined ? (usage.loading ? '…' : '—') : `↓ ${formatBytes(container.netRx)} ↑ ${formatBytes(container.netTx)}`),
                          h('td', { className: 'sc-mono', style: { fontSize: 11 } }, h('div', { className: 'sc-truncate', style: { maxWidth: 220 }, title: container.ports }, container.ports || '—')),
                          h('td', null, h('button', { className: 'sc-btn ghost', onClick: (event) => { event.stopPropagation(); setLogsTarget(container) } }, t('common.viewLogs'))),
                        ),
                      ),
                ),
              ),
            ),
          ),
          disk.data?.diskUsage?.length
            ? h(Card, { title: t('docker.disk'), icon: 'disk', style: { marginTop: 14 } },
                h('div', { className: 'sc-table-wrap', style: { border: 0 } },
                  h('table', { className: 'sc-table' },
                    h('thead', null, h('tr', null,
                      h('th', null, t('docker.diskType')),
                      h('th', { style: { textAlign: 'right' } }, t('docker.diskCount')),
                      h('th', { style: { textAlign: 'right' } }, t('docker.diskSize')),
                      h('th', { style: { textAlign: 'right' } }, t('docker.diskReclaimable')),
                    )),
                    h('tbody', null, disk.data.diskUsage.map((row) =>
                      h('tr', { key: row.type },
                        h('td', null, row.type),
                        h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, row.count === null ? '—' : row.count),
                        h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, row.size || '—'),
                        h('td', { className: 'sc-muted sc-mono', style: { textAlign: 'right' } }, row.reclaimable || '—'),
                      ),
                    )),
                  ),
                ),
              )
            : h(Card, { title: t('docker.disk'), icon: 'disk', style: { marginTop: 14 } },
                h('div', { className: 'sc-hint', style: { padding: 0 } }, disk.error ? `${t('docker.loadFailed')}: ${disk.error}` : t('docker.diskHint')),
                h('button', { className: 'sc-btn', style: { marginTop: 8 }, disabled: disk.loading, onClick: loadDisk },
                  h(Icon, { name: disk.loading ? 'refresh' : 'disk', size: 14 }),
                  disk.loading ? t('common.loading') : t('docker.loadDisk'),
                ),
              ),
          h('div', { className: 'sc-hint' }, `${t('common.updated')} ${formatClock(data.collectedAt)}${usageState ? ` · ${usageState}` : ''}`),
        ),
        logsTarget ? h(DockerContainerModal, { t, server, container: logsTarget, onClose: () => setLogsTarget(null) }) : null,
      )
    }

    function stripAnsi(text) {
      return String(text ?? '')
        .replace(/\u001b\][^\u0007\u001b]*(?:\u0007|\u001b\\)/g, '')
        .replace(/\u001b\[[0-9;?]*[ -/]*[@-~]/g, '')
        .replace(/\u001b[@-_]/g, '')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    }

    const EMPTY_SCREEN = { lines: [''], row: 0, col: 0, pending: '' }

    /**
     * Parses one escape sequence starting at `index`. Returns null when the
     * buffer ends in the middle of a sequence, so the caller can keep it for the
     * next chunk.
     */
    function parseTerminalEscape(buffer, index) {
      const kind = buffer[index + 1]
      if (kind === undefined) return null
      if (kind === ']') {
        let cursor = index + 2
        while (cursor < buffer.length) {
          if (buffer[cursor] === '\u0007') return { next: cursor + 1, kind: 'skip', params: '' }
          if (buffer[cursor] === '\u001b' && buffer[cursor + 1] === '\\') return { next: cursor + 2, kind: 'skip', params: '' }
          cursor += 1
        }
        return null
      }
      if (kind === '[') {
        let cursor = index + 2
        let params = ''
        while (cursor < buffer.length && /[0-9;?]/.test(buffer[cursor])) {
          params += buffer[cursor]
          cursor += 1
        }
        if (cursor >= buffer.length) return null
        const final = buffer[cursor]
        if (!/[@-~]/.test(final)) return { next: cursor + 1, kind: 'skip', params }
        return { next: cursor + 1, kind: final, params }
      }
      return { next: index + 2, kind: 'skip', params: '' }
    }

    function escapeCount(params, fallback) {
      const value = Number.parseInt(params, 10)
      return Number.isFinite(value) && value > 0 ? value : fallback
    }

    /**
     * Applies raw PTY output to a screen model: `\r` returns to column 0, `\b`
     * steps back, `\t` moves to the next tab stop, and the CSI sequences shells
     * use while editing (erase line, cursor moves) are honoured instead of
     * dropped. Writing over a column replaces the character, which is what makes
     * readline's erase echo actually delete.
     */
    function feedTerminal(state, chunk) {
      const screen = state ?? EMPTY_SCREEN
      if (!chunk) return screen
      const buffer = (screen.pending ?? '') + chunk
      let lines = screen.lines.slice()
      let row = screen.row
      let col = screen.col
      let line = lines[row] ?? ''

      const commit = () => {
        lines[row] = line
      }

      let index = 0
      while (index < buffer.length) {
        const char = buffer[index]

        if (char === '\u001b') {
          const escape = parseTerminalEscape(buffer, index)
          if (!escape) {
            commit()
            return { lines, row, col, pending: buffer.slice(index) }
          }
          commit()
          const params = escape.params
          if (escape.kind === 'K') {
            const mode = params === '' || params === '0' ? 0 : Number.parseInt(params, 10)
            if (mode === 1) line = `${' '.repeat(Math.min(col, line.length))}${line.slice(col)}`
            else if (mode === 2) line = ''
            else line = line.slice(0, col)
          } else if (escape.kind === 'J') {
            const mode = params === '' ? 0 : Number.parseInt(params, 10)
            if (mode === 2 || mode === 3) {
              lines = ['']
              row = 0
              col = 0
              line = ''
            } else if (mode === 0) {
              line = line.slice(0, col)
              lines = lines.slice(0, row + 1)
            } else if (mode === 1) {
              line = `${' '.repeat(Math.min(col, line.length))}${line.slice(col)}`
              lines = lines.map((value, position) => (position < row ? '' : value))
            }
          } else if (escape.kind === 'P') {
            const count = escapeCount(params, 1)
            line = `${line.slice(0, col)}${line.slice(col + count)}`
          } else if (escape.kind === 'X') {
            const count = escapeCount(params, 1)
            line = `${line.slice(0, col)}${' '.repeat(count)}${line.slice(col + count)}`
          } else if (escape.kind === '@') {
            const count = escapeCount(params, 1)
            line = `${line.slice(0, col)}${' '.repeat(count)}${line.slice(col)}`
          } else if (escape.kind === 'D') {
            col = Math.max(0, col - escapeCount(params, 1))
          } else if (escape.kind === 'C') {
            col += escapeCount(params, 1)
          } else if (escape.kind === 'G') {
            col = Math.max(0, escapeCount(params, 1) - 1)
          } else if (escape.kind === 'H' || escape.kind === 'f') {
            const parts = params.split(';')
            col = Math.max(0, (Number.parseInt(parts[1] ?? '1', 10) || 1) - 1)
          }
          index = escape.next
          continue
        }

        index += 1

        if (char === '\n') {
          commit()
          row += 1
          if (lines[row] === undefined) lines[row] = ''
          col = 0
          line = lines[row]
          continue
        }
        if (char === '\r') {
          col = 0
          continue
        }
        if (char === '\b') {
          col = Math.max(0, col - 1)
          continue
        }
        if (char === '\t') {
          const target = (Math.floor(col / 8) + 1) * 8
          if (line.length < target) line += ' '.repeat(target - line.length)
          col = target
          continue
        }

        const code = char.codePointAt(0)
        if (code < 32 || code === 127) continue
        if (col < line.length) line = `${line.slice(0, col)}${char}${line.slice(col + 1)}`
        else line = `${line}${' '.repeat(Math.max(0, col - line.length))}${char}`
        col += 1
      }

      commit()
      if (lines.length > 4000) {
        const drop = lines.length - 2000
        lines = lines.slice(drop)
        row = Math.max(0, row - drop)
      }
      return { lines, row, col, pending: '' }
    }

    /**
     * Turns the screen model into the three pieces the panel renders around the
     * caret: everything before it, the character under it, and the rest.
     */
    function screenView(state) {
      const screen = state ?? EMPTY_SCREEN
      const lines = screen.lines.map((line) => String(line ?? '').replace(/\s+$/, ''))
      while (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
      const row = Math.min(Math.max(screen.row, 0), lines.length - 1)
      const current = lines[row] ?? ''
      const col = Math.min(Math.max(screen.col, 0), current.length)
      const head = lines.slice(0, row).join('\n')
      const tailLines = lines.slice(row + 1).join('\n')
      return {
        before: `${head}${head ? '\n' : ''}${current.slice(0, col)}`,
        under: current.slice(col, col + 1) || ' ',
        after: `${current.slice(col + 1)}${tailLines ? `\n${tailLines}` : ''}`,
        text: lines.join('\n'),
      }
    }

    const TERM_MAX = 6

    function TerminalPanel({ t, server }) {
      const [tabs, setTabs] = useState([])
      const [activeKey, setActiveKey] = useState(null)
      const tabsRef = useRef([])
      const closedRef = useRef(new Set())
      const aliveRef = useRef(true)
      const boxRef = useRef(null)
      const seqRef = useRef(0)

      useEffect(() => {
        tabsRef.current = tabs
      }, [tabs])

      const patch = useCallback((key, changes) => {
        setTabs((current) => current.map((tab) => (tab.key === key ? { ...tab, ...(typeof changes === 'function' ? changes(tab) : changes) } : tab)))
      }, [])

      const closeServerSession = useCallback((sessionId) => {
        if (sessionId) void api('terminal-close', { session: sessionId }).catch(() => {})
      }, [])

      const openSession = useCallback(async () => {
        if (tabsRef.current.length >= TERM_MAX) return
        seqRef.current += 1
        const key = `t${seqRef.current}`
        const tab = { key, label: `shell ${seqRef.current}`, sessionId: null, screen: EMPTY_SCREEN, cursor: 0, closed: false, busy: true, error: null }
        setTabs((current) => [...current, tab])
        setActiveKey(key)
        try {
          const data = await api('terminal-open', { id: server.id, cols: 110, rows: 26 })
          if (!aliveRef.current || closedRef.current.has(key)) {
            closeServerSession(data.sessionId)
            return
          }
          patch(key, { sessionId: data.sessionId, busy: false })
        } catch (error) {
          if (!aliveRef.current) return
          patch(key, { busy: false, closed: true, error: error.message })
        }
      }, [server.id, patch, closeServerSession])

      useEffect(() => {
        aliveRef.current = true
        void openSession()
        return () => {
          aliveRef.current = false
          for (const tab of tabsRef.current) closeServerSession(tab.sessionId)
        }
      }, [openSession, closeServerSession])

      const activeTab = tabs.find((tab) => tab.key === activeKey) ?? null

      useEffect(() => {
        if (!activeTab?.sessionId || activeTab.closed) return undefined
        let running = true
        let inFlight = false
        const poll = async () => {
          if (inFlight) return
          const current = tabsRef.current.find((item) => item.key === activeTab.key)
          if (!current?.sessionId) return
          inFlight = true
          try {
            const data = await api(`terminal-output?session=${encodeURIComponent(current.sessionId)}&cursor=${current.cursor ?? 0}`)
            if (!running) return
            const nextCursor = typeof data.cursor === 'number' ? data.cursor : current.cursor
            const fresh = Boolean(data.data) && nextCursor !== current.cursor
            patch(activeTab.key, (tab) => ({
              cursor: nextCursor,
              screen: fresh ? feedTerminal(tab.screen, data.data) : tab.screen,
              closed: tab.closed || Boolean(data.closed),
            }))
            if (data.closed) running = false
          } catch (error) {
            if (!running) return
            running = false
            patch(activeTab.key, { closed: true, error: error.message })
          } finally {
            inFlight = false
          }
        }
        void poll()
        const timer = setInterval(() => {
          if (running) void poll()
        }, 250)
        return () => {
          running = false
          clearInterval(timer)
        }
      }, [activeTab?.sessionId, activeTab?.key, patch])

      useEffect(() => {
        const node = boxRef.current
        if (node) node.scrollTop = node.scrollHeight
      }, [activeTab?.screen, activeKey])

      const view = useMemo(() => screenView(activeTab?.screen), [activeTab?.screen])

      const send = useCallback((data) => {
        const tab = tabsRef.current.find((item) => item.key === activeKey)
        if (!tab?.sessionId || !data) return
        api('terminal-input', { session: tab.sessionId, data }).catch((caught) => patch(tab.key, { error: caught.message }))
      }, [activeKey, patch])

      const closeTab = (key) => {
        closedRef.current.add(key)
        const tab = tabsRef.current.find((item) => item.key === key)
        closeServerSession(tab?.sessionId)
        const rest = tabsRef.current.filter((item) => item.key !== key)
        setTabs(rest)
        if (activeKey === key) setActiveKey(rest.length ? rest[rest.length - 1].key : null)
      }

      const clearActive = () => {
        if (activeTab) patch(activeTab.key, { screen: EMPTY_SCREEN })
      }

      const onKeyDown = (event) => {
        if (event.metaKey) return
        const key = event.key
        if (event.ctrlKey) {
          const control = { c: '\u0003', d: '\u0004', l: '\u000c', a: '\u0001', e: '\u0005', u: '\u0015', k: '\u000b', w: '\u0017', z: '\u001a', r: '\u0012' }
          const mapped = control[String(key).toLowerCase()]
          if (mapped) {
            event.preventDefault()
            send(mapped)
          }
          return
        }
        const named = {
          Enter: '\r',
          Backspace: '\u007f',
          Tab: '\t',
          Escape: '\u001b',
          ArrowUp: '\u001b[A',
          ArrowDown: '\u001b[B',
          ArrowRight: '\u001b[C',
          ArrowLeft: '\u001b[D',
          Home: '\u001b[H',
          End: '\u001b[F',
          Delete: '\u001b[3~',
          PageUp: '\u001b[5~',
          PageDown: '\u001b[6~',
        }
        if (named[key]) {
          event.preventDefault()
          send(named[key])
          return
        }
        if (key.length === 1) {
          event.preventDefault()
          send(key)
        }
      }

      const onPaste = (event) => {
        const text = event.clipboardData?.getData('text')
        if (text) {
          event.preventDefault()
          send(text)
        }
      }

      return h('section', { className: 'sc-term' },
        h('div', { className: 'sc-term-head' },
          h('span', { className: `sc-term-dot${activeTab?.sessionId && !activeTab.closed ? '' : ' is-off'}` }),
          h('span', { className: 'sc-term-title' },
            activeTab?.closed
              ? t('terminal.closed')
              : `${t('terminal.title')} · ${server.username}@${server.host}${tabs.length > 1 ? ` · ${tabs.length}/${TERM_MAX}` : ''}`),
          h('button', {
            className: 'sc-term-btn',
            title: tabs.length >= TERM_MAX ? t('terminal.limit') : t('terminal.new'),
            'aria-label': t('terminal.new'),
            disabled: tabs.length >= TERM_MAX,
            onClick: () => void openSession(),
          }, h(Icon, { name: 'plus', size: 12 })),
          h('button', { className: 'sc-term-btn', title: t('terminal.clear'), 'aria-label': t('terminal.clear'), onClick: clearActive }, h(Icon, { name: 'close', size: 12 })),
        ),
        tabs.length > 1
          ? h('div', { className: 'sc-term-tabs', role: 'tablist' },
              tabs.map((tab) => h('div', {
                key: tab.key,
                role: 'tab',
                'aria-selected': tab.key === activeKey,
                className: `sc-term-tab${tab.key === activeKey ? ' is-active' : ''}`,
                title: tab.sessionId ? `${tab.label} · ${server.username}@${server.host}` : tab.label,
                onClick: () => setActiveKey(tab.key),
              },
                h('span', { className: `sc-term-dot${tab.sessionId && !tab.closed ? '' : ' is-off'}` }),
                h('span', { className: 'sc-term-tab-name' }, tab.label),
                h('button', {
                  className: 'sc-term-tab-x',
                  'aria-label': `${t('terminal.close')} ${tab.label}`,
                  onClick: (event) => {
                    event.stopPropagation()
                    closeTab(tab.key)
                  },
                }, h(Icon, { name: 'close', size: 10 })),
              )),
            )
          : null,
        activeTab
          ? h('pre', {
              className: 'sc-term-out',
              ref: boxRef,
              tabIndex: 0,
              role: 'textbox',
              'aria-label': t('terminal.title'),
              onKeyDown,
              onPaste,
            },
              view.before,
              h('span', { className: 'sc-term-caret' }, view.under),
              view.after,
              activeTab.busy ? h('span', { className: 'sc-term-wait' }, t('terminal.connecting')) : null,
            )
          : h('div', { className: 'sc-term-empty' },
              h('span', null, t('terminal.empty')),
              h('button', { className: 'sc-term-btn', onClick: () => void openSession() }, h(Icon, { name: 'plus', size: 12 }), t('terminal.new')),
            ),
        activeTab?.error ? h('div', { className: 'sc-term-error' }, activeTab.error) : null,
        h('div', { className: 'sc-term-hint' }, t('terminal.hint')),
      )
    }

    const FILE_IMAGE_RE = /\.(png|jpe?g|gif|webp|bmp|ico|avif|svg)$/i

    function imageMime(name) {
      const ext = String(name).split('.').pop()?.toLowerCase() ?? ''
      if (ext === 'png') return 'image/png'
      if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg'
      if (ext === 'gif') return 'image/gif'
      if (ext === 'webp') return 'image/webp'
      if (ext === 'bmp') return 'image/bmp'
      if (ext === 'ico') return 'image/x-icon'
      if (ext === 'avif') return 'image/avif'
      if (ext === 'svg') return 'image/svg+xml'
      return 'application/octet-stream'
    }

    function base64ToBlobUrl(content, type) {
      const binary = atob(String(content ?? ''))
      const bytes = new Uint8Array(binary.length)
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
      return URL.createObjectURL(new Blob([bytes], { type }))
    }

    /**
     * 1-based line numbers covered by a selection in the editor, so a right-click
     * can turn a caret or a range into a context reference.
     */
    function selectionLines(text, start, end) {
      const body = String(text ?? '')
      const limit = body.length
      const anchor = Math.max(0, Math.min(limit, Number(start) || 0))
      const head = Math.max(0, Math.min(limit, Number(end) || 0))
      const from = Math.min(anchor, head)
      const to = Math.max(anchor, head)
      const first = body.slice(0, from).split('\n').length
      const extra = body.slice(from, to).match(/\n/g)?.length ?? 0
      return { from: first, to: first + extra }
    }

    /** `ssh://user@host/path#L12-L24` — the reference the agent reads back. */
    function contextRefUrl(server, ref) {
      const suffix = ref?.from ? `#L${ref.from}${ref.to && ref.to !== ref.from ? `-L${ref.to}` : ''}` : ''
      return `ssh://${server.username}@${server.host}${ref.path}${suffix}`
    }

    function FilesTab({ t, server, tick, onAddContext }) {
      const [dir, setDir] = useState({ path: '', loading: true, data: null, error: null })
      const [query, setQuery] = useState('')
      const [tabs, setTabs] = useState([])
      const [activePath, setActivePath] = useState(null)
      const [listWidth, setListWidth] = useState(() => loadLayoutNumber('server-console:file-list-width', 320, 180, 640))
      const [contextMenu, setContextMenu] = useState(null)
      const [prompt, setPrompt] = useState(null)
      const [removing, setRemoving] = useState(null)
      const [uploading, setUploading] = useState(null)
      const [dragOver, setDragOver] = useState(false)
      const [notice, showNotice] = useToast()
      const aliveRef = useRef(true)
      const busyRef = useRef(false)
      const lastTick = useRef(tick)
      const inputRef = useRef(null)
      const gutterRef = useRef(null)
      const codeRef = useRef(null)
      const loadingRef = useRef(new Set())

      const loadTo = useCallback(async (target) => {
        if (busyRef.current) return
        busyRef.current = true
        setDir((current) => ({ ...current, loading: true, error: null }))
        try {
          const data = await api(`files?id=${encodeURIComponent(server.id)}&path=${encodeURIComponent(target ?? '')}`)
          if (!aliveRef.current) return
          setDir({ path: data.path, loading: false, data, error: null })
        } catch (error) {
          if (aliveRef.current) setDir((current) => ({ ...current, loading: false, error: error.message }))
        } finally {
          busyRef.current = false
        }
      }, [server.id])

      useEffect(() => {
        aliveRef.current = true
        loadTo('')
        return () => {
          aliveRef.current = false
        }
      }, [loadTo])

      useEffect(() => {
        if (tick !== lastTick.current) {
          lastTick.current = tick
          loadTo(dir.path)
        }
      }, [tick, dir.path, loadTo])

      useEffect(() => {
        try { localStorage.setItem('server-console:file-list-width', String(listWidth)) } catch {}
      }, [listWidth])

      const navigate = useCallback((target) => {
        setQuery('')
        void loadTo(target)
      }, [loadTo])

      const patchTab = useCallback((path, patch) => {
        setTabs((current) => current.map((tab) => (tab.path === path ? { ...tab, ...(typeof patch === 'function' ? patch(tab) : patch) } : tab)))
      }, [])

      const openFile = useCallback(async (entry) => {
        setActivePath(entry.path)
        setTabs((current) => current.some((tab) => tab.path === entry.path)
          ? current
          : [...current, {
              path: entry.path,
              name: entry.name,
              size: entry.size,
              mode: entry.mode,
              mtime: entry.mtime,
              image: FILE_IMAGE_RE.test(entry.name),
              loading: true,
              text: '',
              original: '',
              dirty: false,
              saving: false,
              conflict: false,
              confirmClose: false,
              error: null,
              url: null,
              binary: false,
              tooLarge: false,
            }])
        if (loadingRef.current.has(entry.path)) return
        loadingRef.current.add(entry.path)
        patchTab(entry.path, { loading: true, error: null })
        try {
          if (FILE_IMAGE_RE.test(entry.name)) {
            const data = await api(`file-download?id=${encodeURIComponent(server.id)}&path=${encodeURIComponent(entry.path)}`)
            if (!aliveRef.current) return
            patchTab(entry.path, { loading: false, url: base64ToBlobUrl(data.content, imageMime(entry.name)), size: data.size })
          } else {
            const file = await api(`file?id=${encodeURIComponent(server.id)}&path=${encodeURIComponent(entry.path)}`)
            if (!aliveRef.current) return
            patchTab(entry.path, {
              loading: false,
              mtime: file.mtime,
              size: file.size,
              mode: file.mode,
              binary: Boolean(file.binary),
              tooLarge: Boolean(file.tooLarge),
              text: file.text ?? '',
              original: file.text ?? '',
            })
          }
        } catch (error) {
          if (aliveRef.current) patchTab(entry.path, { loading: false, error: error.message })
        } finally {
          loadingRef.current.delete(entry.path)
        }
      }, [server.id, patchTab])

      const activeTab = tabs.find((tab) => tab.path === activePath) ?? null

      const codeLines = useMemo(() => {
        const text = activeTab?.text ?? ''
        const count = text.split('\n').length
        // A gutter with tens of thousands of nodes is worse than no gutter.
        if (count > 4000) return []
        return new Array(count).fill(0)
      }, [activeTab?.text])

      useEffect(() => {
        if (gutterRef.current) gutterRef.current.scrollTop = 0
        if (codeRef.current) codeRef.current.scrollTop = 0
      }, [activePath])

      const closeTab = (path) => {
        const tab = tabs.find((item) => item.path === path)
        if (!tab) return
        if (tab.dirty && !tab.confirmClose) {
          patchTab(path, { confirmClose: true })
          return
        }
        if (tab.url) URL.revokeObjectURL(tab.url)
        const next = tabs.filter((item) => item.path !== path)
        setTabs(next)
        if (activePath === path) setActivePath(next.length ? next[next.length - 1].path : null)
      }

      const saveTab = async (path, force) => {
        const tab = tabs.find((item) => item.path === path)
        if (!tab || tab.loading) return
        patchTab(path, { saving: true, error: null })
        try {
          const payload = { id: server.id, path: tab.path, content: tab.text }
          if (!force && typeof tab.mtime === 'number') payload.mtime = tab.mtime
          const result = await api('file-save', payload)
          if (result.conflict) {
            patchTab(path, { saving: false, conflict: true })
            return
          }
          patchTab(path, { saving: false, conflict: false, mtime: result.mtime, size: result.size, original: tab.text, dirty: false })
          showNotice(t('files.saved'))
          void loadTo(dir.path)
        } catch (error) {
          patchTab(path, { saving: false, error: error.message })
        }
      }

      const startListResize = (event) => {
        event.preventDefault()
        const startX = event.clientX
        const startWidth = listWidth
        try { event.currentTarget.setPointerCapture?.(event.pointerId) } catch {}
        const previousCursor = document.body.style.cursor
        const previousSelect = document.body.style.userSelect
        document.body.style.cursor = 'col-resize'
        document.body.style.userSelect = 'none'
        const onMove = (moveEvent) => {
          setListWidth(Math.max(180, Math.min(640, startWidth + moveEvent.clientX - startX)))
        }
        const onUp = () => {
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
          window.removeEventListener('pointercancel', onUp)
          document.body.style.cursor = previousCursor
          document.body.style.userSelect = previousSelect
        }
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp, { once: true })
        window.addEventListener('pointercancel', onUp, { once: true })
      }

      async function downloadEntry(entry) {
        try {
          const data = await api(`file-download?id=${encodeURIComponent(server.id)}&path=${encodeURIComponent(entry.path)}`)
          const binary = atob(data.content)
          const bytes = new Uint8Array(binary.length)
          for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
          const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }))
          const anchor = document.createElement('a')
          anchor.href = url
          anchor.download = data.name || entry.name
          document.body.appendChild(anchor)
          anchor.click()
          anchor.remove()
          setTimeout(() => URL.revokeObjectURL(url), 5000)
          showNotice(`${t('files.downloaded')} ${data.name || entry.name}`)
        } catch (error) {
          showNotice(error.message, 'error')
        }
      }

      async function runUploads(files, start = 0, overwrite = false) {
        let uploaded = 0
        for (let index = start; index < files.length; index += 1) {
          const file = files[index]
          setUploading({ total: files.length, index, name: file.name, busy: true, conflict: null })
          try {
            if (file.size > FILE_MAX_TRANSFER) {
              showNotice(`${t('files.tooBigLocal')}: ${file.name}`, 'error')
              continue
            }
            const content = await fileToBase64(file)
            await api('file-upload', { id: server.id, dir: dir.path, name: file.name, content, overwrite })
            uploaded += 1
          } catch (error) {
            if (!overwrite && /已存在|exists/i.test(error.message)) {
              setUploading({ total: files.length, index, name: file.name, busy: false, conflict: { files, index } })
              return
            }
            showNotice(`${file.name}: ${error.message}`, 'error')
          }
        }
        setUploading(null)
        if (uploaded > 0) {
          showNotice(`${t('files.uploaded')} ${uploaded} ${t('files.items')}`)
          void loadTo(dir.path)
        }
      }

      async function resolveUploadConflict(overwrite) {
        const pending = uploading?.conflict
        if (!pending) return
        const file = pending.files[pending.index]
        setUploading(null)
        if (overwrite) {
          try {
            const content = await fileToBase64(file)
            await api('file-upload', { id: server.id, dir: dir.path, name: file.name, content, overwrite: true })
          } catch (error) {
            showNotice(`${file.name}: ${error.message}`, 'error')
          }
        }
        void runUploads(pending.files, pending.index + 1, false)
      }

      async function submitPrompt() {
        if (!prompt) return
        const value = prompt.value.trim()
        if (!value) return
        setPrompt((current) => (current ? { ...current, busy: true, error: null } : current))
        try {
          if (prompt.kind === 'mkdir') {
            await api('file-mkdir', { id: server.id, dir: dir.path, name: value })
            showNotice(t('files.created'))
          } else {
            await api('file-rename', { id: server.id, path: prompt.entry.path, name: value })
            showNotice(t('files.renamed'))
          }
          setPrompt(null)
          void loadTo(dir.path)
        } catch (error) {
          setPrompt((current) => (current ? { ...current, busy: false, error: error.message } : current))
        }
      }

      async function submitDelete() {
        if (!removing) return
        setRemoving((current) => (current ? { ...current, busy: true, error: null } : current))
        try {
          await api('file-delete', { id: server.id, path: removing.entry.path, recursive: Boolean(removing.recursive) })
          setRemoving(null)
          showNotice(t('files.deleted'))
          void loadTo(dir.path)
        } catch (error) {
          setRemoving((current) => (current ? { ...current, busy: false, error: error.message } : current))
        }
      }

      const entries = dir.data?.entries ?? []
      const filtered = useMemo(() => {
        const value = query.trim().toLowerCase()
        if (!value) return entries
        return entries.filter((entry) => entry.name.toLowerCase().includes(value))
      }, [entries, query])

      const crumbs = useMemo(() => {
        const value = dir.data?.path ?? ''
        if (!value) return []
        const items = [{ label: '/', path: '/' }]
        let acc = ''
        for (const part of value.split('/').filter(Boolean)) {
          acc += `/${part}`
          items.push({ label: part, path: acc })
        }
        return items
      }, [dir.data])

      useEffect(() => {
        if (!contextMenu) return undefined
        const close = (event) => {
          if (event?.target?.closest?.('.sc-ctxmenu')) return
          setContextMenu(null)
        }
        const onKey = (event) => {
          if (event.key === 'Escape') setContextMenu(null)
        }
        window.addEventListener('pointerdown', close, true)
        window.addEventListener('keydown', onKey, true)
        window.addEventListener('scroll', close, true)
        return () => {
          window.removeEventListener('pointerdown', close, true)
          window.removeEventListener('keydown', onKey, true)
          window.removeEventListener('scroll', close, true)
        }
      }, [contextMenu])

      const addContext = (entry, from, to) => {
        onAddContext?.({ path: entry.path, name: entry.name ?? entry.path.split('/').pop(), from: from ?? null, to: to ?? null })
        showNotice(`${t('context.added')} · ${entry.name ?? entry.path}${from ? `:${from}${to && to !== from ? `-${to}` : ''}` : ''}`)
      }

      const copyRef = async (entry, from, to) => {
        const value = contextRefUrl(server, { path: entry.path, from, to })
        try {
          await navigator.clipboard.writeText(value)
          showNotice(`${t('context.copied')} · ${value}`)
        } catch {
          showNotice(value)
        }
      }

      const copySelection = async () => {
        const area = codeRef.current
        if (!area) return
        const value = (area.value ?? '').slice(area.selectionStart ?? 0, area.selectionEnd ?? 0)
        if (!value) return
        try {
          await navigator.clipboard.writeText(value)
          showNotice(t('context.copied'))
        } catch (error) {
          showNotice(error.message, 'error')
        }
      }

      const pasteIntoEditor = async () => {
        const area = codeRef.current
        const tab = tabs.find((item) => item.path === activePath)
        if (!area || !tab) return
        try {
          const clip = await navigator.clipboard.readText()
          if (!clip) return
          const start = area.selectionStart ?? 0
          const end = area.selectionEnd ?? start
          const next = `${tab.text.slice(0, start)}${clip}${tab.text.slice(end)}`
          patchTab(tab.path, (item) => ({ text: next, dirty: next !== item.original }))
          requestAnimationFrame(() => {
            area.focus()
            area.selectionStart = start + clip.length
            area.selectionEnd = start + clip.length
          })
        } catch (error) {
          showNotice(error.message, 'error')
        }
      }

      const openEditorMenu = (event, tab) => {
        event.preventDefault()
        const area = codeRef.current
        let from = 1
        let to = 1
        if (area) {
          const start = area.selectionStart ?? 0
          const end = area.selectionEnd ?? start
          const range = selectionLines(tab.text, start, end)
          from = range.from
          to = range.to
        }
        setContextMenu({ x: event.clientX, y: event.clientY, path: tab.path, name: tab.name, from, to, kind: from === to ? 'line' : 'range' })
      }

      const contextMenuView = contextMenu
        ? h('div', {
            className: 'sc-ctxmenu',
            role: 'menu',
            style: {
              left: `${Math.max(8, Math.min(contextMenu.x, (window.innerWidth || 1200) - 214))}px`,
              top: `${Math.max(8, Math.min(contextMenu.y, (window.innerHeight || 800) - 132))}px`,
            },
            onContextMenu: (event) => event.preventDefault(),
          },
            contextMenu.kind !== 'file'
              ? h('button', {
                  className: 'sc-ctxmenu-item',
                  role: 'menuitem',
                  onPointerDown: (event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    void copySelection()
                    setContextMenu(null)
                  },
                }, h(Icon, { name: 'copy', size: 12 }), t('context.copy'))
              : null,
            contextMenu.kind !== 'file'
              ? h('button', {
                  className: 'sc-ctxmenu-item',
                  role: 'menuitem',
                  onPointerDown: (event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    void pasteIntoEditor()
                    setContextMenu(null)
                  },
                }, h(Icon, { name: 'edit', size: 12 }), t('context.paste'))
              : null,
            contextMenu.kind !== 'file' ? h('div', { className: 'sc-ctxmenu-sep' }) : null,
            contextMenu.from
              ? h('button', {
                  className: 'sc-ctxmenu-item',
                  role: 'menuitem',
                  onPointerDown: (event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    addContext(contextMenu, contextMenu.from, contextMenu.to)
                    setContextMenu(null)
                  },
                },
                  h(Icon, { name: 'plus', size: 12 }),
                  `${t(contextMenu.kind === 'line' ? 'context.addLine' : 'context.addRange')} · ${contextMenu.from}${contextMenu.to !== contextMenu.from ? `-${contextMenu.to}` : ''}`,
                )
              : null,
            h('button', {
              className: 'sc-ctxmenu-item',
              role: 'menuitem',
              onPointerDown: (event) => {
                event.preventDefault()
                event.stopPropagation()
                addContext(contextMenu, null, null)
                setContextMenu(null)
              },
            }, h(Icon, { name: 'file', size: 12 }), t('context.addFile')),
            h('button', {
              className: 'sc-ctxmenu-item',
              role: 'menuitem',
              onPointerDown: (event) => {
                event.preventDefault()
                event.stopPropagation()
                if (contextMenu.from) void copyRef(contextMenu, contextMenu.from, contextMenu.to)
                else void copyRef(contextMenu, null, null)
                setContextMenu(null)
              },
            }, h(Icon, { name: 'copy', size: 12 }), contextMenu.from ? t('context.copyRef') : t('context.copyPath')),
          )
        : null

      const rowOf = (entry) => {
        const isDir = entry.type === 'dir' || entry.linkType === 'dir'
        const broken = entry.linkType === 'broken'
        const open = tabs.find((tab) => tab.path === entry.path)
        return h('tr', {
          key: entry.path,
          className: open ? 'is-open' : undefined,
          onContextMenu: isDir || broken
            ? undefined
            : (event) => {
                event.preventDefault()
                setContextMenu({ x: event.clientX, y: event.clientY, path: entry.path, name: entry.name, from: null, to: null, kind: 'file' })
              },
        },
          h('td', null,
            h('div', { className: 'sc-file-name' },
              h('span', { className: `sc-file-icon${isDir ? ' is-dir' : ''}` }, h(Icon, { name: isDir ? 'folder' : 'file', size: 14 })),
              h('button',
                {
                  className: 'sc-link',
                  title: entry.target ? `${entry.path} → ${entry.target}` : entry.path,
                  onClick: () => (isDir && !broken ? navigate(entry.path) : void openFile(entry)),
                },
                entry.name,
              ),
              broken ? h(Pill, { tone: 'error' }, t('files.brokenLink')) : null,
            ),
          ),
          h('td', { className: 'sc-mono', style: { textAlign: 'right' } }, isDir ? '—' : formatBytes(entry.size)),
          h('td', null,
            h('div', { className: 'sc-file-actions' },
              isDir ? null : h('button', { className: 'sc-btn ghost sc-iconbtn', title: t('files.download'), 'aria-label': `${t('files.download')} ${entry.name}`, onClick: () => void downloadEntry(entry) }, h(Icon, { name: 'download', size: 13 })),
              h('button', { className: 'sc-btn ghost sc-iconbtn', title: t('files.rename'), 'aria-label': `${t('files.rename')} ${entry.name}`, onClick: () => setPrompt({ kind: 'rename', value: entry.name, entry, busy: false, error: null }) }, h(Icon, { name: 'edit', size: 13 })),
              h('button', { className: 'sc-btn ghost sc-iconbtn danger', title: t('files.delete'), 'aria-label': `${t('files.delete')} ${entry.name}`, onClick: () => setRemoving({ entry, recursive: isDir, busy: false, error: null }) }, h(Icon, { name: 'trash', size: 13 })),
            ),
          ),
        )
      }

      const listPane = dir.loading && !dir.data
        ? h('div', { className: 'sc-files-list-inner' },
            h('div', { className: 'sc-hint' }, t('common.loading')),
            h('div', { className: 'sc-skeleton', style: { height: 280, marginTop: 8 } }),
          )
        : dir.error && !dir.data
          ? h('div', { className: 'sc-files-list-inner' }, h(ErrorBox, { message: `${t('files.loadFailed')}: ${dir.error}`, onRetry: () => loadTo(dir.path), retryLabel: t('common.retry') }))
          : h('div', { className: 'sc-files-list-inner' },
              h('div', { className: 'sc-toolbar', style: { padding: '5px 6px' } },
                h('div', { style: { display: 'flex', gap: 3, alignItems: 'center' } },
                  h('button', { className: 'sc-btn sc-iconbtn', disabled: !dir.data?.parent, title: t('files.up'), 'aria-label': t('files.up'), onClick: () => navigate(dir.data?.parent ?? '/') }, h(Icon, { name: 'arrowUp', size: 14 })),
                  h('button', { className: 'sc-btn sc-iconbtn', title: t('files.home'), 'aria-label': t('files.home'), onClick: () => navigate(dir.data?.home ?? '/') }, h(Icon, { name: 'home', size: 14 })),
                  h('button', { className: 'sc-btn sc-iconbtn', title: t('common.refresh'), 'aria-label': t('common.refresh'), onClick: () => void loadTo(dir.path) }, h(Icon, { name: 'refresh', size: 14 })),
                ),
                h('div', { className: 'sc-spacer' }),
                h('button', { className: 'sc-btn sc-iconbtn', title: t('files.newFolder'), 'aria-label': t('files.newFolder'), onClick: () => setPrompt({ kind: 'mkdir', value: '', busy: false, error: null }) }, h(Icon, { name: 'folder', size: 14 })),
                h('button', { className: 'sc-btn primary sc-iconbtn', title: t('files.upload'), 'aria-label': t('files.upload'), onClick: () => inputRef.current?.click() }, h(Icon, { name: 'upload', size: 14 })),
              ),
              h('div', { className: 'sc-breadcrumb' },
                crumbs.map((crumb, index) =>
                  h(React.Fragment, { key: crumb.path },
                    index > 0 ? h('span', { className: 'sc-crumb-sep' }, '/') : null,
                    h('button', {
                      className: `sc-crumb${index === crumbs.length - 1 ? ' is-current' : ''}`,
                      onClick: () => navigate(crumb.path),
                      title: crumb.path,
                    }, crumb.label),
                  ),
                ),
              ),
              h('div', { className: 'sc-toolbar', style: { padding: '5px 6px' } },
                h('div', { style: { position: 'relative', flex: 1, minWidth: 100 } },
                  h('input', {
                    className: 'sc-input',
                    style: { paddingLeft: 28 },
                    placeholder: t('files.searchPlaceholder'),
                    'aria-label': t('files.searchPlaceholder'),
                    value: query,
                    onChange: (event) => setQuery(event.target.value),
                  }),
                  h('span', { style: { position: 'absolute', left: 9, top: 10, color: 'var(--dsw-alias-label-secondary)', pointerEvents: 'none' } }, h(Icon, { name: 'search', size: 13 })),
                ),
                h('span', { className: 'sc-muted', style: { fontSize: 11, whiteSpace: 'nowrap' } }, `${filtered.length} / ${entries.length}`),
              ),
              uploading?.busy
                ? h('div', { className: 'sc-hint' }, `${t('files.uploading')} ${uploading.index + 1}/${uploading.total} · ${uploading.name}`)
                : null,
              dir.error ? h(ErrorBox, { message: dir.error, onRetry: () => loadTo(dir.path), retryLabel: t('common.retry') }) : null,
              h('div', { className: 'sc-files-table' },
                h('table', { className: 'sc-table' },
                  h('thead', null, h('tr', null,
                    h('th', null, t('files.name')),
                    h('th', { style: { width: 70, textAlign: 'right' } }, t('files.size')),
                    h('th', { style: { width: 84, textAlign: 'right' } }, t('files.actions')),
                  )),
                  h('tbody', null,
                    filtered.length === 0
                      ? h('tr', null, h('td', { colSpan: 3 },
                          h(Empty, {
                            icon: query.trim() ? 'search' : 'folder',
                            title: query.trim() ? t('files.noMatch') : t('files.empty'),
                            hint: query.trim() ? undefined : t('files.emptyHint'),
                          }),
                        ))
                      : filtered.map(rowOf),
                  ),
                ),
              ),
              h('input', {
                ref: inputRef,
                type: 'file',
                multiple: true,
                style: { display: 'none' },
                onChange: (event) => {
                  const files = event.target.files
                  event.target.value = ''
                  if (files?.length) void runUploads(Array.from(files))
                },
              }),
            )

      const editorBody = !activeTab
        ? h('div', { className: 'sc-file-empty' }, h(Empty, { icon: 'file', title: t('files.pickFile'), hint: t('files.pickFileHint') }))
        : activeTab.loading
          ? h('div', { className: 'sc-file-scroll' }, h('div', { className: 'sc-hint' }, t('common.loading')))
          : activeTab.error
            ? h('div', { className: 'sc-file-scroll' }, h(ErrorBox, { message: activeTab.error }))
            : activeTab.url
              ? h('div', { className: 'sc-file-image' }, h('img', { src: activeTab.url, alt: activeTab.name }))
              : activeTab.binary || activeTab.tooLarge
                ? h('div', { className: 'sc-file-scroll' },
                    h(Empty, {
                      icon: 'file',
                      title: activeTab.binary ? t('files.binaryTitle') : t('files.tooLarge'),
                      hint: activeTab.binary ? t('files.binaryHint') : undefined,
                      action: h('button', { className: 'sc-btn', onClick: () => void downloadEntry({ path: activeTab.path, name: activeTab.name }) }, h(Icon, { name: 'download', size: 14 }), t('files.download')),
                    }),
                  )
                : h('div', { className: 'sc-file-scroll' },
                    activeTab.conflict
                      ? h('div', { className: 'sc-editor-warn', style: { padding: '6px 0' } },
                          h(Icon, { name: 'alert', size: 14 }),
                          h('span', null, t('files.conflict')),
                          h('button', { className: 'sc-btn', onClick: () => void saveTab(activeTab.path, true) }, t('files.overwrite')),
                          h('button', { className: 'sc-btn', onClick: () => void openFile({ path: activeTab.path, name: activeTab.name }) }, t('files.reload')),
                        )
                      : null,
                    activeTab.error ? h(ErrorBox, { message: activeTab.error }) : null,
                    h('div', { className: 'sc-file-code' },
                      h('div', { className: 'sc-file-gutter', ref: gutterRef, 'aria-hidden': 'true' },
                        codeLines.map((_, index) => h('div', { key: index, className: 'sc-file-lineno' }, index + 1)),
                      ),
                      h('textarea', {
                        className: 'sc-file-textarea',
                        ref: codeRef,
                        value: activeTab.text,
                        spellCheck: false,
                        wrap: 'off',
                        'aria-label': activeTab.name,
                        onChange: (event) => {
                          const value = event.target.value
                          patchTab(activeTab.path, (tab) => ({ text: value, dirty: value !== tab.original }))
                        },
                        onScroll: (event) => {
                          const gutter = gutterRef.current
                          if (gutter) gutter.scrollTop = event.currentTarget.scrollTop
                        },
                        onContextMenu: (event) => openEditorMenu(event, activeTab),
                        onKeyDown: (event) => {
                          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
                            event.preventDefault()
                            void saveTab(activeTab.path, false)
                          }
                        },
                      }),
                    ),
                  )

      const editorPane = h('div', { className: 'sc-file-editor' },
        h('div', { className: 'sc-file-tabs', role: 'tablist' },
          tabs.map((tab) => h('div', {
            key: tab.path,
            role: 'tab',
            'aria-selected': tab.path === activePath,
            className: `sc-file-tab${tab.path === activePath ? ' is-active' : ''}`,
            onClick: () => setActivePath(tab.path),
            title: tab.path,
          },
            h('span', { className: 'sc-file-tab-name' }, tab.name),
            tab.dirty ? h('span', { className: 'sc-file-tab-dot', 'aria-label': t('files.unsaved') }) : null,
            h('button', {
              className: 'sc-file-tab-close',
              'aria-label': `${t('common.close')} ${tab.name}`,
              onClick: (event) => {
                event.stopPropagation()
                closeTab(tab.path)
              },
            }, h(Icon, { name: 'close', size: 11 })),
          )),
        ),
        activeTab?.confirmClose
          ? h('div', { className: 'sc-file-scroll' },
              h('div', { className: 'sc-editor-warn', style: { padding: '10px 0' } },
                h(Icon, { name: 'alert', size: 14 }),
                h('span', null, t('files.closeTitle')),
                h('button', { className: 'sc-btn', onClick: () => patchTab(activeTab.path, { confirmClose: false }) }, t('files.keepEditing')),
                h('button', { className: 'sc-btn danger', onClick: () => closeTab(activeTab.path) }, t('files.discard')),
              ),
            )
          : editorBody,
        h('div', { className: 'sc-file-foot' },
          h('div', { className: 'sc-file-foot-meta' },
            activeTab ? h('span', { className: 'sc-mono', style: { fontSize: 10.5 } }, activeTab.path) : null,
            activeTab ? h('span', null, formatBytes(activeTab.size)) : null,
            activeTab ? h('span', { className: 'sc-mono' }, activeTab.mode || '') : null,
            activeTab ? h('span', null, formatFileTime(activeTab.mtime)) : null,
          ),
          activeTab && !activeTab.url && !activeTab.binary && !activeTab.tooLarge && !activeTab.loading
            ? h('button', {
                className: 'sc-btn primary',
                disabled: activeTab.saving || !activeTab.dirty,
                onClick: () => void saveTab(activeTab.path, false),
              }, h(Icon, { name: 'check', size: 13 }), activeTab.saving ? t('common.loading') : t('common.save'))
            : null,
        ),
      )

      return h(React.Fragment, null,
        h('div',
          {
            className: 'sc-files-drag',
            onDragOver: (event) => {
              event.preventDefault()
              if (!dragOver) setDragOver(true)
            },
            onDragLeave: () => setDragOver(false),
            onDrop: (event) => {
              event.preventDefault()
              setDragOver(false)
              const files = event.dataTransfer?.files
              if (files?.length) void runUploads(Array.from(files))
            },
          },
          h('div', { className: `sc-files-split${tabs.length ? ' has-editor' : ''}` },
            h('div', {
              className: 'sc-files-list',
              style: tabs.length ? { width: `${listWidth}px`, minWidth: 160 } : undefined,
            }, listPane),
            tabs.length
              ? h('div', {
                  className: 'sc-splitter sc-splitter-filelist',
                  role: 'separator',
                  'aria-orientation': 'vertical',
                  'aria-label': t('files.resizeList'),
                  tabIndex: 0,
                  onPointerDown: startListResize,
                  onKeyDown: (event) => {
                    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
                    event.preventDefault()
                    const delta = event.key === 'ArrowLeft' ? -16 : 16
                    setListWidth((value) => Math.max(180, Math.min(640, value + delta)))
                  },
                })
              : null,
            tabs.length ? editorPane : null,
            dragOver ? h('div', { className: 'sc-drop-veil' }, t('files.dropHere')) : null,
          ),
        ),
        contextMenuView,
        prompt ? h(Modal, {
          title: prompt.kind === 'mkdir' ? t('files.newFolderTitle') : t('files.renameTitle'),
          onClose: () => setPrompt(null),
          closeLabel: t('common.close'),
          children: h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
            prompt.error ? h(ErrorBox, { message: prompt.error }) : null,
            h('input', {
              className: 'sc-input',
              autoFocus: true,
              value: prompt.value,
              placeholder: prompt.kind === 'mkdir' ? t('files.newFolderPlaceholder') : t('files.renamePlaceholder'),
              onChange: (event) => setPrompt((current) => (current ? { ...current, value: event.target.value } : current)),
              onKeyDown: (event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void submitPrompt()
                }
              },
            }),
            prompt.kind === 'rename' ? h('div', { className: 'sc-hint', style: { fontFamily: 'ui-monospace,Consolas,monospace' } }, prompt.entry?.path) : null,
          ),
          footer: h(React.Fragment, null,
            h('button', { className: 'sc-btn', onClick: () => setPrompt(null) }, t('common.cancel')),
            h('button', { className: 'sc-btn primary', disabled: prompt.busy || !prompt.value.trim(), onClick: () => void submitPrompt() },
              prompt.busy ? t('common.loading') : t('common.save')),
          ),
        }) : null,
        removing ? h(Modal, {
          title: t('files.deleteTitle'),
          onClose: () => setRemoving(null),
          closeLabel: t('common.close'),
          children: h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
            removing.error ? h(ErrorBox, { message: removing.error }) : null,
            h('div', null, h('strong', null, removing.entry.name)),
            h('div', { className: 'sc-hint' }, removing.entry.path),
            h('div', { className: 'sc-hint' }, t('files.deleteHint')),
            (removing.entry.type === 'dir' || removing.entry.linkType === 'dir')
              ? h('label', { style: { display: 'flex', gap: 8, alignItems: 'center', fontSize: 12 } },
                  h('input', {
                    type: 'checkbox',
                    checked: Boolean(removing.recursive),
                    onChange: (event) => setRemoving((current) => (current ? { ...current, recursive: event.target.checked } : current)),
                  }),
                  t('files.deleteRecursive'),
                )
              : null,
          ),
          footer: h(React.Fragment, null,
            h('button', { className: 'sc-btn', onClick: () => setRemoving(null) }, t('common.cancel')),
            h('button', { className: 'sc-btn danger', disabled: removing.busy, onClick: () => void submitDelete() },
              removing.busy ? t('common.loading') : t('common.delete')),
          ),
        }) : null,
        uploading?.conflict ? h(Modal, {
          title: t('files.overwriteTitle'),
          onClose: () => void resolveUploadConflict(false),
          closeLabel: t('common.close'),
          children: h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
            h('div', null, uploading.name),
            h('div', { className: 'sc-hint' }, t('files.overwriteMessage')),
          ),
          footer: h(React.Fragment, null,
            h('button', { className: 'sc-btn', onClick: () => void resolveUploadConflict(false) }, t('files.skip')),
            h('button', { className: 'sc-btn primary', onClick: () => void resolveUploadConflict(true) }, t('files.overwrite')),
          ),
        }) : null,
        notice,
      )
    }

    function ServiceStatePill({ t, unit }) {
      if (unit.state === 'failed') return h(Pill, { tone: 'error' }, t('services.failed'))
      if (unit.state === 'running') return h(Pill, { tone: 'success' }, t('services.running'))
      if (unit.state === 'activating') return h(Pill, { tone: 'warn' }, t('services.activating'))
      if (unit.state === 'deactivating') return h(Pill, { tone: 'warn' }, t('services.deactivating'))
      if (unit.state === 'exited' || unit.sub === 'exited') return h(Pill, { tone: 'idle' }, t('services.exited'))
      if (unit.sub === 'dead') return h(Pill, { tone: 'idle' }, t('services.dead'))
      return h(Pill, { tone: 'idle' }, t('services.inactive'))
    }

    function ServicesTab({ t, server, onOpenLogs, tick }) {
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const [query, setQuery] = useState('')
      const [detail, setDetail] = useState(null)
      const [detailState, setDetailState] = useState({ loading: false, data: null, error: null })
      const aliveRef = useRef(true)
      const lastTick = useRef(tick)

      const load = useCallback(async () => {
        setState((current) => ({ ...current, loading: !current.data, error: null }))
        try {
          const data = await api(`services?id=${encodeURIComponent(server.id)}`)
          if (aliveRef.current) setState({ loading: false, data, error: null })
        } catch (error) {
          if (aliveRef.current) setState((current) => ({ ...current, loading: false, error: error.message }))
        }
      }, [server.id])

      useEffect(() => {
        aliveRef.current = true
        load()
        return () => {
          aliveRef.current = false
        }
      }, [load])

      useEffect(() => {
        if (tick !== lastTick.current) {
          lastTick.current = tick
          load()
        }
      }, [tick, load])

      const openDetail = useCallback(
        async (unit) => {
          setDetail(unit)
          setDetailState({ loading: true, data: null, error: null })
          try {
            const data = await api(`service?id=${encodeURIComponent(server.id)}&unit=${encodeURIComponent(unit.name)}`)
            setDetailState({ loading: false, data, error: null })
          } catch (error) {
            setDetailState({ loading: false, data: null, error: error.message })
          }
        },
        [server.id],
      )

      const units = state.data?.units ?? []
      const filtered = useMemo(() => {
        if (!query.trim()) return units
        const value = query.trim().toLowerCase()
        return units.filter((unit) => unit.name.toLowerCase().includes(value) || unit.description.toLowerCase().includes(value))
      }, [units, query])

      if (state.loading && !state.data) {
        return h(
          'div',
          { className: 'sc-inner' },
          h('div', { className: 'sc-skeleton', style: { height: 60 } }),
          h('div', { className: 'sc-skeleton', style: { height: 420 } }),
        )
      }

      if (!state.data) {
        return h('div', { className: 'sc-inner' }, h(ErrorBox, { message: state.error || t('error.loadFailed'), onRetry: load, retryLabel: t('common.retry') }))
      }

      return h(
        'div',
        { className: 'sc-inner' },
        state.error ? h(ErrorBox, { message: state.error, onRetry: load, retryLabel: t('common.retry') }) : null,
        h(
          'div',
          { className: 'sc-toolbar' },
          h(
            'div',
            { style: { display: 'flex', gap: 8, alignItems: 'center' } },
            h(Pill, { tone: 'success' }, `${t('services.running')} ${state.data?.summary?.running ?? 0}`),
            h(Pill, { tone: (state.data?.summary?.failed ?? 0) > 0 ? 'error' : 'idle' }, `${t('services.failed')} ${state.data?.summary?.failed ?? 0}`),
            h(Pill, { tone: 'idle' }, `${t('services.inactive')} ${state.data?.summary?.inactive ?? 0}`),
            (state.data?.summary?.active ?? 0) > 0 ? h(Pill, { tone: 'warn' }, `${t('services.active')} ${state.data.summary.active}`) : null,
            h(Pill, { tone: 'idle' }, `${t('services.total')} ${state.data?.summary?.total ?? 0}`),
          ),
          h('div', { className: 'sc-spacer' }),
          h(
            'div',
            { style: { position: 'relative', minWidth: 220, flex: 1 } },
            h('input', {
              className: 'sc-input',
              style: { paddingLeft: 30 },
              placeholder: t('services.searchPlaceholder'),
              'aria-label': t('services.searchPlaceholder'),
              value: query,
              onChange: (event) => setQuery(event.target.value),
            }),
            h('span', { style: { position: 'absolute', left: 10, top: 10, color: 'var(--dsw-alias-label-secondary)', pointerEvents: 'none' } }, h(Icon, { name: 'search', size: 14 })),
          ),
          h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.refresh')),
        ),
        h(
          'div',
          { className: 'sc-table-wrap', style: { maxHeight: 'calc(100vh - 300px)' } },
          h(
            'table',
            { className: 'sc-table' },
            h(
              'thead',
              null,
              h(
                'tr',
                null,
                h('th', null, t('services.unit')),
                h('th', null, t('services.state')),
                h('th', null, t('services.description')),
                h('th', { style: { width: 90 } }, t('services.actions')),
              ),
            ),
            h(
              'tbody',
              null,
              filtered.length === 0
                ? h('tr', null, h('td', { colSpan: 4 }, h(Empty, { icon: 'search', title: t('services.noMatch') })))
                : filtered.map((unit) =>
                    h(
                      'tr',
                      { key: unit.name, className: 'is-click', onClick: () => openDetail(unit) },
                      h('td', null, h('button', { className: 'sc-link', onClick: (event) => { event.stopPropagation(); openDetail(unit) } }, unit.name)),
                      h('td', null, h(ServiceStatePill, { t, unit })),
                      h('td', null, h('div', { className: 'sc-truncate', title: unit.description }, unit.description || '—')),
                      h(
                        'td',
                        null,
                        h(
                          'button',
                          {
                            className: 'sc-btn ghost',
                            onClick: (event) => {
                              event.stopPropagation()
                              onOpenLogs?.(unit.name)
                            },
                          },
                          t('common.viewLogs'),
                        ),
                      ),
                    ),
                  ),
            ),
          ),
        ),
        detail
          ? h(
              Modal,
              {
                title: detail.name,
                onClose: () => setDetail(null),
                wide: true,
                closeLabel: t('common.close'),
                footer: h(
                  'div',
                  { style: { display: 'flex', gap: 8, justifyContent: 'flex-end', width: '100%' } },
                  h('button', { className: 'sc-btn', onClick: () => { onOpenLogs?.(detail.name); setDetail(null) } }, t('common.viewLogs')),
                  h('button', { className: 'sc-btn', onClick: () => setDetail(null) }, t('common.close')),
                ),
              },
              detailState.loading
                ? h('div', { className: 'sc-skeleton', style: { height: 180 } })
                : detailState.error
                  ? h(ErrorBox, { message: detailState.error, onRetry: () => openDetail(detail), retryLabel: t('common.retry') })
                  : h(
                      'div',
                      null,
                      h(
                        'div',
                        { className: 'sc-detail-grid' },
                        h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('services.state')), h('div', { className: 'v' }, h(ServiceStatePill, { t, unit: { state: detailState.data.unit.activeState === 'failed' ? 'failed' : detailState.data.unit.subState === 'running' ? 'running' : detailState.data.unit.activeState === 'active' && detailState.data.unit.subState === 'exited' ? 'exited' : detailState.data.unit.activeState === 'activating' ? 'activating' : detailState.data.unit.activeState === 'deactivating' ? 'deactivating' : 'inactive', sub: detailState.data.unit.subState } }))),
                        h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('services.mainPid')), h('div', { className: 'v sc-mono' }, detailState.data.unit.mainPid || '—')),
                        h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('services.memory')), h('div', { className: 'v' }, detailState.data.unit.memoryBytes == null ? '—' : formatBytes(detailState.data.unit.memoryBytes))),
                        h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('services.tasks')), h('div', { className: 'v' }, detailState.data.unit.tasks || '—')),
                        h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('services.started')), h('div', { className: 'v sc-mono' }, detailState.data.unit.startedAt || '—')),
                        h('div', { className: 'sc-detail-item' }, h('div', { className: 'k' }, t('services.fragment')), h('div', { className: 'v sc-mono', style: { fontSize: 11 } }, detailState.data.unit.fragmentPath || '—')),
                      ),
                      h('div', { className: 'sc-card-title', style: { marginBottom: 8 } }, h(Icon, { name: 'logs' }), t('services.recentLogs')),
                      h(
                        'div',
                        { className: 'sc-logbox' },
                        h(
                          'div',
                          { className: 'sc-loglist', style: { maxHeight: 300 } },
                          detailState.data.logs.length === 0
                            ? h('div', { className: 'sc-empty' }, t('logs.empty'))
                            : detailState.data.logs.map((line, index) =>
                                h(
                                  'div',
                                  { className: 'sc-logline', key: index },
                                  h('div', { className: 'sc-logtime' }, logTime(line.time)),
                                  h('div', { className: 'sc-logmsg' }, line.message),
                                ),
                              ),
                        ),
                      ),
                    ),
            )
          : null,
      )
    }

    function QpsTab({ t, server, historyRef, tick }) {
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const qpsKey = `server-console:qps:${server.id}`
      const [samples, setSamples] = useState(() => {
        const stored = loadSeries(qpsKey)
        if (stored.length > 0) return stored
        const memory = historyRef?.current?.get(server.id) ?? []
        return memory.map((item) => ({ time: item.time, value: Number(item.qps ?? item.value ?? 0) })).filter((item) => Number.isFinite(item.time))
      })
      const [auto, setAuto] = useState(true)
      const aliveRef = useRef(true)
      const lastTick = useRef(tick)

      const load = useCallback(async () => {
        try {
          const data = await api(`qps?id=${encodeURIComponent(server.id)}`)
          if (!aliveRef.current) return
          setState({ loading: false, data, error: null })
          if (data.available) {
            setSamples((current) => {
              const point = { time: Date.parse(data.collectedAt) || Date.now(), value: Number(data.qps) || 0 }
              const next = appendPoint(current, point, 180)
              historyRef?.current?.set(server.id, next)
              saveSeries(qpsKey, next)
              return next
            })
          }
        } catch (error) {
          if (aliveRef.current) setState((current) => ({ ...current, loading: false, error: error.message }))
        }
      }, [server.id, qpsKey])

      useEffect(() => {
        aliveRef.current = true
        load()
        return () => {
          aliveRef.current = false
        }
      }, [load])

      useEffect(() => {
        if (tick !== lastTick.current) {
          lastTick.current = tick
          load()
        }
      }, [tick, load])

      useEffect(() => {
        if (!auto) return undefined
        let cancelled = false
        let timer
        const sample = async () => {
          await load()
          if (!cancelled) timer = setTimeout(sample, 5000)
        }
        timer = setTimeout(sample, 5000)
        return () => {
          cancelled = true
          clearTimeout(timer)
        }
      }, [auto, load])

      const data = state.data

      return h(
        'div',
        { className: 'sc-inner' },
        state.error ? h(ErrorBox, { message: state.error, onRetry: load, retryLabel: t('common.retry') }) : null,
        h(
          Card,
          {
            title: t('qps.current'),
            icon: 'activity',
            right: h(
              'div',
              { style: { display: 'flex', gap: 12, alignItems: 'center' } },
              h(
                'label',
                { className: 'sc-check' },
                h('input', { type: 'checkbox', checked: auto, onChange: (event) => setAuto(event.target.checked) }),
                t('common.auto'),
              ),
              h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.refresh')),
            ),
          },
          state.loading && !data
            ? h('div', { className: 'sc-skeleton', style: { height: 170 } })
            : data?.available
              ? h(
                  'div',
                  null,
                  h(
                    'div',
                    { className: 'sc-qps-hero' },
                    h(
                      'div',
                      null,
                      h('div', { className: 'sc-qps-number' }, formatQps(data.qps), h('span', { className: 'sc-unit' }, t('qps.reqPerSec'))),
                      h('div', { className: 'sc-muted', style: { marginTop: 6 } }, `${t('qps.source')}: ${t(`qps.source.${data.source}`)}`),
                    ),
                    h(Pill, { tone: 'success' }, h(Dot, { status: 'online' }), t('status.online')),
                  ),
                  h('div', { style: { marginTop: 8 } }, h(TimeSeriesChart, {
                    samples,
                    height: 230,
                    unit: '',
                    tooltipUnit: ` ${t('qps.reqPerSec')}`,
                    ariaLabel: `${server.name} QPS`,
                  })),
                  h(
                    'div',
                    { className: 'sc-statgrid' },
                    h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('qps.delta')), h('div', { className: 'v' }, formatNumber(data.delta))),
                    h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('qps.total')), h('div', { className: 'v', title: String(data.total) }, formatNumber(data.total))),
                    h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('qps.window')), h('div', { className: 'v' }, `${(data.intervalMs / 1000).toFixed(1)} s`)),
                    h('div', { className: 'sc-stat' }, h('div', { className: 'k' }, t('qps.history')), h('div', { className: 'v' }, `${samples.length} ${t('qps.samples')}`)),
                  ),
                  h('div', { className: 'sc-hint', style: { marginTop: 12 } }, t('qps.hint')),
                )
              : state.error && !state.loading
                ? h(
                    Empty,
                    {
                      icon: 'alert',
                      title: t('qps.failed'),
                      hint: state.error,
                      action: h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.retry')),
                    },
                  )
                : h(
                    Empty,
                    {
                      icon: 'activity',
                      title: state.loading ? t('qps.sampling') : t('qps.unavailable'),
                      hint: t('qps.unavailableHint'),
                      action: h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('qps.redetect')),
                    },
                  ),
        ),
        data?.available && samples.length > 1
          ? h(
              'div',
              { className: 'sc-grid' },
              h('div', { className: 'sc-card' }, h('div', { className: 'sc-card-title' }, t('qps.peak')), h('div', { className: 'sc-big', style: { fontSize: 22, marginTop: 8 } }, formatQps(Math.max(...samples.map((sample) => sample.value))), h('span', { className: 'sc-unit' }, t('qps.reqPerSec'))), h('div', { className: 'sc-muted', style: { marginTop: 4 } }, `${t('qps.peakHint')} ${samples.length} ${t('qps.samples')}`)),
              h('div', { className: 'sc-card' }, h('div', { className: 'sc-card-title' }, t('common.updated')), h('div', { className: 'sc-big', style: { fontSize: 22, marginTop: 8 } }, formatClock(data.collectedAt)), h('div', { className: 'sc-muted', style: { marginTop: 4 } }, `${(data.intervalMs / 1000).toFixed(1)} s`)),
            )
          : null,
      )
    }

    function LogsTab({ t, server, initialUnit, tick }) {
      const [source, setSource] = useState(initialUnit ? 'service' : 'system')
      const [unit, setUnit] = useState(initialUnit || '')
      const [lines, setLines] = useState(120)
      const [auto, setAuto] = useState(false)
      const [query, setQuery] = useState('')
      const [state, setState] = useState({ loading: true, data: null, error: null })
      const [units, setUnits] = useState(null)
      const [unitsError, setUnitsError] = useState(null)
      const aliveRef = useRef(true)
      const lastTick = useRef(tick)

      useEffect(() => {
        if (source !== 'service' || units) return
        let alive = true
        setUnitsError(null)
        api(`services?id=${encodeURIComponent(server.id)}`)
          .then((data) => {
            if (!alive) return
            setUnits(data.units)
            if (!unit) {
              const preferred = data.units.find((item) => item.state === 'running') ?? data.units[0]
              if (preferred) setUnit(preferred.name)
            }
          })
          .catch((error) => {
            if (alive) {
              setUnits([])
              setUnitsError(error.message)
            }
          })
        return () => {
          alive = false
        }
      }, [source, units, unit, server.id])

      const load = useCallback(async () => {
        if (source === 'service' && !unit) {
          setState((current) => ({ ...current, loading: false }))
          return
        }
        setState((current) => ({ ...current, loading: !current.data, error: null }))
        try {
          const params = new URLSearchParams({ id: server.id, source, lines: String(lines) })
          if (source === 'service') params.set('unit', unit)
          const data = await api(`logs?${params.toString()}`)
          if (aliveRef.current) setState({ loading: false, data, error: null })
        } catch (error) {
          if (aliveRef.current) setState((current) => ({ ...current, loading: false, error: error.message }))
        }
      }, [server.id, source, unit, lines])

      useEffect(() => {
        aliveRef.current = true
        load()
        return () => {
          aliveRef.current = false
        }
      }, [load])

      useEffect(() => {
        if (tick !== lastTick.current) {
          lastTick.current = tick
          load()
        }
      }, [tick, load])

      useEffect(() => {
        if (!auto) return undefined
        const timer = setInterval(load, 15000)
        return () => clearInterval(timer)
      }, [auto, load])

      const entries = state.data?.lines ?? []
      const filtered = useMemo(() => {
        if (!query.trim()) return entries
        const value = query.trim().toLowerCase()
        return entries.filter((line) => line.raw.toLowerCase().includes(value))
      }, [entries, query])

      const listRef = useRef(null)
      useEffect(() => {
        const element = listRef.current
        if (element) element.scrollTop = element.scrollHeight
      }, [entries.length, query])

      return h(
        'div',
        { className: 'sc-inner' },
        h(
          'div',
          { className: 'sc-toolbar' },
          h(
            'div',
            { className: 'sc-segmented' },
            ['system', 'service', 'nginx'].map((item) =>
              h('button', { key: item, className: source === item ? 'is-on' : '', 'aria-pressed': source === item, onClick: () => setSource(item) }, t(`logs.${item}`)),
            ),
          ),
          source === 'service'
            ? h(
                'select',
                { className: 'sc-select', value: unit, onChange: (event) => setUnit(event.target.value), style: { minWidth: 220 } },
                h('option', { value: '' }, t('logs.pickUnit')),
                (units ?? []).map((item) => h('option', { key: item.name, value: item.name }, `${item.name}  ${item.description ? `— ${item.description}` : ''}`)),
              )
            : null,
          h(
            'select',
            { className: 'sc-select', value: lines, onChange: (event) => setLines(Number(event.target.value)), style: { minWidth: 90 }, 'aria-label': t('logs.lines') },
            [60, 120, 200, 400].map((value) => h('option', { key: value, value }, `${value}`)),
          ),
          h(
            'div',
            { style: { position: 'relative', flex: 1, minWidth: 180 } },
            h('span', { style: { position: 'absolute', left: 10, top: 10, color: 'var(--dsw-alias-label-secondary)', pointerEvents: 'none' } }, h(Icon, { name: 'search', size: 14 })),
            h('input', { className: 'sc-input', style: { paddingLeft: 30 }, placeholder: t('logs.filter'), value: query, onChange: (event) => setQuery(event.target.value), 'aria-label': t('logs.filter') }),
          ),
          h(
            'label',
            { className: 'sc-check' },
            h('input', { type: 'checkbox', checked: auto, onChange: (event) => setAuto(event.target.checked) }),
            t('common.auto'),
          ),
          h('button', { className: 'sc-btn', onClick: load }, h(Icon, { name: 'refresh', size: 14 }), t('common.refresh')),
        ),
        state.error ? h(ErrorBox, { message: state.error, onRetry: load, retryLabel: t('common.retry') }) : null,
        source === 'service' && unitsError
          ? h(ErrorBox, {
              message: `${t('error.loadFailed')}: ${unitsError}`,
              onRetry: () => {
                setUnits(null)
                setUnitsError(null)
              },
              retryLabel: t('common.retry'),
            })
          : null,
        h(
          'div',
          { className: 'sc-logbox' },
          h(
            'div',
            { className: 'sc-loghead' },
            h('span', null, `${t('logs.source')}: ${source === 'system' ? t('logs.system') : source === 'service' ? `${t('logs.service')}${unit ? ` · ${unit}` : ''}` : t('logs.nginx')}`),
            h('span', null, `${state.data?.path ? `${state.data.path} · ` : ''}${filtered.length} / ${entries.length} · ${state.data?.collectedAt ? formatClock(state.data.collectedAt) : '—'}`),
          ),
          source === 'service' && !units
            ? h('div', { className: 'sc-skeleton', style: { height: 280, margin: 12 } })
            : source === 'service' && units.length === 0
              ? h(Empty, { icon: 'search', title: t('logs.noUnits'), hint: t('logs.noUnitsHint') })
              : source === 'service' && !unit
                ? h(Empty, { icon: 'search', title: t('logs.pickUnit') })
                : state.loading && !state.data
                  ? h('div', { className: 'sc-skeleton', style: { height: 280, margin: 12 } })
                  : filtered.length === 0
                    ? h(Empty, { icon: 'logs', title: query.trim() ? t('logs.noMatch') : t('logs.empty'), hint: source === 'nginx' ? (state.data?.path || '/var/log/nginx/error.log') : source === 'service' ? t('logs.hintService') : t('logs.hint') })
                    : h(
                        'div',
                        { className: 'sc-loglist', ref: listRef },
                        filtered.map((line, index) =>
                          h(
                            'div',
                            { className: 'sc-logline', key: index },
                            h('div', { className: 'sc-logtime' }, logTime(line.time)),
                            h('div', { className: 'sc-logmsg' }, line.message),
                          ),
                        ),
                      ),
        ),
        h('div', { className: 'sc-hint' }, source === 'service' ? t('logs.hintService') : source === 'nginx' ? t('logs.hintNginx') : t('logs.hint')),
      )
    }

    function ConnectionForm({ t, mode, server, onClose, onSaved }) {
      const editing = mode === 'edit'
      const [form, setForm] = useState({
        name: server?.name ?? '',
        host: server?.host ?? '',
        port: server?.port ?? 22,
        username: server?.username ?? 'root',
        authType: server?.authType ?? 'password',
        note: server?.note ?? '',
        qpsCommand: server?.qpsCommand ?? '',
        execEnabled: server?.execEnabled === true,
        execAllow: Array.isArray(server?.execAllow) ? server.execAllow.join('\n') : '',
      })
      const [secret, setSecret] = useState({ password: '', privateKey: '', passphrase: '' })
      const [advanced, setAdvanced] = useState(Boolean(server?.qpsCommand || server?.execEnabled || (server?.execAllow?.length ?? 0) > 0))
      const [busy, setBusy] = useState(false)
      const [testing, setTesting] = useState(false)
      const [testResult, setTestResult] = useState(null)
      const [error, setError] = useState(null)
      const [dirty, setDirty] = useState(false)

      const update = (key) => (event) => {
        setForm((current) => ({ ...current, [key]: event.target.value }))
        setDirty(true)
        setTestResult(null)
        setError(null)
      }
      const updateFlag = (key) => (event) => {
        setForm((current) => ({ ...current, [key]: event.target.checked }))
        setDirty(true)
        setTestResult(null)
        setError(null)
      }
      const updateSecret = (key) => (event) => {
        setSecret((current) => ({ ...current, [key]: event.target.value }))
        setDirty(true)
        setTestResult(null)
        setError(null)
      }
      const requestClose = () => {
        if (busy) return
        if (dirty && !window.confirm(t('form.discard'))) return
        onClose()
      }

      const draft = () => ({
        ...(server?.id ? { id: server.id } : {}),
        name: form.name.trim(),
        host: form.host.trim(),
        port: Number(form.port) || 22,
        username: form.username.trim(),
        authType: form.authType,
        note: form.note,
        qpsCommand: form.qpsCommand,
        execEnabled: form.execEnabled,
        execAllow: form.execAllow,
      })
      const secretPayload = () => {
        const value = {}
        if (secret.password) value.password = secret.password
        if (secret.privateKey) value.privateKey = secret.privateKey
        if (secret.passphrase) value.passphrase = secret.passphrase
        return value
      }
      const validate = () => {
        if (!form.host.trim() || !form.username.trim()) {
          setError(t('form.required'))
          return false
        }
        if (!editing && form.authType === 'password' && !secret.password) {
          setError(t('form.secretRequired'))
          return false
        }
        if (!editing && form.authType === 'key' && !secret.privateKey) {
          setError(t('form.secretRequired'))
          return false
        }
        return true
      }

      const test = async () => {
        if (!validate()) return
        setTesting(true)
        setError(null)
        setTestResult(null)
        try {
          const data = await api('test', { ...(server?.id ? { id: server.id } : {}), draft: draft(), secret: secretPayload() })
          setTestResult({ ok: true, data })
        } catch (testError) {
          setTestResult({ ok: false, message: testError.message })
        } finally {
          setTesting(false)
        }
      }

      const save = async () => {
        if (!validate()) return
        setBusy(true)
        setError(null)
        try {
          const data = await api('save', { connection: draft(), secret: secretPayload(), clearSecret: false })
          onSaved(data.connection)
        } catch (saveError) {
          setError(saveError.message)
        } finally {
          setBusy(false)
        }
      }

      return h(
        Modal,
        {
          title: editing ? t('form.editTitle') : t('form.addTitle'),
          onClose: requestClose,
          closeLabel: t('common.close'),
          footer: h(
            'div',
            { style: { display: 'flex', gap: 8, width: '100%', justifyContent: 'flex-end', flexWrap: 'wrap' } },
            h('button', { className: 'sc-btn', onClick: requestClose }, t('common.cancel')),
            h('button', { className: 'sc-btn', onClick: test, disabled: testing || busy }, testing ? t('form.testing') : t('form.test')),
            h('button', { className: 'sc-btn primary', onClick: save, disabled: busy || testing }, busy ? t('form.saving') : t('common.save')),
          ),
        },
        h(
          'div',
          {
            className: 'sc-form',
            onKeyDown: (event) => {
              if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA' && !busy && !testing) {
                event.preventDefault()
                save()
              }
            },
          },
          h('div', { className: 'sc-field' }, h('label', { className: 'sc-label', htmlFor: 'sc-field-name' }, `${t('form.name')} (${t('form.optional')})`), h('input', { id: 'sc-field-name', className: 'sc-input', value: form.name, onChange: update('name'), placeholder: t('form.namePlaceholder'), autoFocus: true })),
          h('div', { className: 'sc-field' }, h('label', { className: 'sc-label', htmlFor: 'sc-field-host' }, t('form.host')), h('input', { id: 'sc-field-host', className: 'sc-input', value: form.host, onChange: update('host'), onBlur: () => { if (!form.name.trim() && form.host.trim()) setForm((current) => ({ ...current, name: current.host.trim() })) }, placeholder: t('form.hostPlaceholder') })),
          h('div', { className: 'sc-field' }, h('label', { className: 'sc-label', htmlFor: 'sc-field-port' }, t('form.port')), h('input', { id: 'sc-field-port', className: 'sc-input', type: 'number', min: 1, max: 65535, value: form.port, onChange: update('port') })),
          h('div', { className: 'sc-field' }, h('label', { className: 'sc-label', htmlFor: 'sc-field-username' }, t('form.username')), h('input', { id: 'sc-field-username', className: 'sc-input', value: form.username, onChange: update('username'), autoComplete: 'username' })),
          h(
            'div',
            { className: 'sc-field full' },
            h('label', { className: 'sc-label' }, t('form.auth')),
            h(
              'div',
              { className: 'sc-segmented' },
              h('button', { className: form.authType === 'password' ? 'is-on' : '', 'aria-pressed': form.authType === 'password', onClick: () => { setForm((current) => ({ ...current, authType: 'password' })); setDirty(true); setTestResult(null) } }, t('form.authPassword')),
              h('button', { className: form.authType === 'key' ? 'is-on' : '', 'aria-pressed': form.authType === 'key', onClick: () => { setForm((current) => ({ ...current, authType: 'key' })); setDirty(true); setTestResult(null) } }, t('form.authKey')),
            ),
          ),
          form.authType === 'password'
            ? h(
                'div',
                { className: 'sc-field full' },
                h('label', { className: 'sc-label', htmlFor: 'sc-field-password' }, t('form.password')),
                h('input', { id: 'sc-field-password', className: 'sc-input', type: 'password', value: secret.password, onChange: updateSecret('password'), autoComplete: 'new-password', placeholder: editing ? t('form.passwordKeep') : '' }),
                h('div', { className: 'sc-hint' }, h(Icon, { name: 'lock', size: 12 }), ' ', t('form.security')),
              )
            : h(
                'div',
                { className: 'sc-field full' },
                h('label', { className: 'sc-label', htmlFor: 'sc-field-private-key' }, t('form.privateKey')),
                h('textarea', { id: 'sc-field-private-key', className: 'sc-textarea', value: secret.privateKey, onChange: updateSecret('privateKey'), placeholder: t('form.privateKeyPlaceholder'), spellCheck: false }),
                h('div', { className: 'sc-field' }, h('label', { className: 'sc-label', htmlFor: 'sc-field-passphrase' }, `${t('form.passphrase')} (${t('form.optional')})`), h('input', { id: 'sc-field-passphrase', className: 'sc-input', type: 'password', value: secret.passphrase, onChange: updateSecret('passphrase'), autoComplete: 'new-password' })),
              ),
          h('div', { className: 'sc-field full' }, h('label', { className: 'sc-label', htmlFor: 'sc-field-note' }, t('form.note')), h('input', { id: 'sc-field-note', className: 'sc-input', value: form.note, onChange: update('note') })),
          h(
            'div',
            { className: 'sc-field full' },
            h('button', { className: 'sc-btn ghost', style: { alignSelf: 'flex-start', paddingLeft: 0 }, 'aria-expanded': advanced, 'aria-controls': 'sc-field-qps-command', onClick: () => setAdvanced((value) => !value) }, h('span', { style: { display: 'inline-flex', transform: advanced ? 'rotate(90deg)' : 'none', transition: 'transform .12s ease' } }, h(Icon, { name: 'chevron', size: 13 })), t('form.advanced')),
            advanced
              ? h(
                  'div',
                  { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                  h('label', { className: 'sc-label', htmlFor: 'sc-field-qps-command' }, t('form.qpsCommand')),
                  h('textarea', { id: 'sc-field-qps-command', className: 'sc-textarea', value: form.qpsCommand, onChange: update('qpsCommand'), spellCheck: false, placeholder: 'wc -l < /var/log/nginx/access.log' }),
                  h('div', { className: 'sc-hint' }, t('form.qpsCommandHint')),
                  h('label', { className: 'sc-check', style: { marginTop: 4 } },
                    h('input', { type: 'checkbox', checked: form.execEnabled, onChange: updateFlag('execEnabled') }),
                    t('form.execEnabled'),
                  ),
                  h('div', { className: 'sc-hint' }, t('form.execEnabledHint')),
                  h('label', { className: 'sc-label', htmlFor: 'sc-field-exec-allow', style: { marginTop: 4 } }, t('form.execAllow')),
                  h('textarea', { id: 'sc-field-exec-allow', className: 'sc-textarea', value: form.execAllow, onChange: update('execAllow'), spellCheck: false, placeholder: 'ps\ndocker ps' }),
                  h('div', { className: 'sc-hint' }, t('form.execAllowHint')),
                )
              : null,
          ),
        ),
        error ? h('div', { className: 'sc-testbox bad' }, h(Icon, { name: 'alert', size: 14 }), h('span', null, error)) : null,
        testResult
          ? h(
              'div',
              { className: `sc-testbox ${testResult.ok ? 'ok' : 'bad'}` },
              h(Icon, { name: testResult.ok ? 'check' : 'alert', size: 14 }),
              h(
                'div',
                null,
                testResult.ok
                  ? h(
                      'div',
                      null,
                      h('strong', null, t('form.testOk')),
                      ` · ${testResult.data.hostname} · ${testResult.data.os?.pretty ?? ''} · ${testResult.data.user} · ${testResult.data.latencyMs} ms`,
                    )
                  : h('div', null, `${t('form.testFailed')}: ${testResult.message}`),
              ),
            )
          : null,
      )
    }

    const AGENT_STORE_KEY = 'server-console:agent-sessions:v1'

    function loadAgentMap() {
      try {
        const parsed = JSON.parse(localStorage.getItem(AGENT_STORE_KEY) ?? '{}')
        return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
      } catch {
        return {}
      }
    }

    function saveAgentMap(map) {
      try {
        localStorage.setItem(AGENT_STORE_KEY, JSON.stringify(map))
      } catch {
        // the panel still works for this page lifetime
      }
    }

    /**
     * Next agent-history entry after removing one recorded session id.
     * Only the plugin's own pointer is dropped; the DSH Session is untouched.
     */
    function dropAgentHistory(entry, id) {
      const recorded = Array.isArray(entry?.ids) ? entry.ids : []
      const ids = recorded.filter((item) => typeof item === 'string' && item !== id)
      const previous = typeof entry?.active === 'string' ? entry.active : null
      const keepsPrevious = previous !== null && previous !== id && ids.includes(previous)
      return { ids, active: keepsPrevious ? previous : (ids[0] ?? null) }
    }

    /**
     * Whether one history row may be removed right now. Dropping the active row
     * switches the panel away from its Session, which would detach a running
     * turn: its 停止 button disappears with the panel.
     */
    function canRemoveHistoryEntry(id, sessionId, busy) {
      return !(busy === true && id === sessionId)
    }

    /**
     * First-message context for the workbench Agent: the read-only instruction
     * only matches connections that did not enable exec.
     */
    function agentBindingContext(server) {
      const head = `当前绑定服务器：${server.name}（${server.username}@${server.host}:${server.port}，连接 id: ${server.id}）。需要服务器信息时请调用 server_console 工具；`
      return server.execEnabled === true
        ? `${head}该连接已开启执行命令：exec 只直接放行白名单前缀，其它命令会先请求用户确认。`
        : `${head}只做只读操作，不要修改服务器。`
    }

    function renderInline(text, keyPrefix = 'inline') {
      const source = String(text ?? '')
      const pattern = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|\[[^\]\n]+\]\([^)\s]+\)|\*[^*\n]+\*|_[^_\n]+_)/g
      const nodes = []
      let last = 0
      let match
      let index = 0
      while ((match = pattern.exec(source)) !== null) {
        if (match.index > last) nodes.push(source.slice(last, match.index))
        const token = match[0]
        const key = `${keyPrefix}-${index++}`
        if (token.startsWith('`')) nodes.push(h('code', { key }, token.slice(1, -1)))
        else if (token.startsWith('**') || token.startsWith('__')) nodes.push(h('strong', { key }, renderInline(token.slice(2, -2), key)))
        else if (token.startsWith('~~')) nodes.push(h('del', { key }, renderInline(token.slice(2, -2), key)))
        else if (token.startsWith('*') || token.startsWith('_')) nodes.push(h('em', { key }, renderInline(token.slice(1, -1), key)))
        else {
          const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)
          if (link && /^https?:\/\//i.test(link[2])) {
            nodes.push(h('a', { key, href: link[2], target: '_blank', rel: 'noreferrer' }, link[1]))
          } else {
            nodes.push(token)
          }
        }
        last = match.index + token.length
      }
      if (last < source.length) nodes.push(source.slice(last))
      return nodes
    }

    function renderMarkdown(text) {
      const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n')
      const blocks = []
      let index = 0
      const isBlockStart = (line) => /^(#{1,6}\s|```|>\s?|[-*+]\s+|\d+\.\s+|[-*_]{3,}\s*$)/.test(line)
      while (index < lines.length) {
        const line = lines[index]
        if (!line.trim()) { index += 1; continue }
        const fence = /^```([\w-]*)\s*$/.exec(line)
        if (fence) {
          const code = []
          index += 1
          while (index < lines.length && !/^```\s*$/.test(lines[index])) code.push(lines[index++])
          index += 1
          blocks.push(h('pre', { key: `code-${index}`, className: 'sc-md-code' }, h('code', { 'data-lang': fence[1] || undefined }, code.join('\n'))))
          continue
        }
        const heading = /^(#{1,6})\s+(.*)$/.exec(line)
        if (heading) {
          const tag = `h${heading[1].length}`
          blocks.push(h(tag, { key: `h-${index}` }, renderInline(heading[2], `h-${index}`)))
          index += 1
          continue
        }
        if (/^[-*_]{3,}\s*$/.test(line)) {
          blocks.push(h('hr', { key: `hr-${index}` }))
          index += 1
          continue
        }
        if (/^>\s?/.test(line)) {
          const quote = []
          while (index < lines.length && /^>\s?/.test(lines[index])) quote.push(lines[index++].replace(/^>\s?/, ''))
          blocks.push(h('blockquote', { key: `q-${index}` }, renderMarkdown(quote.join('\n'))))
          continue
        }
        if (/^[-*+]\s+/.test(line)) {
          const items = []
          while (index < lines.length && /^[-*+]\s+/.test(lines[index])) items.push(lines[index++].replace(/^[-*+]\s+/, ''))
          blocks.push(h('ul', { key: `ul-${index}` }, items.map((item, itemIndex) => h('li', { key: itemIndex }, renderInline(item, `ul-${index}-${itemIndex}`)))))
          continue
        }
        if (/^\d+\.\s+/.test(line)) {
          const items = []
          while (index < lines.length && /^\d+\.\s+/.test(lines[index])) items.push(lines[index++].replace(/^\d+\.\s+/, ''))
          blocks.push(h('ol', { key: `ol-${index}` }, items.map((item, itemIndex) => h('li', { key: itemIndex }, renderInline(item, `ol-${index}-${itemIndex}`)))))
          continue
        }
        if (/^\|/.test(line) && index + 1 < lines.length && /^\|?[\s:|-]+\|?$/.test(lines[index + 1])) {
          const header = line.split('|').slice(1, -1).map((cell) => cell.trim())
          index += 2
          const rows = []
          while (index < lines.length && /^\|/.test(lines[index])) {
            rows.push(lines[index].split('|').slice(1, -1).map((cell) => cell.trim()))
            index += 1
          }
          blocks.push(h('div', { key: `table-${index}`, className: 'sc-md-table-wrap' }, h('table', { className: 'sc-md-table' },
            h('thead', null, h('tr', null, header.map((cell, cellIndex) => h('th', { key: cellIndex }, renderInline(cell, `th-${index}-${cellIndex}`))))),
            h('tbody', null, rows.map((row, rowIndex) => h('tr', { key: rowIndex }, row.map((cell, cellIndex) => h('td', { key: cellIndex }, renderInline(cell, `td-${index}-${rowIndex}-${cellIndex}`)))))),
          )))
          continue
        }
        const paragraph = [line]
        index += 1
        while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index]) && !/^\|/.test(lines[index])) paragraph.push(lines[index++])
        blocks.push(h('p', { key: `p-${index}` }, renderInline(paragraph.join(' '), `p-${index}`)))
      }
      return blocks
    }

    function AgentProcess({ t, items }) {
      if (!items?.length) return null
      const rows = items.map((item, index) => {
        const key = `${item.seq ?? 'process'}-${index}`
        if (item.kind === 'reasoning') {
          return h('details', { key, className: 'sc-process-row' },
            h('summary', null,
              h('span', { className: 'sc-process-icon' }, h(Icon, { name: 'activity', size: 13 })),
              h('span', { className: 'sc-process-kind' }, t('agent.thinking')),
              h('span', { className: 'sc-process-preview' }, (item.text || '').split('\n').find((line) => line.trim()) || ''),
            ),
            h('div', { className: 'sc-process-body' }, item.text),
          )
        }
        if (item.kind === 'tool-call') {
          return h('details', { key, className: 'sc-process-row' },
            h('summary', null,
              h('span', { className: 'sc-process-icon' }, h(Icon, { name: 'terminal', size: 13 })),
              h('span', { className: 'sc-process-kind' }, t('agent.toolCall')),
              h('span', { className: 'sc-process-preview' }, item.name),
            ),
            h('pre', { className: 'sc-process-body' }, item.args || '—'),
          )
        }
        return h('details', { key, className: `sc-process-row${item.error ? ' error' : ''}` },
          h('summary', null,
            h('span', { className: 'sc-process-icon' }, h(Icon, { name: item.error ? 'alert' : 'check', size: 13 })),
            h('span', { className: 'sc-process-kind' }, t('agent.toolResult')),
            h('span', { className: 'sc-process-preview' }, `${item.name}${item.error ? ` · ${item.reason || t('agent.failed')}` : ` · ${t('agent.done')}`}`),
          ),
          h('pre', { className: 'sc-process-body' }, item.text || '—'),
        )
      })
      return h('details', { className: 'sc-agent-process', open: true },
        h('summary', null,
          h('span', { className: 'sc-process-title' }, t('agent.process')),
          h('span', { className: 'sc-process-count' }, String(items.length)),
          h('span', { className: 'sc-process-chevron' }, h(Icon, { name: 'chevron', size: 12 })),
        ),
        h('div', { className: 'sc-agent-process-body' }, rows),
      )
    }

    function messageParts(content) {
      const text = []
      const reasoning = []
      const read = (block) => {
        if (typeof block === 'string') {
          text.push(block)
          return
        }
        if (block?.type === 'text' && typeof block.text === 'string') {
          text.push(block.text)
        } else if ((block?.type === 'reasoning' || block?.type === 'thinking') && (typeof block.text === 'string' || typeof block.reasoning === 'string')) {
          reasoning.push(typeof block.text === 'string' ? block.text : block.reasoning)
        } else if (block?.type === 'image') {
          text.push('[图片]')
        } else if (block?.type === 'file') {
          const name = block.name ?? block.attachment?.name
          text.push(`[文件${name ? ` ${name}` : ''}]`)
        }
      }
      if (typeof content === 'string') text.push(content)
      else if (Array.isArray(content)) content.forEach(read)
      return { text: text.filter(Boolean).join('\n').trim(), reasoning: reasoning.filter(Boolean).join('\n').trim() }
    }

    function contentText(content) {
      return messageParts(content).text
    }

    function isInternalPromptText(raw) {
      const text = String(raw ?? '').trim()
      if (!text) return false
      if (/<system-reminder[\s>]/i.test(text)) return true
      if (/^Time sampled while preparing turn\b/i.test(text)) return true
      if (/^Browser time zone for this request:/i.test(text)) return true
      if (/^Elapsed since the preceding model-visible message:/i.test(text)) return true
      if (/^The following information describes your current session:/i.test(text)) return true
      if (/^Current working directory:/i.test(text)) return true
      if (/^Current DSH (file policy|implementation checkout):/i.test(text)) return true
      if (/^Approval prompts are (enabled|disabled) in this session:/i.test(text)) return true
      if (/^The available skill catalog changed\./i.test(text)) return true
      if (/^<available_skills>/i.test(text)) return true
      if (/^This is an automatically generated checkpoint/i.test(text)) return true
      if (/^The conversation was compacted/i.test(text)) return true
      if (/^Current date:/i.test(text)) return true
      if (/Browser time zone for this request:/i.test(text) && /Elapsed since the preceding model-visible message:/i.test(text)) return true
      return false
    }

    function cleanUserText(raw) {
      let text = String(raw ?? '')
      if (/<system-reminder[\s\S]*/i.test(text)) {
        text = text.replace(/<system-reminder[\s\S]*/i, '')
      }
      const trimmed = text.trim()
      if (!trimmed || isInternalPromptText(trimmed)) return ''
      text = text.replace(/^当前绑定服务器：[\s\S]*?\n\n/u, '')
      return text.trim()
    }

    function chatItems(entries) {
      const items = []
      let process = null
      let live = { attemptId: '', text: '', reasoning: '' }
      const toolNames = new Map()
      const pushProcess = (item) => {
        if (!process) {
          process = { kind: 'process', items: [], seq: item.seq }
          items.push(process)
        }
        process.items.push(item)
      }
      const endProcess = () => { process = null }
      for (const entry of entries ?? []) {
        if (entry?.type === 'transient') {
          const event = entry.event
          const chunk = event?.data?.chunk
          if (event?.type === 'assistant/live-chunk' && (chunk?.type === 'text-delta' || chunk?.type === 'reasoning-delta')) {
            const attemptId = String(event.data.attemptId ?? '')
            if (live.attemptId !== attemptId) live = { attemptId, text: '', reasoning: '' }
            if (chunk.type === 'text-delta') live.text += chunk.text ?? ''
            else live.reasoning += chunk.text ?? chunk.reasoning ?? ''
          }
          continue
        }
        const event = entry?.event
        if (!event) continue
        if (event.type === 'user/message') {
          endProcess()
          const message = event.data?.message ?? event.data
          const text = cleanUserText(contentText(message?.content))
          if (text) items.push({ kind: 'user', text, seq: event.seq, time: event.time })
        } else if (event.type === 'assistant/message') {
          const parts = messageParts(event.data?.message?.content)
          if (parts.reasoning) pushProcess({ kind: 'reasoning', text: parts.reasoning, seq: event.seq })
          if (parts.text && !isInternalPromptText(parts.text)) {
            endProcess()
            items.push({ kind: 'assistant', text: parts.text, seq: event.seq, time: event.time })
          }
        } else if (event.type === 'tool/call') {
          let args = event.data?.arguments ?? ''
          try { args = JSON.stringify(JSON.parse(args), null, 2) } catch {}
          toolNames.set(event.data?.callId, event.data?.name)
          pushProcess({ kind: 'tool-call', name: event.data?.name ?? 'tool', args: String(args), seq: event.seq, time: event.time })
        } else if (event.type === 'tool/result') {
          const message = event.data?.message
          pushProcess({
            kind: 'tool-result',
            name: toolNames.get(message?.toolCallId) ?? message?.name ?? message?.toolName ?? 'tool',
            text: contentText(message?.content),
            error: message?.isError === true || event.data?.error !== undefined,
            reason: event.data?.error?.reason ?? event.data?.error?.message ?? '',
            seq: event.seq,
            time: event.time,
          })
        } else if (event.type === 'turn/end' && event.data?.reason?.kind === 'error') {
          endProcess()
          const error = event.data.reason.error
          items.push({ kind: 'error', text: error?.message ?? error?.code ?? 'turn failed', seq: event.seq, time: event.time })
        }
      }
      if (live.reasoning.trim()) pushProcess({ kind: 'reasoning', text: live.reasoning, seq: `live-${live.attemptId}` })
      if (live.text.trim()) {
        endProcess()
        items.push({ kind: 'live', text: live.text, seq: `live-${live.attemptId}` })
      }
      return items.slice(-240)
    }

    const ASK_QUESTION_TOOLS = /^(ask_user_question|ask-user-question|askUserQuestion)$/i

    function parseAskQuestions(raw) {
      if (raw === undefined || raw === null) return null
      let value = raw
      if (typeof raw === 'string') {
        try { value = JSON.parse(raw) } catch { return null }
      }
      const list = Array.isArray(value?.questions) ? value.questions : Array.isArray(value) ? value : null
      if (!list) return null
      const questions = list
        .filter((item) => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.question === 'string')
        .map((item) => ({
          id: item.id,
          question: item.question,
          ...(typeof item.detail === 'string' && item.detail ? { detail: item.detail } : {}),
          ...(typeof item.header === 'string' && item.header ? { header: item.header } : {}),
          ...(Array.isArray(item.options) ? { options: item.options.filter((option) => option && typeof option.label === 'string') } : {}),
          ...(item.multiSelect === true || item.multi_select === true ? { multiSelect: true } : {}),
          ...(item.intent && typeof item.intent === 'object' ? { intent: item.intent } : {}),
        }))
      return questions.length > 0 ? questions : null
    }

    /**
     * Pending `ask_user_question` tool calls derived from the session event window.
     * The session projection is authoritative when it is available, but a card must
     * never depend on it: the same tool call is what the Agent is actually waiting on.
     */
    function pendingAskRows(entries) {
      const calls = new Map()
      const answered = new Set()
      for (const entry of entries ?? []) {
        const event = entry?.event
        if (!event) continue
        if (event.type === 'tool/call') {
          const name = String(event.data?.name ?? '')
          if (!ASK_QUESTION_TOOLS.test(name)) continue
          const questions = parseAskQuestions(event.data?.arguments)
          if (!questions) continue
          calls.set(String(event.data?.callId ?? ''), {
            callId: String(event.data?.callId ?? ''),
            name,
            questions,
            seq: event.seq,
          })
        } else if (event.type === 'tool/result') {
          const id = event.data?.message?.toolCallId
          if (id) answered.add(String(id))
        }
      }
      return [...calls.values()].filter((row) => row.callId && !answered.has(row.callId))
    }

    function AgentQuestions({ t, sessionId, rows, remote, onError }) {
      const [drafts, setDrafts] = useState({})
      const [busy, setBusy] = useState('')
      if (!rows || rows.length === 0) return null

      const answer = async (row) => {
        const questions = row.questions ?? []
        const answers = []
        for (const question of questions) {
          const draft = drafts[`${row.key ?? row.callId}:${question.id}`] ?? {}
          const selected = draft.selected ?? []
          const custom = draft.custom?.trim() ?? ''
          if (selected.length === 0 && !custom) {
            onError(t('agent.chooseOption'))
            return
          }
          answers.push({ id: question.id, selected, ...(custom ? { custom } : {}) })
        }
        setBusy(row.callId)
        try {
          if (row.pending && typeof row.pending.answer === 'function') {
            await row.pending.answer({ answers })
          } else {
            const result = await remote.userQuestions.answer(sessionId, row.callId, { answers })
            if (result && result.ok === false) throw new Error(result.error?.message ?? t('agent.answerNotAccepted'))
            if (result && result.value === false) throw new Error(t('agent.answerNotAccepted'))
          }
        } catch (error) {
          onError(error.message)
        } finally {
          setBusy('')
        }
      }

      return h('div', { className: 'sc-agent-questions' },
        rows.map((row) => {
          const rowKey = row.key ?? row.callId
          const approval = (row.questions ?? []).some((question) => question?.intent?.kind === 'approval' || question?.intent?.kind === 'plan-review')
          return h('div', { key: rowKey, className: 'sc-question-card' },
          h('div', { className: 'sc-question-head' }, h(Icon, { name: approval ? 'lock' : 'info', size: 14 }), approval ? t('agent.permissionRequest') : t('agent.question')),
          (row.questions ?? []).map((question) => {
            const key = `${rowKey}:${question.id}`
            const draft = drafts[key] ?? { selected: [], custom: '' }
            const options = (question.options?.length
              ? question.options.map((option) => option.label)
              : question.intent?.kind === 'approval'
                ? [question.intent.approve, question.intent.reject]
                : []).filter(Boolean)
            const toggle = (label) => {
              setDrafts((current) => {
                const currentDraft = current[key] ?? { selected: [], custom: '' }
                const selected = question.multiSelect
                  ? currentDraft.selected.includes(label) ? currentDraft.selected.filter((item) => item !== label) : [...currentDraft.selected, label]
                  : [label]
                return { ...current, [key]: { ...currentDraft, selected } }
              })
            }
            return h('div', { key: question.id, className: 'sc-question' },
              h('div', { className: 'sc-question-title' }, question.header ? `${question.header} · ` : '', question.question),
              question.detail ? h('div', { className: 'sc-question-detail' }, question.detail) : null,
              options.length > 0
                ? h('div', { className: 'sc-question-options' }, options.map((label) =>
                    h('button', {
                      key: label,
                      className: `sc-btn${draft.selected.includes(label) ? ' primary' : ''}`,
                      onClick: () => toggle(label),
                    }, label),
                  ))
                : h('input', {
                    className: 'sc-input',
                    placeholder: t('agent.customAnswer'),
                    value: draft.custom,
                    onChange: (event) => setDrafts((current) => ({ ...current, [key]: { ...(current[key] ?? { selected: [] }), custom: event.target.value } })),
                  }),
            )
          }),
          h('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: 8 } },
            h('button', { className: 'sc-btn primary', disabled: busy === row.callId, onClick: () => answer(row) }, busy === row.callId ? t('agent.sending') : t('agent.answer')),
          ),
          )
        })
      )
    }

    function permissionLabel(t, value, name) {
      if (value === 'read-only') return t('permission.readOnly')
      if (value === 'workspace-write') return t('permission.workspaceWrite')
      if (value === 'danger-full-access') return t('permission.fullAccess')
      if (value === 'auto') return t('permission.autoReview')
      return name || value
    }

    function PermissionSelect({ t, session, remote, onError }) {
      const [catalog, setCatalog] = useState(null)
      const [current, setCurrent] = useState('')
      const [open, setOpen] = useState(false)
      const [loading, setLoading] = useState(true)
      const [error, setError] = useState(null)
      const [pending, setPending] = useState(null)
      const [busy, setBusy] = useState(false)
      const rootRef = useRef(null)
      const aliveRef = useRef(true)

      useEffect(() => {
        aliveRef.current = true
        if (!session?.projections?.faceOf) {
          setLoading(false)
          return undefined
        }
        const face = session.projections.faceOf('permissions')
        const read = () => {
          if (!aliveRef.current) return
          const value = face.getSnapshot()?.currentValue
          if (typeof value === 'string') setCurrent(value)
        }
        read()
        const stop = face.subscribe?.(read)
        return () => {
          aliveRef.current = false
          stop?.()
        }
      }, [session])

      const loadCatalog = useCallback(async () => {
        if (!remote?.permissionPresets?.catalog) {
          setLoading(false)
          setError(t('permission.unavailable'))
          return
        }
        setLoading(true)
        setError(null)
        try {
          const result = await remote.permissionPresets.catalog()
          if (!result.ok) throw new Error(result.error?.message ?? t('permission.unavailable'))
          const options = result.value?.options ?? []
          if (!Array.isArray(options) || options.length === 0) throw new Error(t('permission.unavailable'))
          setCatalog({ options })
        } catch (cause) {
          setError(cause.message)
        } finally {
          setLoading(false)
        }
      }, [remote, t])

      useEffect(() => { loadCatalog() }, [loadCatalog])

      useEffect(() => {
        if (!open) return undefined
        const onPointer = (event) => {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
        }
        const onKey = (event) => { if (event.key === 'Escape') setOpen(false) }
        document.addEventListener('pointerdown', onPointer)
        document.addEventListener('keydown', onKey)
        return () => {
          document.removeEventListener('pointerdown', onPointer)
          document.removeEventListener('keydown', onKey)
        }
      }, [open])

      const submit = async (value) => {
        if (!session) return
        setBusy(true)
        setError(null)
        try {
          const result = await session.command(`/permission ${value}`)
          if (!result.ok) throw new Error(result.error?.message ?? t('permission.failed'))
          if (result.value?.matched === false) throw new Error(t('permission.notSupported'))
          setCurrent(value)
        } catch (cause) {
          setError(cause.message)
          onError?.(cause.message)
        } finally {
          setBusy(false)
        }
      }

      const choose = async (value) => {
        setOpen(false)
        if (!value || value === current || busy) return
        if (value === 'danger-full-access' || value === 'auto') {
          setPending(value)
          return
        }
        await submit(value)
      }

      const confirm = async () => {
        const value = pending
        setPending(null)
        await submit(value)
      }

      if (!session) return h('span', { className: 'sc-agent-permission is-static' }, h(Icon, { name: 'lock', size: 12 }), t('permission.label'))
      const currentName = catalog?.options.find((option) => option.value === current)?.name
      const label = current ? permissionLabel(t, current, currentName) : loading ? t('permission.loading') : t('permission.label')

      return h('div', { className: 'sc-permission', ref: rootRef },
        h('button', {
          className: 'sc-agent-permission',
          title: error || t('permission.hint'),
          'aria-label': t('permission.switch'),
          'aria-expanded': open ? 'true' : 'false',
          disabled: busy,
          onClick: () => {
            if (!catalog && !loading) loadCatalog()
            setOpen((value) => !value)
          },
        },
          h(Icon, { name: 'lock', size: 12 }),
          h('span', { className: 'sc-agent-permission-label' }, label),
          h('span', { className: `sc-permission-chevron${open ? ' is-open' : ''}` }, h(Icon, { name: 'chevron', size: 11 })),
        ),
        open
          ? h('div', { className: 'sc-permission-menu', role: 'menu', 'aria-label': t('permission.label') },
              catalog
                ? catalog.options.map((option) => {
                    const active = option.value === current
                    return h('button', {
                      key: option.value,
                      className: `sc-permission-option${active ? ' is-active' : ''}`,
                      role: 'menuitemradio',
                      'aria-checked': active ? 'true' : 'false',
                      onClick: () => choose(option.value),
                    },
                      h('span', { className: 'sc-permission-check' }, active ? h(Icon, { name: 'check', size: 12 }) : null),
                      h('span', { className: 'sc-permission-copy' },
                        h('span', { className: 'sc-permission-name' }, permissionLabel(t, option.value, option.name)),
                        option.description ? h('span', { className: 'sc-permission-desc' }, option.description) : null,
                      ),
                    )
                  })
                : loading
                  ? h('div', { className: 'sc-permission-loading' }, t('permission.loading'))
                  : h('div', { className: 'sc-permission-loading error' },
                      h('span', null, error || t('permission.unavailable')),
                      h('button', { className: 'sc-btn', onClick: loadCatalog }, t('common.retry')),
                    ),
            )
          : null,
        pending
          ? h(Modal, {
              title: t('permission.confirmTitle'),
              onClose: () => { if (!busy) setPending(null) },
              closeLabel: t('common.close'),
              footer: h('div', { style: { display: 'flex', gap: 8, justifyContent: 'flex-end', width: '100%' } },
                h('button', { className: 'sc-btn', onClick: () => setPending(null), disabled: busy }, t('common.cancel')),
                h('button', { className: 'sc-btn primary', onClick: confirm, disabled: busy }, busy ? t('permission.switching') : t('permission.confirmAction')),
              ),
            },
              h('div', { className: 'sc-permission-warning' },
                h(Icon, { name: 'alert', size: 18 }),
                h('div', null,
                  h('div', { className: 'sc-permission-warning-title' }, permissionLabel(t, pending)),
                  h('div', { className: 'sc-permission-warning-text' }, t('permission.confirmBody')),
                ),
              ),
            )
          : null,
        error ? h('span', { className: 'sc-permission-error', title: error }) : null,
      )
    }

    /**
     * Sessions created for a saved server are ordinary DSH sessions, so they are
     * catalogued like any other. Run them in the plugin's own workspace directory and
     * register that directory as a DSH workspace, so the session list groups them
     * together instead of mixing them into a project.
     */
    async function agentSessionOptions(remote, workspaceDir) {
      const home = remote?.$host?.home
      const cwd = typeof workspaceDir === 'string' && workspaceDir.trim()
        ? workspaceDir
        : typeof home === 'string' && home.trim()
          ? `${home.replace(/[\\/]+$/, '')}/server-console-sessions`
          : ''
      if (!cwd) return { options: {}, fallback: {} }
      try {
        const created = await remote?.workspace?.create({ path: cwd })
        const workspaceId = created?.ok ? created.value?.workspace?.workspaceId : undefined
        // `session.create` takes a workspace or a cwd, never both.
        if (typeof workspaceId === 'string') return { options: { workspaceId }, fallback: { cwd } }
      } catch {
        // An unregistered workspace still groups by cwd; never block the session on it.
      }
      return { options: { cwd }, fallback: {} }
    }

    function AgentPanel({ t, server, dshCtx, width = 340, workspaceDir = '', contextRefs = [], onRemoveContext, onClearContext, onToast }) {
      const sessions = dshCtx.sessions
      const remote = dshCtx.remote
      const fileUpload = dshCtx.fileUpload
      const [map, setMap] = useState(loadAgentMap)
      const rawEntry = map[server.id]
      const entry = rawEntry && Array.isArray(rawEntry.ids)
        ? { ids: rawEntry.ids.filter((id) => typeof id === 'string'), active: typeof rawEntry.active === 'string' ? rawEntry.active : null }
        : { ids: [], active: null }
      const [sessionId, setSessionId] = useState(entry.active ?? null)
      const [binding, setBinding] = useState(null)
      const [windowState, setWindowState] = useState(null)
      const [snapshot, setSnapshot] = useState(null)
      const [questions, setQuestions] = useState([])
      const [pendingCard, setPendingCard] = useState(null)
      const [retryKey, setRetryKey] = useState(0)
      const [error, setError] = useState(null)
      const [draft, setDraft] = useState('')
      const [sending, setSending] = useState(false)
      const [elapsed, setElapsed] = useState(0)
      const [attachments, setAttachments] = useState([])
      const [historyOpen, setHistoryOpen] = useState(false)
      const [loadingOlder, setLoadingOlder] = useState(false)
      const [olderTick, setOlderTick] = useState(0)
      const [clearArmed, setClearArmed] = useState(false)
      const [, setHistoryTick] = useState(0)
      const creatingRef = useRef(false)
      const logRef = useRef(null)
      const inputRef = useRef(null)
      const fileInputRef = useRef(null)
      const historyRef = useRef(null)
      const uploadSeq = useRef(0)
      const stickRef = useRef(true)
      const olderBusyRef = useRef(false)
      const olderAnchorRef = useRef(null)

      useEffect(() => {
        saveAgentMap(map)
      }, [map])

      useEffect(() => {
        if (!sessions?.list?.subscribe) return undefined
        return sessions.list.subscribe(() => setHistoryTick((value) => value + 1))
      }, [sessions])

      useEffect(() => {
        setAttachments([])
      }, [sessionId])

      useEffect(() => {
        if (!historyOpen) return undefined
        const close = () => {
          setHistoryOpen(false)
          setClearArmed(false)
        }
        const onPointer = (event) => {
          if (historyRef.current && !historyRef.current.contains(event.target)) close()
        }
        const onKey = (event) => { if (event.key === 'Escape') close() }
        document.addEventListener('pointerdown', onPointer)
        document.addEventListener('keydown', onKey)
        return () => {
          document.removeEventListener('pointerdown', onPointer)
          document.removeEventListener('keydown', onKey)
        }
      }, [historyOpen])

      const record = useCallback((id) => {
        setMap((current) => {
          const previous = current[server.id] ?? { ids: [], active: null }
          const previousIds = Array.isArray(previous.ids) ? previous.ids.filter((item) => typeof item === 'string') : []
          const ids = [id, ...previousIds.filter((item) => item !== id)].slice(0, 8)
          return { ...current, [server.id]: { ids, active: id } }
        })
        setSessionId(id)
        setDraft('')
      }, [server.id])

      const createSession = useCallback(async () => {
        if (creatingRef.current) return null
        creatingRef.current = true
        setError(null)
        try {
          const create = async (options) => {
            if (typeof sessions.create === 'function') return sessions.create(options)
            const result = await remote.session.create(options)
            if (!result?.ok) throw new Error(result?.error?.message ?? t('agent.createFailed'))
            try { await sessions.refresh() } catch {}
            return result.value.sessionId
          }
          const { options, fallback } = await agentSessionOptions(remote, workspaceDir)
          let id
          try {
            id = await create(options)
          } catch (cause) {
            // A Host that rejects the dedicated workspace still gets a usable session.
            if (!fallback.cwd) throw cause
            id = await create(fallback)
          }
          record(id)
          return id
        } catch (cause) {
          setError(cause.message)
          return null
        } finally {
          creatingRef.current = false
        }
      }, [record, remote, sessions, t, workspaceDir])

      useEffect(() => {
        if (!sessionId && !creatingRef.current) {
          createSession()
        }
      }, [sessionId, createSession])

      useEffect(() => {
        // Reset before the guard: a cleared session must not keep showing the
        // previous conversation on a released binding.
        setBinding(null)
        setSnapshot(null)
        setWindowState(null)
        setQuestions([])
        setError(null)
        if (!sessionId) return undefined
        let cancelled = false
        let reference
        const disposers = []
        const start = async () => {
          try {
            reference = sessions.retain(sessionId, { source: 'controllerOperation' })
            const nextBinding = await reference.ready
            if (cancelled) return
            setBinding(nextBinding)
            const syncWindow = () => setWindowState(nextBinding.eventSource.getSnapshot())
            const syncSnapshot = () => setSnapshot(nextBinding.session.getSnapshot())
            syncWindow()
            syncSnapshot()
            disposers.push(nextBinding.eventSource.subscribe(syncWindow))
            disposers.push(nextBinding.session.subscribe(syncSnapshot))
            const questionFace = nextBinding.session.projections.faceOf('userQuestions')
            const syncQuestions = () => setQuestions(questionFace.getSnapshot()?.active ?? [])
            syncQuestions()
            disposers.push(questionFace.subscribe(syncQuestions))
          } catch (cause) {
            if (!cancelled) setError(cause.message)
          }
        }
        start()
        return () => {
          cancelled = true
          for (const dispose of disposers) {
            try { dispose() } catch {}
          }
          try { reference?.release() } catch {}
        }
      }, [sessionId, sessions, retryKey])

      useEffect(() => {
        const source = dshCtx?.uiSession?.pendingInteractions
        if (!source || !sessionId) {
          setPendingCard(null)
          return undefined
        }
        const sync = () => {
          const value = source.getSnapshot()?.get?.(sessionId) ?? null
          setPendingCard(value && (value.kind === 'question' || value.kind === 'plan-review') ? value : null)
        }
        sync()
        return source.subscribe(sync)
      }, [dshCtx, sessionId])

      const items = useMemo(() => chatItems(windowState?.entries ?? []), [windowState])
      const running = snapshot?.running === true
      const busy = running || sending
      const questionRows = useMemo(() => {
        const derived = pendingAskRows(windowState?.entries ?? [])
        const seen = new Set(derived.map((row) => row.callId))
        const extra = (questions ?? []).filter((row) => row?.callId && !seen.has(row.callId))
        const rows = [...derived, ...extra]
        if (!pendingCard) return rows
        // The live request carries the answer channel (a Remote waterfall for
        // blocking asks, the reply RPC for timed ones); it wins over the rows
        // reconstructed from the log, which can only display.
        const pendingCallId = pendingCard.callId ?? null
        const rest = pendingCallId ? rows.filter((row) => row.callId !== pendingCallId) : []
        return [{
          callId: pendingCallId ?? pendingCard.key,
          key: pendingCard.key,
          questions: pendingCard.questions ?? [],
          state: pendingCard.state,
          pending: pendingCard,
        }, ...rest]
      }, [windowState, questions, pendingCard])
      const sessionError = snapshot?.promptError?.error?.message ?? snapshot?.lastAgentError ?? null
      const displayError = error ?? sessionError
      const historyIds = [...new Set([sessionId, ...(entry.ids ?? [])].filter(Boolean))].slice(0, 8)
      const titleOf = (id) => {
        const item = sessions?.list?.getSnapshot()?.byId?.[id]
        return item?.displayTitle ?? item?.title ?? `${t('agent.sessionFallback')} ${String(id).slice(-6)}`
      }

      const switchSession = (id) => {
        if (!id) return
        setHistoryOpen(false)
        setClearArmed(false)
        if (id === sessionId) return
        setMap((current) => ({
          ...current,
          [server.id]: { ids: historyIds, active: id },
        }))
        setSessionId(id)
        setDraft('')
        setAttachments([])
      }

      // Dropping a pointer only: the DSH Session, its log and its messages stay intact.
      const removeHistory = (id) => {
        setClearArmed(false)
        const next = dropAgentHistory(entry, id)
        setMap((current) => ({ ...current, [server.id]: { ids: next.ids, active: next.active } }))
        // The dropdown only exists above one entry; drop the open flag with it,
        // otherwise it pops open again once a new session makes it two.
        if (next.ids.length <= 1) setHistoryOpen(false)
        if (id === sessionId) {
          setSessionId(next.active)
          setDraft('')
          setAttachments([])
        }
        onToast?.(t('agent.historyRemoved'))
      }

      const clearHistory = () => {
        setClearArmed(false)
        setHistoryOpen(false)
        setMap((current) => ({ ...current, [server.id]: { ids: [], active: null } }))
        setSessionId(null)
        setDraft('')
        setAttachments([])
        onToast?.(t('agent.historyCleared'))
      }

      const addFiles = async (fileList) => {
        const files = Array.from(fileList ?? []).filter(Boolean)
        if (!files.length || !sessionId || !fileUpload || busy) return
        const pending = files.map((file) => ({
          id: `upload-${Date.now()}-${++uploadSeq.current}`,
          name: file.name || 'file',
          size: file.size,
          status: 'uploading',
          receiptId: null,
          error: null,
        }))
        setAttachments((current) => [...current, ...pending])
        await Promise.all(pending.map(async (item, index) => {
          try {
            const result = await fileUpload.upload(sessionId, files[index], files[index].name)
            if (!result?.ok) throw new Error(result?.error?.message ?? t('agent.uploadFailed'))
            setAttachments((current) => current.map((entryItem) => entryItem.id === item.id
              ? { ...entryItem, status: 'ready', receiptId: result.value.receiptId }
              : entryItem))
          } catch (cause) {
            setAttachments((current) => current.map((entryItem) => entryItem.id === item.id
              ? { ...entryItem, status: 'error', error: cause.message }
              : entryItem))
          }
        }))
      }

      const removeAttachment = (id) => {
        setAttachments((current) => current.filter((item) => item.id !== id))
      }

      useEffect(() => {
        if (!busy) {
          setElapsed(0)
          return undefined
        }
        const started = Date.now()
        const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000)
        return () => clearInterval(timer)
      }, [busy])

      useEffect(() => {
        const node = inputRef.current
        if (!node) return
        node.style.height = 'auto'
        node.style.height = `${Math.min(140, Math.max(24, node.scrollHeight))}px`
      }, [draft])

      useLayoutEffect(() => {
        const node = logRef.current
        const anchor = olderAnchorRef.current
        if (!node || !anchor) return
        olderAnchorRef.current = null
        node.scrollTop = anchor.top + Math.max(0, node.scrollHeight - anchor.height)
      }, [olderTick])

      const bottomKey = items.length + (items[items.length - 1]?.text?.length ?? 0)
      useEffect(() => {
        const node = logRef.current
        if (node && stickRef.current) node.scrollTop = node.scrollHeight
      }, [bottomKey, running, questionRows.length])

      const send = async () => {
        const text = draft.trim()
        const readyAttachments = attachments.filter((item) => item.status === 'ready' && item.receiptId)
        const uploading = attachments.some((item) => item.status === 'uploading')
        const refs = contextRefs ?? []
        if ((!text && readyAttachments.length === 0 && refs.length === 0) || !binding || sending || uploading) return
        setSending(true)
        setError(null)
        try {
          if (text.startsWith('/') && readyAttachments.length === 0) {
            const result = await binding.session.command(text)
            if (!result.ok) throw new Error(result.error.message)
            setDraft('')
            stickRef.current = true
            return
          }
          const first = binding.session.getSnapshot().blank || !items.some((item) => item.kind === 'user')
          const context = agentBindingContext(server)
          const refLines = refs.map((ref) => `- ${contextRefUrl(server, ref)}`)
          const refBlock = refLines.length
            ? `${text ? '\n\n' : ''}上下文文件：\n${refLines.join('\n')}`
            : ''
          const promptText = first ? `${context}${text ? `\n\n${text}` : ''}${refBlock}` : `${text}${refBlock}`
          const content = promptText ? [{ type: 'text', text: promptText }] : []
          for (const attachment of readyAttachments) content.push({ type: 'file', receiptId: attachment.receiptId })
          const result = await binding.session.prompt(content, 'queue')
          if (!result.ok) throw new Error(result.error.message)
          setDraft('')
          setAttachments([])
          onClearContext?.()
          stickRef.current = true
        } catch (cause) {
          setError(cause.message)
        } finally {
          setSending(false)
        }
      }

      const stop = async () => {
        if (!binding) return
        try { await binding.session.cancel() } catch (cause) { setError(cause.message) }
      }

      const loadOlder = async () => {
        if (!binding || olderBusyRef.current) return
        const node = logRef.current
        if (node) olderAnchorRef.current = { top: node.scrollTop, height: node.scrollHeight }
        olderBusyRef.current = true
        setLoadingOlder(true)
        try {
          await binding.session.loadOlder()
          binding.session.consumeOlder?.()
        } catch (cause) {
          olderAnchorRef.current = null
          setError(cause.message)
        } finally {
          olderBusyRef.current = false
          setLoadingOlder(false)
          setOlderTick((value) => value + 1)
        }
      }

      const head = h('div', { className: 'sc-agent-head' },
        h('div', { style: { minWidth: 0, flex: 1 } },
          h('div', { className: 'sc-eyebrow' }, 'DSH Agent'),
          h('div', { className: 'sc-agent-server', title: `${server.name} · ${server.host}` }, `${server.name} · ${server.host}`),
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 6 } },
        h('button', {
          className: 'sc-agent-history-btn',
          title: t('agent.newSession'),
          'aria-label': t('agent.newSession'),
          disabled: busy || creatingRef.current,
          onClick: () => { setHistoryOpen(false); createSession() },
        }, h(Icon, { name: 'plus', size: 14 })),
        historyIds.length > 1
          ? h('div', { className: 'sc-agent-history', ref: historyRef },
              h('button', {
                className: 'sc-agent-history-btn',
                title: t('agent.history'),
                'aria-label': t('agent.history'),
                'aria-expanded': historyOpen ? 'true' : 'false',
                onClick: () => {
                  setHistoryOpen((value) => !value)
                  setClearArmed(false)
                },
              }, h(Icon, { name: 'history', size: 14 })),
              historyOpen
                ? h('div', { className: 'sc-agent-history-menu', role: 'menu' },
                    h('div', { className: 'sc-agent-history-title' }, t('agent.history')),
                    historyIds.map((id) => h('div', { key: id, className: 'sc-agent-history-row' },
                      h('button', {
                        className: `sc-agent-history-item${id === sessionId ? ' is-active' : ''}`,
                        role: 'menuitemradio',
                        'aria-checked': id === sessionId ? 'true' : 'false',
                        onClick: () => switchSession(id),
                      },
                        h('span', { className: 'sc-agent-history-check' }, id === sessionId ? h(Icon, { name: 'check', size: 12 }) : null),
                        h('span', { className: 'sc-agent-history-label' }, titleOf(id)),
                      ),
                      h('button', {
                        className: 'sc-agent-history-remove',
                        title: t('agent.removeHistory'),
                        'aria-label': `${t('agent.removeHistory')} ${titleOf(id)}`,
                        disabled: !canRemoveHistoryEntry(id, sessionId, busy),
                        onClick: () => removeHistory(id),
                      }, h(Icon, { name: 'trash', size: 12 })),
                    )),
                    clearArmed
                      ? h('div', { className: 'sc-agent-history-confirm' },
                          h('button', { className: 'sc-btn primary', disabled: busy, onClick: clearHistory }, t('agent.clearHistoryConfirm')),
                          h('button', { className: 'sc-btn', onClick: () => setClearArmed(false) }, t('common.cancel')),
                        )
                      : h('button', {
                          className: 'sc-agent-history-clear',
                          disabled: busy,
                          onClick: () => setClearArmed(true),
                        }, t('agent.clearHistory')),
                  )
                : null,
            )
          : null,
        ),
      )

      return h('aside', { className: 'sc-agent', 'aria-label': t('agent.title'), style: { width: `${width}px`, flexBasis: `${width}px` } },
        head,
        h('div', { className: 'sc-agent-context' },
          h(Icon, { name: 'lock', size: 12 }),
          h('span', null, t('agent.boundHint')),
        ),
        displayError ? h('div', { style: { padding: '0 12px' } }, h(ErrorBox, { message: displayError, onRetry: sessionId ? () => { setError(null); setRetryKey((value) => value + 1) } : () => createSession(), retryLabel: t('common.retry') })) : null,
        h('div', { className: 'sc-agent-log', ref: logRef, onScroll: (event) => {
          const node = event.currentTarget
          stickRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 40
          if (node.scrollTop <= 24 && windowState?.hasMore && !olderBusyRef.current) void loadOlder()
        } },
          windowState?.hasMore
            ? h('button', {
                className: 'sc-btn ghost sc-agent-more',
                disabled: loadingOlder,
                onClick: () => { void loadOlder() },
              }, loadingOlder ? t('agent.loadingOlder') : t('agent.loadOlder'))
            : null,
          !binding && !error
            ? h('div', { className: 'sc-agent-loading' }, h('div', { className: 'sc-skeleton', style: { height: 54 } }), h('div', { className: 'sc-skeleton', style: { height: 84 } }), h('div', { className: 'sc-skeleton', style: { height: 42 } }))
            : items.length === 0
              ? h('div', { className: 'sc-agent-empty' }, h(Icon, { name: 'terminal', size: 20 }), h('div', null, t('agent.empty')), h('div', { className: 'sc-muted' }, t('agent.emptyHint')))
              : items.map((item, index) => {
                  if (item.kind === 'user') {
                    return h('div', { key: `${item.seq}-${index}`, className: 'sc-agent-msg user' },
                      h('div', { className: 'sc-agent-bubble' }, item.text),
                      h('div', { className: 'sc-agent-meta' },
                        h('span', null, item.time ? formatTimeShort(item.time) : ''),
                        h('button', {
                          className: 'sc-agent-copy',
                          title: t('agent.copy'),
                          'aria-label': t('agent.copy'),
                          onClick: () => { navigator.clipboard?.writeText(item.text)?.catch(() => {}) },
                        }, h(Icon, { name: 'copy', size: 12 })),
                      ),
                    )
                  }
                  if (item.kind === 'process') return h(AgentProcess, { key: `process-${item.seq}-${index}`, t, items: item.items })
                  if (item.kind === 'assistant' || item.kind === 'live') {
                    return h('div', { key: `${item.seq}-${index}`, className: `sc-agent-msg assistant${item.kind === 'live' ? ' is-streaming' : ''}` },
                      h('div', { className: 'sc-agent-answer' }, renderMarkdown(item.text)),
                    )
                  }
                  return h('div', { key: `${item.seq}-${index}`, className: 'sc-agent-error' }, h(Icon, { name: 'alert', size: 14 }), h('span', null, item.text))
                }),
        ),
        busy ? h('div', { className: 'sc-agent-running' },
          h('span', { className: 'sc-agent-run-icon' }, h(Icon, { name: 'send', size: 13 })),
          h('span', null, `${t('agent.running')} · ${elapsed}s`),
          h('button', { className: 'sc-btn ghost', onClick: stop }, t('agent.stop')),
        ) : null,
        h(AgentQuestions, { t, sessionId, rows: questionRows, remote, onError: setError }),
        h('div', { className: 'sc-agent-compose' },
          h('div', { className: 'sc-agent-composer' },
            h('input', {
              type: 'file',
              multiple: true,
              ref: fileInputRef,
              style: { display: 'none' },
              onChange: (event) => {
                void addFiles(event.target.files)
                event.target.value = ''
              },
            }),
            contextRefs.length > 0
              ? h('div', { className: 'sc-ctx-chips' },
                  contextRefs.map((ref) => h('div', { key: ref.key, className: 'sc-ctx-chip', title: `${ref.path}${ref.from ? `:${ref.from}${ref.to && ref.to !== ref.from ? `-${ref.to}` : ''}` : ''}` },
                    h(Icon, { name: 'file', size: 11 }),
                    h('span', { className: 'sc-ctx-chip-name' }, `${ref.name}${ref.from ? `:${ref.from}${ref.to && ref.to !== ref.from ? `-${ref.to}` : ''}` : ''}`),
                    h('button', {
                      className: 'sc-ctx-chip-x',
                      title: t('context.remove'),
                      'aria-label': `${t('context.remove')} ${ref.name}`,
                      onClick: () => onRemoveContext?.(ref.key),
                    }, h(Icon, { name: 'close', size: 10 })),
                  )),
                  h('span', { className: 'sc-ctx-chips-hint' }, t('context.hint')),
                )
              : null,
            attachments.length > 0
              ? h('div', { className: 'sc-agent-attachments' },
                  attachments.map((file) => h('div', { key: file.id, className: `sc-agent-file${file.status === 'error' ? ' is-error' : ''}`, title: file.error || file.name },
                    h(Icon, { name: 'file', size: 12 }),
                    h('span', { className: 'sc-agent-file-name' }, file.name),
                    h('span', { className: 'sc-agent-file-state' }, file.status === 'uploading' ? t('agent.uploading') : file.status === 'error' ? t('agent.uploadFailed') : ''),
                    h('button', {
                      className: 'sc-agent-file-remove',
                      title: t('agent.removeFile'),
                      'aria-label': t('agent.removeFile'),
                      onClick: () => removeAttachment(file.id),
                    }, h(Icon, { name: 'close', size: 10 })),
                  )),
                )
              : null,
            h('textarea', {
              ref: inputRef,
              className: 'sc-agent-input',
              rows: 1,
              value: draft,
              placeholder: binding ? t('agent.placeholder') : t('agent.preparing'),
              disabled: !binding,
              onChange: (event) => setDraft(event.target.value),
              onKeyDown: (event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  send()
                }
              },
            }),
            h('div', { className: 'sc-agent-toolbar' },
              h('button', {
                className: 'sc-agent-plus',
                title: t('agent.attachFile'),
                'aria-label': t('agent.attachFile'),
                disabled: !sessionId || !fileUpload || busy || attachments.some((item) => item.status === 'uploading'),
                onClick: () => fileInputRef.current?.click(),
              }, h(Icon, { name: 'plus', size: 15 })),
              h(PermissionSelect, { t, session: binding?.session, remote, onError: setError }),
              h('button', {
                className: 'sc-agent-send',
                title: busy ? t('agent.stop') : t('agent.send'),
                'aria-label': busy ? t('agent.stop') : t('agent.send'),
                disabled: !busy && (!binding
                  || attachments.some((item) => item.status === 'uploading')
                  || (!draft.trim() && !attachments.some((item) => item.status === 'ready' && item.receiptId))),
                onClick: () => { if (busy) stop(); else send() },
              }, h(Icon, { name: busy ? 'stopSquare' : 'send', size: 16 })),
            ),
          ),
        ),
      )
    }

    function DeleteDialog({ t, server, onClose, onDelete }) {
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)
      return h(
        Modal,
        {
          title: t('form.deleteTitle'),
          onClose: () => { if (!busy) onClose() },
          closeLabel: t('common.close'),
          footer: h(
            'div',
            { style: { display: 'flex', gap: 8, width: '100%', justifyContent: 'flex-end' } },
            h('button', { className: 'sc-btn', onClick: onClose }, t('common.cancel')),
            h(
              'button',
              {
                className: 'sc-btn danger',
                disabled: busy,
                onClick: async () => {
                  setBusy(true)
                  setError(null)
                  try {
                    await onDelete(server)
                  } catch (deleteError) {
                    setError(deleteError.message)
                    setBusy(false)
                  }
                },
              },
              busy ? t('form.deleting') : t('form.deleteConfirm'),
            ),
          ),
        },
        h('div', { style: { fontSize: 13, lineHeight: 1.7 } }, h('strong', null, server.name), ` (${server.username}@${server.host}:${server.port})`),
        h('div', { className: 'sc-hint', style: { marginTop: 8 } }, t('form.deleteBody')),
        error ? h('div', { className: 'sc-testbox bad' }, h(Icon, { name: 'alert', size: 14 }), h('span', null, error)) : null,
      )
    }

    class TabBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      componentDidCatch(error) {
        console.error('[server-console] tab render failed', error)
      }

      render() {
        const error = this.state.error
        if (!error) return this.props.children
        return this.props.fallback ? this.props.fallback(error) : null
      }
    }

    function ServerConsolePanel({ t, localeCtx }) {
      const [connections, setConnections] = useState(null)
      const [loadError, setLoadError] = useState(null)
      const [workspaceDir, setWorkspaceDir] = useState('')
      const [selectedId, setSelectedId] = useState(null)
      const [statuses, setStatuses] = useState({})
      const [tab, setTab] = useState('overview')
      const [tick, setTick] = useState(0)
      const [railCollapsed, setRailCollapsed] = useState(() => {
        try { return localStorage.getItem('server-console:rail-collapsed') === '1' } catch { return false }
      })
      const [mainCollapsed, setMainCollapsed] = useState(() => {
        try { return localStorage.getItem('server-console:main-collapsed') === '1' } catch { return false }
      })
      const [railWidth, setRailWidth] = useState(() => loadLayoutNumber('server-console:rail-width', 252, 180, 440))
      const [agentWidth, setAgentWidth] = useState(() => loadLayoutNumber('server-console:agent-width', 340, 280, 640))
      const [filesWidth, setFilesWidth] = useState(() => loadLayoutNumber('server-console:files-width', 400, 280, 1600))
      const [termHeight, setTermHeight] = useState(() => loadLayoutNumber('server-console:term-height', 300, 120, 760))
      const [contextRefs, setContextRefs] = useState([])
      const [dialog, setDialog] = useState(null)
      const [deleting, setDeleting] = useState(null)
      const [logUnit, setLogUnit] = useState('')
      const [, setLocaleRevision] = useState(0)
      const [toastNode, showToast] = useToast()
      const qpsHistoryRef = useRef(new Map())

      useEffect(() => {
        if (!localeCtx?.locale?.subscribe) return undefined
        return localeCtx.locale.subscribe(() => setLocaleRevision((value) => value + 1))
      }, [localeCtx])

      useEffect(() => {
        try { localStorage.setItem('server-console:rail-collapsed', railCollapsed ? '1' : '0') } catch {}
      }, [railCollapsed])

      useEffect(() => {
        try { localStorage.setItem('server-console:main-collapsed', mainCollapsed ? '1' : '0') } catch {}
      }, [mainCollapsed])

      useEffect(() => {
        try { localStorage.setItem('server-console:rail-width', String(railWidth)) } catch {}
      }, [railWidth])

      useEffect(() => {
        try { localStorage.setItem('server-console:agent-width', String(agentWidth)) } catch {}
      }, [agentWidth])

      useEffect(() => {
        try { localStorage.setItem('server-console:files-width', String(filesWidth)) } catch {}
      }, [filesWidth])

      useEffect(() => {
        try { localStorage.setItem('server-console:term-height', String(termHeight)) } catch {}
      }, [termHeight])

      const startResize = useCallback((event, kind) => {
        event.preventDefault()
        const startX = event.clientX
        const startWidth = kind === 'agent' ? agentWidth : kind === 'rail' ? railWidth : filesWidth
        const min = kind === 'agent' ? 280 : kind === 'rail' ? 180 : 280
        // The file column may grow until the data panels keep a usable minimum.
        const reserved = (kind === 'files' ? agentWidth + (railCollapsed ? 0 : railWidth) : 0) + 320
        const max = kind === 'agent'
          ? 640
          : kind === 'rail'
            ? 440
            : Math.max(360, Math.min(1600, window.innerWidth - reserved))
        try { event.currentTarget.setPointerCapture?.(event.pointerId) } catch {}
        const previousCursor = document.body.style.cursor
        const previousSelect = document.body.style.userSelect
        document.body.style.cursor = 'col-resize'
        document.body.style.userSelect = 'none'
        const onMove = (moveEvent) => {
          const next = Math.max(min, Math.min(max, startWidth + moveEvent.clientX - startX))
          if (kind === 'agent') setAgentWidth(next)
          else if (kind === 'rail') setRailWidth(next)
          else setFilesWidth(next)
        }
        const onUp = () => {
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
          window.removeEventListener('pointercancel', onUp)
          document.body.style.cursor = previousCursor
          document.body.style.userSelect = previousSelect
        }
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp, { once: true })
        window.addEventListener('pointercancel', onUp, { once: true })
      }, [agentWidth, railWidth, filesWidth, railCollapsed])

      const startHeightResize = useCallback((event) => {
        event.preventDefault()
        const startY = event.clientY
        const startHeight = termHeight
        try { event.currentTarget.setPointerCapture?.(event.pointerId) } catch {}
        const previousCursor = document.body.style.cursor
        const previousSelect = document.body.style.userSelect
        document.body.style.cursor = 'row-resize'
        document.body.style.userSelect = 'none'
        const onMove = (moveEvent) => {
          const limit = Math.max(200, window.innerHeight - 260)
          setTermHeight(Math.max(120, Math.min(limit, startHeight - (moveEvent.clientY - startY))))
        }
        const onUp = () => {
          window.removeEventListener('pointermove', onMove)
          window.removeEventListener('pointerup', onUp)
          window.removeEventListener('pointercancel', onUp)
          document.body.style.cursor = previousCursor
          document.body.style.userSelect = previousSelect
        }
        window.addEventListener('pointermove', onMove)
        window.addEventListener('pointerup', onUp, { once: true })
        window.addEventListener('pointercancel', onUp, { once: true })
      }, [termHeight])

      const nudgeResize = (event, kind) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        const delta = event.key === 'ArrowLeft' ? -16 : 16
        if (kind === 'agent') setAgentWidth((value) => Math.max(280, Math.min(640, value + delta)))
        else if (kind === 'rail') setRailWidth((value) => Math.max(180, Math.min(440, value + delta)))
        else setFilesWidth((value) => Math.max(280, Math.min(Math.max(360, window.innerWidth - 320), value + delta)))
      }

      const loadConnections = useCallback(async () => {
        try {
          const data = await api('state')
          setConnections(data.connections)
          setWorkspaceDir(typeof data.workspace === 'string' ? data.workspace : '')
          setLoadError(null)
          setSelectedId((current) => (data.connections.some((item) => item.id === current) ? current : data.connections[0]?.id ?? null))
        } catch (error) {
          setConnections(null)
          setLoadError(error.message)
        }
      }, [])

      useEffect(() => {
        loadConnections()
      }, [loadConnections])

      useEffect(() => {
        setContextRefs([])
      }, [selectedId])

      const addContextRef = useCallback((ref) => {
        if (!ref?.path) return
        const key = `${ref.path}#${ref.from ?? ''}-${ref.to ?? ''}`
        setContextRefs((current) => (current.some((item) => item.key === key) ? current : [...current, { ...ref, key }]))
      }, [])

      const removeContextRef = useCallback((key) => {
        setContextRefs((current) => current.filter((item) => item.key !== key))
      }, [])

      const clearContextRefs = useCallback(() => setContextRefs([]), [])

      const selected = connections?.find((item) => item.id === selectedId) ?? null
      const statusOf = useCallback((id) => statuses[id]?.state, [statuses])
      const setStatus = useCallback((id, status) => {
        setStatuses((current) => ({ ...current, [id]: { state: status, checkedAt: Date.now() } }))
      }, [])

      const onSaved = (connection) => {
        setDialog(null)
        setLoadError(null)
        setConnections((current) => {
          const list = current ?? []
          const index = list.findIndex((item) => item.id === connection.id)
          return index >= 0 ? list.map((item) => (item.id === connection.id ? connection : item)) : [...list, connection]
        })
        setSelectedId(connection.id)
        showToast(`${connection.name} · ${t('toast.saved')}`)
      }

      const onDelete = async (server) => {
        try {
          await api('delete', { id: server.id })
          setDeleting(null)
          const next = (connections ?? []).filter((item) => item.id !== server.id)
          setConnections(next)
          setSelectedId((currentId) => (currentId === server.id ? next[0]?.id ?? null : currentId))
          showToast(`${server.name} · ${t('toast.deleted')}`)
        } catch (error) {
          throw error
        }
      }

      const tabs = [
        ['overview', 'activity'],
        ['kubernetes', 'grid'],
        ['docker', 'docker'],
        ['services', 'server'],
        ['qps', 'activity'],
        ['logs', 'logs'],
      ]

      return h(
        'div',
        { className: 'sc-root' },
        h('style', null, CSS),
        selected
          ? h(AgentPanel, {
              key: selected.id,
              t,
              server: selected,
              dshCtx: localeCtx,
              width: agentWidth,
              workspaceDir,
              contextRefs,
              onRemoveContext: removeContextRef,
              onClearContext: clearContextRefs,
              onToast: showToast,
            })
          : null,
        selected
          ? h('div', {
              className: 'sc-splitter sc-splitter-agent',
              role: 'separator',
              'aria-orientation': 'vertical',
              'aria-label': t('agent.resizeWidth'),
              tabIndex: 0,
              onPointerDown: (event) => startResize(event, 'agent'),
              onKeyDown: (event) => nudgeResize(event, 'agent'),
            })
          : null,
        h(
          'aside',
          { className: `sc-rail${railCollapsed ? ' is-collapsed' : ''}`, style: { width: `${railWidth}px`, flexBasis: `${railWidth}px` } },
          h(
            'div',
            { className: 'sc-rail-head' },
            h('div', null, h('div', { className: 'sc-eyebrow' }, t('panel.title')), connections ? h('div', { className: 'sc-muted', style: { marginTop: 3 } }, `${connections.length} ${t('rail.count')}`) : null),
            h('div', { style: { display: 'flex', gap: 4 } },
              h('button', { className: 'sc-btn sc-iconbtn', onClick: () => setDialog({ mode: 'add' }), title: t('rail.add'), 'aria-label': t('rail.add') }, h(Icon, { name: 'plus', size: 15 })),
            ),
          ),
          loadError
            ? h('div', { style: { padding: 10 } }, h(ErrorBox, { message: loadError, onRetry: loadConnections, retryLabel: t('common.retry') }))
            : connections === null
              ? h('div', { style: { padding: 10 } }, [0, 1, 2].map((key) => h('div', { key, className: 'sc-skeleton', style: { height: 44, marginBottom: 6 } })))
              : connections.length === 0
                ? h(Empty, { icon: 'server', title: t('rail.empty') })
                : h(
                  'div',
                  { className: 'sc-rail-list' },
                  connections.map((connection) =>
                    h(
                      'div',
                      { key: connection.id, className: `sc-server-row${connection.id === selectedId ? ' is-active' : ''}` },
                      h('button', {
                        className: 'sc-server',
                        title: `${connection.name} · ${statusText(t, statusOf(connection.id))}`,
                        'aria-current': connection.id === selectedId ? 'true' : undefined,
                        'aria-label': `${connection.name}, ${statusText(t, statusOf(connection.id))}`,
                        onClick: () => {
                          setSelectedId(connection.id)
                          setTab('overview')
                          setLogUnit('')
                          if (mainCollapsed) setMainCollapsed(false)
                        },
                      },
                        h(Dot, { status: statusOf(connection.id) }),
                        h(
                          'div',
                          { style: { minWidth: 0, flex: 1 } },
                          h('div', { className: 'sc-server-name' }, connection.name),
                          h('div', { className: 'sc-server-meta' }, `${connection.username}@${connection.host}:${connection.port}${statusOf(connection.id) && statusOf(connection.id) !== 'unknown' ? ` · ${statusText(t, statusOf(connection.id))}` : ''}`),
                        ),
                      ),
                      h('button', {
                        className: 'sc-server-edit',
                        title: t('common.edit'),
                        'aria-label': `${t('common.edit')} ${connection.name}`,
                        onClick: (event) => {
                          event.stopPropagation()
                          if (mainCollapsed) setMainCollapsed(false)
                          setDialog({ mode: 'edit', server: connection })
                        },
                      }, h(Icon, { name: 'edit', size: 13 })),
                    ),
                  ),
                ),
          h(
            'div',
            { className: 'sc-rail-foot' },
            h('button', { className: 'sc-btn', style: { width: '100%' }, onClick: () => setDialog({ mode: 'add' }) }, h(Icon, { name: 'plus', size: 14 }), t('rail.add')),
          ),
        ),
        h('div', {
          className: `sc-splitter sc-splitter-rail${railCollapsed ? ' is-hidden' : ''}`,
          role: 'separator',
          'aria-orientation': 'vertical',
          'aria-label': t('rail.resizeWidth'),
          tabIndex: railCollapsed ? -1 : 0,
          onPointerDown: (event) => startResize(event, 'rail'),
          onKeyDown: (event) => nudgeResize(event, 'rail'),
        }),
        h('div', { className: 'sc-edge-slot' },
          h('div', { className: 'sc-edge is-left' },
            h('button', {
              className: 'sc-edge-handle',
              onClick: () => setRailCollapsed(!railCollapsed),
              title: railCollapsed ? t('rail.expand') : t('rail.collapse'),
              'aria-label': railCollapsed ? t('rail.expand') : t('rail.collapse'),
            }, h(Icon, { name: railCollapsed ? 'chevron' : 'collapse', size: 13 })),
          ),
        ),
        selected
          ? h('div', {
              className: 'sc-files-col',
              style: mainCollapsed
                ? { flex: '1 1 auto', minWidth: 0 }
                : { width: `${filesWidth}px`, flexBasis: `${filesWidth}px` },
            },
              h('div', { className: 'sc-files-pane' },
                h(TabBoundary, {
                  fallback: (error) => h(ErrorBox, { message: `${t('error.tabFailed')}: ${error?.message ?? String(error)}` }),
                },
                  h(FilesTab, { key: `${selected.id}:${selected.revision ?? 0}`, t, server: selected, tick, onAddContext: addContextRef }),
                ),
              ),
              h('div', {
                className: 'sc-hsplit',
                role: 'separator',
                'aria-orientation': 'horizontal',
                'aria-label': t('files.resizeHeight'),
                tabIndex: 0,
                onPointerDown: startHeightResize,
                onKeyDown: (event) => {
                  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
                  event.preventDefault()
                  const delta = event.key === 'ArrowUp' ? 24 : -24
                  setTermHeight((value) => Math.max(120, Math.min(Math.max(200, window.innerHeight - 260), value + delta)))
                },
              }),
              h('div', { style: { height: `${termHeight}px`, flex: '0 0 auto', display: 'flex', minHeight: 0 } },
                h(TerminalPanel, { key: `${selected.id}:${selected.revision ?? 0}`, t, server: selected }),
              ),
            )
          : null,
        selected && !mainCollapsed
          ? h('div', {
              className: 'sc-splitter sc-splitter-files',
              role: 'separator',
              'aria-orientation': 'vertical',
              'aria-label': t('files.resizeWidth'),
              tabIndex: 0,
              onPointerDown: (event) => startResize(event, 'files'),
              onKeyDown: (event) => nudgeResize(event, 'files'),
            })
          : null,
        h('div', { className: 'sc-edge-slot' },
          h('div', { className: 'sc-edge is-right' },
            h('button', {
              className: 'sc-edge-handle',
              onClick: () => setMainCollapsed(!mainCollapsed),
              title: mainCollapsed ? t('main.expand') : t('main.collapse'),
              'aria-label': mainCollapsed ? t('main.expand') : t('main.collapse'),
            }, h(Icon, { name: mainCollapsed ? 'collapse' : 'chevron', size: 13 })),
          ),
        ),
        h(
          'main',
          { className: `sc-main${mainCollapsed ? ' is-collapsed' : ''}` },
          h(
            'div',
            { className: 'sc-mobile-picker' },
            h(
              'select',
              {
                className: 'sc-select',
                value: selectedId ?? '',
                onChange: (event) => {
                  setSelectedId(event.target.value)
                  setTab('overview')
                  setLogUnit('')
                },
                'aria-label': t('panel.title'),
              },
              (connections ?? []).map((connection) => h('option', { key: connection.id, value: connection.id }, `${connection.name} · ${connection.host} · ${statusText(t, statusOf(connection.id))}`)),
            ),
            h('button', {
              className: 'sc-btn sc-iconbtn',
              onClick: () => { if (selected) setDialog({ mode: 'edit', server: selected }) },
              disabled: !selected,
              title: t('common.edit'),
              'aria-label': t('common.edit'),
            }, h(Icon, { name: 'edit', size: 14 })),
            h('button', { className: 'sc-btn sc-iconbtn', onClick: () => setDialog({ mode: 'add' }), title: t('rail.add'), 'aria-label': t('rail.add') }, h(Icon, { name: 'plus', size: 15 })),
          ),
          selected
            ? h(
                'div',
                { className: 'sc-head' },
                h(
                  'div',
                  { className: 'sc-head-inner' },
                  h(
                    'div',
                    { className: 'sc-head-row' },
                    h(
                      'div',
                      { className: 'sc-head-title' },
                      h('div', { style: { minWidth: 0 } },
                        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                          h('h1', { className: 'sc-title' }, selected.name),
                          h(
                            Pill,
                            {
                              tone: statusOf(selected.id) === 'online' ? 'success' : statusOf(selected.id) === 'offline' ? 'error' : 'idle',
                              title: statuses[selected.id]?.checkedAt ? `${t('common.updated')} ${formatClock(new Date(statuses[selected.id].checkedAt).toISOString())}` : undefined,
                            },
                            h(Dot, { status: statusOf(selected.id) }),
                            statusText(t, statusOf(selected.id)),
                          ),
                        ),
                        h('div', { className: 'sc-sub' }, `${selected.username}@${selected.host}:${selected.port}${selected.note ? ` · ${selected.note}` : ''}`),
                      ),
                    ),
                    h(
                      'div',
                      { className: 'sc-actions' },
                      h('button', { className: 'sc-btn', onClick: () => setTick((value) => value + 1) }, h(Icon, { name: 'refresh', size: 14 }), t('common.refresh')),
                      h('button', { className: 'sc-btn sc-iconbtn', onClick: () => setDialog({ mode: 'edit', server: selected }), title: t('common.edit'), 'aria-label': t('common.edit') }, h(Icon, { name: 'edit', size: 14 })),
                      h('button', { className: 'sc-btn sc-iconbtn danger', onClick: () => setDeleting(selected), title: t('common.delete'), 'aria-label': t('common.delete') }, h(Icon, { name: 'trash', size: 14 })),
                    ),
                  ),
                  h(
                    'div',
                    { className: 'sc-tabs', role: 'tablist' },
                    tabs.map(([name, icon]) =>
                      h(
                        'button',
                        { key: name, role: 'tab', 'aria-selected': tab === name, className: `sc-tab${tab === name ? ' is-active' : ''}`, onClick: () => setTab(name) },
                        h(Icon, { name: icon, size: 14 }),
                        t(`tabs.${name}`),
                      ),
                    ),
                  ),
                ),
              )
            : null,
          h(
            'div',
            { className: 'sc-body' },
            h(TabBoundary, {
              fallback: (error) => h(ErrorBox, { message: `${t('error.tabFailed')}: ${error?.message ?? String(error)}` }),
            },
            loadError
              ? h(ErrorBox, { message: `${t('error.stateFailed')}: ${loadError}`, onRetry: loadConnections, retryLabel: t('common.retry') })
              : connections === null
                ? h('div', { className: 'sc-skeleton', style: { height: 300 } })
                : !selected
                  ? h(Empty, { icon: 'server', title: t('rail.empty'), hint: t('rail.emptyHint'), action: h('button', { className: 'sc-btn primary', onClick: () => setDialog({ mode: 'add' }) }, h(Icon, { name: 'plus', size: 14 }), t('rail.add')) })
                  : tab === 'overview'
                    ? h(OverviewTab, { key: `${selected.id}:${selected.revision ?? 0}`, t, server: selected, tick, status: statusOf(selected.id), onStatus: (status) => setStatus(selected.id, status) })
                    : tab === 'kubernetes'
                      ? h(KubernetesTab, { key: `${selected.id}:${selected.revision ?? 0}`, t, server: selected, tick })
                      : tab === 'docker'
                        ? h(DockerTab, { key: `${selected.id}:${selected.revision ?? 0}`, t, server: selected, tick })
                        : tab === 'services'
                        ? h(ServicesTab, { key: `${selected.id}:${selected.revision ?? 0}`, t, server: selected, tick, onOpenLogs: (unit) => { setLogUnit(unit); setTab('logs') } })
                        : tab === 'qps'
                          ? h(QpsTab, { key: `${selected.id}:${selected.revision ?? 0}`, t, server: selected, tick, historyRef: qpsHistoryRef })
                          : h(LogsTab, { key: `${selected.id}:${selected.revision ?? 0}:${logUnit}`, t, server: selected, tick, initialUnit: logUnit }),
            ),
          ),
        ),
        dialog ? h(ConnectionForm, { t, mode: dialog.mode, server: dialog.server, onClose: () => setDialog(null), onSaved }) : null,
        deleting ? h(DeleteDialog, { t, server: deleting, onClose: () => setDeleting(null), onDelete }) : null,
        toastNode,
      )
    }

    return {
      inject: ['slots', 'locale', 'sessions', 'remote', 'remote.permissionPresets', 'remote.userQuestions', 'remote.session', 'remote.workspace', 'fileUpload', 'uiSession'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, 'zh', zh), 'server-console: locale zh')
        ctx.effect(() => ctx.locale.register(NS, 'en', en), 'server-console: locale en')
        const t = ctx.locale.bind(NS)
        translate = t

        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: 'ops-workbench', order: 30, label: () => t('panel.title') },
            PanelIcon,
          ),
        )
        ctx.slots.inject('main', () =>
          ctx.slots.register({ name: 'main', key: 'ops-workbench' }, () => h(ServerConsolePanel, { t, localeCtx: ctx })),
        )
      },
    }
  },
})
