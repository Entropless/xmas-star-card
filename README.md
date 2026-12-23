# 星河圣诞夜 3D 贺卡 · 阿里云 ESA（函数和 Pages）0 元免备案部署包

本目录开箱即用，直接部署到阿里云 **边缘安全加速 ESA「函数和 Pages」免费版（0 元/月）**，支持将你已有的 `.com` 域名的二级子域名（如 `card.你的域名.com`）**免备案接入**，完全不影响你主域名（`你的域名.com` / `www.你的域名.com`）后续建站！

## 目录结构

```text
aliyun-esa-xmas-card/
├── esa.jsonc          # 阿里云 ESA 构建与路由配置（/api/* 与 /christmas 走边缘函数，静态页走边缘缓存）
├── src/
│   └── index.js       # 边缘函数：/christmas -> /christmas/ 301 重定向、POST/GET /api/gift（读写 EdgeKV）
├── public/
│   ├── index.html     # 根路径入口：保留参数自动跳转至 /christmas/（后续新增 /newyear/、/spring/ 可升级为合集首页）
│   └── christmas/
│       └── index.html # 星河圣诞夜 v13 完整单文件前端（含 3D 星空树、配乐、双扉启幕、二维码海报）
└── README.md          # 本部署指引
```

## 5 分钟上线步骤（全程 0 元、无需服务器、无需备案）

### 第 1 步：开通阿里云 ESA 免费版 + 创建 KV 存储空间
1. 登录 [阿里云控制台](https://www.aliyun.com/)，搜索并进入 **边缘安全加速 ESA**。
2. 开通两个 0 元项：
   - **ESA 免费版站点套餐（0 元）**：点击「添加站点」，输入你的主域名（如 `example.com`），接入方式选 **CNAME 接入**（不改你原有的 NS，对主站零侵入），加速区域选择 **「全球（不含中国内地）」**（选这个即可**免 ICP 备案**！）。
   - **函数和 Pages 免费版（0 元/月，每月送 100 Credits，用尽即停不扣费）**：左侧菜单进入 **边缘计算和 AI → 函数和 Pages**，点击免费开通。
3. 在左侧菜单进入 **边缘计算和 AI → KV 存储**，点击「创建存储空间」：
   - 空间名称填：**`xmas_gifts`**（与 `src/index.js` 中的 `KV_NAMESPACE` 完全一致）
   - 免费版容量高达 **1024 MB（1 GB）**，可存数千份带照片和语音的贺卡。

### 第 2 步：部署本目录到 ESA 函数和 Pages（两种方式任选）
- **方式一（推荐 · GitHub 自动部署）**：
  1. 将本 `aliyun-esa-xmas-card` 文件夹推到你的 GitHub 仓库（私有仓库也可以）。
  2. 在 ESA 控制台进入 **边缘计算和 AI → 函数和 Pages → 创建项目**，关联你的 GitHub 仓库。
  3. 平台会自动读取根目录的 `esa.jsonc`，直接点击部署，1 分钟即可完成。
- **方式二（本地命令行一键部署）**：
  ```bash
  npm install -g esa-cli
  esa-cli login        # 填入阿里云 RAM AccessKey
  cd aliyun-esa-xmas-card
  esa-cli commit       # 生成版本
  esa-cli deploy       # 发布至边缘节点
  ```

### 第 3 步：绑定你的二级子域名（不影响主站！）
1. 进入刚部署好的 ESA Pages 项目详情页 → **域名配置 → 添加自定义域名**。
2. 填入一个专门给贺卡用的子域名，例如：**`card.你的域名.com`**（后续元旦/春节贺卡可同仓库扩展 `/newyear/`、`/spring/` 共用同一域名与 KV）。
3. 按页面提示去你的域名 DNS 解析控制台（如阿里云云解析 DNS）添加一条 `card` 的 **CNAME 记录** 指向 ESA 给出的目标地址，并在 ESA 开启免费自动签发 **SSL/HTTPS 证书**（iPhone 录音与摇一摇下雪必须 HTTPS）。
4. 几分钟生效后，访问 `https://card.你的域名.com/api/health` 看到 `"ok": true`，打开 `https://card.你的域名.com/christmas/` 即可正式上线接单！

### 第 3.5 步：初始化防白嫖管理员密钥与批量发码（必做）
1. 在阿里云 ESA 控制台 → **边缘计算和 AI → KV 存储 → `xmas_gifts`** 中新增一条记录：
   - **Key**：`sys_admin_secret`
   - **Value**：你自定义的强密钥（例如 16–32 位随机字符；**切勿提交到 Git**）
2. 批量生成 10 个珍藏版（含照片+语音）制作直达链接，直接粘贴进闲鱼/小红书自动发货：
   ```bash
   curl -X POST "https://card.你的域名.com/api/admin/codes" \
     -H "Content-Type: application/json" \
     -H "X-Admin-Secret: 你的密钥" \
     -d '{"count":10,"tier":"pro","scene":"christmas","maxEdits":20,"editWindowHours":168}'
   ```
   响应里的 `plainLines` 即为每行一条的 `?code=XXXXXXXX` 专属制作链接（买家点开免登录解锁，首次封缄后 7 天内最多覆盖修改 20 次且二维码不变）。轻享纯文字版把 `"tier"` 改为 `"lite"` 即可。
3. 查询 / 停用 / 启用 / 重置某个口令：
   ```bash
   curl -X POST "https://card.你的域名.com/api/admin/code-status" \
     -H "Content-Type: application/json" \
     -H "X-Admin-Secret: 你的密钥" \
     -d '{"code":"XXXX-XXXX","action":"inspect"}'
   # action 支持: inspect | disable | enable | reset_window
   ```

### 第 4 步（元旦/春节前无缝提速）
- 圣诞卖单期间，你可以同步用你已有的深圳服务器在阿里云提交主域名 `你的域名.com` 的 **ICP 备案**（备案以主域名为单位，备完后 `www.`、`card.` 等所有子域名自动一起合规）。
- 备案通过后，在 ESA 控制台 **站点管理 → 站点概况 → 加速区域** 一键切换为 **「中国内地」**，**域名不变、代码不改、老买家发出的所有贺卡短链永远有效且国内毫秒级秒开**！
