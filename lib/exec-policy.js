/**
 * Pure policy for the Agent-facing exec action. No IO: the tool layer asks
 * whether a command may run, and the caller performs the approval or the SSH call.
 */

const MAX_COMMAND = 4000
const MAX_PATTERNS = 50
const MAX_PATTERN_LENGTH = 200
// Shell control characters: a command containing any of these is never
// allowlisted, because a prefix like "docker ps" would otherwise also allow
// "docker ps ; rm -rf /". Such commands may still run after an explicit approval.
const SHELL_META = /[;&|`$<>(){}\r\n]/

const DEFAULT_TIMEOUT_MS = 20000
const MIN_TIMEOUT_MS = 1000
const MAX_TIMEOUT_MS = 120000

/** Clamp a requested exec timeout into 1s..120s, defaulting to 20s. */
export function clampExecTimeout(value) {
  if (value === undefined || value === null || value === '') return DEFAULT_TIMEOUT_MS
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return DEFAULT_TIMEOUT_MS
  return Math.max(MIN_TIMEOUT_MS, Math.min(MAX_TIMEOUT_MS, Math.trunc(parsed)))
}

/** Normalize the per-connection allowlist: lines or strings, trimmed, unique, bounded. */
export function normalizeExecAllow(value) {
  const raw = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/\r?\n/)
      : []
  const seen = new Set()
  const result = []
  for (const item of raw) {
    if (typeof item !== 'string') continue
    const pattern = item.trim()
    if (!pattern || pattern.length > MAX_PATTERN_LENGTH) continue
    if (pattern.includes('\0') || SHELL_META.test(pattern)) continue
    if (seen.has(pattern)) continue
    seen.add(pattern)
    result.push(pattern)
    if (result.length >= MAX_PATTERNS) break
  }
  return result
}

/**
 * Decide what may happen to one command on one connection.
 * @returns {{ decision: 'deny' | 'invalid' | 'allow' | 'ask', reason?: string }}
 */
export function evaluateExecPolicy(connection, command) {
  if (connection?.execEnabled !== true) {
    return { decision: 'deny', reason: '该连接未开启 Agent 执行命令，请在连接设置里开启后再试' }
  }
  if (typeof command !== 'string') return { decision: 'invalid', reason: 'command 必须是字符串' }
  const text = command.trim()
  if (!text) return { decision: 'invalid', reason: 'command 不能为空' }
  if (text.length > MAX_COMMAND) return { decision: 'invalid', reason: `command 不能超过 ${MAX_COMMAND} 个字符` }
  if (text.includes('\0')) return { decision: 'invalid', reason: 'command 包含无效字符' }
  if (SHELL_META.test(text)) return { decision: 'ask' }
  for (const pattern of normalizeExecAllow(connection.execAllow)) {
    if (text === pattern) return { decision: 'allow' }
    if (text.startsWith(pattern) && /\s/.test(text[pattern.length])) return { decision: 'allow' }
  }
  return { decision: 'ask' }
}
