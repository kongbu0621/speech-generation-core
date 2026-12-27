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

## 下一阶段架构

提案，尚未实现。拟从 `index.mjs` 另行导出 `createPcmProvider(language, speakPcm)`，内部模块 `pcm.mjs` 随包分发。工厂校验非空语言标签和回调函数，返回现有接口所需的 `{languages: [language], render}`。中文调用方先核对授权，再用闭包绑定本地模型和声线，把工厂返回值传给 `synthesize` 的第二个参数。组件只向回调传 `{text, language}`。模型路径、凭据、授权文件和角色映射留在调用方，不写入音频、日志或返回值。

`speakPcm` 同步或异步返回 `{pcm, sampleRate}`。约定 `pcm` 为单声道小端有符号 16 位裸采样 Buffer，调用方负责保证声道与编码。适配器检查数据非空、字节数为偶数、采样率为正安全整数，且字节率和 RIFF 长度均能以 32 位无符号整数表示。类型错误抛 `TypeError`，长度或数值越界抛 `RangeError`。按原采样率封装 WAV，复用既有探测与完整解码，保留 `{wav, samples, sampleRate, seconds, alignment}`，其中 `alignment` 仍为 `null`。回调失败向上传递，超时与取消由调用方管理。若制作需要统一采样率，应先在调用方完成重采样，再按转换后的实际长度排程。

## 试读换版后的时长证据

调用方按用途核对语音使用范围，固定文本、语言、声线、提供方及其版本，记录所取 WAV 的摘要、采样点数和采样率。组件沿用语言能力检查和单声道 PCM s16le 核验，返回采样点数、采样率和实测秒数。`alignment` 当前为 null，整句时长不能定位其中某个词。

调用方另存人工听校或独立对齐的来源及其所用音频版本。改变录音后重新审查边界，即使总采样数相同也不能直接沿用旧停顿。手工录音由调用方另行实测，不伪造组件返回。多句拼接、重采样、预混与最终时间轴均留在调用侧。若调用方重采样，应另记转换后音频的摘要、实测采样点数和采样率，再在该版本上核对时间边界。

外部调用的授权、取消与结果查询由调用方处理。结果未知时保留原请求身份，先查原调用。当前接口不新增持久状态或重试。

[需求](requirements.md#试读换版后的时长证据) · [实施与验收](implementation.md#试读换版后的时长证据)
