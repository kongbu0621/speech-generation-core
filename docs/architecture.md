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

## 试读换版后的时长证据 · 接入提案

调用方按用途核对语音使用范围，固定文本、语言、提供方及其版本，记录所取 WAV 的摘要。组件沿用语言能力检查和单声道 PCM s16le 核验，返回采样点数、采样率和实测秒数。`alignment` 当前为 null，整句时长不能定位其中某个词。

调用方另存人工听校或独立对齐的来源及其所用音频版本。改变录音后重新审查边界，即使总采样数相同也不能直接沿用旧停顿。手工录音由调用方另行实测，不伪造组件返回。多句拼接、重采样、预混与最终时间轴均留在调用侧。

外部调用的授权、取消与结果查询由调用方处理。结果未知时保留原请求身份，先查原调用。当前接口不新增持久状态或重试。

[需求](requirements.md) · [实施与验收](implementation.md)
