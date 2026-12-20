import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const limits = { timeout: 60_000 }
const valid = text => typeof text === 'string' && !!text.trim() && !text.includes('\0')

// Text lives in a file. No user input is interpolated into a filter expression.
export const flite = {
  languages: ['en-US'],
  render({ text, language }) {
    if (!valid(text) || !/^[\x09\x0a\x0d\x20-\x7e]+$/.test(text) || language !== 'en-US') {
      throw new Error('flite demo requires ASCII English')
    }
    const cwd = mkdtempSync(join(tmpdir(), 'voice-'))
    try {
      writeFileSync(join(cwd, 'line.txt'), text)
      execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-f', 'lavfi', '-i', 'flite=textfile=line.txt:voice=kal',
        '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', '-n', 'line.wav'], { ...limits, cwd })
      return readFileSync(join(cwd, 'line.wav'))
    } finally {
      rmSync(cwd, { recursive: true, force: true })
    }
  }
}

export async function synthesize({ text, language }, provider = flite) {
  if (!valid(text) || !valid(language)) throw new TypeError('text and language required')
  if (!Array.isArray(provider?.languages) || !provider.languages.includes(language)) {
    throw new RangeError('unsupported language: ' + language)
  }
  const wav = await provider.render({ text, language })
  if (!Buffer.isBuffer(wav) || wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE') {
    throw new TypeError('expected WAV bytes')
  }
  const dir = mkdtempSync(join(tmpdir(), 'measure-'))
  const file = join(dir, 'voice.wav')
  try {
    writeFileSync(file, wav, { flag: 'wx' })
    const { streams } = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file], limits))
    const [s] = streams
    if (streams.length !== 1 || s.codec_name !== 'pcm_s16le' || s.channels !== 1 ||
        !(+s.sample_rate > 0) || s.time_base !== '1/' + s.sample_rate ||
        !Number.isSafeInteger(s.duration_ts) || s.duration_ts <= 0) {
      throw new Error('expected a timed mono PCM s16le stream')
    }
    execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-nostdin', '-i', file, '-f', 'null', '-'], limits)
    return { wav, samples: s.duration_ts, sampleRate: +s.sample_rate,
      seconds: s.duration_ts / +s.sample_rate, alignment: null }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
