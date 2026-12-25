# 像素天气 · Pixel Weather

**v1.0.0 · 首次发布** | Windows 桌面小组件、HTML 网页、Android

让真实天气变成一幅会动的像素风景。天气是主角，偶尔也可以在圣诞邮局拆开礼盒，探索世界。

## 下载与体验

在 [Releases](../../releases/latest) 获取首版文件：

- **Windows / HTML**：下载 `PixelWeather-Web-v1.0.0.zip`，完整解压，双击「启动网页版.cmd」。推荐 Python 3；没有 Python 可直接打开 `index.html` 预览，实时天气和定位可能受浏览器限制。请不要只取 HTML 文件，所有像素场景、音乐和地名资源均需保留。
- **Android**：下载 `PixelWeather-Android-v1.0.0.apk`（Android 8.0+）；这是一份开发审核签名包，已通过签名验证，未完成安卓真机安装测试。
- **iOS**：下载 `PixelWeather-iOS-Source-v1.0.0.zip`，在 Mac/Xcode 中打开项目、编译并进行 Apple 签名。不是可直接安装的 IPA。
- **演示**：`PixelWeather-Demo-v1.0.0.mp4`，约 30 秒的实际界面演示。

本次 GitHub 首版由经过完整本地测试的开发构建 2.7-review 导出，底层包版本号保留，便于现有 APK 平滑升级。

## 功能

- Open-Meteo 实时天气、七天预报、城市搜索与自愿授权的约略定位；离线时显示缓存/演示数据。
- 城市、乡村、森林、河边等地域适配像素风景，手动切换或每 5 秒自动切景，独立逐时播放。
- 112 幅原创世界及中国景观，昼夜变化；四种多步骤圣诞盲盒，重复收藏、每树 12 件，三枚铃铛点亮树顶星星。
- 两组独立且连续播放的背景音乐，天气三首 CC0、圣诞两首公版曲目；另有独立开盒音效。
- 明信片保存、收藏和偏好保存在本机，不需登录。

## 开发

- Python 3 + PyQt5 + PyQtWebEngine：`python widget.pyw`。
- Web：`python web/prepare_share.py` 生成静态网页目录，详见 [web/README.md](web/README.md)。
- Android：运行 `python mobile/setup_sdk.py`、`python mobile/build_apk.py`。签名密钥与密码不包含在源码中。
- iOS：参见 [ios/README.md](ios/README.md)，使用 Mac/Xcode 编译签名。
- 验收：原生 Windows 渲染、天气、模拟定位、112 景昼夜、礼盒/三铃、音乐和网页运行已经验证。Android 构建与签名验证完成；iOS 仅静态检查与模拟桥测试。

## 隐私与版权

默认不获取设备位置。获得授权后立即舍入坐标，用户确认才请求天气；收藏与偏好仅保存在本机。天气由 [Open-Meteo](https://open-meteo.com/) 提供，地名源自 GeoNames（CC BY 4.0）。原创景观不嵌入网络照片。音乐与地名的来源、授权和署名详见 [NOTICE.md](NOTICE.md) 与 `music/sources.json`。第三方材料按各自授权处理；本项目原创程序代码和文档采用 [MIT License](LICENSE)。第三方音乐、地名数据、外部服务及各自权利仍按其原有许可处理，详情见 NOTICE.md。