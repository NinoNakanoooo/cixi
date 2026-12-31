import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, ROOT

URL = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")
b = Browser(width=1440, height=960)
try:
    b.goto(URL, 2.2)
    b.click('[data-act="onboardStart"]'); time.sleep(0.7)
    # 3 words: 不认识 / 模糊 / 认识
    for v in ["1", "2", "3"]:
        b.press("space"); time.sleep(0.3); b.press(v); time.sleep(0.35)
    b.press("esc"); time.sleep(0.3)
    b.click('[data-act="confirmYes"]'); time.sleep(0.6)
    b.shot("doc-home")

    # flash card back
    b.click('[data-act="start"]'); time.sleep(0.6)
    b.press("space"); time.sleep(0.45)
    b.shot("doc-drill")
    b.press("esc"); time.sleep(0.3)
    if b.js("!!document.querySelector('[data-act=confirmYes]')"):
        b.click('[data-act="confirmYes"]'); time.sleep(0.5)

    # quiz answered
    b.click('[data-act="homeSet"][data-field="mode"][data-val="quiz"]'); time.sleep(0.35)
    b.click('[data-act="start"]'); time.sleep(0.7)
    b.press("1"); time.sleep(0.55)
    b.shot("doc-quiz")
    b.press("esc"); time.sleep(0.3)
    if b.js("!!document.querySelector('[data-act=confirmYes]')"):
        b.click('[data-act="confirmYes"]'); time.sleep(0.5)

    # library + detail
    b.click('[data-act="homeSet"][data-field="mode"][data-val="flash"]'); time.sleep(0.3)
    b.click('[data-act="go"][data-view="library"]'); time.sleep(0.6)
    b.js("(() => { const i = document.querySelector('#libSearch'); i.value = 'access'; i.dispatchEvent(new Event('input', {bubbles:true})); })()")
    time.sleep(0.6)
    b.shot("doc-library")
    b.click('.word-row'); time.sleep(0.6)
    b.shot("doc-detail")
    b.js("document.querySelector('.detail-body').scrollTop = 330"); time.sleep(0.3)
    b.shot("doc-detail-2")
    b.click('.modal-close'); time.sleep(0.3)

    # stats
    b.click('[data-act="go"][data-view="stats"]'); time.sleep(0.6)
    b.shot("doc-stats")

    # dark home
    b.click('[data-act="go"][data-view="settings"]'); time.sleep(0.5)
    b.click('[data-act="setTheme"][data-val="dark"]'); time.sleep(0.5)
    b.click('[data-act="go"][data-view="home"]'); time.sleep(0.6)
    b.shot("doc-home-dark")
    print("errors desktop:", b.errors())

    # mobile (dpr 2, viewport shot)
    b.click('[data-act="go"][data-view="settings"]'); time.sleep(0.4)
    b.click('[data-act="setTheme"][data-val="light"]'); time.sleep(0.4)
    b.resize(390, 844, mobile=True, dpr=2)
    b.goto(URL, 1.8); time.sleep(0.5)
    b.shot("doc-mobile")
    b.click('[data-act="start"]'); time.sleep(0.7)
    b.press("space"); time.sleep(0.5)
    b.shot("doc-mobile-drill")
    print("errors mobile:", b.errors())
finally:
    b.close()
