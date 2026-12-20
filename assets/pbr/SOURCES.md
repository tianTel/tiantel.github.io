# 《那年夏天》网页版材质清单

两批共使用 14 组 [Poly Haven 的 CC0 素材](https://polyhaven.com/license)。离线包内含 35 张 KTX2 和一张 HDR 全景图。下表列出第一批七组建筑及植物素材。[第二批的草地、塑胶、单车与环境光](OUTDOOR.md)另附原始文件清单。建筑的形状、配色和铺贴方式参考原校园场景，扫描样本来自其它地点。

| 来源 | 位置与处理 | 文件名 |
|---|---|---|
| [Mossy Rock](https://polyhaven.com/a/mossy_rock) | 楼后岩壁按三角面朝向展开，保留石棱和墙脚暗部 | rock |
| [Mossy Stone Wall](https://polyhaven.com/a/mossy_stone_wall) | 树荫坡左侧毛石墙，叠加原石块的明暗 | wall |
| [Bark Brown 01](https://polyhaven.com/a/bark_brown_01) | 行道树和树荫坡的树皮沿枝干长度取样 | bark |
| [Concrete Wall 003](https://polyhaven.com/a/concrete_wall_003) | 门廊梁板、浅色粉刷层和教学楼竖砖微表面 | lime |
| [Clay Roof Tiles](https://polyhaven.com/a/clay_roof_tiles) | 保留教学楼原有瓦垄与翘角，调整陶瓦色温和密度 | roof |
| [Island Tree 01](https://polyhaven.com/a/island_tree_01) | 取叶片颜色和透明遮罩，重排为四组枝簇与四片独叶，保留风动和树冠造型 | avenue |
| [Shrub 01](https://polyhaven.com/a/shrub_01) | 取单叶的明度、法线和粗糙度，按叶缘展开，保留红叶球和操场绿篱的顶点颜色 | leaf |

[原始文件清单](sources.json)记录 26 个输入文件的地址、长度和 MD5。编码前与官方清单逐一核对。19 张 KTX2 共 19,582,830 字节。贴图均带多级缩小图，网页按所选档位转码，已解码的层可供再次切换。

- 岩石、毛石墙、树皮和粉刷层各用 4096 像素色图。陶瓦色图为 2048 像素。五组材质各有 2048 像素 OpenGL 法线和 1024 像素 ORM 贴图。R 为环境遮蔽，G 为粗糙度，B 为零金属度。
- 行道树使用 2048 × 1024 透明图集。灌木的三张单叶图各为 512 × 1024。颜色按 sRGB 读取，法线和粗糙度按线性数据读取。
- 网页使用 Three.js 0.160.1 随附的 [Basis Universal](https://github.com/BinomialLLC/basis_universal) 转码器。其 [Apache 2.0 许可证](BASIS-LICENSE.txt) 与 Three.js 许可证随网页内嵌。

## 构建和检查

在仓库根目录运行 `npm ci` 和 `npm run build` 即可将现有贴图打包到 `dist/index.html`。运行 `npm test` 核对每张贴图。安装 Chrome 后可运行 `npm run test:materials`，检查转码、画质切换、触屏设备默认档位及 Worker 不可用时的回退。
