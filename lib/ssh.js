import { createRequire } from 'node:module'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import os from 'node:os'
import ssh2Import from 'ssh2'

/**
 * Loads ssh2 no matter how the Host evaluates this module: some loaders turn a
 * bare specifier into a namespace whose default is the CJS exports, and some
 * resolve it from the profile instead of this package. Requiring it through
 * this file's own URL (and its real path, for when the package is reached via a
 * symlink) finds the copy installed next to the plugin, and the import fallback
 * keeps plain Node and test runs working.
 */
function loadSsh2() {
  const candidates = []
  const bases = []
  const failures = []
  try {
    if (import.meta.url) {
      bases.push(import.meta.url)
      try {
        bases.push(realpathSync(fileURLToPath(import.meta.url)))
      } catch {
        // the URL is not a real file; the plain URL is enough
      }
    }
  } catch {
    // no import.meta.url under this loader
  }
  try {
    const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
    const profile = process.env.DSH_PROFILE || 'desktop'
    bases.push(path.join(home, 'profiles', profile, 'node_modules', 'dsh-ops-workbench', 'package.json'))
  } catch {
    // no profile environment; the module URL bases above still apply
  }
  for (const base of bases) {
    try {
      const require = createRequire(base)
      candidates.push(require('ssh2'))
    } catch (error) {
      failures.push(error?.code || error?.message || 'require failed')
    }
  }
  candidates.push(ssh2Import, ssh2Import?.default)
  for (const candidate of candidates) {
    const module_ = candidate?.Client ? candidate : candidate?.default
    if (module_ && typeof module_.Client === 'function') {
      return { module: module_, detail: `ok via ${failures.length ? 'import' : 'require'}` }
    }
  }
  const importShape = ssh2Import && typeof ssh2Import === 'object' ? Object.keys(ssh2Import).slice(0, 8).join(',') : String(ssh2Import)
  return { module: null, detail: `import=${importShape || 'empty'}; require=${failures.join('/') || 'nothing tried'}; bases=${bases.length}` }
}

const loadedSsh2 = loadSsh2()
const ssh2 = loadedSsh2.module
const Client = ssh2?.Client

function requireClient() {
  if (typeof Client !== 'function') {
    throw new SshError(`ssh2 模块没有正确加载（拿到了：${loadedSsh2.detail}），请确认插件依赖已安装`, 'SSH2_UNAVAILABLE')
  }
  return Client
}

export class SshError extends Error {
  constructor(message, code = 'SSH_ERROR') {
    super(message)
    this.name = 'SshError'
    this.code = code
  }
}

function quoteUnit(unit) {
  if (typeof unit !== 'string' || !/^[A-Za-z0-9_.@:\\-]+$/.test(unit) || unit.startsWith('-')) {
    throw new SshError('服务名无效', 'INVALID_UNIT')
  }
  return unit
}

export function base64Script(script) {
  const value = Buffer.from(String(script), 'utf8').toString('base64')
  return `echo ${value} | base64 -d | bash`
}

function friendlyError(error) {
  const raw = String(error?.message ?? error ?? '')
  if (error instanceof SshError) return error
  if (/authentication methods failed|all configured authentication methods failed/i.test(raw)) {
    return new SshError('认证失败，请检查用户名、密码或私钥', 'AUTH_FAILED')
  }
  if (/timed out while waiting for handshake|ready timeout|handshake timeout/i.test(raw)) {
    return new SshError('连接超时，请检查主机地址、端口和网络', 'TIMEOUT')
  }
  if (/ECONNREFUSED|connect ECONNREFUSED/i.test(raw)) {
    return new SshError('端口拒绝连接，请确认 SSH 服务已启动', 'CONNECTION_REFUSED')
  }
  if (/ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(raw)) {
    return new SshError('主机名无法解析，请检查地址', 'DNS_FAILED')
  }
  if (/ECONNRESET|EPIPE|socket hang up|Not connected|Channel open failure/i.test(raw)) {
    return new SshError('SSH 连接已断开', 'CONNECTION_LOST')
  }
  if (/privateKey|parse key|Cannot parse privateKey/i.test(raw)) {
    return new SshError('私钥格式无法解析', 'INVALID_KEY')
  }
  return new SshError(raw || 'SSH 连接失败', 'SSH_ERROR')
}

function connectClient(profile, secret, timeoutMs) {
  return new Promise((resolve, reject) => {
    const client = new (requireClient())()
    let settled = false
    const finish = (error) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (error) {
        client.removeAllListeners()
        client.destroy()
        reject(friendlyError(error))
      } else {
        resolve(client)
      }
    }
    const timer = setTimeout(() => finish(new SshError('连接超时，请检查主机地址、端口和网络', 'TIMEOUT')), timeoutMs)
    client.once('ready', () => finish())
    client.once('error', (error) => finish(error))
    client.on('keyboard-interactive', (_name, _instructions, _lang, prompts, done) => {
      done(prompts.map(() => secret?.password ?? ''))
    })
    try {
      client.connect({
        host: profile.host,
        port: profile.port ?? 22,
        username: profile.username,
        password: secret?.password || undefined,
        privateKey: secret?.privateKey || undefined,
        passphrase: secret?.passphrase || undefined,
        readyTimeout: timeoutMs,
        keepaliveInterval: 15000,
        keepaliveCountMax: 3,
        tryKeyboard: Boolean(secret?.password),
      })
    } catch (error) {
      finish(error)
    }
  })
}

function runExec(client, command, { timeoutMs = 20000, maxBytes = 2_000_000 } = {}) {
  return new Promise((resolve, reject) => {
    let settled = false
    let stdout = ''
    let stderr = ''
    let bytes = 0
    let truncated = false
    const finish = (error, value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (error) reject(friendlyError(error))
      else resolve(value)
    }
    const timer = setTimeout(() => {
      finish(new SshError('远程命令执行超时', 'COMMAND_TIMEOUT'))
    }, timeoutMs)
    client.exec(command, { env: { LC_ALL: 'C', LANG: 'C' } }, (error, stream) => {
      if (error) {
        finish(error)
        return
      }
      stream.on('data', (chunk) => {
        if (bytes >= maxBytes) {
          truncated = true
          return
        }
        const text = chunk.toString('utf8')
        bytes += chunk.length
        stdout += text
      })
      stream.stderr.on('data', (chunk) => {
        if (stderr.length < 200_000) stderr += chunk.toString('utf8')
      })
      stream.on('close', (code, signal) => {
        finish(null, { code: code ?? 0, signal: signal ?? null, stdout, stderr, truncated })
      })
      stream.on('error', (streamError) => finish(streamError))
    })
  })
}

/** One-shot connection used by the "test connection" action. */
export async function testSsh(profile, secret, timeoutMs = 15000) {
  const startedAt = Date.now()
  const client = await connectClient(profile, secret, timeoutMs)
  try {
    const command = base64Script(`
export LC_ALL=C
echo '@@ID'
id -un 2>/dev/null
echo '@@HOST'
hostname 2>/dev/null
echo '@@KERNEL'
uname -srm 2>/dev/null
echo '@@OS'
cat /etc/os-release 2>/dev/null | head -4
echo '@@END'
`)
    const result = await runExec(client, command, { timeoutMs })
    if (result.code !== 0) {
      throw new SshError(result.stderr.trim() || '远程命令执行失败', 'TEST_FAILED')
    }
    const sections = splitSections(result.stdout)
    const kernel = (sections.KERNEL?.[0] ?? '').trim()
    return {
      ok: true,
      latencyMs: Date.now() - startedAt,
      user: (sections.ID?.[0] ?? '').trim(),
      hostname: (sections.HOST?.[0] ?? '').trim(),
      kernel,
      os: parseOsRelease(sections.OS ?? []),
    }
  } finally {
    client.end()
  }
}

export class SshPool {
  constructor({ idleMs = 120_000, maxConnections = 8 } = {}) {
    this.idleMs = idleMs
    this.maxConnections = maxConnections
    this.entries = new Map()
    this.timer = setInterval(() => this.sweep(), 30_000)
    this.timer.unref?.()
    this.disposed = false
  }

  key(profile) {
    return `${profile.id}@${profile.revision ?? 0}`
  }

  async acquire(profile, secret) {
    if (this.disposed) throw new SshError('插件已卸载', 'DISPOSED')
    const key = this.key(profile)
    let entry = this.entries.get(key)
    if (entry?.client && entry.ready) {
      entry.lastUsed = Date.now()
      return entry
    }
    if (entry?.connecting) {
      await entry.connecting
      entry.lastUsed = Date.now()
      return entry
    }
    entry = { key, client: null, ready: false, connecting: null, lastUsed: Date.now() }
    this.entries.set(key, entry)
    this.evictIfNeeded()
    entry.connecting = connectClient(profile, secret, 20_000)
      .then((client) => {
        entry.client = client
        entry.ready = true
        entry.connecting = null
        entry.lastUsed = Date.now()
        client.on('close', () => {
          entry.ready = false
          entry.client = null
        })
        client.on('error', () => {
          entry.ready = false
        })
      })
      .catch((error) => {
        this.entries.delete(key)
        throw error
      })
    await entry.connecting
    return entry
  }

  evictIfNeeded() {
    if (this.entries.size <= this.maxConnections) return
    const idle = [...this.entries.entries()]
      .filter(([, entry]) => entry.ready)
      .sort((a, b) => a[1].lastUsed - b[1].lastUsed)
    while (this.entries.size > this.maxConnections && idle.length > 0) {
      const [key] = idle.shift()
      this.close(key)
    }
  }

  async exec(profile, secret, command, options = {}) {
    let lastError
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const entry = await this.acquire(profile, secret)
      try {
        const result = await runExec(entry.client, command, options)
        entry.lastUsed = Date.now()
        if (result.code !== 0 && options.throwOnExit !== false) {
          const message = result.stderr.trim().split('\n').slice(-3).join('\n')
          throw new SshError(message || `远程命令退出码 ${result.code}`, 'COMMAND_FAILED')
        }
        return result
      } catch (error) {
        lastError = error
        entry.lastUsed = 0
        this.close(this.key(profile))
        if (attempt === 1 || !/连接已断开|连接超时/.test(error?.message ?? '')) throw error
      }
    }
    throw lastError
  }

  /** Opens an SFTP channel on the pooled connection for one operation. */
  async withSftp(profile, secret, run) {
    const entry = await this.acquire(profile, secret)
    const sftp = await new Promise((resolve, reject) => {
      entry.client.sftp((error, channel) => (error ? reject(friendlyError(error)) : resolve(channel)))
    })
    entry.lastUsed = Date.now()
    try {
      return await run(sftp)
    } catch (error) {
      throw friendlyError(error)
    } finally {
      try {
        sftp.end()
      } catch {
        // ignore
      }
    }
  }

  close(key) {
    const entry = this.entries.get(key)
    if (!entry) return
    this.entries.delete(key)
    entry.ready = false
    try {
      entry.client?.end()
    } catch {
      // ignore
    }
  }

  closeProfile(id) {
    for (const key of [...this.entries.keys()]) {
      if (key.startsWith(`${id}@`)) this.close(key)
    }
  }

  sweep() {
    const now = Date.now()
    for (const [key, entry] of [...this.entries.entries()]) {
      if (entry.ready && now - entry.lastUsed > this.idleMs) this.close(key)
    }
  }

  dispose() {
    this.disposed = true
    clearInterval(this.timer)
    for (const key of [...this.entries.keys()]) this.close(key)
  }
}

export function splitSections(stdout) {
  const sections = {}
  let current = null
  for (const line of String(stdout).split('\n')) {
    const marker = /^@@([A-Z0-9_]+)\s*$/.exec(line)
    if (marker) {
      current = marker[1]
      if (!sections[current]) sections[current] = []
      continue
    }
    if (current) sections[current].push(line)
  }
  return sections
}

export function parseOsRelease(lines) {
  const values = {}
  for (const line of lines) {
    const match = /^([A-Z_]+)=(.*)$/.exec(line.trim())
    if (!match) continue
    let value = match[2]
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1)
    values[match[1]] = value
  }
  return {
    id: values.ID ?? '',
    name: values.NAME ?? '',
    version: values.VERSION_ID ?? '',
    pretty: values.PRETTY_NAME ?? values.NAME ?? '',
  }
}

export { quoteUnit }
