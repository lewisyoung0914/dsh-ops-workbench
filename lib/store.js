import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { normalizeExecAllow } from './exec-policy.js'

const AAD = Buffer.from('dsh-server-console:v1', 'utf8')

function atomicWrite(file, data) {
  const temp = `${file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`
  return fs.writeFile(temp, data, { mode: 0o600 }).then(() => fs.rename(temp, file))
}

export class ConsoleError extends Error {
  constructor(message, code = 'FAILED', status = 400) {
    super(message)
    this.name = 'ConsoleError'
    this.code = code
    this.status = status
  }
}

export class ProfileStore {
  constructor(dataDir) {
    this.dataDir = dataDir
    this.connectionsFile = path.join(dataDir, 'connections.json')
    this.secretsFile = path.join(dataDir, 'secrets.json')
    this.keyFile = path.join(dataDir, 'secret.key')
    this.key = null
    this.queue = Promise.resolve()
  }

  async init() {
    await fs.mkdir(this.dataDir, { recursive: true })
    try {
      const key = await fs.readFile(this.keyFile)
      if (key.length !== 32) throw new Error('invalid key length')
      this.key = key
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error
      const key = crypto.randomBytes(32)
      await fs.writeFile(this.keyFile, key, { mode: 0o600 })
      this.key = key
    }
  }

  async readJson(file, fallback) {
    try {
      const text = await fs.readFile(file, 'utf8')
      if (!text.trim()) return fallback
      return JSON.parse(text)
    } catch (error) {
      if (error?.code === 'ENOENT') return fallback
      throw error
    }
  }

  async list() {
    const data = await this.readJson(this.connectionsFile, { version: 1, connections: [] })
    return Array.isArray(data.connections) ? data.connections : []
  }

  async get(id) {
    const connections = await this.list()
    return connections.find((item) => item.id === id)
  }

  async writeConnections(connections) {
    await atomicWrite(this.connectionsFile, `${JSON.stringify({ version: 1, connections }, null, 2)}\n`)
  }

  async save(connection) {
    return this.serial(async () => {
      const connections = await this.list()
      const index = connections.findIndex((item) => item.id === connection.id)
      if (index >= 0) connections[index] = connection
      else connections.push(connection)
      await this.writeConnections(connections)
      return connection
    })
  }

  async remove(id) {
    return this.serial(async () => {
      const connections = await this.list()
      const next = connections.filter((item) => item.id !== id)
      await this.writeConnections(next)
      return next.length !== connections.length
    })
  }

  async readSecrets() {
    const data = await this.readJson(this.secretsFile, { version: 1, entries: {} })
    return data.entries && typeof data.entries === 'object' ? data.entries : {}
  }

  async decryptEntry(entry) {
    if (!entry?.iv || !entry?.tag || !entry?.data) return {}
    const decipher = crypto.createDecipheriv('aes-256-gcm', this.key, Buffer.from(entry.iv, 'base64'))
    decipher.setAAD(AAD)
    decipher.setAuthTag(Buffer.from(entry.tag, 'base64'))
    const plain = Buffer.concat([decipher.update(Buffer.from(entry.data, 'base64')), decipher.final()])
    return JSON.parse(plain.toString('utf8'))
  }

  async getSecret(id) {
    const entries = await this.readSecrets()
    if (!entries[id]) return null
    try {
      return await this.decryptEntry(entries[id])
    } catch {
      throw new ConsoleError('凭据无法解密，请重新保存密码', 'SECRET_UNREADABLE', 500)
    }
  }

  async setSecret(id, secret) {
    return this.serial(async () => {
      const entries = await this.readSecrets()
      const iv = crypto.randomBytes(12)
      const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv)
      cipher.setAAD(AAD)
      const encrypted = Buffer.concat([cipher.update(JSON.stringify(secret), 'utf8'), cipher.final()])
      entries[id] = {
        iv: iv.toString('base64'),
        tag: cipher.getAuthTag().toString('base64'),
        data: encrypted.toString('base64'),
        updatedAt: new Date().toISOString(),
      }
      await atomicWrite(this.secretsFile, `${JSON.stringify({ version: 1, entries }, null, 2)}\n`)
    })
  }

  async deleteSecret(id) {
    return this.serial(async () => {
      const entries = await this.readSecrets()
      if (!entries[id]) return
      delete entries[id]
      await atomicWrite(this.secretsFile, `${JSON.stringify({ version: 1, entries }, null, 2)}\n`)
    })
  }

  serial(task) {
    const run = this.queue.then(task, task)
    this.queue = run.catch(() => {})
    return run
  }
}

export function normalizeConnection(input, existing) {
  const value = input && typeof input === 'object' ? input : {}
  const host = String(value.host ?? '').trim()
  if (!host) throw new ConsoleError('请填写主机地址', 'HOST_REQUIRED')
  if (!/^[A-Za-z0-9._:-]+$/.test(host) || host.startsWith('-')) {
    throw new ConsoleError('主机地址格式无效', 'HOST_INVALID')
  }
  const port = Number.parseInt(value.port ?? 22, 10)
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new ConsoleError('端口必须在 1-65535 之间', 'PORT_INVALID')
  const username = String(value.username ?? '').trim()
  if (!username) throw new ConsoleError('请填写用户名', 'USERNAME_REQUIRED')
  if (!/^[A-Za-z0-9._@-]+$/.test(username)) throw new ConsoleError('用户名格式无效', 'USERNAME_INVALID')
  const authType = value.authType === 'key' ? 'key' : 'password'
  const name = String(value.name ?? '').trim() || host
  if (name.length > 80) throw new ConsoleError('名称不能超过 80 个字符', 'NAME_TOO_LONG')
  const note = String(value.note ?? '').trim().slice(0, 500)
  const qpsCommand = String(value.qpsCommand ?? '').trim().slice(0, 1000)
  if (qpsCommand.includes('\0')) throw new ConsoleError('QPS 命令包含无效字符', 'QPS_INVALID')
  const execEnabled = value.execEnabled !== undefined ? value.execEnabled === true : existing?.execEnabled === true
  const execAllow = value.execAllow !== undefined
    ? normalizeExecAllow(value.execAllow)
    : normalizeExecAllow(existing?.execAllow)
  const now = new Date().toISOString()
  return {
    id: existing?.id ?? value.id ?? crypto.randomUUID(),
    name,
    host,
    port,
    username,
    authType,
    note,
    qpsCommand,
    execEnabled,
    execAllow,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    revision: (existing?.revision ?? 0) + 1,
  }
}

export function publicConnection(connection) {
  return {
    id: connection.id,
    name: connection.name,
    host: connection.host,
    port: connection.port,
    username: connection.username,
    authType: connection.authType,
    note: connection.note ?? '',
    qpsCommand: connection.qpsCommand ?? '',
    execEnabled: connection.execEnabled === true,
    execAllow: Array.isArray(connection.execAllow) ? connection.execAllow : [],
    createdAt: connection.createdAt,
    updatedAt: connection.updatedAt,
    revision: connection.revision ?? 0,
  }
}

export function normalizeSecret(input) {
  const value = input && typeof input === 'object' ? input : {}
  const secret = {}
  if (typeof value.password === 'string' && value.password.length > 0) secret.password = value.password
  if (typeof value.privateKey === 'string' && value.privateKey.trim().length > 0) secret.privateKey = value.privateKey
  if (typeof value.passphrase === 'string' && value.passphrase.length > 0) secret.passphrase = value.passphrase
  return secret
}
