# 网页版的天空与湿地面

这五组资源由 Poly Haven 发布，采用 [CC0](https://polyhaven.com/license)。它们为模型提供天空和表面纹理，场景中的山线、建筑和植被沿用校园模型。这里的天空没有用作学校天气记录。

| 网页文件 | 来源 | 作者 | 用法 |
| --- | --- | --- | --- |
| day.webp | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal、Jarod Guest | 晴日云层与太阳周围的高光 |
| dusk.webp | [Industrial Sunset 02 (Pure Sky)](https://polyhaven.com/a/industrial_sunset_02_puresky) | Sergej Majboroda、Jarod Guest | 日出和日落时的云层 |
| cloud.webp | [Overcast Soil (Pure Sky)](https://polyhaven.com/a/overcast_soil_puresky) | Sergej Majboroda、Jarod Guest | 随雨量变化的灰蓝云层 |
| night.webp | [Rogland Clear Night](https://polyhaven.com/a/rogland_clear_night) | Greg Zaal | 提取星空亮度，随校园时间旋转 |
| grain.webp | [Asphalt 01](https://polyhaven.com/a/asphalt_01) | Charlotte Baglioni、Dario Barresi | 雨膜下的微小起伏和反射扰动 |

## 原始文件与处理方式

仓库内的 WebP 随 `npm run build` 嵌入网页。游戏运行时无需下载外部素材。

- 四张 4096 × 2048 HDR 全景分别为[晴天](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/kloofendal_48d_partly_cloudy_puresky_4k.hdr)、[日落](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/industrial_sunset_02_puresky_4k.hdr)、[阴天](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/overcast_soil_puresky_4k.hdr)和[夜空](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/rogland_clear_night_4k.hdr)。网页天空使用经曝光映射的 4096 × 1024 上半球。太阳、月亮和雾由程序计算。室外环境反射仍取自已有的 park.hdr，亮度随时间、天气变化。
- 三张 2048 × 2048 JPG 是同一路面的 [OpenGL 法线](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/asphalt_01/asphalt_01_nor_gl_2k.jpg)、[高度](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/asphalt_01/asphalt_01_disp_2k.jpg)和[粗糙度](https://dl.polyhaven.org/file/ph-assets/Textures/jpg/2k/asphalt_01/asphalt_01_rough_2k.jpg)。红、绿通道保留法线的两个方向，蓝通道合并高度和粗糙度偏差。贴图只调节湿地面的凹凸感，保留校内花砖、跑道和球场的原有图案。
