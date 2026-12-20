# 来源和许可

本项目名为《那年夏天》，由项目贡献者制作。原创代码、程序绘制的图案、可编辑的树荫坡 GLB、校园模型俯视图与场景截图按照 [GPL-3.0-only](LICENSE) 发布。项目按现状提供，无任何担保。发布的网页应附带该版本的完整对应源码，或在同一下载位置给出取得对应源码的方式。

## 渲染与压缩

| 组件 | 来源与版本 | 许可 |
| --- | --- | --- |
| Three.js 与 GLTFLoader、RGBELoader | [Three.js r160](https://github.com/mrdoob/three.js/tree/r160)，npm 包 three 0.160.1 | [MIT](licenses/three.txt) |
| fflate | Three.js 随附的 [fflate 0.6.9](https://github.com/101arrowz/fflate/tree/v0.6.9)，解压坡道模型 | [MIT](licenses/fflate.txt) |
| Basis Universal Transcoder | [Binomial LLC](https://github.com/BinomialLLC/basis_universal)，使用 three 0.160.1 内的原版 JS 与 WebAssembly 文件，转码 KTX2 贴图 | [Apache-2.0](assets/pbr/BASIS-LICENSE.txt) |

开发时使用 [esbuild](https://github.com/evanw/esbuild) 和 [Playwright Core](https://github.com/microsoft/playwright)。构建工具与浏览器测试框架均不打入网页。确切的依赖来源、版本及完整性摘要见 package-lock.json。

## 材质

以下扫描材质与环境贴图来自 [Poly Haven](https://polyhaven.com/license)，原资源采用 CC0。保留各批次的素材出处和转换说明。

- [树皮、混凝土基础贴图](assets/cc0/SOURCES.md)
- [建筑、岩壁与植物](assets/pbr/SOURCES.md)
- [草地、跑道、自行车与间接光](assets/pbr/OUTDOOR.md)
- [日夜天空与雨后地面](assets/weather/SOURCES.md)

## 场景

游戏以校园为创作参考，校名用于辨识场景。项目与学校没有官方隶属关系。建筑比例、楼层用途、室内陈设、标语与灯光包含推测和创作。仓库中的相册和首页图均为本项目的三维渲染。书封、门匾和宣传板在浏览器内绘制，字体由设备提供。
