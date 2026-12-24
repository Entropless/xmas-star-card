# 星河圣诞夜 · 电子贺卡 AI 副业项目全景档案（PROJECT\_CONTEXT）

**更新时间**：2026-12-22 21:46（对应线上版本 `v20` + `/christmas/` 子路径版，Git 提交 `8464d48`）**文档用途**：本文件汇总了当前已敲定的全部商业方案、线上部署信息、已定版视觉/音频/交互规范（含严禁回退红线）、分发防白嫖调研结论、代码结构索引与后续路线图。**开启新对话或在 Gemini 网页客户端继续开发时，请先通读本文件。安全说明**：本文件位于仓库根目录，而 `esa.jsonc` 仅托管 `./public` 与 `./src/index.js`，因此本文件**不会被暴露到公网**。 **双端共享记忆（Google Doc）**：https://docs.google.com/document/d/1vBS5Vn9veYUzBx-A-dWBs-dfQUhIYeWHe0uhYzMtYdo/edit （Document ID: `1vBS5Vn9veYUzBx-A-dWBs-dfQUhIYeWHe0uhYzMtYdo`；Antigravity 通过 `gdocs mutate sync` 同步，Gemini 网页端 Skill 从 Google Drive 实时挂载）

---

```
⚠️ AI 协作输出红线（每次改代码必读）：严禁输出全量代码、整文件或大段源码（极度浪费 Token 与上下文）。每次修改代码后只输出核心结论（改动要点、校验结果、必要操作命令与精简增量摘要）；仅在用户明确要求查看某处实现时，才输出最小相关片段。
```

## 一、项目定位与商业变现策略（已确定方向）

### 1.1 开发者画像与切入策略

* **背景**：程序员，可较长时间持续投入，当前**主攻国内市场**。
* **冷启动策略**：轻资产切入（0 元基础设施成本），先依托可交互电子贺卡快速跑通第一笔真实订单、建立正反馈，再向元旦 / 春节 / 全年节日与其它 AI 微工具矩阵扩展。

### 1.2 域名与业务矩阵架构（已定版）

遵循 **「不同大业务分二级子域名，同类贺卡业务分子路径」** 的长期隔离原则：

| 业务线 | 域名 / 路径规划 | 说明 | 
| --- | --- | --- | 
| 个人主网站 | entropless.com / www.entropless.com | 完全不受影响，后续随时解析到深圳服务器或任意主机建站 | 
| 电子贺卡系列 | card.entropless.com（共用 1 仓 / 1 ESA 项目 / 1 GB KV） | • 圣诞：https://card.entropless.com/christmas/（已上线）• 元旦（规划）：/newyear/• 丁未羊年春节（规划）：/spring/• 根目录 /：目前自动跳转 /christmas/，后续升级为多节日贺卡合集橱窗 | 
| 其它 AI 副业 / 工具 | ai.entropless.com / tools.entropless.com 等 | 独立建仓、独立 ESA 应用，彻底隔离风险（ESA 免费版支持最多 10 个应用、5 张免费证书） | 

### 1.3 变现打法与交付 SOP

* **阶段一（当前 · 高客单代做防白嫖）**：
    * 闲鱼截流首单 + 小红书 / 抖音 / 视频号 15 秒竖屏录屏种草。
    * 参考定价：轻享版 ¥9.9–¥19.9 / 照片语音珍藏版 ¥29.9–¥39.9（先低开拿前 3–5 单好评再阶梯涨价）。
    * 交付闭环：买家下单发来文案 / 照片 / 语音 → 卖家在定制台完成编辑并点击「一键封缄」 → 交付 **专属只读短链 + 黑金扫码海报 + 可选 15 秒高清录屏 MP4**（不把未加密配置器发给低价买家）。
* **阶段二（自动化放量）**：
    * 接入 **「一单一口令 / 卡密解锁封缄」**，支持闲鱼/小红书自动发卡密后买家自助制作生成短链，告别人工改字。
    * 叠加高毛利 AI 增值包：**Suno 定制专属祝福歌**（+¥39）、**即梦/可灵照片动图**（+¥29）、**B 端门店/花店/蛋糕店/企业带 Logo 与优惠券贺卡**（¥199–¥999）。

---

## 二、线上基础设施与部署档案（全部已跑通）

### 2.1 生产环境：阿里云 ESA「函数和 Pages」免费版（0 元/月，免备案）

* **GitHub 私有仓库**：https://github.com/Entropless/xmas-star-card
    * 分支：`main`（推送代码后阿里云 ESA Pages 自动构建上线，约 30–60 秒生效）
* **ESA 站点**：`entropless.com`
    * 套餐：ESA **免费版**（0 元/月，建议保持 `1年` + `自动续费`）
    * 接入方式：**CNAME 接入**（不改 NS，对主域名原有解析零侵入）
    * 加速区域：**「全球（不含中国内地）」**（当前免 ICP 备案关键；走亚太近海边缘节点）
    * **未来平滑提速路线**：使用深圳服务器提交主域名 `entropless.com` ICP 备案（备案按主域名走，备完后 `www.` 与 `card.` 自动合规）→ 备案通过后在 ESA 控制台 **一键切换加速区域为「中国内地」**，域名不变、代码不改、所有历史短链无缝提速不断链。
* **自定义域名与 HTTPS**：`card.entropless.com`
    * 云解析 DNS 已配置 `card` 的 CNAME 指向 ESA 地址
    * 证书：`Let's Encrypt` **单域名免费证书**（CNAME 模式下走 HTTP 自动校验，**90 天永久自动续签**）
* **函数和 Pages 免费版配额**：
    * 0 元/月，每月赠送 `100 Credits`，**用尽即停、绝不自动转按量扣费**
    * EdgeKV 免费存储空间：`xmas_gifts`（`1024 MB / 1 GB`，最多 1 个 Namespace；按平均 300–500 KB/份含照片语音估算，约可存 **2,000–3,400 份**）
    * 单条 Value 上限：官方硬件上限 `1.8 MB`；后端安全限制 `1,720,000` 字节；前端预警限制 `1,680,000` 字节；首次写入全球节点同步通常约 `2–10` 秒（最迟 300 秒）
* **线上正式 URL 与 API**：
    * 圣诞贺卡正式入口：https://card.entropless.com/christmas/
    * 无尾斜杠重定向：https://card.entropless.com/christmas （边缘函数 `301` → `/christmas/`，保留 `?g=`）
    * 根路径兼容页：https://card.entropless.com/ （自动无闪烁跳转 `/christmas/`，完整保留旧 `/?g=` / `#gz=` / `#gift=` 参数）
    * 健康检查接口：https://card.entropless.com/api/health （返回 `{"ok":true,"runtime":"aliyun-esa-edge","namespace":"xmas_gifts","version":14,"authEnabled":true,...}`）
    * 口令校验接口：`GET /api/code?code=XXXX-XXXX&scene=christmas`（校验口令状态、档位、剩余修改次数与 7 天修改窗口，并回填已封缄的历史内容）
    * 贺卡封缄接口：`POST /api/gift`（v14；必须携带有效定制口令 `code` 或管理员请求头 `X-Admin-Secret`；按「一码绑一卡」原地覆盖写入固定 `giftId`；严格校验档位与挂件数量/大小限制；`g_<giftId>` 内绝不写入 `code`）
    * 贺卡读取接口：`GET /api/gift?id=xxxxxxxx`（返回完整 JSON 记录，`Cache-Control: public, max-age=30`）
    * 管理员批量发码：`POST /api/admin/codes`（需 `X-Admin-Secret`，支持 `count`、`tier: "pro"|"lite"`、`scene`、`maxEdits`、`editWindowHours`）
    * 管理员口令管控：`POST /api/admin/code-status`（需 `X-Admin-Secret`，支持 `inspect` / `disable` / `enable` / `reset_window`）
    * 管理员密钥配置：在阿里云 ESA KV 空间 `xmas_gifts` 中添加 Key `sys_admin_secret`（或环境变量 `ADMIN_SECRET`），切勿写入代码仓库

### 2.2 开发预览环境：Google Cloud Run（仅内部真机测试）

* GCP 项目：`infra-theory-swpgt` | 区域：`us-east1` | 服务：`mobile-web-preview`
* **定位限制**：美国机房 + `/tmp` 非持久化存储 + 国内网络可能超时，**严禁发给付费买家**。

---

## 三、已定版产品设计与「严禁回退」红线（最新至 `8464d48`）

下面每一项均经过多轮真机反馈与打磨确认，后续修改新功能时**必须保持以下体验不变**。

### 3.1 封面动画与 3D 上下翻折星空贺卡（已彻底重构）

* **已废弃**：旧版双扉对开封面、167 KB Base64 WebP 封面图、纯白棉纸封面及蜡封 `#waxSealBtn`。
* **冬夜星空雪景画布** **`canvas#cover-fx`**：纯原生绘制星空、月亮、雪丘、松林、飘雪与双滑撬星尘尾迹，切换舞台时通过 `startCoverFxLoop()` / `stopCoverFxLoop()` 严格启停，防止后台耗电。
* **正面迎面飞来的关节联动圣诞老人雪橇（****`#santaSleigh`****,** **`viewBox="0 0 360 280"`****）**：
    * 视角：前景左右双驯鹿奔向屏幕（右侧领头鲁道夫脉冲红鼻）+ 对称红金雕花雪橇与双股透视金缰绳 + 后层圣诞老人正脸微笑/金边眼镜/卷须/礼物袋与拐杖糖。
    * **轨迹与动作逐帧耦合**（非僵硬贴纸）：
    * `0–2.75s`：沿 S 型贝塞尔曲线由远及近迎面俯冲，随水平速度自动压坡度倾斜（`roll`）、微转向（`yaw`）与末端抬头减速（`pitch`）；双滑撬持续拖出**双股金色星尘尾迹**。
    * 关节联动：双驯鹿反相奔跑起伏、前腿（`#deerLeftLegs` / `#deerRightLegs`）蹬踏伸缩、船头铜灯笼（`#sleighLantern`）随转弯惯性摆动、帽尾毛球（`#santaHatTail`）随风飘动。
    * 抛卡与离场（`2.75–4.65s`）：圣诞老人右手（`#santaThrowArm`）先抬起蓄力 → 向前挥臂甩出贺卡（同时 `.santa-held-card` 隐藏）→ 挥手告别；雪橇随后仰头加速**从镜头上方飞越离场**；贺卡带 3D 翻飞（`perspective rotateX/rotateZ`）回平落位。
* **横版优雅比例上下翻折星空贺卡（****`1 : 0.72`****）**：
    * 尺寸：`width: min(352px, 90vw)`、`aspect-ratio: 1 / 0.72;`（约 `352 × 253px`）。
    * 视觉（`viewBox="0 0 320 230"`）：深蓝午夜星空封面 + 双线香槟金边框 + 四角小星点。
    * **左侧（****`cx = 92`****，`translate(0, 16)`）**：弯月星空 + 立体螺旋星空圣诞树 SVG（与内部 3D 树视觉一致：200 颗翠绿/薄荷/暖金/冰蓝/宝石红彩星、暖琥珀星粒树干、雪地星光圆盘、4.6 圈金色螺旋光带、彗星亮点与八芒钻石顶星）。
    * **右侧（****`cx = 226`****）**：烫金矢量花体 **`Merry Christmas`**（基于 `SnellRoundhand-Bold` 提取的纯 SVG 轮廓路径 + `gcardScriptGlow` 柔金滤镜，零外链且全设备一致）+ 上下星芒分隔线，下方居中嵌入无边框手写收件人 `请 <span class="gcard-to-name" id="envelopeRecipientName">最特别的你</span> 签收`（`MuyaoPleased` 字体 + 金色虚线下划线，带 `min-width: 0; overflow: hidden; text-overflow: ellipsis;` 防溢出）。
    * **极简开启与上下翻折动画**：无错位蜡封，直接**轻点或上滑整张贺卡**触发（右下角内嵌轻盈上浮双箭头 `.gcard-flip-cue`）：
    * `0ms`：不再请求全屏，仅同步解锁并**从** **`0:00`** **启动 BGM** + 底边中央迸发 28 颗金星火花 + 贺卡微抬（`phase-unseal`）；
    * `220ms`：前封面绕顶部书脊 `rotateX(160deg)` **向上翻折**，整本贺卡平滑下移 `26%` 居中呈现上下两张奶油羊皮纸内页（动态同步 `#cardInnerEyebrow` 与 `#cardInnerTitle`），同时背后启动 3D 星空龙卷风；
    * `1260ms`：纯 GPU `opacity/transform` 光门绽放（`phase-bloom`），`2040ms` 完成交接进入圣诞树舞台。
* **不再请求全屏（2026-12-24）**：撤销进入圣诞树页时的自动全屏：已移除 `tryEnterImmersiveFullscreen()`、`requestFullscreen` 调用和 `:fullscreen` 尺寸样式，页面保持在普通浏览器视口；保留 `100dvh`、`viewport-fit=cover`、`theme-color="#02050e"` 与安全区适配。

### 3.2 3D 星空圣诞树 WebGL 引擎与 5 首圣诞歌单

* **零外链原生 WebGL 粒子引擎（总计严格** **`11,400`** **颗粒子）**：
    * `N_TRUNK = 950`（Role 0：350 颗柔光内核 + 600 颗清晰琥珀金树皮星点）
    * `N_SPIRAL = 8400`（Role 1：`1750` 外层黄金主螺旋 `N_PRIMARY_SPIRAL` + `850` 香槟冰蓝次螺旋 `N_SECOND_GARLAND` + **`2600`** **三股错位宽厚内螺旋清晰星粒** **`N_INNER_SPIRAL`**（非硬线、非模糊雾团）+ `3200` 8.5 层裙摆起伏圆锥体积内部松针彩星 `N_PINE_STARS`）
    * `N_COMET_HEAD = 24`、`N_COMET_SPINE = 220`、`N_COMET_PLUME = 220`、`N_COMET_SPARKS = 180`（前粗后细拖尾彗星）
    * `N_CROWN_SWIRL = 150`、`N_TOP_STAR = 2`（树顶双层八芒星：**2026-12-24 已恢复原发光星着色器**——径向核心 + 四向长芒 + 斜向 glint；`aAux.w = 3`，在 Pass 1 屏幕混合）
    * `N_BURST = 540`、`N_GROUND_RING = 260`、`N_BGSTARS = 454`
* **清晰星星粒子着色器优化（2026-12-24 星点重设计，替代单纯降曝光）**：
    * **5 类星点 + 17 float 顶点**：`aAux.w`（保持 8 个顶点属性槽位）：0=微小硬边星尘、1=亮珠、2=四芒 hero 星、3=树顶八芒星、4=彗星/烟花软核；`STRIDE=17`，`vMode` 最终由 `aAux.w` 赋值。粒子总数仍严格 `11,400`，子数量不变；主螺旋每 19 颗、内层螺旋每 53 颗、松针体积每 73 颗挑 1 颗四芒 hero，其余转为更小的星尘/珠点。
    * **两通道合成**：Pass 0 硬核用预乘 Alpha + `gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)` 普通覆盖；Pass 1 给珠点/hero 的 halo、彗星软核，并单独绘制树顶原发光星（Pass 0 跳过 `vMode=3`），用有界屏幕混合 `gl.ONE_MINUS_DST_COLOR`，halo 乘 `GLOW_EXPOSURE = 0.50`。普通星尘无十字芒、无 halo。
    * **尺寸层级**：星尘约 `1–4 CSS px`、珠点约 `3–8`、四芒 hero 约 `9–21`；树顶星恢复原发光八芒星（`28/14` 双层），走 `vMode=3` 的径向核心 + 四向长芒 + 斜向 glint，在 Pass 1 屏幕混合，不再是硬边几何。所有核心用 `vPointPx` 做真像素边缘 AA，不再用径向 `exp` 长尾做普通星形。
    * **高 DPR 手机**：`resizeGL()` 在 `devicePixelRatio > 2` 时把树层 DPR 上限从 2 提到 `2.35`（`3.6M` 像素预算保护；普通屏仍上限 `2`；封面画布仍为 `2`）。`premultipliedAlpha: true`、逆序 `smoothstep` 修复与 14 处 `pow()` 的 `max(0.0001, base)` 保护保留。
    * **验证（2026-12-24）**：390×844 @DPR3 无头 Chrome 下星点重设计后亮核连通域中位面积 `31 → 10`、平均梯度 `6.4 → 7.8`，无控制台/WebGL 错误；随后恢复原发光顶星并移除自动全屏，再次在 390×844@DPR3 验证无错误、`document.fullscreenElement === null`。竞品「鎏金星光」同截图对比作为观感基准，真机仍需回归。
* **桌面端白屏/黑屏修复锁定**：`acquireWebGLContext()` 降级回退、着色器编译链接校验、`webglcontextlost/restored` 恢复、`ResizeObserver`、`visibilitychange`、普通屏 DPR 上限 `2`（高 DPR 手机树层另见 3.2）、封面阶段暂停隐藏 WebGL 渲染、`canvas#tree-gl { z-index: 1; transform: translateZ(0); }`。
* **龙卷风生长节奏**：`TORNADO_DURATION_MS = 5400`（5.4 秒），首帧 `rAF` 记录 `tornadoStartMs` 并做 `Math.max(0, ...)`。
* **5 首圣诞歌单（****`CHRISTMAS_SONGS`****）**：
    * 默认曲目 `0`：内嵌单份 Base64 MP3 轻快清爽版 *We Wish You a Merry Christmas*（**`data:audio/mpeg;base64,`** **计数必须严格为** **`1`****，严禁重写破坏**）。
    * 曲目 `1–4`：零外链原生 Web Audio 复调合成器 `ChristmasSynthPlayer`（*Jingle Bells*、*Silent Night*、*O Tannenbaum*、*Deck the Halls*）。
    * 右上角 `#musicToggleBtn`：**轻点自动切歌/恢复播放**，**长按** **`>= 520ms`** **静音关闭**。
    * **严格互斥**：录音/播放语音时调用 `suspendBgmForVoice()`，结束后 `resumeBgmAfterVoice()`。

### 3.3 极简 HUD、6 大挂件与 3-Tab 定制台

* **极简 HUD 红线**：
    * 圣诞树页**已删除**左上角「致：最特别的你」文案和大号浮动定制按钮。
    * 左上角仅保留紧凑 **`36×36`** **定制图标按钮** **`#openEditorBtn`****（****`.buyer-only`****）**。
    * 右上角功能图标组：`#motionAuthBtn`（iOS 动作授权）、`#musicToggleBtn`、`#replayExperienceBtn`、`#backToCoverBtn`。
    * **所有挂件弹窗已删除右上角** **`From xxxx`**，点击遮罩外部直接关闭。
* **6 大挂件最新规范**：
    1. `letter`（寄语信封）：信纸框 `.letter-stationery-box` + ZeoSeven 开源免费可商用手写字体 **`MuyaoPleased`****（沐瑶随心手写体）**（本项目唯一允许的外链：`https://fontsapi.zeoseven.com/121/main/result.css`），同样应用于拍立得图注。
    1. `photo`（拍立得照片）：自动 `canvas` 压缩为 `maxW=640` JPEG；**挂件图标直接显示实时缩略图**（`.charm-photo-card` / `.charm-photo-thumb`），点击直接放大显示（已移除霜花擦拭与操作提示）。
    1. `voice`（黑金唱片语音）：标题改为 **「听听我的圣诞祝福」**，纯动效黑胶唱片与声波引导播放（**零文字提示**）；**定制台已移除文件上传，仅保留网页直接** **`MediaRecorder`** **录音**。
    1. `gift`（盲盒礼物）：**仅保留盲盒模式**（`giftMode: "blindbox"`，`boxes: [{ kind: "redpacket" | "physical", code, text, photo }]`，**1 个礼盒 = 1 个盲盒**，树上最多 3 个礼盒；旧版数据在 `normalizeState()` 自动迁移）；去掉操作提示，改为晃动暗示，**长按** **`500ms`** **多段弹性蓄力爆开**（`#giftSvgLid` 掀盖 + 28 颗火花 + 冲击波），未爆开前松手平滑复原。
    1. `fortune`（幸运签筒）：极简摇签筒 + 底部仅留圆形 `↻` 重抽图标；**2026-12-24 摇一摇修复**：点击签筒前恢复 `PermissionManager.ensureMotionBeforeFortune(() => openFortuneModal())`（iOS 弹出动作与方向授权，拒绝/跳过仍可点击抽签）；签筒 `devicemotion` 读取 `accelerationIncludingGravity || acceleration`，以低通重力基线偏差 `> 6.5` 或绝对值 `> 16` 判晃（1.4s 冷却），iOS 权限模拟与 Android 无 `requestPermission` 路径均已验证可摇出签。
    1. **趣味互动彩蛋（默认全开，不再提供编辑开关）**：魔法雪花球单击直接循环切换 4 套主题（`aurora → rose → champagne → classic`）、24 音《铃儿响叮当》双铃铛、摇一摇下雪与全拆无限烟花；`normalizeState()` 强制 `enableFortune / enableMagic / enableBells = true`。
* **3-Tab 移动端定制台**：已移除原「互动彩蛋」Tab，精简为 `1. 封面标题`、`2. 树上惊喜`、`3. 打包送人`。
* **草稿自动保存 & 模拟收礼人视角无损返回**：
    * 非只读模式下每次同步视图防抖 `250ms` 自动将 `state` 存入 `localStorage`（`DRAFT_STORAGE_KEY = "xmas_star_card_draft_v1"`），刷新页面自动恢复。
    * 点击「立即以收礼人视角体验」进入模拟只读态（`body.simulating-readonly`），左上角显示极简**纯图标** **`36×36`** **返回按钮** **`#exitPreviewBtn`**（无文字不遮挡），点击无缝切回编辑抽屉且数据不丢失；真正只读短链与导出离线 `.html` 均不含此按钮。

### 3.4 分发机制、防白嫖体系与挂件上限（v14 已落地）

* **本项目防白嫖与数据隔离方案（「一码绑一卡」+** **`?code=`** **直达解锁）**：
    * 公开页 `/christmas/` 仅作演示试玩（默认隐藏离线 `.html` 导出与 `#gz=` 工具，仅管理员 `?admin=` 或本地 `file://` 可见）；**无口令无法云端封缄**，且线上 HTTP 错误**严禁降级为** **`#gz=`** **纯文字免费链接**。
    * 下单自动发直达链接 `https://card.entropless.com/christmas/?code=XXXXXXXX`：买家点开静默自动解锁并回填历史内容（不自动弹出定制台，保留完整开卡体验）；已封缄过的口令会原地覆盖保存**同一** **`giftId`**（二维码永久不变）；若外传给他人共用会直接覆盖自己的贺卡，天然防拼单倒卖。
    * **EdgeKV 前缀分表**：`code_<CODE>` 存口令元数据（`giftId`, `scene`, `tier: "pro"|"lite"`, `maxEdits: 20`, `editWindowHours: 168`, `disabled`）；`g_<giftId>` 存贺卡内容（绝不存 `code`）；`sys_admin_secret` 存管理员密钥。
    * **按类型挂件与体积上限（前后端双校验）**：寄语 `≤ 3`（每条 `≤ 200` 字，带实时字数计数）、照片 `≤ 2`（高清自适应压缩 `maxEdge=960`，质量 `[0.84, 0.78, 0.72, 0.65]`，上限 `380 KB` Base64；礼盒实物图 `maxEdge=720`，上限 `280 KB`）、礼盒 `≤ 3`（**1 个礼盒 = 1 个盲盒**）、语音 `≤ 2`（上限 `280 KB`）。
* **竞品调研参考（小红书** **`tree.wxmini.club`****）**：采用纯静态无后端 + URL `#` 明文传参（仅限 ≤ 48 字纯文字，**不支持照片/语音**）+ 36 位随机隐藏文件名制作页与根路径纯只读收礼页物理隔离。

### 3.5 防白嫖鉴权与内容配额红线（已落地）

* **接口防白嫖与鉴权绑定**：`POST /api/gift` 强制校验卡密（EdgeKV 双前缀 `c_<code>` 绑定唯一 `giftId` + `g_<giftId>` 原地覆盖保存）或 `ADMIN_KEY`，严禁退回无鉴权写入；离线兜底工具仅限 `admin-mode` 可见。
* **挂件前后端双重配额约束**：寄语 ≤ 3（每封 ≤ 200 字）、照片 ≤ 2（高清自适应压缩 960px / ≤ 185 KB）、礼盒 ≤ 3（实物图 760px / ≤ 125 KB）、语音 ≤ 2，杜绝超出 EdgeKV 存储上限。

---

## 四、仓库结构与关键校验清单

```
Entropless/xmas-star-card/
├── esa.jsonc                # 阿里云 ESA 配置：assets=./public，edgeFunctionFirst=["/api/*", "/christmas"]
├── src/
│   └── index.js             # 边缘函数（167 行）：/christmas 301、/api/health、POST/GET /api/gift
├── public/
│   ├── index.html           # 轻量根路径跳转页（保留 ?g= / #gz= / #gift= 跳 /christmas/）
│   └── christmas/
│       └── index.html       # 星河圣诞夜主程序（8,197 行 / ~774 KB，单份内嵌 MP3 + WebGL + 定制台 + QR）
├── README.md                # 阿里云 ESA 部署指引
└── PROJECT_CONTEXT.md       # 本项目全景档案（仓库根目录，不暴露至公网）
```

### 最近关键提交历史（`main`）

* `8464d48` — `style: flip cover greeting card to landscape 1:0.618 golden ratio`（当前 `HEAD`）
* `d297a7a` — `feat: midnight starry spiral tree card cover, clean flip-to-open gesture & icon-only back button`
* `fdbb9cb` — `feat: illustrated ivory Christmas card cover, shattering wax seal & non-destructive preview exit with draft autosave`
* `4bded34` — `feat: head-on articulated Santa sleigh, top-fold 3D greeting card & immersive fullscreen`
* `d035c32` — `feat: refined Santa sleigh model, 3D bi-fold greeting card opening & crisp star/comet particles`
* `0281a88` — `feat: replace blurry pine glow with crisp starry inner-spiral fill`
* `446ff0b` — `feat: dreamy soft-focus canopy mist & MuyaoPleased Chinese handwriting font`
* `375add0` — `feat: bolder soft branches, minimal fortune, 500ms elastic gift pop, 3-tab editor, record-only voice, handwritten letters & blindbox gifts`
* `e0afff1` — `feat: soft-focus branching tree, cleaner ornament modals, hold-to-pop gift, live photo charm & 5-song Christmas playlist`
* `d8fc511` — `feat: Santa sleigh cover delivery, 3D envelope unfold, compact HUD, denser tree & WebGL fixes`

### 改版后必跑的静态校验清单

1. `node --check src/index.js` 通过；
1. 提取 `public/christmas/index.html` 内 `<script id="app-logic">` 执行 `node --check` 通过；
1. 静态 HTML/SVG 无重复 `id`（当前 `89` 个唯一），且全部 `getElementById()`（当前 `95` 处）均可解析；
1. `data:image/webp;base64,` 计数为 `0`，**`data:audio/mpeg;base64,`** **计数严格为** **`1`**（约 431 KB 单行，严禁损坏）；
1. 外部 URL 仅限 `https://fontsapi.zeoseven.com`（与 SVG 命名空间 `http://www.w3.org/2000/svg`）；
1. 两个 GLSL 着色器共 `14` 处 `pow()` 均被 `max(...)` 保护；总粒子数严格为 `11,400`；
1. 提交时仅 `git add public/christmas/index.html`（或相关源码），**切勿提交** **`.DS_Store`** **/** **`public/.DS_Store`**。

---

## 五、后续迭代规划（Backlog）

* **P0（已完成 · 防白嫖与区分买家 v14）**：
    * 已在 `src/index.js` 与 `public/christmas/index.html` 落地「一码绑一卡」兑换码鉴权、固定 `giftId` 覆盖保存、`20 次 / 7 天` 编辑限制、`lite / pro` 档位与 `scene` 隔离、封闭 `#gz=` 与离线 `.html` 免费后门，以及新挂件上限（寄语≤3/≤200字、照片≤2、礼盒≤3、语音≤2）。
    * **上线后只需 1 步**：在阿里云 ESA KV 空间 `xmas_gifts` 新增 Key `sys_admin_secret`（自定义强密码），即可调用 `POST /api/admin/codes` 批量生成闲鱼/小红书自动发货直达链接。
* **P1（元旦 & 2027 丁未羊年春节矩阵）**：
    * 新增 `public/newyear/index.html`、`public/spring/index.html`（复用 `POST/GET /api/gift`）。
    * 根页 `public/index.html` 升级为多节日贺卡合集橱窗（保留旧 `?g=` / `#gz=` / `#gift=` 跳转兼容）。
* **P2（基础设施提速）**：
    * 用深圳服务器完成 `entropless.com` ICP 备案后，将 ESA 站点加速区域切至「中国内地」。

---

## 六、跨平台 / 新对话接力提示词

在 Antigravity 新对话或 Gemini 网页客户端（配合已导入的 GitHub 仓库或上传的 `PROJECT_CONTEXT.md`）中直接发送：

「请先阅读 `PROJECT_CONTEXT.md` 并基于仓库 `Entropless/xmas-star-card` 最新提交 `8464d48` 工作。注意严格遵守文档第 3、4 节的已定版规范与红线（尤其是：不要破坏 `public/christmas/index.html` 中单行内嵌的 Base64 MP3 音频，不要擅自改写未提及的 WebGL 着色器/粒子数量 `11,400`/树顶星/歌单）。因为 `index.html` 体积较大，请只输出精确的局部代码替换块或安全的 Python 补丁脚本，不要整文件重写。接下来我们要做：\_\_\_\_」
