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
  ]
}
