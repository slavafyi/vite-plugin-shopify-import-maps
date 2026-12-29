import { parse } from 'es-module-lexer'
import { expect, test, vi } from 'vitest'
import bareModulesPlugin from '../src/bare-modules'

const ready = vi.hoisted(() => Promise.withResolvers<undefined>())

vi.mock('es-module-lexer', () => ({
  init: ready.promise,
  parse: vi.fn(() => [[]]),
}))

test('waits for the lexer before parsing the first chunk', async () => {
  const plugin = bareModulesPlugin({
    bareModules: { defaultGroup: 'main', groups: {} },
    modulePreload: false,
    snippetFile: 'importmap.liquid',
    themeRoot: '.',
  })
  const chunk = { type: 'chunk', code: 'export const value = 1' }
  const generateBundle = plugin.generateBundle as unknown as (
    options: { sourcemap: false },
    bundle: Record<string, typeof chunk>,
  ) => Promise<void>

  const pending = generateBundle({ sourcemap: false }, { 'entry.js': chunk })
  expect(parse).not.toHaveBeenCalled()

  ready.resolve(undefined)
  await pending
  expect(parse).toHaveBeenCalledWith(chunk.code)
})
