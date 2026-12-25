# 第三方资料与版权说明 · Pixel Weather 2.7

## 内置背景音乐（录音与作品）

以下为音乐人 **Holizna Radio / HoliznaCC0** 自己公开发布的 CC0 Lo-Fi 录音。作者在公开发布帖中将这批音乐明确献给公共领域（Creative Commons Zero）。关联的作者频道和作者 Bandcamp 也明确说明其录制的音乐档案以 CC0 发布。已选择其通过公开附件直接提供、正常下载可取得的两首 WAV，未使用 FMA 登录限制后的下载、流媒体提取、受保护翻唱、第三方专有音乐或程序合成替代。公开曲目/帖子说明未列出第三方受保护采样或翻唱。

- 作者发布页：[CC0 Lo-Fi - Public Domain Lofi Songs，2025-06-28](https://www.patreon.com/Holizna/posts/cc0-lo-fi-public-123291910)
- 权利声明：[CC0 1.0 Universal Public Domain Dedication](https://creativecommons.org/publicdomain/zero/1.0/)
- 作者音乐档案说明：[HoliznaCC0 官方 Bandcamp](https://holiznacc0.bandcamp.com/)

| 录音原名 | 权利人/作者 | 原始公开附件 | APK 内文件 |
| --- | --- | --- | --- |
| CC0 Lofi 1 (`cc0 Lofi 1.wav`) | Holizna Radio / HoliznaCC0 | [原始 WAV](https://www.patreon.com/file?h=123291910&m=428922232) | `music/lofi1.ogg` |
| CC0 Lofi 2 (`cc0 Lofi 2.wav`) | Holizna Radio / HoliznaCC0 | [原始 WAV](https://www.patreon.com/file?h=123291910&m=428922233) | `music/lofi2.ogg` |

另加入由钢琴家 **Kimiko Ishizaka** 演奏的巴赫《平均律钢琴曲集》第一卷 C 大调前奏曲 BWV 846。巴赫原作（18 世纪）属于公共领域，此特定录音也由演奏者以 CC0 1.0 献赠。确切录音：[Wikimedia Commons 文件、演奏者和 CC0 明示](https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_01_Prelude_No._1_in_C_major,_BWV_846.ogg)；[演奏者发布专辑](https://kimikoishizaka.bandcamp.com/album/bach-well-tempered-clavier-book-1)。文件为 `music/piano-prelude.ogg`，仅恒定响度增益和转码/去冗余元信息。其余候选录音公开原件下载限流，未绕过、未加入。

天气专辑三首上述公共领域录音随包提供。独立圣诞专辑：

- **铃儿响叮当（Jingle Bells）**：James Pierpont 原作，Henry S. Sawyer 1911 年编配、1918 年《Songs of Service》第139首公版旧谱：[实际查读的出版乐谱](https://hymnary.org/hymn/SoS1918/139)。依据该明确公版版次读谱而制作的器乐渲染，使用钢琴、钟琴及轻雪橇铃音色，不是原版或现代商业录音，也不复制现代改编。文件 `music/christmas-jingle-bells.ogg`，首次开启圣诞音乐时优先播放。
- **平安夜（Silent Night, Holy Night）**：Franz Xaver Gruber 1818 原作；Felix Arndt 1914 年录制、1915 年发行的 Victor 17842-B 钢片琴历史录音。来源 [美国国会图书馆 National Jukebox](https://www.loc.gov/item/jukebox-11978/)、[史密森尼发行实物](https://americanhistory.si.edu/collections/object/nmah_672203)。原作/指定历史录音已进入公共领域（美国早期录音已过保护期），保留早期录音的质感。文件 `music/christmas-silent-night.ogg`。两曲的原始文件、版次、来源图、权利及转换后 SHA-256 详见 `music/sources.json`。

音乐以各自播放池独立随机续播，页面转换平滑淡入淡出、恢复原进度；背景音乐与点击礼物/单次铃音分开。未使用现代受保护圣诞歌曲、现代编配或商业录音，也未绕过下载登录/限制。CC0 公共领域献赠不代表作者为本项目背书。

## 地名资料

`geo/places.tsv` 为 GeoNames 官方公开地名库的筛选、近邻索引与部分中文化结果。数据包括 cities500、admin1CodesASCII、admin2Codes、countryInfo，仅保存公共地名参考点，绝无用户位置记录。来源：[GeoNames 官方下载与字段说明](https://download.geonames.org/export/dump/readme.txt)；[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。GeoNames 不提供精确行政边界判定。

天气与在线搜索使用 Open-Meteo 与 GeoNames（[天气文档](https://open-meteo.com/en/docs)、[地名搜索文档](https://open-meteo.com/en/docs/geocoding-api)），相关数据、服务政策与署名要求见官方条款。

## 像素艺术

所有地标、景观为本项目原创手写 Canvas 几何像素绘制，仅参考公开建筑外形与地理资料，不嵌入网络照片、其他作品贴图或受保护音乐。112景开发者资料见 `v2.6-开发景观清单.md`、`v2.7-扩展景观清单.md` 和 README。在圣诞礼盒中使用短暂过滤噪声模拟纸、丝带及轻触声，三枚铃铛分别使用单次非谐波音效（非乐曲，不含外部录音或音乐采样），独立开关。轻量 `place-index.js` 由同一 GeoNames CC BY 4.0 数据快照生成，不包含用户位置。