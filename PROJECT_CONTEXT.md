# 星河圣诞夜 · 电子贺卡 AI 副业项目全景档案（PROJECT_CONTEXT）

> **更新时间**：2026-12-22（对应线上版本 `v13` + `/christmas/` 子路径版，Git 提交 `34d835e`）  
> **文档用途**：本文件汇总了当前已敲定的全部商业方案、线上部署信息、v1–v13 定版视觉/音频/交互规范（含严禁回退红线）、代码结构索引与后续路线图。**开启新对话继续开发时，请先通读本文件。**  
> **安全说明**：本文件位于仓库根目录，而 `esa.jsonc` 仅托管 `./public` 与 `./src/index.js`，因此本文件**不会被暴露到公网**。

---

## 一、项目定位与商业变现策略（已确定方向）

### 1.1 开发者画像与切入策略
- **背景**：程序员，可较长时间持续投入，当前**主攻国内市场**。
- **冷启动策略**：轻资产切入（0 元基础设施成本），先依托可交互电子贺卡快速跑通第一笔真实订单、建立正反馈，再向元旦 / 春节 / 全年节日与其它 AI 微工具矩阵扩展。

### 1.2 域名与业务矩阵架构（已定版）
遵循 **「不同大业务分二级子域名，同类贺卡业务分子路径」** 的长期隔离原则：

| 业务线 | 域名 / 路径规划 | 说明 |
| :--- | :--- | :--- |
| **个人主网站** | `entropless.com` / `www.entropless.com` | **完全不受影响**，后续随时解析到深圳服务器或任意主机建站 |
| **电子贺卡系列** | `card.entropless.com`（共用 1 仓 / 1 ESA 项目 / 1 GB KV） | • 圣诞：https://card.entropless.com/christmas/（**已上线**）<br>• 元旦（规划）：`/newyear/`<br>• 丁未羊年春节（规划）：`/spring/`<br>• 根目录 `/`：目前自动跳转 `/christmas/`，后续升级为多节日贺卡合集橱窗 |
| **其它 AI 副业 / 工具** | `ai.entropless.com` / `tools.entropless.com` 等 | 独立建仓、独立 ESA 应用，彻底隔离风险（ESA 免费版支持最多 10 个应用、5 张免费证书） |

### 1.3 变现打法与交付 SOP
- **阶段一（当前 · 高客单代做防白嫖）**：
  - 闲鱼截流首单 + 小红书 / 抖音 / 视频号 15 秒竖屏录屏种草。
  - 参考定价：轻享版 ¥9.9–¥19.9 / 照片语音珍藏版 ¥29.9–¥39.9（先低开拿前 3–5 单好评再阶梯涨价）。
  - 交付闭环：买家下单发来文案 / 照片 / 语音 → 卖家在正式版定制台完成编辑并点击「一键封缄」 → 交付 **专属只读短链 + 黑金扫码海报 + 可选 15 秒高清录屏 MP4**（不把未加密配置器发给低价买家）。
- **阶段二（自动化放量）**：
  - 接入 **「一单一口令 / 卡密解锁封缄」**，支持闲鱼/小红书自动发卡密后买家自助制作生成短链，告别人工改字。
  - 叠加高毛利 AI 增值包：**Suno 定制专属祝福歌**（+¥39）、**即梦/可灵照片动图**（+¥29）、**B 端门店/花店/蛋糕店/企业带 Logo 与优惠券贺卡**（¥199–¥999）。

---

## 二、线上基础设施与部署档案（全部已跑通）

### 2.1 生产环境：阿里云 ESA「函数和 Pages」免费版（0 元/月，免备案）
- **GitHub 私有仓库**：https://github.com/Entropless/xmas-star-card
  - 分支：`main`（推送代码后阿里云 ESA Pages 自动构建上线，约 30–60 秒生效）
  - 已挂载至当前 Antigravity 项目资源
- **ESA 站点**：`entropless.com`
  - 套餐：ESA **免费版**（0 元/月，建议保持 `1年` + `自动续费`）
  - 接入方式：**CNAME 接入**（不改 NS，对主域名原有解析零侵入）
  - 加速区域：**「全球（不含中国内地）」**（当前免 ICP 备案关键；走亚太近海边缘节点）
  - **未来平滑提速路线**：使用深圳服务器提交主域名 `entropless.com` ICP 备案（备案按主域名走，备完后 `www.` 与 `card.` 自动合规）→ 备案通过后在 ESA 控制台 **一键切换加速区域为「中国内地」**，域名不变、代码不改、所有历史短链无缝提速不断链。
- **自定义域名与 HTTPS**：`card.entropless.com`
  - 云解析 DNS 已配置 `card` 的 CNAME 指向 ESA 地址
  - 证书：`Let's Encrypt` **单域名免费证书**（CNAME 模式下走 HTTP 自动校验，**90 天永久自动续签**；原泛域名 `*.entropless.com` 申请若仍在列表可删除以释放名额至 1/5）
- **函数和 Pages 免费版配额**：
  - 0 元/月，每月赠送 `100 Credits`，**用尽即停、绝不自动转按量扣费**
  - EdgeKV 免费存储空间：`xmas_gifts`（`1024 MB / 1 GB`，最多 1 个 Namespace）
  - 单条 Value 上限：官方硬件上限 `1.8 MB`；后端安全限制 `1,720,000` 字节；前端预警限制 `1,680,000` 字节；首次写入全球节点同步通常约 `2–10` 秒（最迟 300 秒）
- **线上正式 URL 与 API**：
  - 圣诞贺卡正式入口：https://card.entropless.com/christmas/
  - 无尾斜杠重定向：https://card.entropless.com/christmas （边缘函数 `301` → `/christmas/`，保留 `?g=`）
  - 根路径兼容页：https://card.entropless.com/ （自动无闪烁跳转 `/christmas/`，完整保留旧 `/?g=` / `#gz=` / `#gift=` 参数）
  - 健康检查接口：https://card.entropless.com/api/health （返回 `{"ok":true,"runtime":"aliyun-esa-edge","namespace":"xmas_gifts",...}`）
  - 贺卡封缄接口：`POST /api/gift`（body: `{ v: 13, payload }`，返回 `{ ok, id, size, storage }`，8 位短码字符集去除 `0/o/1/l/i`）
  - 贺卡读取接口：`GET /api/gift?id=xxxxxxxx`（返回完整 JSON 记录，`Cache-Control: public, max-age=30`）

### 2.2 开发预览环境：Google Cloud Run（仅内部真机测试）
- GCP 项目：`infra-theory-swpgt` | 区域：`us-east1` | 服务：`mobile-web-preview`
- 预览导航页：https://mobile-web-preview-ppxdkcprfa-ue.a.run.app
- 圣诞贺卡测试页：https://mobile-web-preview-ppxdkcprfa-ue.a.run.app/xmas_3d_star_card.html
- **定位限制**：美国机房 + `/tmp` 非持久化存储（休眠或重部署会丢失 `?g=` 测试短链）+ 无代理时国内网络可能超时，**严禁发给付费买家**。

---

## 三、已定版产品设计与「严禁回退」红线（v1–v13 定稿）

> 下面每一项均经过多轮真机反馈与打磨确认，后续修改新功能时**必须保持以下体验不变**。

### 3.1 封面与开启动画（v12 定版）
- **彻底无扉页**：打开封面后直接进入 3D 星空圣诞树；送礼人的主寄语直接挂在 3D 树上的金漆信封 **「圣诞星愿寄语」** 上。
- **极简高定封面红线**：
  - **严禁出现开启提示文案**（已删除 `#coverHintBtn`、`.env-top-note`、火漆内「轻触拆启」等文字）。
  - **严禁在封面出现 `From xxx` / `To xxx` 标签**。
  - 封面仅保留：顶部英文小标 `#coverEyebrow` + 主标题 `#coverTitle` + 飘雪微光 `canvas#cover-fx` + 绯红丝绒/香槟金缎带蝴蝶结（SVG）+ 无字八芒星鎏金浮雕火漆徽章 `#waxSealBtn`。
- **3D 对开双扉开启动画（`openingStyle: "gatefold-ribbon-doors"`）**：
  - 左右两扇 3D 门（`.gate-door.left` / `.gate-door.right`，背面带烫金内衬）在启动时由单份隐藏 `<img id="coverImg">`（Base64 WebP）动态填充，**零图片重复体积**。
  - 轻触徽章/封面或上滑：同步解锁 iOS 音频 → 播放竖琴星光解封音效 `playSfx("unseal")` + **从 `0:00` 启动 BGM** → 迸发 32 颗金星火花 → 丝带解开并溢出中缝金光（`.phase-untie`）→ 左右双扉 3D 敞开（`.phase-open` + `.opening-backdrop`）的同时，背后 3D 星河龙卷风已同步卷起生长 → `1380ms` 后平滑切换至 `currentStage = "tree"`。

### 3.2 3D 星空圣诞树与清爽配乐（v8 定版，锁定勿改）
- **零外链原生 WebGL 粒子引擎（总计 6,950 颗粒子）**：
  - `N_TRUNK = 800`（与螺旋自然衔接的非规则树干）
  - `N_SPIRAL = 4100`（饱满多层螺旋圣诞树）
  - `N_COMET_HEAD = 24`、`N_COMET_SPINE = 220`、`N_COMET_PLUME = 220`、`N_COMET_SPARKS = 180`（前粗后细明亮拖尾彗星，沿螺旋轨道攀升）
  - `N_CROWN_SWIRL = 150`（自然衔接树顶的双层闪烁星，**严禁改回规则正五角星或灯泡感**）
  - `N_TOP_STAR = 2`
  - `N_BURST = 540`（到达树顶爆发散落星雨并循环）
  - `N_GROUND_RING = 260`
  - `N_BGSTARS = 454`（深空背景繁星）
- **龙卷风生长节奏**：`TORNADO_DURATION_MS = 5400`（5.4 秒，自地面起旋形成锥形气旋攀升汇聚成树，封面开启同步启动）。
- **配乐**：单份 Base64 MP3 嵌入的轻快清爽版 *We Wish You a Merry Christmas*（钢片琴 / 钟琴 / 八音盒 / 尤克里里 / 雪橇铃；非厚重钢琴版或交响乐团版）。

### 3.3 音频协同与统一权限管理（v10 定版）
- 打开封面直入 3D 树时，BGM 严格从 `0:00` 开始播放（非半截续播）。
- **录音 / 播放语音与 BGM 互斥**：开始录音或播放语音时调用 `suspendBgmForVoice()` 关闭 BGM；停止录音或语音播完后调用 `resumeBgmAfterVoice()` 自动恢复。
- **统一前置友好权限提示 `PermissionManager`**：摇一摇感应（Motion）、麦克风（Mic）、相册/相机（Photo/Camera）全部先弹出温和中文说明弹窗，用户确认后才触发系统权限申请；例如打开袜子签筒时摇晃不直接申请，点「摇签」才触发。

### 3.4 极简交互与 6 大挂件互动体系（v10–v11 定版）
- **极简交互红线**：
  - 树上挂件全部使用**图标形态**（不在树枝上叠放文字标签）。
  - **无已拆进度计数器**（不显示「已拆 x/y」）、**无「上一个/下一个」按钮**、**无底部多余操作提示条**。
  - 所有弹窗支持**点击外部遮罩直接关闭**。
  - 右上角仅保留极简刷新重开图标 `#replayExperienceBtn`（重置整棵圣诞树与体验）。
- **树上挂件与互动玩具**：
  1. `letter`（寄语信封）：金色/绯红信封，支持普通阅读与暗号解锁（`secretMode`）。默认 #0 挂件为「圣诞星愿寄语」。
  2. `photo`（拍立得照片）：自动 `canvas` 压缩为 `maxW=640` JPEG（quality `0.78`），支持 `frost` 霜花擦拭显影交互。
  3. `gift`（惊喜礼物，4 种模式）：免单特权券 `voucher`、金箔刮刮卡口令 `code`、三选一盲盒 `blindbox`、实体线索图 `physical`。
  4. `voice`（黑金唱片语音）：唱片 SVG 图标（避免与信封混淆），内置手机网页 `MediaRecorder` 录音与播放。
  5. `fortune`（幸运签筒）：内置 **20 支** 圣诞抽签签文（上上签/诗词/宜忌），支持点击或摇晃抽签。
  6. **趣味互动彩蛋**：
     - `magic`（魔法雪花球）：**单击直接循环切换** 4 套主题（`aurora → rose → champagne → classic`），**严禁改回弹窗选择**。
     - `bell-gold` / `bell-ruby`（2 枚圣诞音符铃铛）：按 24 音《铃儿响叮当》弹奏清脆钢片琴音符 + 飘飞音符粒子（v12 已修复 `playBellNote()` 调用 `getSfxCtx()` 的无声 Bug）。
     - 摇晃手机下雪（`triggerTreeShakeSnow()`）+ 3D 圣诞树阻尼摇颤（iOS 端提供顶部前置授权按钮 `#motionAuthBtn`）。
- **全拆终局彩蛋**：全部惊喜拆开后自动触发**无限循环烟花**，并在底部展示**不遮挡圣诞树与烟花的轻盈横幅** `#finaleBanner`（无「再放一次烟花」冗余按钮）。

### 3.5 定制台与打包送人系统（v13 定版）
- **4-Tab 移动端定制台**：`1. 封面标题`、`2. 树上惊喜`、`3. 魔法与彩蛋`、`4. 打包送人`。
- **Tab 4 云端封缄闭环**：
  - 实时内容体检条：展示惊喜总数、实拍照片数、语音段数及 UTF-8 字节体积（超过 `1.68 MB` 红色预警）。
  - 一键调用 `POST /api/gift` 上传全部文字 + 压缩照片 + 录音 → 秒出 `https://card.entropless.com/christmas/?g=xxxxxxxx` 超短只读链接（已修复 `/index.html` 结尾正则 `cleanPath` 避免双斜杠）。
  - **内置零依赖 ISO/IEC 18004 二维码编码器（ECC-M, v1–v10）**：前端直接绘制 `640×860` 黑金星空圣诞扫码海报 PNG，iPhone / 微信长按即可保存发送或打印贴礼物盒。
  - 一键复制「微信送礼话术 + 短链」/「仅复制短链」/「模拟收礼人只读视角」。
  - 底部折叠离线兜底：原生 `CompressionStream("gzip")` 生成 `#gz=` 纯文字紧凑链接 + 电脑端离线 `.html` 存档导出（导出时自动清除 `#coverImgLeft`/`#coverImgRight` 的 `src` 防止 Base64 重复翻倍）。
- **收礼人只读启封**：打开 `?g=` 先显示鎏金加载幕布 `#giftLoadingVeil`，拉取成功后注入 `body.readonly-gift` 彻底隐藏全部 `.buyer-only` 编辑入口；遇刚写入的 KV 同步延迟提供友好「重新加载」按钮。

---

## 四、仓库结构与核心代码索引

```text
Entropless/xmas-star-card/   （本地对应 /home/antigravity/aliyun-esa-xmas-card/）
├── esa.jsonc                # 阿里云 ESA 配置：assets=./public (SPA)，edgeFunctionFirst=["/api/*", "/christmas"]
├── src/
│   └── index.js             # 边缘函数：/christmas -> /christmas/ 301、/api/health、POST/GET /api/gift（EdgeKV: xmas_gifts）
├── public/
│   ├── index.html           # 轻量暗夜星空根路径跳转页（~1.2 KB，保留 ?g= / #gz= / #gift= 跳 /christmas/）
│   └── christmas/
│       └── index.html       # 星河圣诞夜 v13 完整单文件主程序（~844 KB，单份 WebP + 单份 MP3 + WebGL + 定制台 + QR）
├── README.md                # 阿里云 ESA 5 分钟部署指引
└── PROJECT_CONTEXT.md       # 本项目全景档案（仓库根目录，不会被托管至公网）
```

### `public/christmas/index.html` 核心 JS 分区索引
- **Section 1**：`DEFAULT_DATA`、旧版迁移 `normalizeState()`、只读态判定（`__SEALED_GIFT_DATA__` / `?g=` / `#gz=` / `#gift=`）、`encodeGzipPayload()` / `decodeGzipPayload()` / `copyTextSmart()`
- **Section 2**：封面飘雪微光 `initCoverFx()` / `tickCoverFx()`
- **Section 2b**：`PermissionManager` 统一前置授权弹窗（Motion / Mic / Photo）
- **Section 3**：3D 双扉丝带启幕 `openGreetingCardToTree()` 与重置 `resetToCover()`
- **Section 4（WebGL 引擎）**：粒子初始化与渲染循环 `renderGL()`、4 套主题色 `TREE_THEMES`、阻尼摇颤与龙卷风曲线
- **Section 5 / 5a-2 / 5b**：BGM 播放与 `suspendBgmForVoice()` / `resumeBgmAfterVoice()`、24 音铃铛 `playBellNote()`、2D 极光雪雾 & 无限烟花引擎
- **Section 6**：极简挂件弹窗（信封 / 拍立得霜花擦拭 / 礼物 4 模式 / 黑金唱片 / 20 支签筒）
- **Section 7 / 7B**：4-Tab 手机定制台、网页录音 `MediaRecorder`、零依赖 QR 编码器 `createQRMatrix()` & 海报渲染 `renderQrGiftPoster()`、云端封缄 `#sealToCloudBtn`、离线 HTML 导出 `#downloadGiftHtmlBtn`
- **Section 8**：Bootstrap、单份封面图双门填充、云端 `?g=` 异步启封 `loadCloudGiftById()` 与 `#gz=` 还原

### 改版后必跑的静态校验清单
1. `node --check src/index.js` 通过；
2. 提取 `public/christmas/index.html` 内 `<script id="app-logic">` 执行 `node --check` 通过；
3. 静态 HTML 无重复 `id`，且所有 `getElementById("...")` 均有对应目标；
4. `data:image/webp;base64,` 计数严格为 `1`，`data:audio/mpeg;base64,` 计数严格为 `1`，`public/christmas/index.html` 中无外部 HTTP 资源链接；
5. 确认未重新引入已移除的旧标识（`prefaceStage`、`edPreface`、`coverHintBtn`、`coverTo`、`coverFrom`、`ensureAudioCtx`、`copyGiftLinkBtn`）；
6. 用模拟 `EdgeKV` 跑一遍 `/christmas` 301、`/api/health`、`POST/GET /api/gift` 单测后再 `git push origin main`。

---

## 五、后续迭代规划（Backlog）

- **P0（近期 · 圣诞冲刺 / 商业化防白嫖）**：
  - 按真机测试反馈微调圣诞贺卡细节（如开合节奏、树上挂件排布、文案模板等）。
  - 可选新增 **「一单一码」卡密 / 兑换码解锁封缄**（在 `EdgeKV` 中核销兑换码，彻底防止自助链接被免费白嫖）。
  - 录制 15 秒竖屏演示视频（封面启幕 → 龙卷风星树 → 拆信/刮卡/唱片/铃铛/摇雪 → 烟花彩蛋）上架闲鱼 + 小红书 + 视频号。
- **P1（元旦 & 2027 丁未羊年春节矩阵）**：
  - 新增 `public/newyear/index.html`（2027 跨年烟花贺卡，复用 `POST/GET /api/gift` 与 `xmas_gifts` KV）。
  - 新增 `public/spring/index.html`（2027 丁未羊年春节拜年抽签贺卡，支持全家福 + B 端门店 Logo 与优惠券）。
  - 将根页 `public/index.html` 升级为 **多节日贺卡合集橱窗**（务必保留旧链接含 `?g=` / `#gz=` / `#gift=` 时自动跳 `/christmas/` 的兼容逻辑）。
- **P2（基础设施终局升级）**：
  - 使用深圳服务器提交 `entropless.com` ICP 备案；通过后在阿里云 ESA 控制台将站点加速区域一键切至 **「中国内地」** 实现全国毫秒级直连。

---

## 六、新对话快速接力提示

在新对话中继续开发时，直接发送类似下面的一句话即可：
> 「请先阅读项目资源中的 `PROJECT_CONTEXT.md`（并查看仓库 `Entropless/xmas-star-card` 的最新代码），保持已定版规范不回退，下面我们继续做：____」
