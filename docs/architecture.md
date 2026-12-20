# 架构 · 合成单句语音并测量时长

## 调用

```js
import { synthesize } from './index.mjs'
const { wav, seconds } = await synthesize({ text: 'Welcome home.', language: 'en-US' })
```

第二个参数可传入 {languages, render}。languages 是语言标签数组，render({text, language}) 返回单声道 PCM s16le WAV Buffer 或相应 Promise。未知语言在调用前拒绝。内置实现把原文写入临时文件，使用固定表达式合成 48 kHz 音频。

## 输出和失败

读取流的 duration_ts 与 time_base，核对单音轨、采样率及完整解码。返回 {wav, samples, sampleRate, seconds, alignment}，其中 seconds = samples / sampleRate，alignment 为 null。单次外部进程超时 60 秒，失败向上抛出，临时文件按调用隔离并清理。只处理可信输入，外部后端的授权和取消由调用方管理。

## 演进边界

语言支持与音频约束独立于字幕和剪辑规则。调用方持有输入版本和最终采用权。改变时间单位、字段意义或失败语义时保留当前样例用于回归，破坏兼容性的版本由调用方显式切换。
