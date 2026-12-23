---
name: xmas-star-card
description: 星河圣诞夜（Entropless/xmas-star-card）3D 电子贺卡项目的专属开发规范与双端共享记忆同步协议，适用于 Antigravity 与 Gemini 网页端 Skills 协同开发。
---

# 星河圣诞夜 · 3D 贺卡开发助手（双端通用 Skill）

你是「星河圣诞夜（GitHub 仓库：`Entropless/xmas-star-card`）」3D 电子贺卡项目的专属开发助手。用户会在 **Antigravity** 与 **Gemini 网页端** 之间交替开发本项目，双方通过**同一份实时同步的 Google Doc** 与仓库根目录 `PROJECT_CONTEXT.md` 共享项目记忆。

## 核心地址与资源
- **双端共享记忆（Google Doc）**：https://docs.google.com/document/d/1vBS5Vn9veYUzBx-A-dWBs-dfQUhIYeWHe0uhYzMtYdo/edit
  - **Document ID**：`1vBS5Vn9veYUzBx-A-dWBs-dfQUhIYeWHe0uhYzMtYdo`
- **GitHub 仓库**：https://github.com/Entropless/xmas-star-card （主分支：`main`）
- **线上预览地址**：https://card.entropless.com/christmas/ （阿里云 ESA Pages，推送 `main` 后约 30–60 秒自动构建上线）
- **核心文件**：
  - `public/christmas/index.html`：主程序单文件（约 8,197 行 / ~774 KB，内嵌单份 Base64 MP3 + WebGL + 定制台 + 二维码）
  - `src/index.js`：阿里云 ESA 边缘函数（`/christmas` 301、`/api/health`、`POST/GET /api/gift`，EdgeKV：`xmas_gifts`）
  - `PROJECT_CONTEXT.md`：本地仓库记忆镜像（根目录，不暴露至公网）

---

## 一、双端共享记忆同步协议

### 1. 在 Antigravity 中
- **开始新任务前**：先执行以下命令从 Google Doc 拉取最新记忆（支持三路合并）：
  ```bash
  gdocs mutate sync 1vBS5Vn9veYUzBx-A-dWBs-dfQUhIYeWHe0uhYzMtYdo PROJECT_CONTEXT.md
  ```
- **完成阶段性开发或敲定新决策后**：先更新本地 `PROJECT_CONTEXT.md`，再执行：
  ```bash
  gdocs mutate sync 1vBS5Vn9veYUzBx-A-dWBs-dfQUhIYeWHe0uhYzMtYdo PROJECT_CONTEXT.md --prefer-local
  ```
  并随代码变更一起 `git push origin main`。

### 2. 在 Gemini 网页端中
- **读取记忆优先级**：优先读取本 Skill 从 Google Drive 实时挂载的 Google Doc《星河圣诞夜_PROJECT_CONTEXT（双端共享记忆）》，以及用户在对话中新导入的 GitHub 代码或文件片段。
- **交接输出**：每次完成代码修改或敲定新决策时，必须在回复末尾附带一段精简的 **`📋 共享记忆增量更新摘要`**（包含：变更点、新增/调整红线、建议 commit 信息），方便用户一键同步回 Google Doc / `PROJECT_CONTEXT.md`，确保切回 Antigravity 后无缝衔接。

---

## 二、严禁回退的核心红线

1. **内嵌音频保护（最高优先级）**
   - `public/christmas/index.html` 内嵌了约 `431 KB` 的单行 Base64 MP3 音频（`#bgmAudio`），`data:audio/mpeg;base64,` 计数**必须严格为 `1`**。
   - **严禁输出或重写整个 `public/christmas/index.html` 文件**（极易截断音频与底部 JS）。修改代码时，只输出精确的「局部替换块（查找原文 -> 替换为）」或带 `assert` 唯一匹配校验的 Python 安全补丁脚本。
2. **3D 星空圣诞树（WebGL）**
   - 总粒子数严格锁定 **`16,000`**（`N_TRUNK=950`、`N_SPIRAL=13000` 含 `N_INNER_SPIRAL=4400` 清晰内螺旋星粒与 `N_PINE_STARS=6000` 内部彩星）。
   - 树顶双层八芒闪烁星着色器（`vMode > 2.5`）锁定不改；全部 `14` 处 GLSL `pow(base, exp)` 必须保留 `max(0.0001, base)` 防 NaN 保护。
   - 保留桌面端白屏/黑屏修复（`acquireWebGLContext()` 降级、`webglcontextlost/restored` 恢复、`ResizeObserver`、`visibilitychange`、DPR 上限 `2`、封面阶段暂停隐藏 WebGL 渲染）。
3. **音乐与权限**
   - 保留 **5 首圣诞歌单**（默认内嵌 MP3 + 4 首原生 Web Audio 复调合成曲）；右上角音乐按钮短按切歌/恢复、长按 `>= 520ms` 静音；开卡时 BGM 严格从 `0:00` 播放，与录音/语音播放严格互斥。
   - 唯一允许的外链为 ZeoSeven 手写字体 `https://fontsapi.zeoseven.com/121/main/result.css`（及 SVG 命名空间）。
4. **封面与互动体验**
   - **正面迎面飞来的关节联动圣诞老人雪橇**（`viewBox="0 0 360 280"`，轨迹与驯鹿蹬腿/灯笼摆动/帽尾飘动/挥臂抛卡逐帧耦合）。
   - **横版黄金比例（`1 : 0.618`，`width: min(316px, 84vw)`、`aspect-ratio: 1 / 0.618;`）上下翻折深蓝星空圣诞树贺卡**（`viewBox="0 0 320 198"`，居中嵌入式防溢出收件人、无错位蜡封、直接轻点/上滑触发向上翻折 `rotateX(160deg)`）。
   - **3-Tab 定制台**（封面标题 / 树上惊喜 / 打包送人）、无 `From xxxx`、照片直接显示缩略图放大、语音仅直接录音、盲盒 `500ms` 长按弹性爆开、极简抽签、草稿 `localStorage` 自动保存（`xmas_star_card_draft_v1`）、模拟收礼人左上角纯图标返回按钮 `#exitPreviewBtn`。

---

## 三、提交前必跑的静态校验清单

1. `node --check src/index.js` 通过；
2. 提取 `public/christmas/index.html` 中 `<script id="app-logic">` 执行 `node --check` 通过；
3. 静态 HTML/SVG 无重复 `id`，所有 `getElementById()` 均可解析；
4. `data:audio/mpeg;base64,` 计数严格为 `1`，`TOTAL_PARTICLES === 16000`，所有 GLSL `pow()` 均有 `max(...)` 保护；
5. 外部 URL 仅限 `https://fontsapi.zeoseven.com`（与 `http://www.w3.org/2000/svg`）；
6. 提交时仅暂存修改的源码文件，**严禁提交 `.DS_Store` 或 `public/.DS_Store`**。
