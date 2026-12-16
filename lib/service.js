import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { collectDocker, collectDockerDisk, collectDockerLogs, collectDockerUsage, collectKubePodLogs, collectKubernetes, collectLogs, collectOverview, collectQps, collectServiceDetail, collectServices } from './collect.js'
import { downloadFile, listFiles, makeDirectory, readFile, removePath, renamePath, uploadFile, writeFile } from './files.js'
import { closeTerminal, openTerminal, readTerminal, resizeTerminal, writeTerminal } from './terminal.js'
import { SshPool, SshError, testSsh } from './ssh.js'
import { clampExecTimeout } from './exec-policy.js'
import {
  ConsoleError,
  ProfileStore,
  normalizeConnection,
  normalizeSecret,
  publicConnection,
} from './store.js'

function serverSummary(profile) {
  return {
    id: profile.id,
    name: profile.name,
    host: profile.host,
    port: profile.port,
    username: profile.username,
  }
}

function mergeSecret(current, incoming, clear) {
  if (clear) return {}
  const next = { ...(current ?? {}) }
  if (incoming.password !== undefined) next.password = incoming.password
  if (incoming.privateKey !== undefined) next.privateKey = incoming.privateKey
  if (incoming.passphrase !== undefined) next.passphrase = incoming.passphrase
  return next
}

function assertSecret(connection, secret) {
  if (connection.authType === 'key') {
    if (!secret.privateKey) throw new ConsoleError('请填写私钥内容', 'SECRET_REQUIRED')
  } else if (!secret.password) {
    throw new ConsoleError('请填写密码', 'SECRET_REQUIRED')
  }
}

export class ServerConsole {
  constructor({ dataDir }) {
    this.store = new ProfileStore(dataDir)
    this.pool = new SshPool()
    this.dataDir = dataDir
    // Sessions created from the panel run in their own workspace directory so DSH
    // groups them apart from the user's project conversations.
    this.workspaceDir = path.join(dataDir, 'workspace')
    this.ready = this.store.init().then(() => mkdir(this.workspaceDir, { recursive: true }))
  }

  async listConnections() {
    await this.ready
    const connections = await this.store.list()
    return connections.map(publicConnection)
  }

  async state() {
    await this.ready
    return { connections: await this.listConnections(), workspace: this.workspaceDir }
  }

  async resolve(server) {
    await this.ready
    const value = String(server ?? '').trim()
    if (!value) throw new ConsoleError('请选择服务器', 'SERVER_REQUIRED')
    const connections = await this.store.list()
    const found = connections.find((item) => item.id === value)
      ?? connections.find((item) => item.name.toLowerCase() === value.toLowerCase())
    if (!found) throw new ConsoleError('未找到服务器', 'SERVER_NOT_FOUND', 404)
    return found
  }

  async secretFor(profile) {
    const secret = await this.store.getSecret(profile.id)
    if (!secret) throw new ConsoleError('该服务器尚未保存凭据，请先编辑并保存', 'SECRET_MISSING', 400)
    return secret
  }

  async saveConnection({ connection, secret, clearSecret } = {}) {
    await this.ready
    const existing = connection?.id ? await this.store.get(connection.id) : undefined
    const normalized = normalizeConnection(connection, existing)
    const incoming = normalizeSecret(secret)
    const current = existing ? await this.store.getSecret(existing.id) : null
    const nextSecret = mergeSecret(current, incoming, clearSecret === true)
    assertSecret(normalized, nextSecret)
    await this.store.setSecret(normalized.id, nextSecret)
    await this.store.save(normalized)
    this.pool.closeProfile(normalized.id)
    return publicConnection(normalized)
  }

  async deleteConnection({ id } = {}) {
    await this.ready
    if (!id) throw new ConsoleError('缺少服务器 ID', 'ID_REQUIRED')
    this.pool.closeProfile(id)
    await this.store.remove(id)
    await this.store.deleteSecret(id)
    return { id }
  }

  async testConnection({ id, draft, connection, secret } = {}) {
    await this.ready
    const existing = id ? await this.store.get(id) : undefined
    const input = draft ?? connection ?? (existing ? { ...existing } : {})
    const profile = normalizeConnection(input, existing)
    const stored = existing ? await this.store.getSecret(existing.id) : null
    const nextSecret = mergeSecret(stored, normalizeSecret(secret), false)
    assertSecret(profile, nextSecret)
    const result = await testSsh(profile, nextSecret, 15000)
    return { ...result, server: serverSummary(profile) }
  }

  async overview(server) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectOverview(this.pool, profile, secret)
    return { server: serverSummary(profile), ...data }
  }

  async services(server) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectServices(this.pool, profile, secret)
    return { server: serverSummary(profile), ...data }
  }

  async serviceDetail(server, unit) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectServiceDetail(this.pool, profile, secret, unit)
    return { server: serverSummary(profile), ...data }
  }

  async qps(server) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectQps(this.pool, profile, secret)
    return { server: serverSummary(profile), ...data }
  }

  /**
   * One non-interactive command over the pooled SSH connection. The caller
   * decides whether the command may run; this only executes and times it.
   */
  async exec(server, command, { timeoutMs } = {}) {
    await this.ready
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const startedAt = Date.now()
    // A non-zero exit is a normal result for diagnostics (grep with no match,
    // test -f, ...), and must never be marked as a connection failure: the pool
    // retries those by re-running the command, which would repeat an approved
    // mutating command without asking again.
    const result = await this.pool.exec(profile, secret, command, {
      timeoutMs: clampExecTimeout(timeoutMs),
      throwOnExit: false,
    })
    return {
      server: serverSummary(profile),
      command,
      exitCode: result.code,
      signal: result.signal ?? null,
      stdout: result.stdout ?? '',
      stderr: result.stderr ?? '',
      truncated: result.truncated === true,
      durationMs: Date.now() - startedAt,
    }
  }

  async kubernetes(server) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectKubernetes(this.pool, profile, secret)
    return { server: serverSummary(profile), ...data }
  }

  async kubernetesPodLogs(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectKubePodLogs(this.pool, profile, secret, options)
    return { server: serverSummary(profile), ...data }
  }

  async docker(server) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectDocker(this.pool, profile, secret)
    return { server: serverSummary(profile), ...data }
  }

  async dockerUsage(server) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectDockerUsage(this.pool, profile, secret)
    return { server: serverSummary(profile), ...data }
  }

  async dockerDisk(server) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectDockerDisk(this.pool, profile, secret)
    return { server: serverSummary(profile), ...data }
  }

  async files(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await listFiles(this.pool, profile, secret, options)
    return { server: serverSummary(profile), ...data }
  }

  async fileRead(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await readFile(this.pool, profile, secret, options)
    return { server: serverSummary(profile), ...data }
  }

  async fileWrite(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    return writeFile(this.pool, profile, secret, options)
  }

  async fileMkdir(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    return makeDirectory(this.pool, profile, secret, options)
  }

  async fileRename(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    return renamePath(this.pool, profile, secret, options)
  }

  async fileRemove(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    return removePath(this.pool, profile, secret, options)
  }

  async fileDownload(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    return downloadFile(this.pool, profile, secret, options)
  }

  async fileUpload(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    return uploadFile(this.pool, profile, secret, options)
  }

  async terminalOpen(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await openTerminal(this.pool, profile, secret, options)
    return { server: serverSummary(profile), ...data }
  }

  terminalRead(session, cursor) {
    return readTerminal(session, cursor)
  }

  terminalWrite(session, data) {
    return writeTerminal(session, data)
  }

  terminalResize(session, options = {}) {
    return resizeTerminal(session, options)
  }

  terminalClose(session) {
    return closeTerminal(session)
  }

  async dockerLogs(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectDockerLogs(this.pool, profile, secret, options)
    return { server: serverSummary(profile), ...data }
  }

  async logs(server, options = {}) {
    const profile = await this.resolve(server)
    const secret = await this.secretFor(profile)
    const data = await collectLogs(this.pool, profile, secret, options)
    return { server: serverSummary(profile), ...data }
  }

  async logsFor(server, source, unit, lines) {
    return this.logs(server, { source, unit, lines })
  }

  dispose() {
    this.pool.dispose()
  }
}

export { SshError }
