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
            useLayoutEffect: () => {},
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
    'uiSession',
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

// The question helpers sit between their tool-name matcher and the card
// component; evaluate that slice so the assertions run the shipped bodies.
function questionHelpers() {
  const start = source.indexOf('const ASK_QUESTION_TOOLS =')
  const end = source.indexOf('function AgentQuestions(')
  assert.ok(start > 0, 'ASK_QUESTION_TOOLS must exist in client.js')
  assert.ok(end > start, 'AgentQuestions must follow the question helpers')
  return new Function(`${source.slice(start, end)}; return { parseAskQuestions, pendingAskRows }`)()
}

const askCall = {
  type: 'event',
  event: {
    seq: 10,
    type: 'tool/call',
    data: {
      callId: 'call_1',
      name: 'ask_user_question',
      arguments: JSON.stringify({
        questions: [{
          id: 'q1',
          header: '确认',
          question: '继续吗？',
          multi_select: true,
          options: [{ label: '是' }, { label: '否' }],
        }],
      }),
    },
  },
}

test('question parsing accepts the snake_case multi_select of the model schema', () => {
  const { parseAskQuestions } = questionHelpers()
  const rows = parseAskQuestions(askCall.event.data.arguments)
  assert.equal(rows.length, 1)
  assert.equal(rows[0].multiSelect, true)
  assert.equal(rows[0].question, '继续吗？')
})

test('an unanswered ask_user_question call stays pending in the event window', () => {
  const { pendingAskRows } = questionHelpers()
  const rows = pendingAskRows([askCall])
  assert.equal(rows.length, 1)
  assert.equal(rows[0].callId, 'call_1')
  assert.equal(rows[0].questions[0].id, 'q1')
})

test('a tool result closes the derived question row', () => {
  const { pendingAskRows } = questionHelpers()
  const result = {
    type: 'event',
    event: {
      seq: 11,
      type: 'tool/result',
      data: { message: { toolCallId: 'call_1', content: [] } },
    },
  }
  assert.deepEqual(pendingAskRows([askCall, result]), [])
})

// The built-in user-questions UI publishes the live request (with the answer
// channel) into uiSession.pendingInteractions. A blocking ask has no entry in
// the userQuestions projection, and answering it only through
// remote.userQuestions.answer is rejected by the 0.3 host, so the panel must
// render and answer the published card instead.
test('the agent panel renders and answers the live pending interaction', () => {
  assert.match(source, /dshCtx\?\.uiSession\?\.pendingInteractions/)
  assert.match(source, /value\.kind === 'question' \|\| value\.kind === 'plan-review'/)
  assert.match(source, /row\.pending\.answer\(\{ answers \}\)/)
  const injectLine = source.match(/inject: \[[^\]]*\]/g)?.at(-1) ?? ''
  assert.ok(injectLine.includes("'uiSession'"), 'the client must inject uiSession')
})

// The history control belongs above the oldest message, and paging must not
// throw the reader back to the top or bottom: the visible message stays put.
test('the load-older button sits above the message list and keeps the scroll anchor', () => {
  const logStart = source.indexOf("className: 'sc-agent-log'")
  assert.ok(logStart > 0, 'the transcript scroller must exist')
  const mapIndex = source.indexOf('items.map(', logStart)
  const moreIndex = source.indexOf('sc-agent-more', logStart)
  assert.ok(mapIndex > logStart, 'the transcript list must follow the scroller')
  assert.ok(moreIndex > logStart, 'the load-older button must live inside the scroller')
  assert.ok(moreIndex < mapIndex, 'the load-older button must render before the messages')
  assert.ok(
    source.includes('olderAnchorRef.current = { top: node.scrollTop, height: node.scrollHeight }'),
    'loading older must record the scroll anchor first',
  )
  assert.ok(
    source.includes('anchor.top + Math.max(0, node.scrollHeight - anchor.height)'),
    'the anchor must be restored after older entries arrive',
  )
  assert.ok(source.includes('node.scrollTop <= 24'), 'scrolling to the top must page in older entries')
})
