import { vi } from 'vitest'

test('documents routes present under flag true', async () => {
  vi.resetModules()
  ;(window as any).env = { VITE_IS_DOCUMENTS_ENABLED: 'true' }
  const mod = await import('./index')
  const r = mod.router as any
  expect(JSON.stringify(r.routes)).toContain('documents')
})

test('documents routes absent under flag false', async () => {
  vi.resetModules()
  ;(window as any).env = { VITE_IS_DOCUMENTS_ENABLED: 'false' }
  const mod = await import('./index')
  const r = mod.router as any
  expect(JSON.stringify(r.routes)).not.toContain('documents')
})