import { SshError } from './ssh.js'

/** How much output is kept per session; older bytes fall out of the ring. */
const MAX_OUTPUT = 400_000
const IDLE_MS = 30 * 60 * 1000
const MAX_SESSIONS = 6
const MAX_INPUT = 16 * 1024

const sessions = new Map()
let counter = 0

function prune() {
  const now = Date.now()
  for (const [id, session] of [...sessions.entries()]) {
    if (session.closed && now - session.lastUsed > 60_000) {
      sessions.delete(id)
      continue
    }
    if (now - session.lastUsed > IDLE_MS) {
      try {
        session.stream.end()
      } catch {
        // ignore
      }
      sessions.delete(id)
    }
  }
  if (sessions.size <= MAX_SESSIONS) return
  const oldest = [...sessions.entries()].sort((a, b) => a[1].lastUsed - b[1].lastUsed)
  while (sessions.size > MAX_SESSIONS && oldest.length > 0) {
    const [id, session] = oldest.shift()
    try {
      session.stream.end()
    } catch {
      // ignore
    }
    sessions.delete(id)
  }
}

function get(id) {
  const session = sessions.get(String(id ?? ''))
  if (!session) throw new SshError('终端会话不存在或已结束', 'TERMINAL_NOT_FOUND')
  session.lastUsed = Date.now()
  return session
}

export async function openTerminal(pool, profile, secret, { cols = 100, rows = 28 } = {}) {
  prune()
  const width = Math.max(20, Math.min(400, Number.parseInt(cols, 10) || 100))
  const height = Math.max(5, Math.min(200, Number.parseInt(rows, 10) || 28))
  const entry = await pool.acquire(profile, secret)
  const stream = await new Promise((resolve, reject) => {
    try {
      entry.client.shell({ term: 'xterm-256color', cols: width, rows: height }, (error, channel) => {
        if (error) reject(error)
        else resolve(channel)
      })
    } catch (error) {
      reject(error)
    }
  })
  counter += 1
  const id = `t${Date.now().toString(36)}${counter.toString(36)}`
  const session = {
    id,
    stream,
    buffer: '',
    offset: 0,
    closed: false,
    lastUsed: Date.now(),
  }
  const append = (chunk) => {
    session.buffer += chunk
    session.offset += chunk.length
    if (session.buffer.length > MAX_OUTPUT) session.buffer = session.buffer.slice(-MAX_OUTPUT)
  }
  stream.on('data', (chunk) => {
    append(chunk.toString('utf8'))
    session.lastUsed = Date.now()
  })
  stream.stderr?.on('data', (chunk) => append(chunk.toString('utf8')))
  stream.on('close', () => {
    session.closed = true
    session.lastUsed = Date.now()
  })
  stream.on('error', () => {
    session.closed = true
  })
  sessions.set(id, session)
  prune()
  return { sessionId: id, cols: width, rows: height, pid: stream.pid ?? null }
}

export function readTerminal(id, cursor = 0) {
  const session = get(id)
  const tailStart = Math.max(0, session.offset - session.buffer.length)
  const from = Math.max(0, Number.parseInt(cursor, 10) || 0)
  const start = Math.max(from, tailStart)
  const data = session.buffer.slice(start - tailStart)
  return {
    sessionId: session.id,
    cursor: session.offset,
    data,
    closed: session.closed,
    truncated: from < tailStart,
    bytes: session.offset,
  }
}

export function writeTerminal(id, data) {
  const session = get(id)
  if (session.closed) throw new SshError('终端会话已结束', 'TERMINAL_CLOSED')
  const text = String(data ?? '')
  if (!text) return { ok: true }
  if (text.length > MAX_INPUT) throw new SshError('单次写入过长', 'INVALID_INPUT')
  session.stream.write(text)
  return { ok: true, sessionId: session.id }
}

export function resizeTerminal(id, { cols, rows } = {}) {
  const session = get(id)
  const width = Math.max(20, Math.min(400, Number.parseInt(cols, 10) || 100))
  const height = Math.max(5, Math.min(200, Number.parseInt(rows, 10) || 28))
  try {
    session.stream.setWindow(height, width, 0, 0)
  } catch {
    // the channel may already be gone; the next read reports it
  }
  return { sessionId: session.id, cols: width, rows: height }
}

export function closeTerminal(id) {
  const session = sessions.get(String(id ?? ''))
  if (!session) return { ok: true }
  try {
    session.stream.end()
  } catch {
    // ignore
  }
  session.closed = true
  sessions.delete(session.id)
  return { ok: true }
}

export function disposeTerminalSessions() {
  for (const session of sessions.values()) {
    try {
      session.stream.end()
    } catch {
      // ignore
    }
  }
  sessions.clear()
}
