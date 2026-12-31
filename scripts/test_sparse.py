import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, ROOT

URL = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")
b = Browser(width=1440, height=960)
try:
    b.goto(URL, 2.2)
    b.click('[data-act="onboardStart"]'); time.sleep(0.6)
    print("after onboardStart is drill:", b.js("!!document.querySelector('.flash-card')"))
    b.press("esc"); time.sleep(0.3)
    if b.js("!!document.querySelector('[data-act=confirmYes]')"):
        b.click('[data-act="confirmYes"]'); time.sleep(0.5)
    print("back home view:", b.js("document.querySelector('.view-head h1')?.innerText.replace(/\\n/g,' ')"))
    b.click('[data-act="homeSet"][data-field="scope"][data-val="all"]'); time.sleep(0.25)
    b.click('[data-act="homeSet"][data-field="tier"][data-val="all"]'); time.sleep(0.25)
    b.click('[data-act="homeSet"][data-field="order"][data-val="alpha"]'); time.sleep(0.25)
    b.click('[data-act="homeSet"][data-field="mode"][data-val="flash"]'); time.sleep(0.25)
    b.click('[data-act="homeSet"][data-field="count"][data-val="100"]'); time.sleep(0.25)
    b.click('[data-act="start"]'); time.sleep(0.6)
    hit = None
    for i in range(120):
        w = b.js("document.querySelector('.word')?.textContent")
        b.press("space"); time.sleep(0.22)
        sup = b.js("Array.from(document.querySelectorAll('.support .sup-title')).map(x=>x.innerText.trim()).join(',')")
        if "例句" not in sup:
            hit = (i, w, sup)
            print("SPARSE at #%d: %s | support=[%s]" % (i, w, sup))
            print("   card height:", b.js("document.querySelector('.flash-card')?.getBoundingClientRect().height|0"), "| back visible:", b.js("window.innerHeight"))
            print("   support text:", b.js("document.querySelector('.support')?.innerText.replace(/\\n/g,' | ').slice(0,180)"))
            b.shot("65-sparse-card", full=True)
            break
        b.press("3"); time.sleep(0.26)
    if not hit:
        print("no sparse card in 120 alpha words")
    print("errors:", b.errors())
finally:
    b.close()
