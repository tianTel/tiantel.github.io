# tianTel · 个人主页与《那年夏天》

主页源文件在 `site/`，游戏入口在 `/campus/`。GitHub Actions 从同一提交生成源码 ZIP、游戏和个人主页。只有手动勾选发布并使用默认分支时才部署。网站的根域名在仓库 Settings → Pages 中设置。主页代码与自制图标同样使用 GPL-3.0-only。

在克隆的仓库中预览整个网站，可用 PowerShell 运行以下命令。源码下载包来自当前 Git 提交，分发前请确认所有需要的修改已提交。

```powershell
npm ci
$env:CAMPUS_PAGES = '1'
npm run build
git archive --format=zip --prefix=summer-campus/ --output=dist/source.zip HEAD
npm test
node site-build.mjs
```

直接打开 `public/index.html` 可预览主页，游戏入口会打开单文件离线版。要测试在线版，运行 `npm run test:online` 或用本地静态服务器托管 `public/`，访问 `/campus/`。在线版先加载压缩模型和适合设备的基础图像，进入漫游后按画质下载高清材质。相册原图在查看时下载。离线版 `/campus/offline.html` 保留完整的内嵌资源。

下面的游戏单独构建说明适用于未设置 `CAMPUS_PAGES` 的新终端。

## 那年夏天 · 南山中学

一款以广东揭西县南山中学为原型的 3D 校园漫游游戏。走过树荫坡，沿操场外的绿篱散步，或者进教室等一场阵雨过去。可以自由探索，也可以带着相机找齐十处风景。

![晴天的教学楼与前院](assets/gallery/noon.jpg)

| 树荫坡 · 林下微雨 | 篮球场 · 暮色 |
| --- | --- |
| ![树荫坡](assets/gallery/slope.jpg) | ![篮球场](assets/gallery/sunset.jpg) |
| **教室 · 晚自习** | **前院 · 雨中灯火** |
| ![教室](assets/gallery/indoor.jpg) | ![前院](assets/gallery/night-rain.jpg) |

## 开始漫游

已有离线 HTML 时，直接用启用硬件加速的 Chrome 或 Edge 打开。首次载入需要解码模型和材质，建议先选自动画质。手机可使用触屏操作，内存有限时请选流畅档。

从源码构建需要 Node.js 22.12 或更高版本，推荐 Node.js 24。在含有 `package.json` 的仓库根目录运行

```sh
npm ci
npm run build
npm test
```

用浏览器打开生成的 **`dist/index.html`**。初次安装依赖需要网络，构建好的文件可以复制到其他电脑离线运行。模板 `template.html` 只用于构建。

## 怎么玩

| 操作 | 键鼠 |
| --- | --- |
| 移动、转动视角 | WASD、鼠标或方向键 |
| 跑步、跳跃 | 按住 Shift、空格 |
| 地图和快速前往 | G |
| 拍照、相册 | F 或鼠标左键、M |
| 时间和天气 | T |
| 画质、隐藏界面 | V、H |
| 暂停 | Esc 或 P |

触屏上用左侧摇杆移动，右侧滑动转向。走近金色相机标记，等取景框亮起再拍照。相册里的玩家留影保存在本机，另有 19 张预设的「校园光影」。

- **昼夜**　默认从 17:15 开始，24 分钟走完一天。也可以固定时刻、切到 6 分钟一日，或跟随设备时间。
- **天气**　晴天、雨天和交替天气会改变云层、雨声、路面倒影与积水。试试在傍晚走到综合楼前的羽毛球网旁。
- **画质**　极致档会提高阴影分辨率、树冠可见距离、草叶密度与雨景细节，建议使用高性能独立显卡。实际效果取决于设备能力。

## 参与开发

| 位置 | 用途 |
| --- | --- |
| `game.js`、`world.js`、`guide.js` | 游戏入口、场景装配、导览和拍照点 |
| `teaching.js`、`annex.js`、`classroom.js` | 教学楼、综合楼与教室 |
| `slope.js`、`assets/slope.glb`、`field-perimeter.js` | 树荫坡、网页使用的树木模型与操场外围 |
| `campus-time.js`、`weather.js`、`graphics.js` | 时间、天气和渲染档位 |
| `campus-art.js`、`book-images.js`、`assets/gallery/` | 校园图案、书封、游戏内实景截图 |
| `build.mjs`、`verify.mjs` | 生成单文件网页并核对其内嵌资源 |

`npm test` 检查构建结果，无需浏览器。额外的场景测试使用 Playwright Core 和本机 Chrome，默认路径为 Windows 版 Chrome 的标准安装位置。其他位置可设置环境变量 `CHROME_PATH` 为浏览器可执行文件的完整路径。

- `npm run test:walk` 检查漫游、拍照、相册与模拟触屏操作。
- `npm run test:entry`、`npm run test:annex`、`npm run test:map` 检查入口通行、综合楼和导航。
- `npm run test:weather`、`npm run test:materials` 检查时间天气和贴图切换。
- `npm run gallery` 重新拍摄场景。检查 `tests/` 中的输出后再更新公开相册。

## 发布网页

推送和拉取请求会执行构建与资源检查。若要启用在线试玩，在仓库的 **Settings → Pages** 将来源设为 **GitHub Actions**，进入 **Actions → Campus web → Run workflow**，选择默认分支并勾选发布。该流程在网页的「操作指南 → 开源许可与素材来源」中提供同一提交的源码 ZIP。详见 [GitHub Pages 工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

发布离线版本时，请在同一 Release 提供 HTML 和对应源码。请勿将个人照片、未授权的教材扫描件、账号资料或测试缓存提交到仓库。

## 许可与说明

原创代码和自制模型采用 [GNU GPL 第 3 版](LICENSE)（`GPL-3.0-only`）。分发受此许可约束的修改版时，须保留许可与版权声明、标明修改及日期，整体沿用 GPL 第 3 版，并按许可向接收者提供对应源码。第三方依赖和材质保留各自的许可，详见[素材来源与许可](THIRD_PARTY.md)。

本项目由爱好者独立制作。校园布局、室内用途和陈设含有艺术还原，适合漫游体验。相册使用游戏渲染画面，门牌、宣传板和书封由程序绘制。
