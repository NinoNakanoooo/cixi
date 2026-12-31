import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, ROOT

URL = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")


def state(b):
    return json.loads(b.js("localStorage.getItem('cixi.v1') || '{}'"))


b = Browser(width=1440, height=960)
try:
    b.goto(URL, 2.2)
    b.click('[data-act="onboardStart"]'); time.sleep(0.5)
    b.press("esc"); time.sleep(0.4)
    print("A esc with 0 judgments -> home?", b.js("document.querySelector('.view-head h1')?.innerText.replace(/\\n/g,' ')"), "| modal:", b.js("!!document.querySelector('.modal')"))

    # choose 30 words, flash mode
    b.click('[data-act="homeSet"][data-field="count"][data-val="30"]'); time.sleep(0.3)
    print("B start btn:", b.js("document.querySelector('[data-act=\"start\"]')?.innerText.replace(/\\n/g,' ')"))
    b.click('[data-act="start"]'); time.sleep(0.6)
    print("C started:", b.js("document.querySelector('.drill-count')?.innerText"), b.js("document.querySelector('.word')?.textContent"))

    # answer loop
    seen = []
    steps = 0
    first_unknown = 0
    while steps < 120:
        if b.js("!!document.querySelector('.summary')"):
            break
        w = b.js("document.querySelector('.word')?.textContent")
        seen.append(w)
        b.press("space"); time.sleep(0.12)
        if first_unknown < 3:
            b.press("1"); first_unknown += 1
        else:
            b.press("3")
        time.sleep(0.12)
        steps += 1
    print("D loop steps:", steps, "| summary?", b.js("!!document.querySelector('.summary')"))
    print("  summary title:", b.js("document.querySelector('.summary h2')?.textContent"), "|", b.js("document.querySelector('.sum-sub')?.textContent"))
    print("  stats:", b.js("Array.from(document.querySelectorAll('.sum-stat')).map(x=>x.innerText.replace(/\\n/g,' ')).join(' | ')"))
    print("  weak chips:", b.js("Array.from(document.querySelectorAll('.weak-chip')).map(x=>x.textContent.trim()).join(', ')"))
    print("  repeated words count in seen:", len(seen), "unique:", len(set(seen)), "first 6:", seen[:6])
    print("  errors:", b.errors())
    b.shot("10-summary")
    st = state(b)
    print("  stored sessions:", len(st["progress"]["cet4"]["sessions"]), "| totals:", st["progress"]["cet4"]["totals"], "| statuses:", {k: v["s"] for k, v in st["progress"]["cet4"]["p"].items()})
    b.shot("11-summary-full", full=True)

    # retry weak
    b.click('[data-act="retryWeak"]'); time.sleep(0.6)
    print("E retry weak:", b.js("document.querySelector('.drill-title')?.innerText.replace(/\\n/g,' | ')"), "| count:", b.js("document.querySelector('.drill-count')?.innerText"), "| word:", b.js("document.querySelector('.word')?.textContent"))
    b.shot("12-retry-weak")
    steps = 0
    while steps < 30 and not b.js("!!document.querySelector('.summary')"):
        b.press("space"); time.sleep(0.12)
        b.press("3"); time.sleep(0.15)
        steps += 1
    print("F retry done steps:", steps, "| summary:", b.js("document.querySelector('.summary h2')?.textContent"), "|", b.js("document.querySelector('.sum-sub')?.textContent"), "| empty:", b.js("document.querySelector('.sum-empty')?.innerText"))
    b.shot("13-summary-perfect")
    print("  errors:", b.errors())
finally:
    b.close()
