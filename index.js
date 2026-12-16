import os from 'node:os'
import path from 'node:path'
import { ServerConsole } from './lib/service.js'
import { createRoutes } from './lib/routes.js'
import { createTool } from './lib/tool.js'

export function apply(ctx) {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  const dataDir = path.join(home, 'storages', 'server-console')
  const service = new ServerConsole({ dataDir })

  ctx.effect(() => () => service.dispose(), 'server-console: ssh pool')

  ctx.effect(
    () =>
      ctx.inject(['connection'], (connectionCtx) => {
        for (const route of createRoutes(service)) {
          connectionCtx.effect(
            () => connectionCtx.connection.fetch.register(route),
            `server-console: http ${route.path}`,
          )
        }
      }).dispose,
    'server-console: http bridge',
  )

  ctx.effect(
    () =>
      ctx.inject(['tools'], (toolCtx) => {
        toolCtx.effect(
          () => toolCtx.tools.register(createTool(service, ctx)),
          'server-console: agent tool',
        )
      }).dispose,
    'server-console: agent tool bridge',
  )
}
