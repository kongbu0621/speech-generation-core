import { synthesize } from './index.mjs'
import { writeFileSync, mkdtempSync } from 'node:fs'
const path = mkdtempSync('demo-') + '/speech.wav'
const { wav, ...metadata } = await synthesize({ text: 'A small boat is leaving the harbour.', language: 'en-US' })
writeFileSync(path, wav, { flag: 'wx' })
console.log('English speech', path, metadata)
