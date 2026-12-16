import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ServerConsole } from '../lib/service.js'

function serviceWithPool(pool) {
  const service = Object.create(ServerConsole.prototype)
  service.ready = Promise.resolve()
  service.store = {
    list: async () => [{
      id: 's', name: 'prod', host: '10.0.0.5', port: 22, username: 'root',
      execEnabled: true, execAllow: [],
    }],
    getSecret: async () => ({ password: 'x' }),
  }
  service.pool = pool
  return service
}

test('service.exec returns a non-zero exit instead of throwing, and never lets the pool retry it', async () => {
  const calls = []
  const pool = {
    exec: async (profile, secret, command, options) => {
      calls.push({ profile, secret, command, options })
      return { code: 1, signal: null, stdout: 'no match', stderr: 'boom', truncated: false }
    },
  }
  const service = serviceWithPool(pool)
  const result = await service.exec('s', 'grep x file', { timeoutMs: 5000 })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].options.throwOnExit, false)
  assert.equal(calls[0].options.timeoutMs, 5000)
  assert.equal(result.exitCode, 1)
  assert.equal(result.stdout, 'no match')
  assert.equal(result.stderr, 'boom')
  assert.deepEqual(result.server, { id: 's', name: 'prod', host: '10.0.0.5', port: 22, username: 'root' })
})

test('service.exec defaults the timeout and records the duration', async () => {
  const pool = {
    exec: async (profile, secret, command, options) => {
      assert.equal(options.timeoutMs, 20000)
      assert.equal(options.throwOnExit, false)
      return { code: 0, signal: null, stdout: 'ok', stderr: '', truncated: false }
    },
  }
  const result = await serviceWithPool(pool).exec('s', 'ps')
  assert.equal(result.exitCode, 0)
  assert.equal(typeof result.durationMs, 'number')
})
