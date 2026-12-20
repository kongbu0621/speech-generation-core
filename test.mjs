import test from 'node:test'
import assert from 'node:assert/strict'
import { synthesize } from './index.mjs'

const line = { text: 'A quiet morning.', language: 'en-US' }
test('measures a spoken line, without inventing timestamps', async () => {
  const result = await synthesize(line)
  assert.equal(result.sampleRate, 48000)
  assert.ok(result.samples > 0)
  assert.equal(result.seconds, result.samples / 48000)
  assert.equal(result.alignment, null)
})
test('unsupported languages never fall back to English', async () => {
  await assert.rejects(synthesize({ ...line, language: 'zh-CN' }), /unsupported/)
  await assert.rejects(synthesize({ ...line, text: ' ' }), /required/)
})
test('rejects an invalid provider result', async () => {
  const source = { languages: ['en-US'], render: () => Buffer.from('bad') }
  await assert.rejects(synthesize(line, source), /WAV/)
})
