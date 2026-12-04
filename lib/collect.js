import { base64Script, quoteUnit, SshError, splitSections } from './ssh.js'

const OVERVIEW_SCRIPT = `
export LC_ALL=C
echo '@@HOST'
hostname 2>/dev/null
echo '@@KERNEL'
uname -srm 2>/dev/null
echo '@@OS'
cat /etc/os-release 2>/dev/null | head -8
echo '@@USER'
id -un 2>/dev/null
echo '@@UPTIME'
cat /proc/uptime 2>/dev/null
echo '@@LOAD'
cat /proc/loadavg 2>/dev/null
echo '@@NPROC'
nproc 2>/dev/null
echo '@@CPU1'
head -1 /proc/stat 2>/dev/null
echo '@@NET1'
cat /proc/net/dev 2>/dev/null
sleep 0.4
echo '@@CPU2'
head -1 /proc/stat 2>/dev/null
echo '@@NET2'
cat /proc/net/dev 2>/dev/null
echo '@@MEM'
cat /proc/meminfo 2>/dev/null
echo '@@DISK'
df -P -B1 -x tmpfs -x devtmpfs -x overlay -x squashfs -x nsfs 2>/dev/null
echo '@@PS'
ps -eo pid=,comm=,pcpu=,pmem= --sort=-pcpu 2>/dev/null | head -8
echo '@@END'
`

const SERVICES_SCRIPT = `
export LC_ALL=C
echo '@@UNITS'
systemctl list-units --type=service --all --no-legend --no-pager --plain 2>/dev/null
echo '@@END'
`

function toNumber(value) {
  const parsed = Number.parseFloat(String(value).replace(/[^\d.+-]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

function clampPercent(value) {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, value))
}

function round(value, digits = 1) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export function parseCpuLine(line) {
  const parts = String(line).trim().split(/\s+/)
  if (parts[0] !== 'cpu') return null
  return parts.slice(1).map((value) => Number.parseInt(value, 10) || 0)
}

export function cpuBetween(first, second) {
  if (!first || !second) return { usagePct: 0, userPct: 0, systemPct: 0, iowaitPct: 0, stealPct: 0, idlePct: 0 }
  const a = first
  const b = second
  const delta = (index) => Math.max(0, (b[index] ?? 0) - (a[index] ?? 0))
  const user = delta(0) + delta(1)
  const system = delta(2) + delta(5) + delta(6)
  const idle = delta(3)
  const iowait = delta(4)
  const steal = delta(7)
  const total = user + system + idle + iowait + steal
  if (total <= 0) return { usagePct: 0, userPct: 0, systemPct: 0, iowaitPct: 0, stealPct: 0, idlePct: 0 }
  const idlePct = (idle / total) * 100
  return {
    usagePct: round(clampPercent(100 - idlePct)),
    userPct: round(clampPercent((user / total) * 100)),
    systemPct: round(clampPercent((system / total) * 100)),
    iowaitPct: round(clampPercent((iowait / total) * 100)),
    stealPct: round(clampPercent((steal / total) * 100)),
    idlePct: round(clampPercent(idlePct)),
  }
}

function parseMemory(lines) {
  const values = {}
  for (const line of lines) {
    const match = /^(\w+):\s+(\d+)\s+kB/.exec(line)
    if (match) values[match[1]] = Number.parseInt(match[2], 10) * 1024
  }
  const total = values.MemTotal ?? 0
  const available = values.MemAvailable ?? ((values.MemFree ?? 0) + (values.Buffers ?? 0) + (values.Cached ?? 0))
  const cached = (values.Cached ?? 0) + (values.SReclaimable ?? 0) - (values.Shmem ?? 0)
  return {
    total,
    used: Math.max(0, total - available),
    available,
    free: values.MemFree ?? 0,
    buffers: values.Buffers ?? 0,
    cached: Math.max(0, cached),
    swapTotal: values.SwapTotal ?? 0,
    swapFree: values.SwapFree ?? 0,
    swapUsed: Math.max(0, (values.SwapTotal ?? 0) - (values.SwapFree ?? 0)),
  }
}

function parseDisks(lines) {
  const disks = []
  for (const line of lines) {
    if (!line.trim() || /^Filesystem\s/.test(line)) continue
    const parts = line.trim().split(/\s+/)
    if (parts.length < 6) continue
    const [filesystem, totalRaw, usedRaw, availableRaw, capacity, ...mountParts] = parts
    const mount = mountParts.join(' ')
    if (!mount.startsWith('/')) continue
    const total = Number.parseInt(totalRaw, 10)
    const used = Number.parseInt(usedRaw, 10)
    const available = Number.parseInt(availableRaw, 10)
    if (!Number.isFinite(total) || total <= 0) continue
    disks.push({
      filesystem,
      mount,
      total,
      used,
      available,
      usePct: round(clampPercent(total > 0 ? (used / total) * 100 : 0)),
      capacity,
      usagePct: round(clampPercent(used + available > 0 ? (used / (used + available)) * 100 : 0)),
    })
  }
  return disks
    .filter((disk) => !/^\/var\/lib\/docker\//.test(disk.mount))
    .sort((a, b) => b.usagePct - a.usagePct)
}

function parseNetDev(lines) {
  const interfaces = new Map()
  for (const line of lines) {
    const match = /^\s*([^:\s]+):\s*(.+)$/.exec(line)
    if (!match) continue
    const name = match[1]
    if (name === 'lo') continue
    const values = match[2].trim().split(/\s+/).map((value) => Number.parseInt(value, 10) || 0)
    if (values.length < 9) continue
    interfaces.set(name, { name, rxBytes: values[0], txBytes: values[8], rxPackets: values[1], txPackets: values[9] ?? 0 })
  }
  return interfaces
}

function parseProcesses(lines) {
  const processes = []
  for (const line of lines) {
    const parts = line.trim().split(/\s+/)
    if (parts.length < 4) continue
    const pid = Number.parseInt(parts[0], 10)
    const cpuPct = Number.parseFloat(parts[parts.length - 2])
    const memPct = Number.parseFloat(parts[parts.length - 1])
    if (!Number.isFinite(pid) || !Number.isFinite(cpuPct)) continue
    processes.push({
      pid,
      command: parts.slice(1, -2).join(' ') || '?',
      cpuPct: round(cpuPct),
      memPct: round(Number.isFinite(memPct) ? memPct : 0),
    })
  }
  return processes
}

export function parseOverview(stdout) {
  const sections = splitSections(stdout)
  const kernelParts = (sections.KERNEL?.[0] ?? '').trim().split(/\s+/)
  const osLines = sections.OS ?? []
  const osMatch = {
    id: /^ID=(.*)$/m.exec(osLines.join('\n'))?.[1]?.replace(/"/g, '') ?? '',
    name: /^NAME=(.*)$/m.exec(osLines.join('\n'))?.[1]?.replace(/"/g, '') ?? '',
    version: /^VERSION_ID=(.*)$/m.exec(osLines.join('\n'))?.[1]?.replace(/"/g, '') ?? '',
    pretty: /^PRETTY_NAME=(.*)$/m.exec(osLines.join('\n'))?.[1]?.replace(/"/g, '') ?? '',
  }
  const cpu = cpuBetween(parseCpuLine(sections.CPU1?.[0]), parseCpuLine(sections.CPU2?.[0]))
  const net1 = parseNetDev(sections.NET1 ?? [])
  const net2 = parseNetDev(sections.NET2 ?? [])
  const windowMs = 400
  const interfaces = []
  for (const [name, first] of net1) {
    const second = net2.get(name)
    if (!second) continue
    interfaces.push({
      name,
      rxBytes: second.rxBytes,
      txBytes: second.txBytes,
      rxRate: Math.max(0, ((second.rxBytes - first.rxBytes) / windowMs) * 1000),
      txRate: Math.max(0, ((second.txBytes - first.txBytes) / windowMs) * 1000),
    })
  }
  interfaces.sort((a, b) => (b.rxRate + b.txRate) - (a.rxRate + a.txRate))
  const load = (sections.LOAD?.[0] ?? '').trim().split(/\s+/).slice(0, 3).map(toNumber)
  const uptime = toNumber((sections.UPTIME?.[0] ?? '').trim().split(/\s+/)[0])
  return {
    host: {
      hostname: (sections.HOST?.[0] ?? '').trim(),
      sysname: kernelParts[0] ?? '',
      kernel: kernelParts[1] ?? '',
      arch: kernelParts[2] ?? '',
      os: osMatch,
      user: (sections.USER?.[0] ?? '').trim(),
      uptimeSec: uptime,
      load,
      cores: Number.parseInt((sections.NPROC?.[0] ?? '0').trim(), 10) || 0,
    },
    cpu: { ...cpu, cores: Number.parseInt((sections.NPROC?.[0] ?? '0').trim(), 10) || 0 },
    memory: parseMemory(sections.MEM ?? []),
    disks: parseDisks(sections.DISK ?? []),
    network: {
      interfaces,
      rxRate: interfaces.reduce((sum, item) => sum + item.rxRate, 0),
      txRate: interfaces.reduce((sum, item) => sum + item.txRate, 0),
    },
    processes: parseProcesses(sections.PS ?? []),
    collectedAt: new Date().toISOString(),
  }
}

export async function collectOverview(pool, profile, secret) {
  const result = await pool.exec(profile, secret, base64Script(OVERVIEW_SCRIPT), { timeoutMs: 20000, maxBytes: 1_500_000 })
  return parseOverview(result.stdout)
}

export function parseServices(stdout) {
  const sections = splitSections(stdout)
  const units = []
  for (const raw of sections.UNITS ?? []) {
    const line = raw.replace(/^[●*]\s*/, '').trim()
    if (!line || /^UNIT\s+LOAD\s+ACTIVE\s+SUB\s+DESCRIPTION/.test(line)) continue
    const match = /^(\S+)\s+(\S+)\s+(\S+)\s+(\S+)\s*(.*)$/.exec(line)
    if (!match) continue
    const [, name, load, active, sub, description] = match
    if (!/\.(service|socket|timer|mount|target)$/.test(name)) continue
    let state = 'inactive'
    if (active === 'failed') state = 'failed'
    else if (active === 'active' && sub === 'running') state = 'running'
    else if (active === 'active') state = 'active'
    else if (active === 'activating') state = 'activating'
    else if (active === 'deactivating') state = 'deactivating'
    units.push({ name, load, active, sub, description: description || '', state })
  }
  const summary = { total: units.length, running: 0, failed: 0, inactive: 0, active: 0 }
  for (const unit of units) {
    if (unit.state === 'failed') summary.failed += 1
    else if (unit.state === 'running') summary.running += 1
    else if (unit.state === 'inactive') summary.inactive += 1
    else summary.active += 1
  }
  const rank = { failed: 0, activating: 1, deactivating: 2, running: 3, active: 4, inactive: 5 }
  units.sort((a, b) => (rank[a.state] - rank[b.state]) || a.name.localeCompare(b.name))
  return { summary, units: units.slice(0, 800), collectedAt: new Date().toISOString() }
}

export async function collectServices(pool, profile, secret) {
  const result = await pool.exec(profile, secret, base64Script(SERVICES_SCRIPT), { timeoutMs: 20000, maxBytes: 2_000_000 })
  return parseServices(result.stdout)
}

function parseJournalLines(lines) {
  const entries = []
  for (const raw of lines) {
    const line = raw.replace(/\r$/, '')
    if (!line.trim()) continue
    if (/^-- (No entries|Logs begin|Journal begins)/.test(line)) continue
    const match = /^(\d{4}-\d{2}-\d{2}T\S+)\s+(.*)$/.exec(line)
    if (match) entries.push({ time: match[1], message: match[2], raw: line })
    else entries.push({ time: '', message: line, raw: line })
  }
  return entries
}

export async function collectServiceDetail(pool, profile, secret, unit) {
  const safeUnit = quoteUnit(unit)
  const script = `
export LC_ALL=C
echo '@@SHOW'
systemctl show ${JSON.stringify(safeUnit)} -p Id -p Description -p LoadState -p ActiveState -p SubState -p MainPID -p ExecMainStartTimestamp -p ActiveEnterTimestamp -p MemoryCurrent -p TasksCurrent -p FragmentPath 2>/dev/null
echo '@@LOGS'
journalctl -u ${JSON.stringify(safeUnit)} -n 120 --no-pager -o short-iso 2>/dev/null
echo '@@END'
`
  const result = await pool.exec(profile, secret, base64Script(script), { timeoutMs: 20000, maxBytes: 1_500_000 })
  const sections = splitSections(result.stdout)
  const show = {}
  for (const line of sections.SHOW ?? []) {
    const index = line.indexOf('=')
    if (index > 0) show[line.slice(0, index)] = line.slice(index + 1)
  }
  if (!show.Id) throw new SshError('未找到该服务', 'UNIT_NOT_FOUND')
  const memoryRaw = Number.parseInt(show.MemoryCurrent ?? '', 10)
  return {
    unit: {
      name: show.Id,
      description: show.Description ?? '',
      loadState: show.LoadState ?? '',
      activeState: show.ActiveState ?? '',
      subState: show.SubState ?? '',
      mainPid: Number.parseInt(show.MainPID ?? '0', 10) || 0,
      startedAt: show.ExecMainStartTimestamp ?? show.ActiveEnterTimestamp ?? '',
      memoryBytes: Number.isFinite(memoryRaw) ? memoryRaw : null,
      tasks: Number.parseInt(show.TasksCurrent ?? '0', 10) || 0,
      fragmentPath: show.FragmentPath ?? '',
    },
    logs: parseJournalLines(sections.LOGS ?? []),
    collectedAt: new Date().toISOString(),
  }
}

export function parseNginxErrorLines(lines) {
  const entries = []
  for (const raw of lines) {
    const line = raw.replace(/\r$/, '')
    if (!line.trim()) continue
    const match = /^(\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2})\s+(.*)$/.exec(line)
    if (match) entries.push({ time: match[1], message: match[2], raw: line })
    else entries.push({ time: '', message: line, raw: line })
  }
  return entries
}

export async function collectLogs(pool, profile, secret, { source = 'system', unit = '', lines = 120 } = {}) {
  const count = Math.max(10, Math.min(500, Number.parseInt(lines, 10) || 120))
  if (source === 'service') {
    const safeUnit = quoteUnit(unit)
    const script = `
export LC_ALL=C
echo '@@LOGS'
journalctl -u ${JSON.stringify(safeUnit)} -n ${count} --no-pager -o short-iso 2>/dev/null
echo '@@END'
`
    const result = await pool.exec(profile, secret, base64Script(script), { timeoutMs: 20000, maxBytes: 1_500_000 })
    const sections = splitSections(result.stdout)
    return { source, unit: safeUnit, lines: parseJournalLines(sections.LOGS ?? []), collectedAt: new Date().toISOString() }
  }
  if (source === 'nginx') {
    const script = `
export LC_ALL=C
echo '@@PATH'
ls -1 /var/log/nginx/error.log 2>/dev/null
echo '@@LOGS'
tail -n ${count} /var/log/nginx/error.log 2>/dev/null
echo '@@END'
`
    const result = await pool.exec(profile, secret, base64Script(script), { timeoutMs: 20000, maxBytes: 1_500_000 })
    const sections = splitSections(result.stdout)
    const path = (sections.PATH?.[0] ?? '').trim()
    return { source, path, lines: parseNginxErrorLines(sections.LOGS ?? []), collectedAt: new Date().toISOString() }
  }
  const script = `
export LC_ALL=C
echo '@@LOGS'
journalctl -p err -n ${count} --no-pager -o short-iso 2>/dev/null
echo '@@END'
`
  const result = await pool.exec(profile, secret, base64Script(script), { timeoutMs: 20000, maxBytes: 1_500_000 })
  const sections = splitSections(result.stdout)
  return { source: 'system', lines: parseJournalLines(sections.LOGS ?? []), collectedAt: new Date().toISOString() }
}

const KUBERNETES_SCRIPT = `
export LC_ALL=C
if ! command -v kubectl >/dev/null 2>&1; then
  echo '@@UNAVAILABLE'
  echo 'kubectl not installed'
  echo '@@END'
  exit 0
fi
KUBECTL="kubectl"
for cfg in /etc/kubernetes/admin.conf "$HOME/.kube/config"; do
  if [ -r "$cfg" ]; then KUBECTL="kubectl --kubeconfig $cfg"; break; fi
done
echo '@@CONTEXT'
$KUBECTL config current-context 2>/dev/null
echo '@@NODES'
$KUBECTL get nodes -o json 2>/dev/null
echo '@@NAMESPACES'
$KUBECTL get namespaces -o json 2>/dev/null
echo '@@PODS'
$KUBECTL get pods -A -o json 2>/dev/null
echo '@@METRICS'
$KUBECTL get --raw /apis/metrics.k8s.io/v1beta1/nodes 2>/dev/null
echo '@@END'
`

function parseQuantity(value) {
  if (value === undefined || value === null) return null
  const text = String(value).trim()
  if (!text) return null
  const match = /^([+-]?\d+(?:\.\d+)?)([a-zA-Z]+)?$/.exec(text)
  if (!match) return null
  const number = Number.parseFloat(match[1])
  const suffix = match[2] ?? ''
  const binary = { Ki: 1024, Mi: 1024 ** 2, Gi: 1024 ** 3, Ti: 1024 ** 4, Pi: 1024 ** 5, Ei: 1024 ** 6 }
  const decimal = { K: 1e3, M: 1e6, G: 1e9, T: 1e12, P: 1e15, E: 1e18 }
  if (binary[suffix]) return number * binary[suffix]
  if (decimal[suffix]) return number * decimal[suffix]
  if (suffix === 'n') return number / 1e9
  if (suffix === 'u') return number / 1e6
  if (suffix === 'm') return number / 1e3
  return number
}

function parseKubeJson(lines) {
  const text = (lines ?? []).join('\n').trim()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function nodeRoles(labels = {}) {
  const roles = []
  if (labels['node-role.kubernetes.io/control-plane'] !== undefined) roles.push('control-plane')
  if (labels['node-role.kubernetes.io/master'] !== undefined) roles.push('master')
  for (const key of Object.keys(labels)) {
    const match = /^node-role\.kubernetes\.io\/(.+)$/.exec(key)
    if (match && !['control-plane', 'master'].includes(match[1])) roles.push(match[1])
  }
  return roles.length > 0 ? roles : ['worker']
}

function podRestarts(pod) {
  const statuses = pod?.status?.containerStatuses ?? []
  return statuses.reduce((sum, item) => sum + (Number(item.restartCount) || 0), 0)
}

function podReady(pod) {
  const statuses = pod?.status?.containerStatuses ?? []
  return {
    ready: statuses.filter((item) => item.ready === true).length,
    total: statuses.length,
  }
}

export async function collectKubernetes(pool, profile, secret) {
  const result = await pool.exec(profile, secret, base64Script(KUBERNETES_SCRIPT), { timeoutMs: 30000, maxBytes: 12_000_000 })
  const sections = splitSections(result.stdout)
  if ((sections.UNAVAILABLE ?? []).length > 0) {
    return {
      available: false,
      reason: 'unavailable',
      message: (sections.UNAVAILABLE.join(' ').trim() || 'kubectl 不可用'),
      collectedAt: new Date().toISOString(),
    }
  }
  const nodesDoc = parseKubeJson(sections.NODES)
  const namespacesDoc = parseKubeJson(sections.NAMESPACES)
  const podsDoc = parseKubeJson(sections.PODS)
  const metricsDoc = parseKubeJson(sections.METRICS)
  if (!nodesDoc || !Array.isArray(nodesDoc.items)) {
    const stderr = (sections.NODES ?? []).join(' ').trim()
    return {
      available: false,
      reason: 'cluster-unreadable',
      message: stderr || '无法读取节点列表，请确认 kubectl 与 kubeconfig 权限',
      collectedAt: new Date().toISOString(),
    }
  }
  const metrics = new Map((metricsDoc?.items ?? []).map((item) => [item.metadata?.name, item.usage ?? {}]))
  const pods = (podsDoc?.items ?? []).map((pod) => {
    const ready = podReady(pod)
    return {
      namespace: pod.metadata?.namespace ?? '',
      name: pod.metadata?.name ?? '',
      phase: pod.status?.phase ?? 'Unknown',
      node: pod.spec?.nodeName ?? '',
      ready: `${ready.ready}/${ready.total}`,
      restarts: podRestarts(pod),
      createdAt: pod.metadata?.creationTimestamp ?? '',
    }
  })
  const podCounts = new Map()
  const nodePodCounts = new Map()
  for (const pod of pods) {
    const counts = podCounts.get(pod.namespace) ?? { total: 0, running: 0, failed: 0, pending: 0 }
    counts.total += 1
    if (pod.phase === 'Running') counts.running += 1
    else if (pod.phase === 'Failed') counts.failed += 1
    else if (pod.phase === 'Pending') counts.pending += 1
    podCounts.set(pod.namespace, counts)
    if (pod.node) nodePodCounts.set(pod.node, (nodePodCounts.get(pod.node) ?? 0) + 1)
  }
  const nodes = (nodesDoc.items ?? []).map((node) => {
    const name = node.metadata?.name ?? ''
    const labels = node.metadata?.labels ?? {}
    const ready = (node.status?.conditions ?? []).find((item) => item.type === 'Ready')
    const addresses = node.status?.addresses ?? []
    const internal = addresses.find((item) => item.type === 'InternalIP')?.address ?? ''
    const capacity = node.status?.capacity ?? {}
    const allocatable = node.status?.allocatable ?? {}
    const cpuCores = parseQuantity(allocatable.cpu ?? capacity.cpu)
    const memoryBytes = parseQuantity(allocatable.memory ?? capacity.memory)
    const usage = metrics.get(name)
    const cpuUsed = parseQuantity(usage?.cpu)
    const memoryUsed = parseQuantity(usage?.memory)
    return {
      name,
      ready: ready?.status === 'True',
      status: ready?.status === 'True' ? 'Ready' : (ready?.reason ?? 'NotReady'),
      roles: nodeRoles(labels),
      version: node.status?.nodeInfo?.kubeletVersion ?? '',
      internalIp: internal,
      osImage: node.status?.nodeInfo?.osImage ?? '',
      cpuCores: cpuCores === null ? null : round(cpuCores, 2),
      memoryBytes: memoryBytes === null ? null : Math.round(memoryBytes),
      cpuUsagePct: cpuUsed !== null && cpuCores > 0 ? round(clampPercent((cpuUsed / cpuCores) * 100)) : null,
      memoryUsagePct: memoryUsed !== null && memoryBytes > 0 ? round(clampPercent((memoryUsed / memoryBytes) * 100)) : null,
      pods: nodePodCounts.get(name) ?? 0,
      unschedulable: node.spec?.unschedulable === true,
      createdAt: node.metadata?.creationTimestamp ?? '',
    }
  })
  nodes.sort((a, b) => Number(b.ready) - Number(a.ready) || a.name.localeCompare(b.name))
  const namespaces = (namespacesDoc?.items ?? []).map((namespace) => {
    const counts = podCounts.get(namespace.metadata?.name) ?? { total: 0, running: 0, failed: 0, pending: 0 }
    return {
      name: namespace.metadata?.name ?? '',
      status: namespace.status?.phase ?? 'Active',
      pods: counts,
      createdAt: namespace.metadata?.creationTimestamp ?? '',
    }
  })
  namespaces.sort((a, b) => a.name.localeCompare(b.name))
  const runningPods = pods.filter((pod) => pod.phase === 'Running').length
  const failedPods = pods.filter((pod) => pod.phase === 'Failed').length
  pods.sort((a, b) => a.namespace.localeCompare(b.namespace) || a.name.localeCompare(b.name))
  return {
    available: true,
    context: (sections.CONTEXT ?? []).join(' ').trim(),
    summary: {
      nodes: nodes.length,
      readyNodes: nodes.filter((node) => node.ready).length,
      namespaces: namespaces.length,
      pods: pods.length,
      runningPods,
      failedPods,
    },
    nodes,
    namespaces,
    pods: pods.slice(0, 800),
    podsOmitted: Math.max(0, pods.length - 800),
    metricsAvailable: metricsDoc !== null,
    collectedAt: new Date().toISOString(),
  }
}

function assertKubeName(value, label) {
  const text = String(value ?? '').trim()
  if (!/^[a-z0-9]([-a-z0-9.]*[a-z0-9])?$/i.test(text)) {
    throw new SshError(`${label}无效`, 'INVALID_KUBE_NAME')
  }
  return text
}

export async function collectKubePodLogs(pool, profile, secret, { namespace, name, lines = 200 } = {}) {
  const safeNamespace = assertKubeName(namespace, '命名空间')
  const safeName = assertKubeName(name, 'Pod 名称')
  const count = Math.max(20, Math.min(500, Number.parseInt(lines, 10) || 200))
  const script = `
export LC_ALL=C
if ! command -v kubectl >/dev/null 2>&1; then
  echo '@@ERROR'
  echo 'kubectl not installed'
  echo '@@END'
  exit 0
fi
KUBECTL="kubectl"
for cfg in /etc/kubernetes/admin.conf "$HOME/.kube/config"; do
  if [ -r "$cfg" ]; then KUBECTL="kubectl --kubeconfig $cfg"; break; fi
done
echo '@@LOGS'
$KUBECTL logs -n ${JSON.stringify(safeNamespace)} ${JSON.stringify(safeName)} --all-containers=true --tail=${count} --timestamps=true 2>&1
echo '@@END'
`
  const result = await pool.exec(profile, secret, base64Script(script), { timeoutMs: 30000, maxBytes: 2_000_000 })
  const sections = splitSections(result.stdout)
  if ((sections.ERROR ?? []).length > 0) {
    throw new SshError((sections.ERROR.join(' ').trim() || 'kubectl 不可用'), 'KUBE_UNAVAILABLE')
  }
  return {
    namespace: safeNamespace,
    name: safeName,
    lines: (sections.LOGS ?? []).map((line) => line.replace(/\r$/, '')).filter((line) => line.length > 0),
    collectedAt: new Date().toISOString(),
  }
}

const DETECT_QPS_SCRIPT = `export LC_ALL=C
if [ -r /var/log/nginx/access.log ]; then
  echo nginx
elif command -v kubectl >/dev/null 2>&1 && [ -r /etc/kubernetes/admin.conf ]; then
  echo kubernetes
else
  echo none
fi
`

export async function collectQps(pool, profile, secret) {
  let source = 'none'
  let label = ''
  let counterCommand = ''
  if (profile.qpsCommand) {
    source = 'custom'
    label = '自定义命令'
    counterCommand = `{ ${profile.qpsCommand}; } 2>/dev/null | tail -n 1`
  } else {
    const detected = await pool.exec(profile, secret, base64Script(DETECT_QPS_SCRIPT), { timeoutMs: 10000, maxBytes: 4096 })
    source = (detected.stdout.split('\n').map((line) => line.trim()).filter(Boolean)[0] ?? 'none')
    if (source === 'nginx') {
      label = 'Nginx 访问日志'
      counterCommand = `wc -l < /var/log/nginx/access.log`
    } else if (source === 'kubernetes') {
      label = 'Kubernetes API Server'
      counterCommand = `kubectl --kubeconfig /etc/kubernetes/admin.conf get --raw /metrics 2>/dev/null | awk '/^apiserver_request_total\\{/ {s+=$2} END {print s+0}'`
    }
  }
  if (source === 'none' || !counterCommand) {
    return { available: false, source: 'none', label: '', reason: 'no-source', collectedAt: new Date().toISOString() }
  }
  const script = `
export LC_ALL=C
a=$(${counterCommand})
sleep 1
b=$(${counterCommand})
printf '%s\\n%s\\n' "$a" "$b"
`
  const startedAt = Date.now()
  const result = await pool.exec(profile, secret, base64Script(script), { timeoutMs: 30000, maxBytes: 65536 })
  const elapsed = Date.now() - startedAt
  const [firstRaw, secondRaw] = result.stdout.split('\n').map((line) => line.trim()).filter(Boolean)
  const first = Number.parseFloat(firstRaw)
  const second = Number.parseFloat(secondRaw)
  if (!Number.isFinite(first) || !Number.isFinite(second)) {
    throw new SshError('QPS 数据源没有返回数值计数', 'QPS_INVALID')
  }
  const delta = second >= first ? second - first : 0
  const seconds = Math.max(0.5, elapsed / 1000)
  return {
    available: true,
    source,
    label,
    qps: Math.round((delta / seconds) * 100) / 100,
    delta,
    total: second,
    intervalMs: elapsed,
    collectedAt: new Date().toISOString(),
  }
}

const DOCKER_BASE_SCRIPT = `
export LC_ALL=C
if ! command -v docker >/dev/null 2>&1; then
  echo '@@UNAVAILABLE'
  echo 'docker not installed'
  echo '@@END'
  exit 0
fi
if ! docker info >/dev/null 2>&1; then
  echo '@@DENIED'
  docker info 2>&1 | head -n 3
  echo '@@END'
  exit 0
fi
echo '@@VERSION'
docker version --format '{{.Server.Version}}' 2>/dev/null
echo '@@INFO'
docker info --format '{{.ServerVersion}}\t{{.Containers}}\t{{.ContainersRunning}}\t{{.ContainersPaused}}\t{{.ContainersStopped}}\t{{.Images}}\t{{.Driver}}\t{{.LoggingDriver}}\t{{.OperatingSystem}}' 2>/dev/null
echo '@@PS'
docker ps -a --format '{{.ID}}\t{{.Names}}\t{{.Image}}\t{{.State}}\t{{.Status}}\t{{.Ports}}\t{{.CreatedAt}}' 2>/dev/null
echo '@@END'
`

const DOCKER_STATS_SCRIPT = `
export LC_ALL=C
echo '@@STATS'
docker stats --no-stream --format '{{.ID}}\t{{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.NetIO}}\t{{.BlockIO}}\t{{.PIDs}}' 2>/dev/null
echo '@@END'
`

const DOCKER_DF_SCRIPT = `
export LC_ALL=C
echo '@@DF'
docker system df --format '{{.Type}}\t{{.TotalCount}}\t{{.Size}}\t{{.Reclaimable}}' 2>/dev/null
echo '@@END'
`

const DOCKER_SIZE_UNITS = {
  b: 1,
  kb: 1000,
  mb: 1000 ** 2,
  gb: 1000 ** 3,
  tb: 1000 ** 4,
  pb: 1000 ** 5,
  kib: 1024,
  mib: 1024 ** 2,
  gib: 1024 ** 3,
  tib: 1024 ** 4,
  pib: 1024 ** 5,
}

export function parseDockerSize(value) {
  const text = String(value ?? '').trim()
  if (!text) return null
  const match = /^([+-]?\d+(?:\.\d+)?)\s*([A-Za-z]+)?$/.exec(text)
  if (!match) return null
  const number = Number.parseFloat(match[1])
  if (!Number.isFinite(number)) return null
  return Math.round(number * (DOCKER_SIZE_UNITS[(match[2] ?? 'B').toLowerCase()] ?? 1))
}

function parseDockerPair(value) {
  const parts = String(value ?? '').split('/')
  return { first: parseDockerSize(parts[0]), second: parseDockerSize(parts[1]) }
}

function parseDockerPercent(value) {
  const number = Number.parseFloat(String(value ?? '').replace('%', ''))
  return Number.isFinite(number) ? round(number, 2) : null
}

const DOCKER_STATE_RANK = { running: 0, restarting: 1, paused: 2, created: 3, removing: 4, exited: 5, dead: 6 }

function dockerNumber(value) {
  const number = Number.parseInt(String(value ?? '').trim(), 10)
  return Number.isFinite(number) ? number : null
}

function parseDockerInfo(lines = []) {
  const line = lines.map((item) => item.trim()).find((item) => item.length > 0) ?? ''
  if (!line) return null
  const parts = line.split('\t')
  return {
    version: (parts[0] ?? '').trim(),
    containers: dockerNumber(parts[1]),
    running: dockerNumber(parts[2]),
    paused: dockerNumber(parts[3]),
    stopped: dockerNumber(parts[4]),
    images: dockerNumber(parts[5]),
    driver: (parts[6] ?? '').trim(),
    loggingDriver: (parts[7] ?? '').trim(),
    os: (parts[8] ?? '').trim(),
  }
}

function parseDockerStats(lines = []) {
  const stats = new Map()
  for (const raw of lines) {
    if (!raw.trim()) continue
    const parts = raw.split('\t')
    if (parts.length < 8) continue
    const id = (parts[0] ?? '').trim()
    if (!id) continue
    const memory = parseDockerPair(parts[3])
    const net = parseDockerPair(parts[5])
    const block = parseDockerPair(parts[6])
    stats.set(id, {
      cpuPct: parseDockerPercent(parts[2]),
      memUsed: memory.first,
      memLimit: memory.second,
      memPct: parseDockerPercent(parts[4]),
      netRx: net.first,
      netTx: net.second,
      blockRead: block.first,
      blockWrite: block.second,
      pids: dockerNumber(parts[7]),
    })
  }
  return stats
}

function parseDockerContainers(lines = [], stats = new Map()) {
  const containers = []
  for (const raw of lines) {
    if (!raw.trim()) continue
    const parts = raw.split('\t')
    if (parts.length < 6) continue
    const id = (parts[0] ?? '').trim()
    const name = (parts[1] ?? '').trim()
    if (!id || !name) continue
    const usage = stats.get(id) ?? {}
    containers.push({
      id,
      name,
      image: (parts[2] ?? '').trim(),
      state: (parts[3] ?? '').trim().toLowerCase() || 'unknown',
      status: (parts[4] ?? '').trim(),
      ports: (parts[5] ?? '').trim(),
      createdAt: (parts[6] ?? '').trim(),
      cpuPct: usage.cpuPct ?? null,
      memUsed: usage.memUsed ?? null,
      memLimit: usage.memLimit ?? null,
      memPct: usage.memPct ?? null,
      netRx: usage.netRx ?? null,
      netTx: usage.netTx ?? null,
      blockRead: usage.blockRead ?? null,
      blockWrite: usage.blockWrite ?? null,
      pids: usage.pids ?? null,
    })
  }
  containers.sort((a, b) => {
    const rank = (DOCKER_STATE_RANK[a.state] ?? 9) - (DOCKER_STATE_RANK[b.state] ?? 9)
    if (rank !== 0) return rank
    const cpu = (b.cpuPct ?? -1) - (a.cpuPct ?? -1)
    if (cpu !== 0) return cpu
    return a.name.localeCompare(b.name)
  })
  return containers
}

function parseDockerDisk(lines = []) {
  const rows = []
  for (const raw of lines) {
    if (!raw.trim()) continue
    const parts = raw.split('\t')
    if (parts.length < 3) continue
    const type = (parts[0] ?? '').trim()
    if (!type) continue
    rows.push({
      type,
      count: dockerNumber(parts[1]),
      size: (parts[2] ?? '').trim(),
      sizeBytes: parseDockerSize(parts[2]),
      reclaimable: (parts[3] ?? '').trim(),
      reclaimableBytes: parseDockerSize(parts[3]),
    })
  }
  return rows
}

export function parseDocker(stdout) {
  const sections = splitSections(stdout)
  const collectedAt = new Date().toISOString()
  if ((sections.UNAVAILABLE ?? []).length > 0) {
    return {
      available: false,
      reason: 'docker-missing',
      message: (sections.UNAVAILABLE.join(' ').trim() || 'docker 未安装'),
      collectedAt,
    }
  }
  if ((sections.DENIED ?? []).length > 0) {
    return {
      available: false,
      reason: 'daemon-unavailable',
      message: (sections.DENIED.map((line) => line.trim()).filter(Boolean).slice(0, 2).join(' · ') || 'docker 守护进程不可用'),
      collectedAt,
    }
  }
  const info = parseDockerInfo(sections.INFO ?? [])
  const stats = parseDockerStats(sections.STATS ?? [])
  const containers = parseDockerContainers(sections.PS ?? [], stats)
  const version = (sections.VERSION ?? []).map((line) => line.trim()).find(Boolean) ?? info?.version ?? ''
  const countByState = (state) => containers.filter((item) => item.state === state).length
  const summary = {
    total: info?.containers ?? containers.length,
    running: info?.running ?? countByState('running'),
    paused: info?.paused ?? countByState('paused'),
    stopped: info?.stopped ?? (containers.length - countByState('running') - countByState('paused')),
    created: countByState('created'),
    restarting: countByState('restarting'),
    images: info?.images ?? null,
    cpuPct: round(containers.reduce((sum, item) => sum + (item.cpuPct ?? 0), 0), 2),
    memUsed: containers.reduce((sum, item) => sum + (item.memUsed ?? 0), 0),
    pids: containers.reduce((sum, item) => sum + (item.pids ?? 0), 0),
  }
  return {
    available: true,
    version,
    daemon: {
      version: info?.version ?? version,
      os: info?.os ?? '',
      driver: info?.driver ?? '',
      loggingDriver: info?.loggingDriver ?? '',
    },
    summary,
    containers,
    diskUsage: parseDockerDisk(sections.DF ?? []),
    collectedAt,
  }
}

// Inventory only: the container list must arrive in about a second even on hosts
// with a hundred containers, where `docker stats` and `docker system df` are slow.
export async function collectDocker(pool, profile, secret) {
  const result = await pool.exec(profile, secret, base64Script(DOCKER_BASE_SCRIPT), { timeoutMs: 20000, maxBytes: 2_000_000 })
  return parseDocker(result.stdout)
}

export function parseDockerUsage(stdout) {
  const sections = splitSections(stdout)
  const stats = parseDockerStats(sections.STATS ?? [])
  return {
    containers: [...stats.entries()].map(([id, usage]) => ({ id, ...usage })),
    diskUsage: parseDockerDisk(sections.DF ?? []),
    collectedAt: new Date().toISOString(),
  }
}

// Usage is a separate, lazy request: `docker stats` is the slow part on large hosts.
export async function collectDockerUsage(pool, profile, secret) {
  const result = await pool.exec(profile, secret, base64Script(DOCKER_STATS_SCRIPT), { timeoutMs: 25000, maxBytes: 2_000_000, throwOnExit: false })
  return parseDockerUsage(result.stdout)
}

// `docker system df` walks every layer; only run it when the user asks for it.
export async function collectDockerDisk(pool, profile, secret) {
  const result = await pool.exec(profile, secret, base64Script(DOCKER_DF_SCRIPT), { timeoutMs: 45000, maxBytes: 1_000_000, throwOnExit: false })
  return parseDockerUsage(result.stdout)
}

function assertDockerId(value) {
  const text = String(value ?? '').trim()
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/.test(text)) {
    throw new SshError('容器名称无效', 'INVALID_CONTAINER')
  }
  return text
}

export async function collectDockerLogs(pool, profile, secret, { id, lines = 200 } = {}) {
  const safeId = assertDockerId(id)
  const count = Math.max(20, Math.min(500, Number.parseInt(lines, 10) || 200))
  const script = `
export LC_ALL=C
if ! command -v docker >/dev/null 2>&1; then
  echo '@@ERROR'
  echo 'docker not installed'
  echo '@@END'
  exit 0
fi
echo '@@LOGS'
docker logs --tail ${count} --timestamps ${JSON.stringify(safeId)} 2>&1
echo '@@END'
`
  const result = await pool.exec(profile, secret, base64Script(script), { timeoutMs: 30000, maxBytes: 2_000_000 })
  const sections = splitSections(result.stdout)
  if ((sections.ERROR ?? []).length > 0) {
    throw new SshError((sections.ERROR.join(' ').trim() || 'docker 不可用'), 'DOCKER_UNAVAILABLE')
  }
  return {
    id: safeId,
    lines: (sections.LOGS ?? []).map((line) => line.replace(/\r$/, '')).filter((line) => line.length > 0),
    collectedAt: new Date().toISOString(),
  }
}
