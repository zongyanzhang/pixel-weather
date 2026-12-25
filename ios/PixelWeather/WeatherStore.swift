import Foundation

typealias JSON = [String: Any]

enum StationError: Error { case invalid, network }

struct StationCity {
    let name: String
    let latitude: Double
    let longitude: Double
    let region: String
    let location: Bool
    let nearby: Bool

    init?(json: JSON) {
        guard let rawName = json["name"] as? String,
              let lat = (json["lat"] as? NSNumber)?.doubleValue,
              let lon = (json["lon"] as? NSNumber)?.doubleValue,
              lat.isFinite, lon.isFinite, abs(lat) <= 90, abs(lon) <= 180 else { return nil }
        let trimmed = rawName.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return nil }
        location = (json["source"] as? String) == "location"
        nearby = location && ((json["nearby"] as? Bool) ?? false)
        name = String(trimmed.prefix(60))
        region = String((json["region"] as? String ?? "").prefix(100))
        let factor = location ? 100.0 : 1000.0
        latitude = (lat * factor).rounded() / factor
        longitude = (lon * factor).rounded() / factor
    }

    var json: JSON {
        var value: JSON = ["name": name, "lat": latitude, "lon": longitude, "region": region]
        if location { value["source"] = "location"; value["nearby"] = nearby }
        return value
    }
}

private final class NoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}

final class WeatherStore {
    private let defaults = UserDefaults.standard
    private let prefsKey = "pixel.station.settings.v1"
    private let albumLock = NSLock()
    private let webRoot: URL
    private let cacheRoot: URL
    private let rejectRedirects = NoRedirect()
    private lazy var session: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 8
        config.timeoutIntervalForResource = 12
        config.httpCookieStorage = nil
        config.urlCache = nil
        return URLSession(configuration: config, delegate: rejectRedirects, delegateQueue: nil)
    }()
    private let themes = Set(["lake", "coast", "city", "sky", "forest", "desert", "rural", "river", "landmark"])
    private let fields = ["temperature_2m", "weather_code", "wind_speed_10m"]
    private let dayFields = ["weather_code", "temperature_2m_max", "temperature_2m_min", "sunrise", "sunset"]
    private let presets: [JSON] = [
        ["name":"合肥","lat":31.82,"lon":117.23,"region":"中国"],["name":"宁德","lat":26.67,"lon":119.55,"region":"中国"],
        ["name":"武汉","lat":30.59,"lon":114.30,"region":"中国"],["name":"上海","lat":31.23,"lon":121.47,"region":"中国"],
        ["name":"北京","lat":39.90,"lon":116.41,"region":"中国"],["name":"深圳","lat":22.54,"lon":114.06,"region":"中国"],
        ["name":"杭州","lat":30.27,"lon":120.15,"region":"中国"],["name":"成都","lat":30.57,"lon":104.07,"region":"中国"],
        ["name":"南京","lat":32.06,"lon":118.80,"region":"中国"],["name":"广州","lat":23.13,"lon":113.26,"region":"中国"],
        ["name":"西安","lat":34.34,"lon":108.94,"region":"中国"],["name":"哈尔滨","lat":45.80,"lon":126.53,"region":"中国"],
        ["name":"東京 Tokyo","lat":35.68,"lon":139.69,"region":"日本"],["name":"新加坡 Singapore","lat":1.35,"lon":103.82,"region":"新加坡"],
        ["name":"London","lat":51.51,"lon":-0.13,"region":"英国"],["name":"Paris","lat":48.85,"lon":2.35,"region":"法国"],
        ["name":"New York","lat":40.71,"lon":-74.01,"region":"美国"],["name":"Sydney","lat":-33.87,"lon":151.21,"region":"澳大利亚"],["name":"敦煌","lat":40.14,"lon":94.66,"region":"中国"],["name":"桂林","lat":25.27,"lon":110.29,"region":"中国"],["name":"青岛","lat":36.07,"lon":120.38,"region":"中国"],["name":"Dubai","lat":25.20,"lon":55.27,"region":"阿联酋"]
    ]

    init(webRoot: URL) {
        self.webRoot = webRoot
        let base = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first ?? FileManager.default.temporaryDirectory
        cacheRoot = base.appendingPathComponent("PixelWeatherField", isDirectory: true)
    }

    func initial() -> JSON {
        var settings: JSON = ["city": presets[0], "theme": "lake"]
        if let data = defaults.data(forKey: prefsKey),
           let parsed = try? JSONSerialization.jsonObject(with: data) as? JSON,
           let cityRaw = parsed["city"] as? JSON,
           let city = StationCity(json: cityRaw) {
            let theme = parsed["theme"] as? String ?? "lake"
            settings = ["city": city.json, "theme": themes.contains(theme) ? theme : "lake"]
        }
        return ["presets": presets, "settings": settings]
    }

    func album(kind: String, raw: String) -> JSON {
        albumLock.lock();defer{albumLock.unlock()}
        guard let base=FileManager.default.urls(for:.applicationSupportDirectory,in:.userDomainMask).first else{return ["ok":false]}
        var folder=base.appendingPathComponent("PixelWeatherField",isDirectory:true)
        do {
            try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true,attributes:nil)
            var options=URLResourceValues();options.isExcludedFromBackup=true;try? folder.setResourceValues(options)
            let file=folder.appendingPathComponent("postcards.json")
            if kind=="postcard_load" {
                if !FileManager.default.fileExists(atPath:file.path){return ["ok":true,"cards":[] as [JSON]]}
                let data=try Data(contentsOf:file)
                guard data.count<=9_000_000,let cards=try JSONSerialization.jsonObject(with:data) as? [JSON],cards.count<=40 else{return ["ok":false]}
                return ["ok":true,"cards":cards]
            }
            guard let data=raw.data(using:.utf8),data.count<=9_000_000,let cards=try JSONSerialization.jsonObject(with:data) as? [JSON],cards.count<=40 else{return ["ok":false]}
            try JSONSerialization.data(withJSONObject:cards).write(to:file,options:.atomic)
            return ["ok":true]
        }catch{return ["ok":false]}
    }

    func tree(kind: String, raw: String) -> JSON {
        albumLock.lock();defer{albumLock.unlock()}
        guard let base=FileManager.default.urls(for:.applicationSupportDirectory,in:.userDomainMask).first else{return ["ok":false]}
        var folder=base.appendingPathComponent("PixelWeatherField",isDirectory:true)
        do {
            try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true,attributes:nil)
            var options=URLResourceValues();options.isExcludedFromBackup=true;try? folder.setResourceValues(options)
            let file=folder.appendingPathComponent("christmas-tree.json"), loading=kind=="tree_load"
            if loading && !FileManager.default.fileExists(atPath:file.path){return ["ok":true,"items":[] as [JSON]]}
            let data=loading ? try Data(contentsOf:file) : Data(raw.utf8)
            guard data.count<=20_000,let items=try JSONSerialization.jsonObject(with:data) as? [JSON],items.count<=112 else{return ["ok":false]}
            var clean:[JSON]=[]
            for item in items {guard let id=item["id"] as? String,id.range(of:"^[a-z0-9-]{1,30}$",options:.regularExpression) != nil,let count=item["count"] as? Int,count>=1,count<=9999 else{return ["ok":false]};clean.append(["id":id,"count":count])}
            if !loading{try JSONSerialization.data(withJSONObject:clean).write(to:file,options:.atomic)}
            return ["ok":true,"items":clean]
        }catch{return ["ok":false]}
    }

    func save(raw: String) -> Bool {
        guard let data = raw.data(using: .utf8),
              let value = try? JSONSerialization.jsonObject(with: data) as? JSON,
              let cityJSON = value["city"] as? JSON,
              let city = StationCity(json: cityJSON) else { return false }
        let theme = value["theme"] as? String ?? "lake"
        let clean: JSON = ["city": city.json, "theme": themes.contains(theme) ? theme : "lake"]
        guard let out = try? JSONSerialization.data(withJSONObject: clean) else { return false }
        defaults.set(out, forKey: prefsKey)
        return true
    }

    private func fetch(path: String, params: [String: String], retry: Int = 1,
                       completion: @escaping (Result<JSON, Error>) -> Void) {
        var url = URLComponents(string: path)
        url?.queryItems = params.sorted { $0.key < $1.key }.map { URLQueryItem(name: $0.key, value: $0.value) }
        guard let endpoint = url?.url, endpoint.scheme == "https",
              let host = endpoint.host,
              ["api.open-meteo.com", "geocoding-api.open-meteo.com"].contains(host) else {
            completion(.failure(StationError.invalid)); return
        }
        var request = URLRequest(url: endpoint)
        request.timeoutInterval = 8
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue("PixelWeatherField/2.3 iOS", forHTTPHeaderField: "User-Agent")
        session.dataTask(with: request) { [weak self] data, response, error in
            if error != nil && retry > 0, let self = self {
                self.fetch(path: path, params: params, retry: retry - 1, completion: completion); return
            }
            guard error == nil, (response as? HTTPURLResponse)?.statusCode == 200,
                  let data = data, data.count < 500_000,
                  let value = try? JSONSerialization.jsonObject(with: data) as? JSON else {
                completion(.failure(error ?? StationError.network)); return
            }
            completion(.success(value))
        }.resume()
    }

    private func validNumeric(_ value: Any?) -> Bool {
        guard let number = value as? NSNumber else { return false }
        return number.doubleValue.isFinite
    }

    private func valid(_ data: JSON) -> Bool {
        guard let daily = data["daily"] as? JSON, let hourly = data["hourly"] as? JSON,
              let current = data["current"] as? JSON, let days = daily["time"] as? [String],
              days.count == 7, Set(days).count == 7, days.allSatisfy({ $0.count == 10 }),
              let hours = hourly["time"] as? [String], (161...175).contains(hours.count),
              let now = current["time"] as? String, now.count >= 16,
              days.contains(String(now.prefix(10))) else { return false }
        for date in days {
            let count = hours.filter { $0.hasPrefix(date + "T") && $0.count >= 16 }.count
            if !(23...25).contains(count) { return false }
        }
        for field in fields {
            guard let values = hourly[field] as? [Any], values.count == hours.count,
                  values.allSatisfy({ validNumeric($0) }), validNumeric(current[field]) else { return false }
        }
        for field in dayFields {
            guard let values = daily[field] as? [Any], values.count == days.count else { return false }
            if field == "sunrise" || field == "sunset" {
                if !values.allSatisfy({ $0 is NSNull || (($0 as? String)?.count ?? 0) >= 16 }) { return false }
            } else if !values.allSatisfy({ validNumeric($0) }) { return false }
        }
        return true
    }

    private func cacheFile(_ city: StationCity) -> URL {
        cacheRoot.appendingPathComponent("weather-\(Int((city.latitude * 1000).rounded()))-\(Int((city.longitude * 1000).rounded())).json")
    }

    func forecast(city: StationCity, completion: @escaping (JSON) -> Void) {
        let params = ["latitude": String(city.latitude), "longitude": String(city.longitude), "timezone": "auto",
                      "current": fields.joined(separator: ","), "hourly": fields.joined(separator: ","),
                      "daily": dayFields.joined(separator: ","), "forecast_days": "7"]
        fetch(path: "https://api.open-meteo.com/v1/forecast", params: params) { [weak self] result in
            guard let self = self else { return }
            let file = self.cacheFile(city)
            if case .success(let data) = result, self.valid(data) {
                let payload: JSON = ["mode":"live", "saved":Int(Date().timeIntervalSince1970), "data":data]
                if let bytes = try? JSONSerialization.data(withJSONObject: payload) {
                    try? FileManager.default.createDirectory(at: self.cacheRoot, withIntermediateDirectories: true, attributes: nil)
                    try? bytes.write(to: file, options: .atomic)
                }
                completion(payload); return
            }
            if let bytes = try? Data(contentsOf: file),
               var saved = try? JSONSerialization.jsonObject(with: bytes) as? JSON,
               let data = saved["data"] as? JSON, self.valid(data), self.validNumeric(saved["saved"]) {
                saved["mode"] = "cache"; saved["reason"] = "未取得新预报，显示上次下载的数据"
                completion(saved); return
            }
            completion(["mode":"demo","reason":"未取得当前地点的天气，当前为模拟演示"])
        }
    }

    func search(raw: String, completion: @escaping (Result<[JSON], Error>) -> Void) {
        guard let data = raw.data(using: .utf8),
              let decoded = try? JSONSerialization.jsonObject(with: data, options: .fragmentsAllowed) as? String else {
            completion(.failure(StationError.invalid)); return
        }
        let query = String(decoded.trimmingCharacters(in: .whitespacesAndNewlines).prefix(80))
        if query.count < 2 { completion(.success([])); return }
        fetch(path: "https://geocoding-api.open-meteo.com/v1/search",
              params: ["name":query,"count":"12","language":"zh","format":"json"]) { result in
            switch result {
            case .failure(let error): completion(.failure(error))
            case .success(let raw):
                let hits = (raw["results"] as? [JSON]) ?? []
                let values: [JSON] = hits.compactMap { hit in
                    guard let name = hit["name"] as? String, let lat = hit["latitude"], let lon = hit["longitude"] else { return nil }
                    var set = Set<String>()
                    let parts = ["admin3","admin2","admin1","country"].compactMap { hit[$0] as? String }.filter { !$0.isEmpty && set.insert($0).inserted }
                    return StationCity(json: ["name":name,"lat":lat,"lon":lon,"region":parts.joined(separator: " · ")])?.json
                }
                completion(.success(values))
            }
        }
    }

    /// Called only on a coarse point from the explicit native locator.
    /// No internet request, logging, or original precise coordinate persistence.
    func nearby(latitude: Double, longitude: Double) -> JSON {
        let y = (latitude * 100).rounded() / 100, x = (longitude * 100).rounded() / 100
        let fallback: JSON = ["name":"约略位置","lat":y,"lon":x,"region":"附近城市未确认 · 可手动选择","source":"location","nearby":false]
        guard y.isFinite, x.isFinite, abs(y) <= 90, abs(x) <= 180,
              let content = try? String(contentsOf: webRoot.appendingPathComponent("geo/places.tsv"), encoding: .utf8) else { return fallback }
        let cosLat = max(0.01, cos(y * .pi / 180))
        var score = Double.infinity
        var bestName: String?
        var bestRegion = ""
        for row in content.split(whereSeparator: { $0 == "\n" || $0 == "\r\n" }) {
            let f = row.split(separator: "\t", omittingEmptySubsequences: false)
            guard f.count >= 6, let a = Double(f[0]), let b = Double(f[1]), let population = Double(f[4]) else { continue }
            let dy = (a-y)*111.2
            if abs(dy)>36 { continue }
            let delta = abs(b-x), dx = min(delta,360-delta)*111.2*cosLat
            let distance = hypot(dy,dx)
            if distance>32 { continue }
            let candidate = distance - min(3.2, log10(population+1)*0.42)
            if candidate < score { score = candidate; bestName = String(f[2]); bestRegion = String(f[3]) }
        }
        guard let name = bestName else { return fallback }
        return StationCity(json: ["name":name,"lat":y,"lon":x,"region":bestRegion,"source":"location","nearby":true])?.json ?? fallback
    }
}
