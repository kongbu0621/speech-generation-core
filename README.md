# speech-generation-core

合成单句语音并测量时长。制作人需要可播放的语音和实际采样长度来安排剪辑。不同语言必须交给明确支持它的提供方。

可通过 FFmpeg 的 flite 过滤器离线合成英文示范声，也可以注入其他语言的实现。返回 WAV、采样点数、采样率和秒数。

## 在本地试用

Node.js 22 以上。安装 FFmpeg 和 ffprobe，确保在 PATH 上。源码无第三方 npm 依赖，进入仓库根目录运行。

```sh
npm run check
npm run demo
```

FFmpeg 需要 flite 与 kal 声音。示例在新的 demo- 目录生成 speech.wav，打印采样长度。播放前请调低音量。

## 当前边界

默认示范声仅支持 ASCII 英语。没有中文模型、音色克隆、逐词对齐或字幕导出。仓库使用独立的公开示例，避免上传业务参数、受限媒体、凭据或本机路径。

[需求](docs/requirements.md) · [架构与接口](docs/architecture.md) · [实施与验收](docs/implementation.md) · [建仓依据](docs/formation.md)
