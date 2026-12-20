# 维护 speech-generation-core

先读 [项目入口](README.md)，再按变更范围查看 [需求](docs/requirements.md) · [架构与接口](docs/architecture.md) · [实施与验收](docs/implementation.md) · [建仓依据](docs/formation.md)。

合成单句语音并测量时长。默认示范声仅支持 ASCII 英语。没有中文模型、音色克隆、逐词对齐或字幕导出。

修改行为时在同一变更内更新接口文档、正常样例和失败测试。在仓库根目录执行 `npm run check` 和 `npm run demo`。仓库使用独立的公开示例，避免上传业务参数、受限媒体、凭据或本机路径。 不要将通过本地样例描述成生产验证。修改公开范围、授权范围或发布软件包须另有明确决定。
