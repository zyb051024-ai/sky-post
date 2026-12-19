# 云朵邮局 · Sky Post

一款 30 秒的像素风反应游戏。点信封、避开炸弹，试着在三站航程中收齐 30 封信。

[**在线试玩 →**](https://zyb051024-ai.github.io/sky-post/) · 在「航线挑战」中输入 `082601`，即可体验下方测试案例使用的航线。

![云朵邮局主菜单](docs/menu1366.png)

## 本地体验

双击 index.html。运行时不需要安装依赖，也不请求远程资源。可选用 Node.js 执行 `node build.cjs`，把样式、脚本和许可打包为可单独发送的 SkyPost.html。拆分版与单文件版可能因浏览器的本地文件存储隔离而分别记录最高分。

- 开始收信会随机选择航线。航线挑战支持 6 位数字，例如 `082601`。重试将沿用同一航线。
- 每站 10 秒，依次出现 7、10、13 封信。每站 2 封金信。收信越快，分数越高，每 4 次连续命中增加 0.25 倍，金信额外翻倍。
- 触雷最多扣 200 分，分数最低为零。点空、触雷和漏接均清空连击。准确率按收信数除以点击次数计算，漏接单独统计。
- 游戏中按空格、Esc 或点暂停。离开窗口会暂停。回放按时间重新应用上一局的判定事件，窗口改变后位置按场地比例换算。
- 战报保存到本地 JSON。回放仅保留到下一次完成对局或刷新页面，界面不支持重新导入。航线码只能复现布局和时序，不能恢复点击。

## 改编范围

基于 [gamelabz / html5-game-aim-trainer](https://github.com/gamelabz/html5-game-aim-trainer/tree/b328ec9ab737e9503e88b2974d5bf39e3aee7adf)，原作者与 MIT 许可见 [LICENSE](LICENSE)。本项目借助 AI 编写、绘制及测试。保留并调整了原作的反应奖励、连击曲线、指针坐标换算和粒子运动逻辑。

| 文件 | 本版实现 |
| --- | --- |
| index.html、style.css | 重构中文入口、帮助、暂停、航线输入与结算，适配横竖屏 |
| rules.js | 按种子生成航线，维护多个目标的生命周期、计分与事件回放 |
| art.js | 以 Canvas 像素图元绘制邮局、风车、标题、信件和炸弹 |
| game.js | 场景切换、计时、触控与鼠标、合成音效、回放和 JSON 导出 |
| tests | 规则测试与 Edge 离线端到端测试 |

## 已执行的回归验证

原版打开后点击 Start Training，启动页仍可见。原版 game.js 第 391 行对空的 durationSeg 调用 addEventListener，后续按钮绑定未执行。此外，脚本查找 start-btn，页面却使用 startBtn。改版移除失效绑定并统一控件引用。通过自动点击开始、检查画布可见、验证收信加分和结算确认修复。

| 环境 | 实测记录 |
| --- | --- |
| Node.js 24.22.3 | [13 项测试](docs/node.txt)，包含 1,000 个种子的时间及位置约束抽查 |
| Edge 159 + Playwright 1.62.1 | [分文件版](docs/edge.txt) 和 [单文件版](docs/offline.txt)，各跑 3 种视口 |
| 适配检查 | [桌面](docs/play1366.png) · [模拟竖屏](docs/menu390.png) · [模拟横屏](docs/result844.png) |

使用浏览器测试时钟，航线 082601 的前两封普通信分别在 200 和 1600 毫秒点击，1800 毫秒触雷，3000 毫秒点击金信，此后不再点击。预期 150 + 150 - 200 + 300 = 400 分，命中率 75%。脚本检查界面得分、回放、战报重算和刷新后的纪录。未进行真实手机、Safari 或 Firefox 兼容性验证。自动输入的反应时间不能用来评价玩家水平。

## 复跑

从本目录执行。规则测试只需 Node.js。浏览器测试需本机 Edge 及可被 Node 加载的 Playwright，可用 `npm install --no-save --package-lock=false playwright@1.62.1` 安装测试依赖。

```sh
node tests/rules.test.cjs
node tests/browser.cjs
node build.cjs
node tests/browser.cjs SkyPost.html
```

另用系统实时时钟在离线单文件版运行完整一局，含开局倒数共约 32 秒，脚本操作收取 26 封信，漏接 4 封。[查看自动化结算截图](docs/real.png)
