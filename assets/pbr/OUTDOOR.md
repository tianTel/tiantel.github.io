# 《那年夏天》网页户外材质

这个目录包含两批共 35 张 KTX2 贴图和一张 HDR 全景。所有贴图和环境光在构建时内嵌进 `dist/index.html`，正常游玩无需解压。树形来自校园工程的建模，车架、轮圈和草叶几何由网页代码生成。

## 第二批素材

来源为 [Poly Haven 的 CC0 素材](https://polyhaven.com/license)。[原始文件清单](outdoor.json)记录 24 个输入的下载地址、文件长度和 MD5。[第一批材质](SOURCES.md)包含建筑、树皮、灌木及岩石。

| 素材 | 包内名称 | 场景中的用法 |
|---|---|---|
| [Grass Ground](https://polyhaven.com/a/grass_ground) | turf | 夏季草皮，保留干草和裸露斑块。色图长边 4096，法线 2048 |
| [Grass Bermuda 01](https://polyhaven.com/a/grass_bermuda_01) | tufts | 提取四组草丛和透明遮罩，重排为 2048 × 512 图集，搭配立体草叶 |
| [Rubberized Track](https://polyhaven.com/a/rubberized_track) | track | 塑胶跑道，沿用原有分道线、道次和落叶，色图 1024，法线 2048 |
| [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) | alloy | 金属和车架烤漆共用基础纹理，车架另有清漆层。裁去接缝与铆钉后镜像平铺，色图与法线各 1024 |
| [Brown Leather](https://polyhaven.com/a/brown_leather) | hide | 单车坐垫和把套。用灰度纹理保留每辆车的颜色，色图与法线各 2048 |
| [Rubber Tiles](https://polyhaven.com/a/rubber_tiles) | rubber | 取无接缝的小块橡胶纹理，用于外胎与脚踏等部件。色图与法线各 1024 |
| [J&E Gray Park](https://polyhaven.com/a/je_gray_park) | park.hdr | 公园实拍环境光。只用于间接照明和反射，画面仍显示校园原来的天空与山林 |

## 文件格式

- 无后缀色图按 sRGB 读取。`-n` 是切线空间 OpenGL 法线。`-orm` 是 1024 像素的线性数据贴图，红、绿、蓝通道依次为环境遮蔽、粗糙度、金属度。铝合金使用金属度通道，车漆使用自身的金属度和清漆参数。草丛透明度在 `tufts` 的 Alpha 通道。
- KTX2 文件包含 ETC1S 数据和各级缩小图，需要 Basis Universal 转码。项目按设备选用 BC 或 ETC2 系列格式。HDR 全景在应用中按太阳方向调整，限制强光点，保留天空色。光照是 WebGL 实时阴影与环境光的组合。
