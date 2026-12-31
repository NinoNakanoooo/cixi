import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, ROOT

URL = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")
b = Browser(width=1440, height=960)
try:
    b.goto(URL, 2.2)
    b.click('[data-act="onboardStart"]'); time.sleep(0.5)
    # mark 2 weak words quickly
    for v in ["1", "2", "3"]:
        b.press("space"); time.sleep(0.15); b.press(v); time.sleep(0.2)
    b.press("esc"); time.sleep(0.3)
    b.click('[data-act="confirmYes"]'); time.sleep(0.5)

    # notebook
    b.click('[data-act="go"][data-view="notebook"]'); time.sleep(0.5)
    print("N1:", b.js("document.querySelector('.nb-stat')?.innerText.replace(/\\n/g,' ')"), "| rows:", b.js("document.querySelectorAll('.word-list .word-row').length"), "| pills:", b.js("Array.from(document.querySelectorAll('.word-list .status-pill')).map(x=>x.innerText).join(',')"))
    b.shot("33-notebook")
    b.click('[data-act="startWeak"][data-mode="quiz"]'); time.sleep(0.6)
    print("N2 weak quiz:", b.js("document.querySelector('.drill-title')?.innerText.replace(/\\n/g,' | ')"), "|", b.js("document.querySelector('.drill-count')?.innerText"), "| word:", b.js("document.querySelector('.word')?.textContent"))
    b.shot("38-weak-quiz")
    # answer wrong deliberately (click option that's not correct by checking after)
    b.press("1"); time.sleep(0.4)
    ok = b.js("!!document.querySelector('.quiz-result.ok')")
    print("N3 first answer ok?", ok)
    if not ok:
        b.shot("39-quiz-wrong")
    b.press("esc"); time.sleep(0.3)
    if b.js("!!document.querySelector('.modal h3')"):
        b.click('[data-act="confirmYes"]'); time.sleep(0.5)
    print("N4 after exit view:", b.js("document.querySelector('.view-head h1')?.innerText"))

    # stats
    b.click('[data-act="go"][data-view="stats"]'); time.sleep(0.5)
    print("S1 donut:", b.js("document.querySelector('.donut-center')?.innerText.replace(/\\n/g,' ')"), "| legends:", b.js("Array.from(document.querySelectorAll('.legend-row')).map(x=>x.innerText.replace(/\\n/g,' ')).join(' | ')"))
    print("S2 kpis:", b.js("Array.from(document.querySelectorAll('.kpi')).map(x=>x.innerText.replace(/\\n/g,' ')).join(' || ')"))
    print("S3 heat cells:", b.js("document.querySelectorAll('.hm-cell').length"), "| sessions:", b.js("document.querySelectorAll('.session').length"), "| tiers:", b.js("Array.from(document.querySelectorAll('.tier-stat .ts-num')).map(x=>x.innerText.replace(/\\n/g,' ')).join(' / ')"))
    print("   errors:", b.errors())
    b.shot("34-stats", full=True)

    # settings
    b.click('[data-act="go"][data-view="settings"]'); time.sleep(0.5)
    print("T1 settings panels:", b.js("Array.from(document.querySelectorAll('.set-panel h2')).map(x=>x.innerText.trim()).join(', ')"))
    b.shot("35-settings", full=True)
    b.click('[data-act="setTheme"][data-val="dark"]'); time.sleep(0.5)
    print("T2 theme:", b.js("document.documentElement.getAttribute('data-theme')"))
    b.click('[data-act="go"][data-view="home"]'); time.sleep(0.5)
    b.shot("36-home-dark")
    b.click('[data-act="go"][data-view="stats"]'); time.sleep(0.5)
    b.shot("37-stats-dark", full=True)
    # reset confirm dialog (cancel)
    b.click('[data-act="go"][data-view="settings"]'); time.sleep(0.4)
    b.click('[data-act="resetData"][data-level="all"]'); time.sleep(0.4)
    print("T3 reset confirm:", b.js("document.querySelector('.modal h3')?.textContent"), "|", b.js("document.querySelector('.confirm-body')?.innerText.slice(0,60)"))
    b.shot("40-reset-confirm")
    b.click('[data-act="confirmNo"]'); time.sleep(0.3)
    print("T4 cancel reset keeps data:", b.js("JSON.parse(localStorage.getItem('cixi.v1')).progress.cet4.totals"))
    b.click('[data-act="setTheme"][data-val="light"]'); time.sleep(0.4)

    # ---------- mobile ----------
    b.resize(390, 844, mobile=True, dpr=1)
    b.goto(URL, 1.5)
    time.sleep(0.5)
    print("M1 mobile view:", b.js("document.querySelector('.view-head h1')?.innerText.replace(/\\n/g,' ')"), "| tabbar:", b.js("getComputedStyle(document.querySelector('#tabbar')).display"), "| topbar:", b.js("getComputedStyle(document.querySelector('#mobileTop')).display"))
    b.shot("50-mobile-home", full=True)
    b.click('[data-act="start"]'); time.sleep(0.6)
    print("M2 mobile drill:", b.js("document.querySelector('.word')?.textContent"), "| tabbar:", b.js("getComputedStyle(document.querySelector('#tabbar')).display"), "| topbar:", b.js("getComputedStyle(document.querySelector('#mobileTop')).display"))
    b.shot("51-mobile-drill-front")
    b.press("space"); time.sleep(0.4)
    b.shot("52-mobile-drill-back", full=True)
    b.press("1"); time.sleep(0.4)
    b.press("esc"); time.sleep(0.3)
    b.click('[data-act="confirmYes"]'); time.sleep(0.5)
    b.click('[data-act="go"][data-view="library"]'); time.sleep(0.5)
    b.shot("53-mobile-library")
    b.click('[data-act="go"][data-view="notebook"]'); time.sleep(0.4)
    b.shot("54-mobile-notebook")
    print("   errors:", b.errors())
finally:
    b.close()
