"""Capture ONLY the narrow simulated mobile-size UI as a review picture.
This is a desktop Qt rendering with touchscreen CSS activated for illustration, not an Android-install screenshot."""
import sys
import tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from verify import app, make, js, clicks, QTest
def main():
    with tempfile.TemporaryDirectory() as tmp:
        w=make(Path(tmp),False)
        # Show a forecast at noon instead of changing the device clock.
        clicks(w,"document.querySelector('[data-theme=coast]').click()")
        clicks(w,"document.querySelector('#next').click()")
        clicks(w,"document.querySelector('#timeline').dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}))")
        for _ in range(12):js(w,"document.querySelector('#timeline').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))")
        # Apply the mobile pointer styles without mimicking hardware / OS permission UI.
        js(w,"(()=>{let s=document.createElement('style');for(let sheet of document.styleSheets)for(let r of sheet.cssRules)if(r.conditionText&&r.conditionText.includes('pointer:coarse'))for(let part of r.cssRules)s.textContent+=part.cssText;document.head.appendChild(s)})()")
        w.resize(390,910);QTest.qWait(350)
        assert js(w,"document.documentElement.scrollWidth<=window.innerWidth")
        w.view.grab().save(str(ROOT/"像素天气-v2-手机尺寸模拟.png"))
        clicks(w,"document.querySelector('#cityBtn').click()")
        assert js(w,"!document.querySelector('#veil').hidden"), "Location picker did not open"
        QTest.qWait(700)
        w.view.grab().save(str(ROOT/"像素天气-v2-全球地点预览.png"))
        print("Mobile-size preview only:",js(w,"document.querySelector('#status').dataset.mode"),flush=True)
        w.close()
if __name__=="__main__":main()
