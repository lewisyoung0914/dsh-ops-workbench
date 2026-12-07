import { ConsoleError } from './store.js'
import { SshError } from './ssh.js'

const PREFIX = '/api/server-console'

function respond(status, payload) {
  return Response.json(payload, {
    status,
    headers: {
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}

function ok(data) {
  return respond(200, { ok: true, data })
}

function fail(error) {
  const status = error instanceof ConsoleError ? error.status : error instanceof SshError ? 502 : 500
  return respond(status, {
    ok: false,
    error: {
      code: error?.code ?? 'FAILED',
      message: error?.message ?? '请求失败',
    },
  })
}

function guard(request) {
  if (request.method === 'POST') {
    if (request.headers.get('x-dsh-server-console') !== '1') {
      return respond(403, { ok: false, error: { code: 'FORBIDDEN', message: '缺少请求标记' } })
    }
    const contentType = request.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase()
    if (contentType !== 'application/json') {
      return respond(415, { ok: false, error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: '请求必须是 JSON' } })
    }
  }
  return undefined
}

async function body(request) {
  const text = await request.text()
  if (text.length > 64 * 1024) throw new ConsoleError('请求体过大', 'BODY_TOO_LARGE', 413)
  if (!text.trim()) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new ConsoleError('请求体不是有效 JSON', 'INVALID_JSON', 400)
  }
}

/** File uploads and editor saves carry base64 payloads, so they need a larger cap. */
async function bodyLarge(request, maxBytes = 48 * 1024 * 1024) {
  const text = await request.text()
  if (text.length > maxBytes) throw new ConsoleError('文件超过上传上限', 'BODY_TOO_LARGE', 413)
  if (!text.trim()) return {}
  try {
    return JSON.parse(text)
  } catch {
    throw new ConsoleError('请求体不是有效 JSON', 'INVALID_JSON', 400)
  }
}

function query(request) {
  return new URL(request.url).searchParams
}

function route(name, method, handler) {
  return {
    path: `${PREFIX}/${name}`,
    methods: [method],
    requestBody: 'buffered',
    fetch: async (request) => {
      const blocked = guard(request)
      if (blocked) return blocked
      try {
        return await handler(request)
      } catch (error) {
        return fail(error)
      }
    },
  }
}

export function createRoutes(service) {
  return [
    route('state', 'GET', async () => ok(await service.state())),
    route('save', 'POST', async (request) => {
      const input = await body(request)
      return ok({ connection: await service.saveConnection(input) })
    }),
    route('delete', 'POST', async (request) => {
      const input = await body(request)
      return ok(await service.deleteConnection(input))
    }),
    route('test', 'POST', async (request) => {
      const input = await body(request)
      return ok(await service.testConnection(input))
    }),
    route('overview', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.overview(params.get('id') ?? ''))
    }),
    route('services', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.services(params.get('id') ?? ''))
    }),
    route('service', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.serviceDetail(params.get('id') ?? '', params.get('unit') ?? ''))
    }),
    route('qps', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.qps(params.get('id') ?? ''))
    }),
    route('kubernetes', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.kubernetes(params.get('id') ?? ''))
    }),
    route('kube-pod-logs', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.kubernetesPodLogs(params.get('id') ?? '', {
        namespace: params.get('namespace') ?? '',
        name: params.get('name') ?? '',
        lines: params.get('lines') ?? 200,
      }))
    }),
    route('docker', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.docker(params.get('id') ?? ''))
    }),
    route('docker-usage', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.dockerUsage(params.get('id') ?? ''))
    }),
    route('docker-disk', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.dockerDisk(params.get('id') ?? ''))
    }),
    route('docker-logs', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.dockerLogs(params.get('id') ?? '', {
        id: params.get('container') ?? '',
        lines: params.get('lines') ?? 300,
      }))
    }),
    route('logs', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.logs(params.get('id') ?? '', {
        source: params.get('source') ?? 'system',
        unit: params.get('unit') ?? '',
        lines: params.get('lines') ?? 120,
      }))
    }),
    route('files', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.files(params.get('id') ?? '', { path: params.get('path') ?? '' }))
    }),
    route('file', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.fileRead(params.get('id') ?? '', { path: params.get('path') ?? '' }))
    }),
    route('file-save', 'POST', async (request) => {
      const input = await bodyLarge(request)
      return ok(await service.fileWrite(input.id ?? '', {
        path: input.path,
        content: input.content,
        mtime: input.mtime,
        encoding: input.encoding,
      }))
    }),
    route('file-mkdir', 'POST', async (request) => {
      const input = await body(request)
      return ok(await service.fileMkdir(input.id ?? '', { dir: input.dir, name: input.name }))
    }),
    route('file-rename', 'POST', async (request) => {
      const input = await body(request)
      return ok(await service.fileRename(input.id ?? '', { path: input.path, name: input.name, overwrite: Boolean(input.overwrite) }))
    }),
    route('file-delete', 'POST', async (request) => {
      const input = await body(request)
      return ok(await service.fileRemove(input.id ?? '', { path: input.path, recursive: Boolean(input.recursive) }))
    }),
    route('file-download', 'GET', async (request) => {
      const params = query(request)
      return ok(await service.fileDownload(params.get('id') ?? '', { path: params.get('path') ?? '' }))
    }),
    route('file-upload', 'POST', async (request) => {
      const input = await bodyLarge(request)
      return ok(await service.fileUpload(input.id ?? '', {
        dir: input.dir,
        name: input.name,
        content: input.content,
        overwrite: Boolean(input.overwrite),
      }))
    }),
    route('terminal-open', 'POST', async (request) => {
      const input = await body(request)
      return ok(await service.terminalOpen(input.id ?? '', { cols: input.cols, rows: input.rows }))
    }),
    route('terminal-output', 'GET', async (request) => {
      const params = query(request)
      return ok(service.terminalRead(params.get('session') ?? '', params.get('cursor') ?? 0))
    }),
    route('terminal-input', 'POST', async (request) => {
      const input = await body(request)
      return ok(service.terminalWrite(input.session ?? '', input.data ?? ''))
    }),
    route('terminal-resize', 'POST', async (request) => {
      const input = await body(request)
      return ok(service.terminalResize(input.session ?? '', { cols: input.cols, rows: input.rows }))
    }),
    route('terminal-close', 'POST', async (request) => {
      const input = await body(request)
      return ok(service.terminalClose(input.session ?? ''))
    }),
  ]
}
