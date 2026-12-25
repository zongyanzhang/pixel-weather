import UIKit
import WebKit
import CoreLocation

private final class WeakHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        target?.userContentController(userContentController, didReceive: message)
    }
}

final class StationController: UIViewController, WKNavigationDelegate, WKScriptMessageHandler, CLLocationManagerDelegate {
    private var web: WKWebView!
    private var store: WeatherStore!
    private var indexURL: URL!
    private let playlist = StationPlaylist()
    private let albumQueue = DispatchQueue(label:"pixel.weather.album",qos:.utility)
    private var locator: CLLocationManager?
    private var locationID: String?
    private var locating = false
    private var resolving = false
    private var deadline: DispatchWorkItem?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.13, green: 0.22, blue: 0.20, alpha: 1)
        guard let root = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true),
              FileManager.default.fileExists(atPath: root.appendingPathComponent("index.html").path) else {
            let label = UILabel()
            label.text = "应用资源缺失，请重新构建。"
            label.textColor = .white; label.textAlignment = .center
            label.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(label)
            NSLayoutConstraint.activate([label.centerXAnchor.constraint(equalTo: view.centerXAnchor), label.centerYAnchor.constraint(equalTo: view.centerYAnchor)])
            return
        }
        indexURL = root.appendingPathComponent("index.html")
        store = WeatherStore(webRoot: root)
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.preferences.javaScriptCanOpenWindowsAutomatically = false
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = .all
        config.userContentController.add(WeakHandler(self), name: "station")
        web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = view.backgroundColor
        web.scrollView.backgroundColor = view.backgroundColor
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.navigationDelegate = self
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            web.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor)
        ])
        playlist.onState = { [weak self] state in self?.deliver(["action":"audioState","value":state]) }
        NotificationCenter.default.addObserver(self, selector: #selector(willResign), name: UIApplication.willResignActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(enteredBackground), name: UIApplication.didEnterBackgroundNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(becameActive), name: UIApplication.didBecomeActiveNotification, object: nil)
        // Permission to read only the bundled UI folder, never Documents or other app files.
        web.loadFileURL(indexURL, allowingReadAccessTo: root)
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
        deadline?.cancel()
        locator?.stopUpdatingLocation()
        locator?.delegate = nil
    }

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, url.isFileURL,
              url.standardizedFileURL.path == indexURL.standardizedFileURL.path,
              navigationAction.targetFrame?.isMainFrame != false else {
            decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    private func deliver(_ payload: JSON) {
        guard JSONSerialization.isValidJSONObject(payload),
              let data = try? JSONSerialization.data(withJSONObject: payload),
              let encoded = String(data: data, encoding: .utf8),
              let literalData = try? JSONSerialization.data(withJSONObject: encoded, options: .fragmentsAllowed),
              let literal = String(data: literalData, encoding: .utf8) else { return }
        let escaped = literal.replacingOccurrences(of: "\u{2028}", with: "\\u2028").replacingOccurrences(of: "\u{2029}", with: "\\u2029")
        DispatchQueue.main.async { [weak self] in
            self?.web?.evaluateJavaScript("window.iosStationDeliver&&window.iosStationDeliver(\(escaped))", completionHandler: nil)
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "station", message.frameInfo.isMainFrame,
              let body = message.body as? JSON, let action = body["action"] as? String else { return }
        if action == "audio" {
            switch body["command"] as? String ?? "" {
            case "state": playlist.publish()
            case "toggle": playlist.toggle()
            case "next": playlist.next()
            case "volume": if let n = body["value"] as? NSNumber { playlist.setVolume(n.intValue) }
            case "mood": if let n = body["value"] as? NSNumber { playlist.setMood(n.intValue) }
            case "mode": if let n = body["value"] as? String { playlist.setMode(n) }
            case "pause": playlist.suspend()
            case "resume": playlist.resume()
            default: break
            }
            return
        }
        guard let id = body["id"] as? String, id.count <= 64 else { return }
        if action == "init" { deliver(["action":"init","id":id,"value":store.initial()]); return }
        let raw = body["payload"] as? String ?? "{}"
        if action == "query", let kind = body["kind"] as? String, kind == "postcard_load" || kind == "postcard_save" {
            if raw.utf8.count <= 9_000_000 {
                let worker = store!
                albumQueue.async { [weak self] in self?.deliver(["kind":kind,"id":id,"value":worker.album(kind:kind,raw:raw)]) }
            };return
        }
        if action == "query", let kind = body["kind"] as? String, (kind == "tree_load" || kind == "tree_save") {
            if raw.utf8.count <= 20_000 {let worker=store!;albumQueue.async{[weak self] in self?.deliver(["kind":kind,"id":id,"value":worker.tree(kind:kind,raw:raw)])}};return
        }
        if action == "query", (body["kind"] as? String) == "postcard_export" {
            if raw.utf8.count <= 1_500_000 { sharePostcard(id: id, raw: raw) }
            return
        }
        guard raw.utf8.count <= 5000 else { return }
        if action == "save" { deliver(["action":"save","id":id,"value":store.save(raw:raw)]); return }
        guard action == "query", let kind = body["kind"] as? String else { return }
        switch kind {
        case "weather":
            guard let data = raw.data(using: .utf8),
                  let json = try? JSONSerialization.jsonObject(with: data) as? JSON,
                  let city = StationCity(json: json) else { deliver(["kind":kind,"id":id,"value":["mode":"demo","reason":"无效地点"]]); return }
            store.forecast(city: city) { [weak self] value in self?.deliver(["kind":kind,"id":id,"value":value]) }
        case "places":
            store.search(raw: raw) { [weak self] result in
                switch result {
                case .success(let value): self?.deliver(["kind":kind,"id":id,"value":value])
                case .failure: self?.deliver(["kind":kind,"id":id,"error":"暂时无法连接城市搜索，可手动输入坐标。"])
                }
            }
        case "location": beginLocation(id: id)
        case "cancel_location": if locationID == id { finishLocation(value: nil, error: "定位已取消") }
        default: break
        }
    }

    // MARK: - User-initiated export through the native share sheet.
    private func sharePostcard(id: String, raw: String) {
        func reply(_ message: String) { deliver(["kind":"postcard_export","id":id,"value":["message":message]]) }
        let prefix = "data:image/png;base64,"
        guard let blob = raw.data(using: .utf8),
              let value = try? JSONSerialization.jsonObject(with: blob) as? JSON,
              let png = value["png"] as? String, png.hasPrefix(prefix),
              let binary = Data(base64Encoded: String(png.dropFirst(prefix.count))),
              binary.count <= 1_000_000, let image = UIImage(data: binary),
              image.cgImage?.width == 720, image.cgImage?.height == 855 else { reply("明信片暂无法分享"); return }
        let activity = UIActivityViewController(activityItems: [image], applicationActivities: nil)
        if let popover = activity.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        }
        activity.completionWithItemsHandler = { [weak self] _,completed,_,_ in
            self?.deliver(["kind":"postcard_export","id":id,"value":["message":completed ? "明信片已交给系统分享" : "分享已取消"]])
        }
        present(activity, animated: true)
    }

    // MARK: - Explicit foreground approximate location
    private func beginLocation(id: String) {
        if locationID != nil { finishLocation(value: nil, error: "前一次定位已取消") }
        guard UIApplication.shared.applicationState == .active else {
            deliver(["kind":"location","id":id,"error":"请在前台使用定位"]); return
        }
        locationID = id
        let service = CLLocationManager()
        service.desiredAccuracy = kCLLocationAccuracyKilometer
        service.allowsBackgroundLocationUpdates = false
        locator = service
        service.delegate = self
        switch service.authorizationStatus {
        case .notDetermined:
            // Only here, after the user presses the location button. Reduced accuracy is default in Info.plist.
            service.requestWhenInUseAuthorization()
        case .authorizedWhenInUse, .authorizedAlways: requestPoint()
        case .denied, .restricted: finishLocation(value: nil, error: "定位未授权或受到限制，可搜索城市或输入坐标。")
        @unknown default: finishLocation(value: nil, error: "系统定位不可用")
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        guard locator === manager, locationID != nil, !resolving else { return }
        switch manager.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways: requestPoint()
        case .denied, .restricted: finishLocation(value: nil, error: "未授权定位，可手动搜索城市或输入坐标。")
        case .notDetermined: break
        @unknown default: finishLocation(value: nil, error: "系统定位不可用")
        }
    }

    private func requestPoint() {
        guard locationID != nil, !locating, !resolving, let manager = locator else { return }
        locating = true
        let timeout = DispatchWorkItem { [weak self] in self?.finishLocation(value: nil, error: "定位超时，请手动选择城市或坐标。") }
        deadline = timeout
        DispatchQueue.main.asyncAfter(deadline: .now()+18, execute: timeout)
        manager.requestLocation()
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard locator === manager, let token = locationID, locating,
              let loc = locations.last else { return }
        guard loc.horizontalAccuracy >= 0, abs(loc.timestamp.timeIntervalSinceNow) < 180 else {
            finishLocation(value: nil, error: "无法取得有效的当前约略位置，请手动选择。"); return
        }
        // Do not log, persist or pass the precise value to another component.
        let y = (loc.coordinate.latitude*100).rounded()/100
        let x = (loc.coordinate.longitude*100).rounded()/100
        guard y.isFinite, x.isFinite, abs(y)<=90, abs(x)<=180 else {
            finishLocation(value:nil,error:"定位坐标无效，请手动选择。"); return
        }
        deadline?.cancel(); deadline = nil
        manager.stopUpdatingLocation(); locating = false; resolving = true
        let worker = store!
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            let candidate = worker.nearby(latitude: y, longitude: x)
            DispatchQueue.main.async {
                guard let self = self, self.locationID == token else { return }
                self.finishLocation(value: candidate, error: nil)
            }
        }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        guard locator === manager, locationID != nil, !resolving else { return }
        finishLocation(value: nil, error: "系统暂不能提供约略位置，可继续手动选城市。")
    }

    private func finishLocation(value: JSON?, error: String?) {
        guard let token = locationID else { return }
        locationID = nil; locating = false; resolving = false
        deadline?.cancel(); deadline = nil
        locator?.stopUpdatingLocation(); locator?.delegate = nil; locator = nil
        var response: JSON = ["kind":"location","id":token]
        if let value = value { response["value"] = value }
        else { response["error"] = error ?? "定位未完成" }
        deliver(response)
    }

    @objc private func willResign() {
        playlist.suspend()
        web?.evaluateJavaScript("window.weatherPlayback&&weatherPlayback.pause()", completionHandler: nil)
    }

    @objc private func enteredBackground() {
        if locationID != nil { finishLocation(value: nil, error: "离开应用后已取消定位。") }
        willResign()
    }

    @objc private func becameActive() {
        playlist.resume()
        web?.evaluateJavaScript("window.weatherPlayback&&weatherPlayback.resume()", completionHandler: nil)
    }
}
