import { clampExecTimeout, evaluateExecPolicy } from './exec-policy.js'

const MAX_STDOUT_CHARS = 100_000
const MAX_STDERR_CHARS = 20_000

function text(value) {
  return [{ type: 'text', text: JSON.stringify(value, null, 2) }]
}

function requireServer(args) {
  const value = typeof args.server === 'string' ? args.server.trim() : ''
  if (!value) throw new Error('server is required for this action')
  return value
}

export function createTool(service, ctx) {
  return {
    name: 'server_console',
    description:
      'Monitoring for saved server connections. Lists servers, host health (CPU, memory, disk, network), systemd services, request rate (QPS), Kubernetes nodes/namespaces/pods and pod logs, Docker containers with CPU/memory/net usage and container logs, error logs, and remote files. Every action is read-only over SSH except exec: exec runs one non-interactive command on a connection that enabled Agent command execution, allowlisted command prefixes run directly, and any other command asks the user for approval first.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        action: {
          type: 'string',
          enum: ['list', 'overview', 'services', 'service', 'qps', 'kubernetes', 'kubernetes-pod-logs', 'docker', 'docker-logs', 'logs', 'files', 'file-read', 'exec'],
          description:
            'list: saved servers. overview: host health snapshot. services: systemd unit states. service: one unit with recent logs. qps: sampled request rate. kubernetes: nodes, namespaces, and pod summary. kubernetes-pod-logs: recent logs from one pod. docker: container inventory with CPU/memory/network usage and disk usage. docker-logs: recent logs from one container. logs: recent error or service log lines. files: list a remote directory. file-read: read a remote text file. exec: run one non-interactive command (requires command; needs the connection switch and user approval unless the command matches the allowlist).',
        },
        server: {
          type: 'string',
          description: 'Saved server id or name. Required for every action except list.',
        },
        unit: {
          type: 'string',
          description: 'systemd unit name, such as nginx.service. Required for service, and for logs when source is service.',
        },
        source: {
          type: 'string',
          enum: ['system', 'service', 'nginx'],
          description: 'Log source for logs. Defaults to system (journal priority error).',
        },
        lines: {
          type: 'integer',
          minimum: 10,
          maximum: 500,
          description: 'Number of log lines to return. Defaults to 40 for service logs and 200 for pod logs.',
        },
        namespace: {
          type: 'string',
          description: 'Kubernetes namespace. Required for kubernetes-pod-logs.',
        },
        pod: {
          type: 'string',
          description: 'Kubernetes pod name. Required for kubernetes-pod-logs.',
        },
        container: {
          type: 'string',
          description: 'Docker container name or id. Required for docker-logs.',
        },
        path: {
          type: 'string',
          description: 'Remote path. Directory for files (defaults to the login home), file path for file-read.',
        },
        command: {
          type: 'string',
          maxLength: 4000,
          description: 'Non-interactive shell command. Required for exec.',
        },
        timeoutMs: {
          type: 'integer',
          minimum: 1000,
          maximum: 120000,
          description: 'Exec timeout in milliseconds, 1000-120000. Defaults to 20000.',
        },
      },
      required: ['action'],
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render(_args, value) {
        return text(value)
      },
    },
    async execute(args, exec) {
      const action = String(args?.action ?? '')
      if (action === 'list') {
        return { servers: await service.listConnections() }
      }
      const server = requireServer(args ?? {})
      if (action === 'overview') {
        const data = await service.overview(server)
        return {
          server: data.server,
          collectedAt: data.collectedAt,
          host: data.host,
          cpu: data.cpu,
          memory: data.memory,
          disks: data.disks.slice(0, 6),
          network: {
            rxRate: data.network.rxRate,
            txRate: data.network.txRate,
            interfaces: data.network.interfaces.slice(0, 4),
          },
          processes: data.processes.slice(0, 6),
        }
      }
      if (action === 'services') {
        const data = await service.services(server)
        const failed = data.units.filter((unit) => unit.state === 'failed')
        const running = data.units.filter((unit) => unit.state === 'running')
        return {
          server: data.server,
          collectedAt: data.collectedAt,
          summary: data.summary,
          failed: failed.slice(0, 25),
          running: running.slice(0, 25),
          omittedRunning: Math.max(0, running.length - 25),
        }
      }
      if (action === 'service') {
        const unit = String(args?.unit ?? '').trim()
        if (!unit) throw new Error('unit is required for service')
        const data = await service.serviceDetail(server, unit)
        return {
          server: data.server,
          unit: data.unit,
          logs: data.logs.slice(-20),
          collectedAt: data.collectedAt,
        }
      }
      if (action === 'qps') {
        return service.qps(server)
      }
      if (action === 'kubernetes') {
        const data = await service.kubernetes(server)
        if (!data.available) return data
        return {
          available: true,
          server: data.server,
          collectedAt: data.collectedAt,
          context: data.context,
          summary: data.summary,
          nodes: data.nodes,
          namespaces: data.namespaces,
          pods: data.pods.slice(0, 40),
          omittedPods: Math.max(0, data.pods.length - 40) + (data.podsOmitted ?? 0),
          metricsAvailable: data.metricsAvailable,
        }
      }
      if (action === 'kubernetes-pod-logs') {
        const namespace = String(args?.namespace ?? '').trim()
        const pod = String(args?.pod ?? '').trim()
        if (!namespace) throw new Error('namespace is required for kubernetes-pod-logs')
        if (!pod) throw new Error('pod is required for kubernetes-pod-logs')
        const lines = Math.max(10, Math.min(500, Number.parseInt(args?.lines ?? 200, 10) || 200))
        const data = await service.kubernetesPodLogs(server, { namespace, name: pod, lines })
        return {
          server: data.server,
          namespace: data.namespace,
          pod: data.name,
          lines: data.lines,
          collectedAt: data.collectedAt,
        }
      }
      if (action === 'docker') {
        // Inventory first (fast); usage is a second request that may time out on large hosts.
        const [data, usage] = await Promise.all([
          service.docker(server),
          service.dockerUsage(server).catch(() => null),
        ])
        if (!data.available) return data
        const usageById = new Map((usage?.containers ?? []).map((item) => [item.id, item]))
        const containers = (data.containers ?? []).map((item) => ({ ...item, ...(usageById.get(item.id) ?? {}) }))
        const summary = { ...data.summary }
        if (usage) {
          summary.cpuPct = Math.round(containers.reduce((sum, item) => sum + (item.cpuPct ?? 0), 0) * 100) / 100
          summary.memUsed = containers.reduce((sum, item) => sum + (item.memUsed ?? 0), 0)
          summary.pids = containers.reduce((sum, item) => sum + (item.pids ?? 0), 0)
        }
        return {
          available: true,
          server: data.server,
          collectedAt: data.collectedAt,
          version: data.version,
          daemon: data.daemon,
          summary,
          usageAvailable: Boolean(usage),
          containers: containers.slice(0, 40).map((item) => ({
            name: item.name,
            id: item.id,
            image: item.image,
            state: item.state,
            status: item.status,
            ports: item.ports,
            cpuPct: item.cpuPct,
            memUsed: item.memUsed,
            memLimit: item.memLimit,
            netRx: item.netRx,
            netTx: item.netTx,
            pids: item.pids,
          })),
          omittedContainers: Math.max(0, containers.length - 40),
          diskUsage: usage?.diskUsage ?? [],
        }
      }
      if (action === 'docker-logs') {
        const container = String(args?.container ?? '').trim()
        if (!container) throw new Error('container is required for docker-logs')
        const lines = Math.max(10, Math.min(500, Number.parseInt(args?.lines ?? 200, 10) || 200))
        const data = await service.dockerLogs(server, { id: container, lines })
        return {
          server: data.server,
          container: data.id,
          lines: data.lines,
          collectedAt: data.collectedAt,
        }
      }
      if (action === 'logs') {
        const source = ['system', 'service', 'nginx'].includes(args?.source) ? args.source : 'system'
        const unit = source === 'service' ? String(args?.unit ?? '').trim() : ''
        const lines = Math.max(10, Math.min(100, Number.parseInt(args?.lines ?? 40, 10) || 40))
        const data = await service.logs(server, { source, unit, lines })
        const result = {
          server: data.server,
          source: data.source,
          lines: data.lines.slice(-lines),
          collectedAt: data.collectedAt,
        }
        if (data.unit) result.unit = data.unit
        if (data.path) result.path = data.path
        return result
      }
      if (action === 'files') {
        const dir = String(args?.path ?? '').trim()
        const data = await service.files(server, { path: dir })
        return {
          server: data.server,
          path: data.path,
          parent: data.parent,
          home: data.home,
          total: data.total,
          entries: data.entries.slice(0, 200).map((entry) => ({
            name: entry.name,
            type: entry.linkType ? `${entry.type}->${entry.linkType}` : entry.type,
            path: entry.path,
            size: entry.size,
            mtime: entry.mtime,
            mode: entry.mode,
          })),
          omitted: Math.max(0, data.total - 200),
          collectedAt: data.collectedAt,
        }
      }
      if (action === 'file-read') {
        const target = String(args?.path ?? '').trim()
        if (!target) throw new Error('path is required for file-read')
        const data = await service.fileRead(server, { path: target })
        return {
          server: data.server,
          path: data.path,
          size: data.size,
          mtime: data.mtime,
          mode: data.mode,
          binary: data.binary,
          tooLarge: data.tooLarge,
          content: data.text,
        }
      }
      if (action === 'exec') {
        const command = String(args?.command ?? '').trim()
        const profile = await service.resolve(server)
        const verdict = evaluateExecPolicy(profile, command)
        if (verdict.decision === 'deny' || verdict.decision === 'invalid') {
          throw new Error(verdict.reason)
        }
        if (verdict.decision === 'ask') {
          const approval = ctx?.get?.('approval')
          if (!approval || typeof approval.request !== 'function') {
            throw new Error('当前环境无法弹出审批，已拒绝执行该命令')
          }
          const reason = `在服务器 "${profile.name}" (${profile.host}) 执行命令：${command}`
          const outcome = await approval.request({
            agent: exec?.agent,
            toolName: 'server_console',
            callId: exec?.callId ?? exec?.rootCallId,
            reason,
            displayReason: {
              zh: reason,
              en: `Run on ${profile.name} (${profile.host}): ${command}`,
            },
            signal: exec?.signal,
          })
          if (outcome !== 'allowed-once') {
            throw new Error(`命令执行未获批准（${outcome}）`)
          }
        }
        const data = await service.exec(server, command, { timeoutMs: clampExecTimeout(args?.timeoutMs) })
        const stdout = String(data.stdout ?? '')
        const stderr = String(data.stderr ?? '')
        return {
          server: data.server,
          command,
          exitCode: data.exitCode,
          signal: data.signal ?? null,
          stdout: stdout.slice(0, MAX_STDOUT_CHARS),
          stderr: stderr.slice(0, MAX_STDERR_CHARS),
          stdoutTruncated: stdout.length > MAX_STDOUT_CHARS,
          stderrTruncated: stderr.length > MAX_STDERR_CHARS,
          outputTruncated: data.truncated === true,
          durationMs: data.durationMs,
        }
      }
      throw new Error(`unknown action: ${action}`)
    },
  }
}
