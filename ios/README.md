# 像素天气 2.7 · iPhone / iPad 原生 Xcode 工程

**这是可交接的 Xcode 源码工程，不是 IPA。** 当前制作电脑是 Windows，没有 macOS、Xcode、Apple Developer 签名团队或授权配置描述文件。因此没有执行 Apple SDK 编译、iOS 模拟器或真机安装，也没有生成伪装成 IPA 的文件。

## 在 Mac 上打开并运行

本目录已包含工程和完整资源。解压 iOS 源码 ZIP 后：

1. 使用支持 iOS 15.0 或更新部署版本的 Mac/Xcode（建议 Xcode 15 或更新的可用版本），双击 `PixelWeather.xcodeproj`。
2. 选择共享 scheme **PixelWeather**。选 iPhone 模拟器，点击 Run，先完成真正的 iOS 编译与运行验证；最低部署目标 iOS 15.0，支持 iPhone / iPad 和横竖屏安全区。
3. 真机测试：在 Xcode 的 Settings → Accounts 登录你本人的 Apple Account；项目 Target → Signing & Capabilities → Automatically manage signing，选择自己的 Team。默认 Bundle ID 为 `com.pixelweather.fieldstation.ios`，如被占用则改为自己团队可使用的唯一 ID。通过 USB/受信连接选中自己的 iPhone，按系统提示启用 Developer Mode（如系统要求），点击 Run。
4. 需要真正可安装的 IPA：选中实际设备或 Any iOS Device，Product → Archive，完成编译、签名，然后在 Xcode Organizer → Distribute App 选择与你的 Apple 签名资格及目标设备匹配的 Debugging/Development 或 Release Testing/Ad Hoc 方式导出。为他人或长期发布需按 Apple 开发者计划、设备注册和 provisioning profile 要求办理；TestFlight 或 App Store 是另两种官方发行渠道。免费个人团队可能仅能直接开发运行/有限时临时签名，不能承诺导出任意设备均可安装的 IPA。

Apple 官方指南：[运行和签名](https://developer.apple.com/documentation/xcode/distributing-apps-to-your-development-devices) · [归档、签名和分发](https://developer.apple.com/documentation/xcode/distributing-your-app-for-beta-testing-and-releases/)。本项目不包含任何个人签名证书、密码、配置描述文件、开发者 Team ID 或私钥。无需未知签名平台，不修改系统安全策略。

### 本地模拟器构建命令（不能输出可安装 IPA）

在 Mac 的此目录内执行：

```sh
xcodebuild -project PixelWeather.xcodeproj -scheme PixelWeather -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath ./DerivedData \
  CODE_SIGNING_ALLOWED=NO build
```

此命令仅用于检查模拟器构建，不是设备分发签名。真机归档与导出请先在 Xcode 界面选择授权 Team；在真实 Apple SDK 上编译及真机测试通过后再交付签名 IPA。

## 工程结构

- `PixelWeather/AppDelegate.swift`、`StationController.swift`：UIKit 与 WKWebView，安全区约束、只加载包内界面、不允许远程页面调入原生桥；带前后台生命周期。
- `WeatherStore.swift`：原生 HTTPS 请求 Open-Meteo API，完整预报校验、按地点缓存、全球搜索及脱机 GeoNames 近邻地点解析。明信片采用本机应用数据目录原子保存，不使用账户或对外存储。
- `Playlist.swift`：原生 AVAudioPlayer，天气三首 CC0 录音，圣诞另两首公共领域录音/乐谱新渲染的 AAC 离线版本；默认关闭、用户点击才播放、两播放池平滑切换、返回原曲续播、本机音量、后台停播。圣诞首次先播指定《铃儿响叮当》，曲末随机续播；换景和换天气不重启当前页音乐。
- `PixelWeather/Web`：从 Windows/Android v2.7 界面生成的 iOS 专用资源；地域适配的当地天气、九城地标、5 秒轮播、3 秒逐时时间轴均保留，另有独立 112 景圣诞风景盲盒、四种礼盒点按/滑动拆封、12件一棵的持久本地圣诞树收藏和三铃铛音效、当地时钟、时段预览标记、离线风景邮局，导出 PNG 通过原生系统分享。只替换 iOS 桥接和音频适配器，并添加少量 iOS 尺寸样式。
- `PixelWeather/NativeAudio`：原作者 CC0 录音的 iOS 本地 AAC 音轨、文件来源与 SHA-256。源音乐来自 [Holizna Radio 作者 CC0 发布](https://www.patreon.com/Holizna/posts/cc0-lo-fi-public-123291910)，版权说明见 Web/NOTICE.md 与 sources-ios.json。
- `Info.plist`：Bundle ID 待签名者确认；只请求前台位置，默认约略定位，系统权限由用户主动按「定位」触发。定位后立即舍入约 1 公里精度，GeoNames 近邻查询仅在手机本地完成；确认后才将约略坐标用于天气查询。不请求精确位置权限提升或后台定位。
- `PrivacyInfo.xcprivacy`：不追踪；声明仅为应用本身存取偏好使用 UserDefaults 的必要理由。正式分发前需在 Apple App Privacy/相关政策中审核第三方天气服务的约略位置处理及数据许可。
- `Assets.xcassets`、`LaunchScreen.storyboard`：原创图标、启动页。

在原主仓库运行 `python ios/prepare_assets.py` 更新共用资产。独立 ZIP 已含所有资产，不需要该命令才能打开工程。编译不依赖 CocoaPods、Swift Package 或第三方下载。可选 `ci/macos-build.yml.example` 只是本地构建示例，没有启用 CI、上传代码或配置任何远端。

## 交付前验证 / 真机验收

已在 Windows 验证：共享资源、GeoNames 数据、五首 AAC 解码、Xcode 项目引用、plist/XML、Swift 语法（若解析工具可用）、iOS JS 桥消息与桌面渲染模拟。**这些不是 Xcode 编译、真实 iOS 音频/位置权限或安装验证。**

还需在 Mac 进行 SDK 编译；在 iPhone 真机检查安全区、横竖屏、触摸时间轴、5 秒轮播、在线与离线天气、首次定位权限允许/拒绝、约略地点确认、音乐暂停/曲终随机续播/音量/静音键/前后台和耳机拔出；检查签名、设备是否已授权、再导出 IPA。记录要测试的当前公开天气与模拟位置，不必上传测试者实际位置。Android `像素天气.apk` 独立构建为同版本应用。
