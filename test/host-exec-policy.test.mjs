import { test } from 'node:test'
import assert from 'node:assert/strict'
import { evaluateExecPolicy, normalizeExecAllow, clampExecTimeout } from '../lib/exec-policy.js'
import { normalizeConnection, publicConnection } from '../lib/store.js'

const enabled = (execAllow = []) => ({ execEnabled: true, execAllow, host: '10.0.0.5', name: 'prod' })

test('a connection without the exec switch denies every command', () => {
  assert.equal(evaluateExecPolicy({ execEnabled: false, execAllow: ['ps'] }, 'ps').decision, 'deny')
  assert.equal(evaluateExecPolicy(undefined, 'ps').decision, 'deny')
})

test('empty, NUL and over-long commands are invalid', () => {
  assert.equal(evaluateExecPolicy(enabled(), '').decision, 'invalid')
  assert.equal(evaluateExecPolicy(enabled(), '   ').decision, 'invalid')
  assert.equal(evaluateExecPolicy(enabled(), 'ls\u0000x').decision, 'invalid')
  assert.equal(evaluateExecPolicy(enabled(), 'x'.repeat(4001)).decision, 'invalid')
  assert.equal(evaluateExecPolicy(enabled(), 'x'.repeat(4000)).decision, 'ask')
})

test('an allowlisted command prefix at a word boundary is allowed', () => {
  assert.equal(evaluateExecPolicy(enabled(['docker ps']), 'docker ps').decision, 'allow')
  assert.equal(evaluateExecPolicy(enabled(['docker ps']), 'docker ps -a').decision, 'allow')
  assert.equal(evaluateExecPolicy(enabled(['docker ps']), '  docker ps -a  ').decision, 'allow')
  assert.equal(evaluateExecPolicy(enabled(['docker ps']), 'docker psx').decision, 'ask')
  assert.equal(evaluateExecPolicy(enabled(['ps']), 'uptime').decision, 'ask')
})

test('shell control characters are never allowlisted', () => {
  const allow = enabled(['docker ps', 'ps'])
  for (const command of [
    'docker ps ; rm -rf /',
    'docker ps && id',
    'docker ps || id',
    'docker ps | sh',
    'docker ps $(id)',
    'ps `id`',
    'docker ps > /tmp/x',
    'docker ps < /dev/null',
    'docker ps\nrm -rf /',
    'docker ps\r\nrm -rf /',
    'docker ps (id)',
    'docker ps { id; }',
    'docker ps $HOME',
  ]) {
    assert.equal(evaluateExecPolicy(allow, command).decision, 'ask', command)
  }
})

test('a command matching no allowlist entry asks for approval', () => {
  assert.equal(evaluateExecPolicy(enabled(['docker ps']), 'docker logs app').decision, 'ask')
  assert.equal(evaluateExecPolicy(enabled(), 'docker ps').decision, 'ask')
})

test('normalizeExecAllow trims, dedupes, drops control characters and caps the list', () => {
  assert.deepEqual(normalizeExecAllow('ps\n  docker ps \nps\n\n'), ['ps', 'docker ps'])
  assert.deepEqual(normalizeExecAllow(['ps', ' ps ', 'docker ps']), ['ps', 'docker ps'])
  assert.deepEqual(normalizeExecAllow(42), [])
  assert.deepEqual(normalizeExecAllow(undefined), [])
  for (const bad of ['ps; rm', 'a`b', '$x', 'a|b', 'a\u0000b', 'a'.repeat(201)]) {
    assert.deepEqual(normalizeExecAllow(bad), [], bad)
  }
  assert.equal(normalizeExecAllow(Array.from({ length: 80 }, (_, i) => `cmd${i}`)).length, 50)
})

test('clampExecTimeout bounds the timeout and falls back to 20s', () => {
  assert.equal(clampExecTimeout(undefined), 20000)
  assert.equal(clampExecTimeout('abc'), 20000)
  assert.equal(clampExecTimeout(0), 1000)
  assert.equal(clampExecTimeout(-5), 1000)
  assert.equal(clampExecTimeout(999999), 120000)
  assert.equal(clampExecTimeout(5000.9), 5000)
  assert.equal(clampExecTimeout(5000), 5000)
})

test('store normalization defaults old records to read-only and round-trips the new fields', () => {
  const legacy = normalizeConnection({ host: '10.0.0.5', username: 'root' })
  assert.equal(legacy.execEnabled, false)
  assert.deepEqual(legacy.execAllow, [])

  const configured = normalizeConnection({
    host: '10.0.0.5',
    username: 'root',
    execEnabled: true,
    execAllow: 'ps\ndocker ps',
  })
  assert.equal(configured.execEnabled, true)
  assert.deepEqual(configured.execAllow, ['ps', 'docker ps'])

  const exposed = publicConnection(configured)
  assert.equal(exposed.execEnabled, true)
  assert.deepEqual(exposed.execAllow, ['ps', 'docker ps'])

  const exposedLegacy = publicConnection(legacy)
  assert.equal(exposedLegacy.execEnabled, false)
  assert.deepEqual(exposedLegacy.execAllow, [])

  // A partial update that omits the fields keeps the existing configuration.
  const kept = normalizeConnection({ host: '10.0.0.5', username: 'root' }, configured)
  assert.equal(kept.execEnabled, true)
  assert.deepEqual(kept.execAllow, ['ps', 'docker ps'])
})
