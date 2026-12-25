import Foundation
import AVFoundation
import UIKit

/// Separate weather / Christmas albums; each pool keeps its active position.
final class StationPlaylist: NSObject, AVAudioPlayerDelegate {
    private struct Fade { let from:Int;let to:Int;let since:Double }
    private final class Pool {
        let name:String;let indices:[Int];var bag:[Int]=[];var slot:Int?;var planned:Int?;var fade:Fade?;var switches=0
        init(_ name:String,_ indices:[Int]){self.name=name;self.indices=indices}
    }
    private var tracks:[JSON]=[]
    private var players:[AVAudioPlayer?]=[]
    private var pools:[String:Pool]=[:]
    private var mode="weather"
    private var modeFade:(from:Pool,to:Pool,fade:Fade)?
    private var timer:Timer?
    private var enabled=false,requested=false,suspended=false
    private var volume:Float=0.30
    private var failure=""
    private var lastPush=0.0
    var onState:((JSON)->Void)?
    private let preferences=UserDefaults.standard
    private let naturalSeconds=2.2,modeSeconds=0.85
    override init(){
        super.init()
        volume=Float(max(0,min(100,(preferences.object(forKey:"pixel.audio.volume") as? NSNumber)?.doubleValue ?? 30)))/100
        requested=preferences.bool(forKey:"pixel.audio.requested")
        if let url=Bundle.main.url(forResource:"sources-ios",withExtension:"json",subdirectory:"NativeAudio"),
           let bytes=try? Data(contentsOf:url),let list=try? JSONSerialization.jsonObject(with:bytes) as? [JSON]{
            tracks=list.filter{$0["iOSFile"] is String && $0["title"] is String}
        }
        if tracks.isEmpty{tracks=[["title":"CC0 Lofi 1","iOSFile":"lofi1.m4a","playbackGain":1],["title":"CC0 Lofi 2","iOSFile":"lofi2.m4a","playbackGain":1]]}
        players=Array(repeating:nil,count:tracks.count)
        for name in ["weather","christmas"]{pools[name]=Pool(name,tracks.indices.filter{(tracks[$0]["pool"] as? String ?? "weather")==name})}
        NotificationCenter.default.addObserver(self,selector:#selector(interruption(_:)),name:AVAudioSession.interruptionNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(routeChanged(_:)),name:AVAudioSession.routeChangeNotification,object:nil)
    }
    deinit{timer?.invalidate();NotificationCenter.default.removeObserver(self)}
    private func title(_ i:Int)->String{(tracks[i]["displayTitle"] as? String) ?? (tracks[i]["title"] as? String) ?? "公共领域音乐"}
    private func gain(_ i:Int)->Float{Float(max(0,min(1,(tracks[i]["playbackGain"] as? NSNumber)?.doubleValue ?? 1)))}
    private func pick(_ p:Pool,excluding:Int?=nil)->Int? {
        if p.indices.isEmpty{return nil};if p.indices.count==1{return p.indices[0]}
        if p.bag.isEmpty{p.bag=p.indices.shuffled()}
        if let j=p.bag.firstIndex(where:{$0 != excluding}){return p.bag.remove(at:j)}
        p.bag=[];return pick(p,excluding:excluding)
    }
    private func current(_ p:Pool)->Int?{if p.slot==nil{p.slot=p.name=="christmas" ? (p.indices.first{(tracks[$0]["file"] as? String)=="christmas-jingle-bells.ogg"} ?? pick(p)) : pick(p);p.planned=pick(p,excluding:p.slot)};return p.slot}
    private func player(_ i:Int)->AVAudioPlayer?{
        if let p=players[i]{return p}
        guard let name=tracks[i]["iOSFile"] as? String,name.hasSuffix(".m4a"),!name.contains("/"),
              let url=Bundle.main.url(forResource:String(name.dropLast(4)),withExtension:"m4a",subdirectory:"NativeAudio"),
              let p=try? AVAudioPlayer(contentsOf:url) else{return nil}
        p.delegate=self;p.volume=0;p.prepareToPlay();players[i]=p;return p
    }
    private func persist(){preferences.set(Int((volume*100).rounded()),forKey:"pixel.audio.volume");preferences.set(requested,forKey:"pixel.audio.requested")}
    private func snapshot(_ p:Pool)->JSON{let i=p.slot,media=i.flatMap{players[$0]};return ["track":i.map{title($0)} ?? "","position":media?.currentTime ?? 0,"playing":media?.isPlaying ?? false,"count":p.indices.count]}
    func state()->JSON {
        let p=pools[mode]!,i=p.slot,media=i.flatMap{players[$0]}
        return ["enabled":enabled,"requested":requested,"active":media?.isPlaying ?? false,"playing":media?.isPlaying ?? false,
                "mode":mode,"volume":Int((volume*100).rounded()),"track":i.map{title($0)} ?? "","trackCount":p.indices.count,
                "weatherCount":pools["weather"]?.indices.count ?? 0,"christmasCount":pools["christmas"]?.indices.count ?? 0,
                "nextTrack":p.planned.map{title($0)} ?? "","position":media?.currentTime ?? 0,"duration":media?.duration ?? 0,
                "fading":p.fade != nil,"modeTransition":modeFade != nil,"switches":p.switches,
                "deckVolumes":p.indices.map{players[$0]?.volume ?? 0},
                "pools":["weather":snapshot(pools["weather"]!),"christmas":snapshot(pools["christmas"]!)],
                "context":(media?.isPlaying ?? false) ? "running":"suspended","message":failure]
    }
    func publish(){onState?(state())}
    private func activateSession()->Bool{
        do{try AVAudioSession.sharedInstance().setCategory(.ambient,mode:.default,options:[]);try AVAudioSession.sharedInstance().setActive(true);return true}
        catch{failure="音频服务暂不可用";return false}
    }
    private func startTimer(){timer?.invalidate();timer=Timer.scheduledTimer(timeInterval:0.1,target:self,selector:#selector(tick(_:)),userInfo:nil,repeats:true)}
    private func q(_ progress:Double)->Float{let n=Float(max(0,min(1,progress)));return n*n*(3-2*n)}
    private func mix(_ f:Fade,progress:Double){
        let t=q(progress);players[f.from]?.volume=volume*(1-t)*gain(f.from);players[f.to]?.volume=volume*t*gain(f.to)
    }
    private func settle(_ p:Pool){
        guard let f=p.fade else{return}
        players[f.from]?.pause();players[f.from]?.volume=0;p.slot=f.to;p.fade=nil
        players[f.to]?.volume=volume*gain(f.to);p.planned=pick(p,excluding:f.to)
    }
    private func finishMode(){
        guard let f=modeFade else{return};modeFade=nil
        players[f.fade.from]?.pause();players[f.fade.from]?.volume=0;players[f.fade.to]?.volume=volume*gain(f.fade.to)
    }
    func toggle(){
        if enabled{enabled=false;requested=false;pausePlayback(deactivate:true);persist();publish()}
        else{enabled=true;requested=true;failure="";persist();if !suspended{resume()}else{publish()}}
    }
    func setMode(_ next:String){
        guard next != mode,let target=pools[next],let previous=pools[mode] else{return}
        if modeFade != nil{finishMode()};if previous.fade != nil{settle(previous)}
        let old=previous.slot;mode=next;failure=""
        if !enabled || suspended {if let old=old{players[old]?.pause();players[old]?.volume=0};publish();return}
        guard let i=current(target),let new=player(i),activateSession() else{if let old=old{players[old]?.pause();players[old]?.volume=0};failure="当前专辑暂时无法播放";enabled=false;publish();return}
        if new.currentTime>=new.duration-0.1{new.currentTime=0};new.volume=old.flatMap{players[$0]}?.isPlaying==true ? 0:volume*gain(i)
        guard new.play() else{if let old=old{players[old]?.pause()};enabled=false;failure="音乐暂不可用";publish();return}
        if let old=old,players[old]?.isPlaying==true {modeFade=(previous,target,Fade(from:old,to:i,since:ProcessInfo.processInfo.systemUptime))}
        else{new.volume=volume*gain(i)}
        startTimer();publish()
    }
    func setMood(_ value:Int){}
    func next(){}
    func setVolume(_ percent:Int){
        volume=Float(max(0,min(100,percent)))/100;persist()
        let now=ProcessInfo.processInfo.systemUptime,p=pools[mode]!
        if let f=modeFade{mix(f.fade,progress:(now-f.fade.since)/modeSeconds)}
        else if let f=p.fade{mix(f,progress:(now-f.since)/naturalSeconds)}
        else if let i=p.slot{players[i]?.volume=volume*gain(i)}
        publish()
    }
    private func change(_ p:Pool){
        guard enabled,!suspended,p.name==mode,p.fade==nil,modeFade==nil,let i=p.slot else{return}
        if p.indices.count==1{if let active=player(i){active.currentTime=0;active.volume=volume*gain(i);active.play()};return}
        guard let next=p.planned ?? pick(p,excluding:i),next != i,let media=player(next) else{return}
        media.currentTime=0;media.volume=0
        guard media.play() else{failure="下一首暂不可用";p.planned=pick(p,excluding:i);publish();return}
        p.fade=Fade(from:i,to:next,since:ProcessInfo.processInfo.systemUptime);p.switches+=1;failure="";publish()
    }
    @objc private func tick(_ timer:Timer){
        guard enabled,!suspended,let p=pools[mode] else{return}
        let now=ProcessInfo.processInfo.systemUptime
        if let f=modeFade{let t=(now-f.fade.since)/modeSeconds;mix(f.fade,progress:t);if t>=1{finishMode();publish()}}
        else if let f=p.fade{let t=(now-f.since)/naturalSeconds;mix(f,progress:t);if t>=1{settle(p);publish()}}
        else if p.indices.count>1,let i=p.slot,let active=players[i],active.isPlaying,active.duration-active.currentTime<=2.8{change(p)}
        if now-lastPush>=1{lastPush=now;publish()}
    }
    func suspend(){suspended=true;pausePlayback(deactivate:true);publish()}
    private func pausePlayback(deactivate:Bool){
        timer?.invalidate();timer=nil;if modeFade != nil{finishMode()};pools.values.forEach{settle($0)}
        players.forEach{$0?.pause();$0?.volume=0}
        if deactivate{try? AVAudioSession.sharedInstance().setActive(false,options:[.notifyOthersOnDeactivation])}
    }
    func resume(){
        suspended=false;guard enabled,let p=pools[mode] else{publish();return}
        guard UIApplication.shared.applicationState == .active,let i=current(p),let media=player(i),activateSession() else{
            if UIApplication.shared.applicationState == .active{failure="音频暂无法恢复，请重新开启";enabled=false};publish();return
        }
        if media.currentTime>=media.duration-0.1{media.currentTime=0};media.volume=volume*gain(i)
        guard media.play() else{enabled=false;failure="录音暂无法播放";publish();return}
        failure="";startTimer();publish()
    }
    func audioPlayerDidFinishPlaying(_ player:AVAudioPlayer,successfully flag:Bool){
        guard enabled,!suspended,let p=pools[mode],p.fade==nil,modeFade==nil,let i=p.slot,let cur=players[i],cur===player else{return}
        if flag{change(p)}else{enabled=false;requested=true;pausePlayback(deactivate:true);failure="录音播放失败，请点继续";publish()}
    }
    @objc private func interruption(_ note:Notification){
        guard let n=note.userInfo?[AVAudioSessionInterruptionTypeKey] as? NSNumber,let type=AVAudioSession.InterruptionType(rawValue:n.uintValue) else{return}
        if type == .began{suspend()}
        else if let flags=note.userInfo?[AVAudioSessionInterruptionOptionKey] as? NSNumber,AVAudioSession.InterruptionOptions(rawValue:flags.uintValue).contains(.shouldResume),UIApplication.shared.applicationState == .active{resume()}
        else if type == .ended{enabled=false;requested=true;suspended=false;publish()}
    }
    @objc private func routeChanged(_ note:Notification){
        let raw=(note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? NSNumber)?.uintValue
        if raw==AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue,enabled{enabled=false;requested=true;suspended=false;pausePlayback(deactivate:true);persist();publish()}
    }
}
