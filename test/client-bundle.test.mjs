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
