import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, ROOT

URL = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")
b = Browser(width=1440, height=960)
try:
    b.goto(URL, 2.2)
    b.click('[data-act="onboardStart"]'); time.sleep(0.6)
    w1 = b.js("document.querySelector('.word')?.textContent")
    b.press("space"); time.sleep(0.3); b.press("1"); time.sleep(0.35)   # mark word #1 as 不认识
    b.press("esc"); time.sleep(0.3)
    b.click('[data-act="confirmYes"]'); time.sleep(0.5)
    print("first weak word:", w1)
    print("scope desc (smart):", b.js("document.querySelectorAll('.field-desc')[1]?.innerText"))
    b.shot("66-home-scope-desc")
    # 再开一轮 smart：待攻克应排在最前
    b.click('[data-act="start"]'); time.sleep(0.6)
    w2 = b.js("document.querySelector('.word')?.textContent")
    print("next drill first card:", w2, "| weak-first ok:", w2 == w1)
    b.press("esc"); time.sleep(0.3)
    if b.js("!!document.querySelector('[data-act=confirmYes]')"):
        b.click('[data-act="confirmYes"]'); time.sleep(0.5)
    # 其它范围说明文案
    for v in ["all", "weak", "fresh"]:
        b.click('[data-act="homeSet"][data-field="scope"][data-val="%s"]' % v); time.sleep(0.3)
        print("scope desc (%s):" % v, b.js("document.querySelectorAll('.field-desc')[1]?.innerText"))
    b.click('[data-act="setLevel"][data-level="cet6"]'); time.sleep(0.4)
    b.click('[data-act="go"][data-view="home"]'); time.sleep(0.4)
    b.click('[data-act="homeSet"][data-field="scope"][data-val="new6"]'); time.sleep(0.3)
    print("scope desc (new6):", b.js("document.querySelectorAll('.field-desc')[1]?.innerText"))
    print("errors:", b.errors())
finally:
    b.close()
