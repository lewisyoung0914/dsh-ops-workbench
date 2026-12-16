import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createTool } from '../lib/tool.js'

const exec = {
  agent: { id: 'agent-1' },
  callId: 'call-1',
  signal: new AbortController().signal,
}

function fakeService(profile, result = {}) {
  const calls = []
  const base = {
    server: { id: 's', name: 'prod', host: '10.0.0.5' },
    exitCode: 0,
    signal: null,
    stdout: 'ok',
    stderr: '',
    truncated: false,
    durationMs: 7,
  }
  return {
    calls,
    resolve: async () => ({ id: 's', name: 'prod', host: '10.0.0.5', ...profile }),
    exec: async (server, command, options) => {
      calls.push({ server, command, options })
      return { ...base, command, ...result }
    },
  }
}

function fakeCtx(outcome) {
  const requests = []
  return {
    requests,
    ctx: {
      get(name) {
        if (name !== 'approval') return undefined
        if (outcome === null) return undefined
        return {
          request: async (request) => {
            requests.push(request)
            return typeof outcome === 'function' ? outcome(request) : outcome
          },
        }
      },
    },
  }
}

test('the tool schema exposes exec with command and timeoutMs', () => {
  const tool = createTool(fakeService({}), { get: () => undefined })
  assert.ok(tool.parameters.properties.action.enum.includes('exec'))
  assert.equal(tool.parameters.properties.command.type, 'string')
  assert.equal(tool.parameters.properties.command.maxLength, 4000)
  assert.equal(tool.parameters.properties.timeoutMs.minimum, 1000)
  assert.equal(tool.parameters.properties.timeoutMs.maximum, 120000)
  assert.match(tool.description, /exec/)
  assert.match(tool.description, /approval/i)
})

test('exec on a connection without the switch is refused before any approval', async () => {
  const service = fakeService({ execEnabled: false, execAllow: ['ps'] })
  const { ctx, requests } = fakeCtx('allowed-once')
  const tool = createTool(service, ctx)
  await assert.rejects(tool.execute({ action: 'exec', server: 's', command: 'ps' }, exec), /未开启/)
  assert.equal(service.calls.length, 0)
  assert.equal(requests.length, 0)
})

test('an allowlisted command runs without asking for approval', async () => {
  const service = fakeService({ execEnabled: true, execAllow: ['docker ps'] })
  const { ctx, requests } = fakeCtx('rejected')
  const tool = createTool(service, ctx)
  const result = await tool.execute({ action: 'exec', server: 's', command: 'docker ps -a' }, exec)
  assert.equal(result.exitCode, 0)
  assert.equal(result.stdout, 'ok')
  assert.equal(service.calls.length, 1)
  assert.equal(service.calls[0].command, 'docker ps -a')
  assert.equal(requests.length, 0)
})

test('a command outside the allowlist asks for approval and runs on allowed-once', async () => {
  const service = fakeService({ execEnabled: true, execAllow: ['docker ps'] })
  const { ctx, requests } = fakeCtx('allowed-once')
  const tool = createTool(service, ctx)
  const result = await tool.execute({ action: 'exec', server: 's', command: 'docker ps ; rm -rf /' }, exec)
  assert.equal(result.exitCode, 0)
  assert.equal(requests.length, 1)
  const request = requests[0]
  assert.equal(request.toolName, 'server_console')
  assert.equal(request.agent, exec.agent)
  assert.equal(request.callId, exec.callId)
  assert.ok(request.reason.includes('docker ps ; rm -rf /'))
  assert.ok(request.reason.includes('10.0.0.5'))
  assert.equal(typeof request.displayReason.en, 'string')
  assert.equal(typeof request.displayReason.zh, 'string')
  assert.equal(service.calls.length, 1)
  assert.equal(service.calls[0].command, 'docker ps ; rm -rf /')
})

test('any approval outcome other than allowed-once refuses without executing', async () => {
  for (const outcome of ['rejected', 'cancelled', 'unavailable', 'bogus']) {
    const service = fakeService({ execEnabled: true, execAllow: [] })
    const { ctx } = fakeCtx(outcome)
    const tool = createTool(service, ctx)
    await assert.rejects(tool.execute({ action: 'exec', server: 's', command: 'id' }, exec), /未获批准/)
    assert.equal(service.calls.length, 0, outcome)
  }
})

test('a missing approval service refuses an ask-path command', async () => {
  const service = fakeService({ execEnabled: true, execAllow: [] })
  const { ctx } = fakeCtx(null)
  const tool = createTool(service, ctx)
  await assert.rejects(tool.execute({ action: 'exec', server: 's', command: 'id' }, exec), /审批/)
  assert.equal(service.calls.length, 0)
})

test('an invalid command is refused without executing', async () => {
  const service = fakeService({ execEnabled: true, execAllow: ['ps'] })
  const { ctx, requests } = fakeCtx('allowed-once')
  const tool = createTool(service, ctx)
  await assert.rejects(tool.execute({ action: 'exec', server: 's', command: '   ' }, exec), /不能为空/)
  assert.equal(service.calls.length, 0)
  assert.equal(requests.length, 0)
})

test('long output is truncated and flagged', async () => {
  const service = fakeService(
    { execEnabled: true, execAllow: ['ps'] },
    { stdout: 'a'.repeat(100_001), stderr: 'b'.repeat(20_001), truncated: true },
  )
  const tool = createTool(service, fakeCtx('allowed-once').ctx)
  const result = await tool.execute({ action: 'exec', server: 's', command: 'ps' }, exec)
  assert.equal(result.stdout.length, 100_000)
  assert.equal(result.stderr.length, 20_000)
  assert.equal(result.stdoutTruncated, true)
  assert.equal(result.stderrTruncated, true)
  assert.equal(result.outputTruncated, true)

  const shortService = fakeService(
    { execEnabled: true, execAllow: ['ps'] },
    { stdout: 'short', stderr: 'err', truncated: false },
  )
  const shortResult = await createTool(shortService, fakeCtx('allowed-once').ctx)
    .execute({ action: 'exec', server: 's', command: 'ps' }, exec)
  assert.equal(shortResult.stdout, 'short')
  assert.equal(shortResult.stdoutTruncated, false)
  assert.equal(shortResult.stderrTruncated, false)
  assert.equal(shortResult.outputTruncated, false)
})

test('timeoutMs is clamped before reaching the service', async () => {
  const big = fakeService({ execEnabled: true, execAllow: ['ps'] })
  await createTool(big, fakeCtx('allowed-once').ctx)
    .execute({ action: 'exec', server: 's', command: 'ps', timeoutMs: 999999 }, exec)
  assert.equal(big.calls[0].options.timeoutMs, 120000)

  const none = fakeService({ execEnabled: true, execAllow: ['ps'] })
  await createTool(none, fakeCtx('allowed-once').ctx)
    .execute({ action: 'exec', server: 's', command: 'ps' }, exec)
  assert.equal(none.calls[0].options.timeoutMs, 20000)
})
