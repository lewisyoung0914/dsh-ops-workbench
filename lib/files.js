import path from 'node:path'
import { SshError } from './ssh.js'

/** Largest file the built-in viewer will return inline. */
export const MAX_VIEW_BYTES = 2 * 1024 * 1024
/** Largest file the browser may download or upload in one request. */
export const MAX_TRANSFER_BYTES = 32 * 1024 * 1024

function call(target, method, ...args) {
  return new Promise((resolve, reject) => {
    target[method](...args, (error, value) => (error ? reject(error) : resolve(value)))
  })
}

export function normalizePath(input) {
  const raw = String(input ?? '').trim()
  if (!raw || raw === '.') return '.'
  if (raw.includes('\0')) throw new SshError('路径无效', 'INVALID_PATH')
  const absolute = raw.startsWith('/')
  const parts = []
  for (const segment of raw.split('/')) {
    if (!segment || segment === '.') continue
    if (segment === '..') {
      if (parts.length === 0) {
        if (absolute) continue
        throw new SshError('路径超出起始目录', 'INVALID_PATH')
      }
      parts.pop()
      continue
    }
    parts.push(segment)
  }
  const joined = parts.join('/')
  if (absolute) return `/${joined}`
  return joined || '.'
}

export function joinPath(dir, name) {
  const base = String(dir ?? '/').replace(/\/+$/, '')
  return `${base}/${name}`.replace(/\/{2,}/g, '/')
}

function mapError(error) {
  if (error instanceof SshError) return error
  // ssh2 surfaces SFTP status codes as numbers (2 is NO_SUCH_FILE) and keeps the
  // server's message, so match on both.
  const code = error?.code
  const message = String(error?.message ?? '')
  if (code === 'ENOENT' || code === 2 || /no such file|not found/i.test(message)) {
    return new SshError('文件或目录不存在', 'FILE_NOT_FOUND')
  }
  if (code === 'EACCES' || code === 'EPERM' || code === 3 || /permission denied/i.test(message)) {
    return new SshError('权限不足，当前 SSH 用户无法完成该操作', 'FILE_PERMISSION')
  }
  if (code === 'EEXIST' || /file exists|already exists/i.test(message)) return new SshError('目标已存在', 'FILE_EXISTS')
  if (code === 'ENOTDIR' || /not a directory/i.test(message)) return new SshError('路径中包含非目录项', 'NOT_A_DIRECTORY')
  if (code === 'EISDIR' || /\bis a directory\b/i.test(message)) return new SshError('目标是目录', 'IS_A_DIRECTORY')
  if (code === 'ENOSPC' || /no space/i.test(message)) return new SshError('目标磁盘空间不足', 'NO_SPACE')
  if (code === 'EROFS' || /read-only/i.test(message)) return new SshError('目标文件系统只读', 'READ_ONLY')
  if (code === 'ENOTEMPTY' || /not empty/i.test(message)) return new SshError('目录非空', 'DIRECTORY_NOT_EMPTY')
  return new SshError(message || '文件操作失败', 'FILE_FAILED')
}

function formatMode(mode) {
  if (typeof mode !== 'number') return ''
  return (mode & 0o777).toString(8).padStart(4, '0')
}

function typeOf(attrs) {
  if (!attrs || typeof attrs.mode !== 'number') return 'other'
  const bits = attrs.mode & 0o170000
  if (bits === 0o040000) return 'dir'
  if (bits === 0o120000) return 'symlink'
  if (bits === 0o100000) return 'file'
  return 'other'
}

function toMillis(attrs) {
  return typeof attrs?.mtime === 'number' ? attrs.mtime * 1000 : null
}

function looksBinary(buffer) {
  const sample = buffer.subarray(0, Math.min(buffer.length, 8192))
  if (sample.includes(0)) return true
  const text = sample.toString('utf8')
  return text.includes('\uFFFD')
}

async function resolveDir(sftp, input) {
  const target = normalizePath(input)
  const real = await call(sftp, 'realpath', target)
  return real
}

export async function listFiles(pool, profile, secret, { path: input } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const target = normalizePath(input)
      const stat = await call(sftp, 'stat', target).catch((error) => {
        throw mapError(error)
      })
      if (!stat.isDirectory()) throw new SshError('目标不是目录', 'NOT_A_DIRECTORY')
      const real = await resolveDir(sftp, target)
      const home = await resolveDir(sftp, '.')
      const items = await call(sftp, 'readdir', target)
      const entries = []
      for (const item of items) {
        if (item.filename === '.' || item.filename === '..') continue
        const entryPath = joinPath(target, item.filename)
        const type = typeOf(item.attrs)
        const entry = {
          name: item.filename,
          path: entryPath,
          type,
          size: type === 'dir' ? null : item.attrs.size ?? null,
          mtime: toMillis(item.attrs),
          mode: formatMode(item.attrs.mode),
        }
        if (type === 'symlink') {
          entry.target = await call(sftp, 'readlink', entryPath).catch(() => '')
          const resolved = await call(sftp, 'stat', entryPath).catch(() => null)
          entry.linkType = resolved ? (resolved.isDirectory() ? 'dir' : 'file') : 'broken'
        }
        entries.push(entry)
      }
      const sortDir = (entry) => (entry.type === 'dir' || entry.linkType === 'dir' ? 0 : 1)
      entries.sort((left, right) => sortDir(left) - sortDir(right) || left.name.localeCompare(right.name))
      return {
        path: real,
        parent: real === '/' ? null : path.posix.dirname(real),
        home,
        entries,
        total: entries.length,
        maxTransferBytes: MAX_TRANSFER_BYTES,
        maxViewBytes: MAX_VIEW_BYTES,
        collectedAt: new Date().toISOString(),
      }
    })
  } catch (error) {
    throw mapError(error)
  }
}

export async function readFile(pool, profile, secret, { path: input } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const target = normalizePath(input)
      const stat = await call(sftp, 'stat', target).catch((error) => {
        throw mapError(error)
      })
      if (stat.isDirectory()) throw new SshError('目标不是文件', 'IS_A_DIRECTORY')
      const size = stat.size ?? 0
      const base = {
        path: target,
        size,
        mtime: toMillis(stat),
        mode: formatMode(stat.mode),
      }
      if (size > MAX_VIEW_BYTES) {
        return { ...base, binary: false, tooLarge: true, text: null }
      }
      const buffer = await call(sftp, 'readFile', target)
      if (looksBinary(buffer)) return { ...base, binary: true, tooLarge: false, text: null }
      return { ...base, binary: false, tooLarge: false, text: buffer.toString('utf8') }
    })
  } catch (error) {
    throw mapError(error)
  }
}

export async function writeFile(pool, profile, secret, { path: input, content, mtime, encoding = 'utf8' } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const target = normalizePath(input)
      if (!target || target === '/') throw new SshError('路径无效', 'INVALID_PATH')
      if (typeof content !== 'string') throw new SshError('缺少文件内容', 'INVALID_CONTENT')
      const existing = await call(sftp, 'stat', target).catch(() => null)
      if (existing?.isDirectory()) throw new SshError('目标是目录', 'IS_A_DIRECTORY')
      if (existing && typeof mtime === 'number' && Math.abs((existing.mtime ?? 0) * 1000 - mtime) > 1500) {
        return { conflict: true, mtime: toMillis(existing) }
      }
      const payload = encoding === 'base64' ? Buffer.from(content, 'base64') : Buffer.from(content, 'utf8')
      if (payload.length > MAX_TRANSFER_BYTES) throw new SshError('文件超过上传上限', 'FILE_TOO_LARGE')
      await call(sftp, 'writeFile', target, payload)
      const after = await call(sftp, 'stat', target).catch(() => null)
      return {
        conflict: false,
        path: target,
        size: after?.size ?? payload.length,
        mtime: toMillis(after),
        mode: formatMode(after?.mode),
      }
    })
  } catch (error) {
    throw mapError(error)
  }
}

export async function makeDirectory(pool, profile, secret, { dir, name } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const clean = String(name ?? '').trim()
      if (!clean || clean.includes('/') || clean === '.' || clean === '..') throw new SshError('目录名无效', 'INVALID_NAME')
      const parent = normalizePath(dir)
      await call(sftp, 'stat', parent).catch((error) => {
        throw mapError(error)
      })
      const target = joinPath(parent, clean)
      await call(sftp, 'mkdir', target).catch((error) => {
        throw mapError(error)
      })
      return { path: target }
    })
  } catch (error) {
    throw mapError(error)
  }
}

export async function renamePath(pool, profile, secret, { path: input, name, overwrite = false } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const source = normalizePath(input)
      const clean = String(name ?? '').trim()
      if (!clean.includes('/')) {
        if (!clean || clean === '.' || clean === '..') throw new SshError('名称无效', 'INVALID_NAME')
      }
      const target = clean.includes('/') ? normalizePath(clean) : joinPath(path.posix.dirname(source), clean)
      if (source === target) return { path: target }
      if (source === '/' || target === '/') throw new SshError('不能移动根目录', 'INVALID_PATH')
      if (!overwrite) {
        const existing = await call(sftp, 'stat', target).catch(() => null)
        if (existing) throw new SshError('目标已存在', 'FILE_EXISTS')
      }
      await call(sftp, 'rename', source, target).catch((error) => {
        throw mapError(error)
      })
      return { path: target }
    })
  } catch (error) {
    throw mapError(error)
  }
}

async function removeEntry(sftp, target, recursive) {
  const stat = await call(sftp, 'lstat', target).catch((error) => {
    throw mapError(error)
  })
  if (stat.isDirectory() && !stat.isSymbolicLink()) {
    const items = await call(sftp, 'readdir', target)
    const children = items.filter((item) => item.filename !== '.' && item.filename !== '..')
    if (children.length > 0 && !recursive) throw new SshError('目录非空，需要确认递归删除', 'DIRECTORY_NOT_EMPTY')
    for (const child of children) await removeEntry(sftp, joinPath(target, child.filename), true)
    await call(sftp, 'rmdir', target)
    return
  }
  await call(sftp, 'unlink', target)
}

export async function removePath(pool, profile, secret, { path: input, recursive = false } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const target = normalizePath(input)
      if (target === '/' || target === '.') throw new SshError('不能删除该目录', 'INVALID_PATH')
      await removeEntry(sftp, target, recursive)
      return { path: target }
    })
  } catch (error) {
    throw mapError(error)
  }
}

export async function downloadFile(pool, profile, secret, { path: input } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const target = normalizePath(input)
      const stat = await call(sftp, 'stat', target).catch((error) => {
        throw mapError(error)
      })
      if (stat.isDirectory()) throw new SshError('目标不是文件', 'IS_A_DIRECTORY')
      const size = stat.size ?? 0
      if (size > MAX_TRANSFER_BYTES) throw new SshError('文件超过下载上限', 'FILE_TOO_LARGE')
      const buffer = await call(sftp, 'readFile', target)
      return {
        path: target,
        name: path.posix.basename(target),
        size: buffer.length,
        mtime: toMillis(stat),
        encoding: 'base64',
        content: buffer.toString('base64'),
      }
    })
  } catch (error) {
    throw mapError(error)
  }
}

export async function uploadFile(pool, profile, secret, { dir, name, content, overwrite = false } = {}) {
  try {
    return await pool.withSftp(profile, secret, async (sftp) => {
      const clean = String(name ?? '').trim().replace(/^.*[\\/]/, '')
      if (!clean || clean === '.' || clean === '..') throw new SshError('文件名无效', 'INVALID_NAME')
      if (typeof content !== 'string') throw new SshError('缺少文件内容', 'INVALID_CONTENT')
      const payload = Buffer.from(content, 'base64')
      if (payload.length > MAX_TRANSFER_BYTES) throw new SshError('文件超过上传上限', 'FILE_TOO_LARGE')
      const parent = normalizePath(dir)
      const parentStat = await call(sftp, 'stat', parent).catch((error) => {
        throw mapError(error)
      })
      if (!parentStat.isDirectory()) throw new SshError('目标不是目录', 'NOT_A_DIRECTORY')
      const target = joinPath(parent, clean)
      const existing = await call(sftp, 'stat', target).catch(() => null)
      if (existing?.isDirectory()) throw new SshError('同名目录已存在', 'IS_A_DIRECTORY')
      if (existing && !overwrite) throw new SshError('同名文件已存在', 'FILE_EXISTS')
      await call(sftp, 'writeFile', target, payload)
      const after = await call(sftp, 'stat', target).catch(() => null)
      return { path: target, size: after?.size ?? payload.length, mtime: toMillis(after) }
    })
  } catch (error) {
    throw mapError(error)
  }
}
