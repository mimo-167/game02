# 慢慢农场

一个披着模拟经营农场外壳的番茄工作法网页小游戏。玩家通过农场行动进入等待专注，回来后获得可以继续投入经营的资源，并逐步迎来居民、矿场、工坊和商队。

## 当前功能

- 全屏、可拖拽探索的俯视角手绘农场
- 多块小田随专注次数逐步开垦
- 播种和收获各需要一次 30 分钟至 2 小时的现实专注
- 作物成熟按现实时间继续，不要求停留在等待页面
- 萝卜、番茄、小麦拥有不同播种、成熟与收获时间
- 用户可以自定义现实任务和 30、45、60、90、120 分钟时长
- 仓库、任务纸条、专注入口和建造工具位于农场画面内
- 建筑由玩家选择类型，并在已开垦草地上自由决定位置
- 浏览器本地存档与旧版本存档迁移
- 桌面端和移动端全屏适配

## 项目信息

| 项目 | 信息 |
| --- | --- |
| GitHub 仓库 | <https://github.com/mimo-167/game02> |
| 默认分支 | `master` |
| Cloudflare Pages 项目 | `mimo-game02` |
| 正式域名 | <https://mimo-game02.pages.dev> |
| 静态网页目录 | `public` |
| 游戏设计文档 | `tomato_farm_game_design.md` |
| 本地存档键 | `slow-farm-save-v5` |

Cloudflare 每次部署都会生成一个新的版本地址，例如
`https://293892d0.mimo-game02.pages.dev`。这个地址用于核对某一次部署；
对外分享时始终使用稳定的正式域名 `https://mimo-game02.pages.dev`。

## 文件结构

```text
.
├─ public/
│  ├─ assets/farm-world-v4.png # 与参考图统一视角和画风的近景农场地图
│  ├─ assets/field-tile-v4.png # 透明背景的手绘农田地块
│  ├─ assets/crop-*-v4.png     # 萝卜、番茄和小麦作物插画
│  ├─ app.js                  # 游戏数据、计时、存档和解锁逻辑
│  ├─ index.html              # 页面结构
│  └─ styles.css              # 游戏界面和响应式样式
├─ tomato_farm_game_design.md # 完整产品设计文档
├─ package.json               # 本地预览和部署命令
└─ README.md                  # 修改、同步和发布记录
```

## 本地运行

首次运行先安装依赖：

```bash
npm install
```

使用 Wrangler 启动本地预览：

```bash
npm run dev
```

也可以直接打开 `public/index.html`。使用本地服务更接近 Cloudflare 的实际部署环境。

## 修改流程

每次修改时按下面的顺序操作：

1. 修改对应代码或设计文档。
2. 在本 README 的“修改记录”中增加一行。
3. 检查 JavaScript 语法和 Git 差异。
4. 在浏览器中测试桌面端、移动端和核心游戏流程。
5. 提交并推送到 GitHub。
6. 将同一个 Git 提交部署到 Cloudflare。
7. 检查正式域名并填写“部署记录”。

推荐检查命令：

```bash
node --check public/app.js
git diff --check
git status
git diff
```

核心流程至少验证一次：

```text
完成固定 5 分钟新手任务
→ 选择小田和作物
→ 自定义现实任务并完成播种专注
→ 作物在后台按现实时间成熟
→ 选择成熟作物并完成收获专注
→ 资源进入仓库
→ 解锁新田块、地图边缘和建筑
```

## GitHub 同步

确认修改内容后执行：

```bash
git add README.md package.json public tomato_farm_game_design.md
git commit -m "简短描述本次修改"
git push origin master
```

推送后核对：

```bash
git status -sb
git log -1 --oneline
```

正常情况下，`git status -sb` 应显示本地 `master` 与 `origin/master` 同步，并且没有未提交文件。

## Cloudflare 部署

确认 Wrangler 已登录：

```bash
npx wrangler whoami
```

部署 `public` 目录：

```bash
npm run deploy
```

`npm run deploy` 当前实际执行：

```bash
npx wrangler pages deploy public --project-name mimo-game02 --branch master
```

建议在部署时绑定当前 Git 提交，方便以后追踪网页版本：

```bash
npx wrangler pages deploy public \
  --project-name mimo-game02 \
  --branch master \
  --commit-hash <当前完整 Git SHA> \
  --commit-message "本次修改说明"
```

PowerShell 可以直接执行：

```powershell
$commit = (git rev-parse HEAD).Trim()
npx wrangler pages deploy public `
  --project-name mimo-game02 `
  --branch master `
  --commit-hash $commit `
  --commit-message "本次修改说明"
```

查看部署记录：

```bash
npx wrangler pages deployment list --project-name mimo-game02
```

部署完成后需要确认：

- 部署环境为 `Production`
- 部署分支为 `master`
- Cloudflare 记录的提交与 `git rev-parse --short HEAD` 一致
- <https://mimo-game02.pages.dev> 可以正常打开
- 页面标题、地图素材、按钮和计时功能正常

## 发布检查清单

- [ ] 设计文档与实际玩法保持一致
- [ ] `node --check public/app.js` 通过
- [ ] 桌面端没有文字、按钮或弹窗重叠
- [ ] 移动端可以完整看到地图和底部导航
- [ ] 离开专注页面后专注计时会暂停
- [ ] 离开网页后作物成熟时间仍会继续
- [ ] 刷新页面后本地进度仍然存在
- [ ] 修改记录已经更新
- [ ] GitHub 已推送到 `origin/master`
- [ ] Cloudflare 已部署相同的 Git 提交
- [ ] 正式域名返回最新页面
- [ ] 部署记录已经更新

## 修改记录

| 日期 | Git 提交 | 修改内容 |
| --- | --- | --- |
| 2026-07-25 | `046913f` | 仅更新农场美术表现：参照新图重绘近景地图，并将农田和三类作物替换为同视角、同倾斜程度、同描边质感的透明插画；玩法、计时与存档规则不变。 |
| 2026-07-25 | `a2bd432` | 重构为全屏可拖拽农场：加入多田块分阶段开垦、5 分钟固定教程、30–120 分钟自定义专注、播种/后台成熟/专注收获三阶段、地图内 HUD，以及自由选择建筑位置。 |
| 2026-07-25 | `af8ab1c` | 根据设计文档重新制作“慢慢农场”：加入手绘地图、专注计时、暂停、收获、资源用途、阶段解锁、小狐狸居民、商队、响应式界面和本地存档。 |
| 2026-07-25 | `ad64a4f` | 创建自律番茄农场网页原型和第一版游戏结构。 |

每次修改后在表格顶部增加一行。提交前还没有 Git SHA 时可以先写 `待提交`，提交完成后再替换为短 SHA。

## 部署记录

| 日期 | 环境 | 分支 | Git 提交 | Cloudflare 部署 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 2026-07-25 | Production | `master` | `046913f` | <https://33592eb1.mimo-game02.pages.dev> | 已验证 |
| 2026-07-25 | Production | `master` | `a2bd432` | <https://067f5ce7.mimo-game02.pages.dev> | 已验证 |
| 2026-07-25 | Production | `master` | `af8ab1c` | <https://293892d0.mimo-game02.pages.dev> | 已验证 |

每次部署后在表格顶部增加一行，记录 Wrangler 返回的版本地址。不要把 Cloudflare OAuth Token、API Token、GitHub Token 或其他密钥写进 README。

仅修改 README 发布记录时不需要重新部署，因为 Cloudflare Pages 只发布 `public` 目录；部署记录中的 Git 提交应指向对应的游戏代码提交。

## 新记录模板

修改记录：

```markdown
| YYYY-MM-DD | `待提交` | 本次修改的功能、修复内容和影响范围。 |
```

部署记录：

```markdown
| YYYY-MM-DD | Production | `master` | `<短 Git SHA>` | <Cloudflare 版本地址> | 已验证 |
```
