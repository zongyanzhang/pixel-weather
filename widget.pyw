"""Native Qt window; all network I/O stays on background daemon threads."""
import json
import base64
import struct
import os
import sys
import threading
import time
from pathlib import Path
from PyQt5.QtCore import QObject, QUrl, Qt, QTimer, QEvent, QStandardPaths, pyqtSlot, pyqtSignal
from PyQt5.QtWidgets import QApplication, QMainWindow, QFileDialog
from PyQt5.QtGui import QIcon
from PyQt5.QtWebEngineWidgets import QWebEnginePage, QWebEngineView, QWebEngineSettings, QWebEngineProfile
from PyQt5.QtWebChannel import QWebChannel
from PyQt5.QtPositioning import QGeoPositionInfoSource
import weather_data as model

ROOT=Path(__file__).resolve().parent
dump=lambda value:json.dumps(value,ensure_ascii=False)
class Bridge(QObject):
    received=pyqtSignal(str)
    def __init__(self,home=None,offline=False):
        super().__init__()
        self.home=home or model.HOME
        self.offline=offline
        self.position_source=None
        self.position_token=None
        self.position_timer=QTimer(self);self.position_timer.setSingleShot(True)
        self.position_timer.timeout.connect(lambda:self.location_failed("无法取得 Windows 定位，请检查系统位置权限/位置服务，或手动选择城市。"))
    @pyqtSlot(result=str)
    def init(self): return dump(dict(presets=model.PRESETS,settings=model.settings(self.home)))
    @pyqtSlot(str,result=bool)
    def save(self,payload):
        try:
            s=json.loads(payload)
            model.write_json(self.home/"settings.json",dict(city=model.city(s["city"]),theme=s["theme"] if s["theme"] in model.THEMES else "lake"))
            return True
        except Exception: return False
    @pyqtSlot(str,str,str)
    def query(self,kind,token,payload):
        if kind in ("tree_load","tree_save"):
            result=dict(ok=False)
            try:
                file=self.home/"christmas-tree.json"
                items=(model.read_json(file) if file.exists() else []) if kind=="tree_load" else json.loads(payload)
                import re
                if len(payload)>20000 or not isinstance(items,list) or len(items)>112 or any(not isinstance(x,dict) or not isinstance(x.get('id'),str) or not re.fullmatch('[a-z0-9-]{1,30}',x['id']) or not isinstance(x.get('count'),int) or not 1<=x['count']<=9999 for x in items):raise ValueError('tree')
                if kind=="tree_save":model.write_json(file,[dict(id=x['id'],count=x['count']) for x in items])
                result=dict(ok=True,items=items)
            except Exception:pass
            self.received.emit(dump(dict(kind=kind,id=token,value=result)));return
        if kind in ("postcard_load","postcard_save"):
            result=dict(ok=False)
            try:
                file=self.home/"postcards.json"
                if kind=="postcard_load":
                    cards=model.read_json(file) if file.exists() else []
                    if not isinstance(cards,list) or len(cards)>40:raise ValueError("album")
                    result=dict(ok=True,cards=cards)
                else:
                    if len(payload)>9000000:raise ValueError("album full")
                    cards=json.loads(payload)
                    if not isinstance(cards,list) or len(cards)>40:raise ValueError("album")
                    model.write_json(file,cards);result=dict(ok=True)
            except Exception:pass
            self.received.emit(dump(dict(kind=kind,id=token,value=result)));return
        if kind=="postcard_export":
            self.export_postcard(token,payload); return
        if kind=="location":
            self.locate(token); return
        if kind=="cancel_location":
            if self.position_token==token:self.location_failed("已取消定位")
            return
        if kind not in ("weather","places"): return
        def offline(*args): raise OSError("offline")
        def run():
            try:
                fetch=offline if self.offline else model.request_json
                value=model.forecast(json.loads(payload),self.home,fetch) if kind=="weather" else model.search(json.loads(payload),fetch)
                data=dict(kind=kind,id=token,value=value)
            except Exception: data=dict(kind=kind,id=token,error="暂时无法连接城市搜索")
            try: self.received.emit(dump(data))
            except RuntimeError: pass
        threading.Thread(target=run,daemon=True).start()
    def export_postcard(self,token,payload):
        message="明信片导出已取消"
        try:
            if len(payload)>1500000:raise ValueError("image too large")
            value=json.loads(payload);prefix="data:image/png;base64,"
            src=value["png"]
            if not isinstance(src,str) or not src.startswith(prefix):raise ValueError("invalid image")
            data=base64.b64decode(src[len(prefix):],validate=True)
            if len(data)<32 or len(data)>1000000 or data[:8]!=b"\x89PNG\r\n\x1a\n" or struct.unpack(">II",data[16:24])!=(720,855):raise ValueError("invalid PNG")
            folder=QStandardPaths.writableLocation(QStandardPaths.DownloadLocation) or str(Path.home())
            default=str(Path(folder)/"像素天气-明信片.png")
            dest,_=QFileDialog.getSaveFileName(QApplication.activeWindow(),"保存像素天气明信片",default,"PNG 图片 (*.png)")
            if dest:
                path=Path(dest)
                if path.suffix.lower()!=".png":path=path.with_suffix(".png")
                path.write_bytes(data);message="明信片已保存"
        except Exception:
            message="明信片暂无法导出"
        self.received.emit(dump(dict(kind="postcard_export",id=token,value=dict(message=message))))
    def locate(self,token):
        if self.position_token:
            self.location_failed("定位已取消")
        self.position_token=token
        if self.offline:
            self.location_failed("离线模式下不获取设备位置，请手动选择城市。");return
        try:
            self.position_source=QGeoPositionInfoSource.createDefaultSource(self)
            if not self.position_source: raise RuntimeError("Windows locator unavailable")
            self.position_source.setPreferredPositioningMethods(QGeoPositionInfoSource.AllPositioningMethods)
            self.position_source.positionUpdated.connect(self.location_ok)
            self.position_source.updateTimeout.connect(lambda:self.location_failed("定位超时，请启用 Windows 位置服务或手动选择城市。"))
            self.position_source.error.connect(lambda *args:self.location_failed("Windows 未提供位置，请检查位置权限，或手动选择城市。"))
            self.position_timer.start(18000)
            self.position_source.requestUpdate(15000)
        except Exception:
            self.location_failed("当前 Windows 无法使用定位，请手动选择城市。")
    def location_ok(self,info):
        if not self.position_token:return
        p=info.coordinate()
        if not p.isValid(): self.location_failed("收到无效位置");return
        lat=round(p.latitude(),2);lon=round(p.longitude(),2)
        self.finish_location(dict(value=model.nearby_location(lat,lon)))
    def finish_location(self,result):
        token=self.position_token
        if not token:return
        self.position_token=None
        self.position_timer.stop()
        if self.position_source:
            try:self.position_source.stopUpdates();self.position_source.deleteLater()
            except RuntimeError:pass
            self.position_source=None
        self.received.emit(dump(dict(kind="location",id=token,**result)))
    def location_failed(self,msg):self.finish_location(dict(error=msg))

class Page(QWebEnginePage):
    def acceptNavigationRequest(self,url,nav,main):
        if main and (not url.isLocalFile() or Path(url.toLocalFile()).resolve()!=ROOT/"index.html"): return False
        return super().acceptNavigationRequest(url,nav,main)

class Window(QMainWindow):
    def __init__(self,home=None,offline=False):
        super().__init__()
        self.setWindowTitle("像素天气 · 微气象观测站")
        self.setWindowIcon(QIcon(str(ROOT/"station.svg")))
        self.view=QWebEngineView(self)
        self.preview_profile=QWebEngineProfile(QApplication.instance()) if home else None
        self.page=Page(self.preview_profile,self.view) if self.preview_profile else Page(self.view)
        self.view.setPage(self.page)
        self.view.setContextMenuPolicy(Qt.NoContextMenu)
        self.view.settings().setAttribute(QWebEngineSettings.LocalContentCanAccessRemoteUrls,False)
        self.setCentralWidget(self.view)
        self.channel=QWebChannel(self.page); self.bridge=Bridge(home,offline)
        self.channel.registerObject("station",self.bridge); self.page.setWebChannel(self.channel)
        self.setMinimumSize(340,400)
        screen=QApplication.primaryScreen().availableGeometry()
        self.resize(min(428,screen.width()),min(835,max(420,screen.height()-75)))
        self.view.load(QUrl.fromLocalFile(str(ROOT/"index.html")))
    def changeEvent(self,event):
        super().changeEvent(event)
        if event.type()==QEvent.WindowStateChange:
            action="pause" if self.isMinimized() else "resume"
            self.page.runJavaScript("window.weatherPlayback&&weatherPlayback."+action+"();window.weatherAudio&&weatherAudio."+action+"()")
def main():
    app=QApplication(sys.argv[:1]); app.setApplicationName("像素天气")
    window=Window(offline="--offline" in sys.argv)
    window.show()
    return app.exec_()
if __name__=="__main__": sys.exit(main())
