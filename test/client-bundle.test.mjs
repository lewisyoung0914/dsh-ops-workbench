// Loads the shipped client bundle the way DSH does (window.__ModuleLoader__) with a
// stubbed React, then exercises pure helpers by name from the real source text.
// Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const clientPath = fileURLToPath(new URL('../client.js', import.meta.url))
const source = readFileSync(clientPath, 'utf8')

function loadPlugin() {
  let loaded
  const window = {
    __ModuleLoader__: {
      load(definition) {
        loaded = definition.factory((name) => {
          assert.equal(name, 'react', 'the bundle only requires react')
          return {
            Component: class {
              constructor(props) { this.props = props }
              setState() {}
            },
            createElement: () => null,
            useCallback: (fn) => fn,
            useEffect: () => {},
            useMemo: (fn) => fn(),
            useRef: (value) => ({ current: value }),
            useState: (value) => [value, () => {}],
          }
        })
      },
    },
  }
  new Function('window', 'document', source)(
    window,
    { addEventListener() {}, removeEventListener() {} },
  )
  assert.ok(loaded, 'client.js registered a module')
  return loaded
}

// The plugin hands back only { inject, apply }, so a helper is read from the
// shipped source text and evaluated on its own — the assertions below run the
// real function body, not a copy kept in the test.
function extractFunction(name) {
  const start = source.indexOf(`function ${name}(`)
  assert.ok(start > 0, `${name} must exist in client.js`)
  let depth = 0
  for (let index = source.indexOf('{', start); index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    else if (source[index] === '}') {
      depth -= 1
      if (depth === 0) {
        const declaration = source.slice(start, index + 1)
        assert.ok(!declaration.includes('this.'), `${name} must stay independent of component state`)
        return new Function(`${declaration}; return ${name}`)()
      }
    }
  }
  throw new Error(`unbalanced braces after ${name}`)
}

test('bundle loads and injects every Remote namespace it reads', () => {
  const loaded = loadPlugin()
  assert.equal(typeof loaded.apply, 'function')
  for (const key of [
    'slots',
    'locale',
    'sessions',
    'remote',
    'remote.permissionPresets',
    'remote.userQuestions',
    'remote.session',
    'remote.workspace',
    'fileUpload',
  ]) {
    assert.ok(loaded.inject.includes(key), `inject must declare ${key}`)
  }
})

test('removing a non-active session keeps the active one', () => {
  const dropAgentHistory = extractFunction('dropAgentHistory')
  assert.deepEqual(dropAgentHistory({ ids: ['a', 'b'], active: 'a' }, 'b'), { ids: ['a'], active: 'a' })
})

test('removing the active session falls back to the first remaining session', () => {
  const dropAgentHistory = extractFunction('dropAgentHistory')
  assert.deepEqual(dropAgentHistory({ ids: ['a', 'b'], active: 'b' }, 'b'), { ids: ['a'], active: 'a' })
})

test('removing the last session leaves no active session', () => {
  const dropAgentHistory = extractFunction('dropAgentHistory')
  assert.deepEqual(dropAgentHistory({ ids: ['a'], active: 'a' }, 'a'), { ids: [], active: null })
})

test('removing an unknown id changes nothing', () => {
  const dropAgentHistory = extractFunction('dropAgentHistory')
  assert.deepEqual(dropAgentHistory({ ids: ['a'], active: 'a' }, 'zzz'), { ids: ['a'], active: 'a' })
})

test('a missing or malformed entry is treated as empty history', () => {
  const dropAgentHistory = extractFunction('dropAgentHistory')
  assert.deepEqual(dropAgentHistory(undefined, 'a'), { ids: [], active: null })
  assert.deepEqual(dropAgentHistory({ ids: 'nope', active: 42 }, 'a'), { ids: [], active: null })
})

test('the active row cannot be removed while its turn is running', () => {
  const canRemoveHistoryEntry = extractFunction('canRemoveHistoryEntry')
  assert.equal(canRemoveHistoryEntry('a', 'a', true), false)
})

test('other rows stay removable while a turn is running', () => {
  const canRemoveHistoryEntry = extractFunction('canRemoveHistoryEntry')
  assert.equal(canRemoveHistoryEntry('b', 'a', true), true)
})

test('the active row is removable while idle', () => {
  const canRemoveHistoryEntry = extractFunction('canRemoveHistoryEntry')
  assert.equal(canRemoveHistoryEntry('a', 'a', false), true)
})

// Regression guard for the stale-binding bug: with no session the effect must
// still clear the panel's session state, or the removed conversation stays on
// screen with a live composer bound to a released session handle.
test('the binding effect clears session state before the no-session guard', () => {
  const marker = '}, [sessionId, sessions, retryKey])'
  const end = source.indexOf(marker)
  assert.ok(end > 0, 'the session binding effect must exist')
  const start = source.lastIndexOf('useEffect(', end)
  const body = source.slice(start, end)
  const reset = body.indexOf('setBinding(null)')
  const guard = body.indexOf('if (!sessionId) return undefined')
  assert.ok(reset > 0, 'the effect must reset the binding')
  assert.ok(guard > 0, 'the effect must keep its no-session guard')
  assert.ok(reset < guard, 'setBinding(null) must run before the no-session guard')
})

test('the workbench agent context keeps the read-only instruction while exec is off', () => {
  const agentBindingContext = extractFunction('agentBindingContext')
  const text = agentBindingContext({
    id: 's', name: 'prod', username: 'root', host: '10.0.0.5', port: 22, execEnabled: false,
  })
  assert.ok(text.includes('server_console'))
  assert.ok(text.includes('只做只读操作'))
  assert.ok(!text.includes('已开启执行命令'))
})

test('the workbench agent context describes the exec policy when the connection enabled it', () => {
  const agentBindingContext = extractFunction('agentBindingContext')
  const text = agentBindingContext({
    id: 's', name: 'prod', username: 'root', host: '10.0.0.5', port: 22, execEnabled: true,
  })
  assert.ok(text.includes('server_console'))
  assert.ok(!text.includes('只做只读操作'))
  assert.ok(text.includes('已开启执行命令'))
  assert.ok(text.includes('白名单'))
})
