import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, ROOT

URL = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")
b = Browser(width=1440, height=960)
try:
    b.goto(URL, 2.2)
    b.click('[data-act="onboardStart"]'); time.sleep(0.5)

    # ---------- 1. switch to CET6 ----------
    b.click('[data-act="setLevel"][data-level="cet6"]'); time.sleep(0.5)
    print("C1 eyebrow:", b.js("document.querySelector('.eyebrow')?.innerText"))
    print("C2 stats:", b.js("Array.from(document.querySelectorAll('.stat .s-num')).map(x=>x.innerText.replace(/\\n|\\s+/g,' ')).join(' / ')"))
    print("C3 tiers:", b.js("Array.from(document.querySelectorAll('.tier-card')).map(x=>x.innerText.replace(/\\n/g,' | ')).join(' || ')"))
    print("C4 scopes:", b.js('Array.from(document.querySelectorAll("[data-field=scope]")).map(x=>x.innerText.replace(/\\n/g," ")).join(" / ")'))
    print("C5 store level:", b.js("JSON.parse(localStorage.getItem('cixi.v1')).level"))
    b.shot("60-cet6-home", full=True)

    # new6 scope
    b.click('[data-act="homeSet"][data-field="scope"][data-val="new6"]'); time.sleep(0.4)
    print("C6 new6 start-meta:", b.js('document.querySelector(".start-meta")?.innerText.replace(/\\n/g," ")'), "| btn:", b.js('document.querySelector("[data-act=start]")?.innerText.replace(/\\n/g," ")'))
    b.click('[data-act="start"]'); time.sleep(0.6)
    print("C7 drill:", b.js("document.querySelector('.drill-title')?.innerText.replace(/\\n/g,' | ')"), "| word:", b.js("document.querySelector('.word')?.textContent"), "| count:", b.js("document.querySelector('.drill-count')?.innerText"))
    b.shot("61-cet6-drill")
    b.press("space"); time.sleep(0.35)
    b.press("3"); time.sleep(0.4)
    b.press("esc"); time.sleep(0.3)
    b.click('[data-act="confirmYes"]'); time.sleep(0.5)
    print("C8 cet6 totals:", b.js("JSON.parse(localStorage.getItem('cixi.v1')).progress.cet6.totals"), "| cet4 totals:", b.js("JSON.parse(localStorage.getItem('cixi.v1')).progress.cet4.totals"))
    print("C9 cet6 stats after:", b.js("Array.from(document.querySelectorAll('.stat .s-num')).map(x=>x.innerText.replace(/\\n|\\s+/g,' ')).join(' / ')"))
    print("C10 cet6 session:", b.js("JSON.parse(localStorage.getItem('cixi.v1')).progress.cet6.sessions.length"), "| cet4 session:", b.js("JSON.parse(localStorage.getItem('cixi.v1')).progress.cet4.sessions.length"))
    print("   errors:", b.errors())

    # ---------- 2. library on cet6: detail modal rich word ----------
    b.click('[data-act="go"][data-view="library"]'); time.sleep(0.5)
    print("L1 lib eyebrow:", b.js("document.querySelector('.view-head .eyebrow')?.innerText"), "| count:", b.js("document.querySelector('.lib-count')?.innerText.replace(/\\n/g,' ')"))
    b.js("(() => { const i = document.querySelector('#libSearch'); i.value = 'access'; i.dispatchEvent(new Event('input', {bubbles:true})); })()")
    time.sleep(0.5)
    print("L2 search rows:", b.js("document.querySelectorAll('.word-list .word-row').length"), "| first:", b.js("document.querySelector('.word-row .w-main')?.innerText.replace(/\\n/g,' ')"))
    b.click('.word-row'); time.sleep(0.5)
    print("D1 modal word:", b.js("document.querySelector('.detail-word')?.textContent"), "| sections:", b.js("Array.from(document.querySelectorAll('.d-sec h4')).map(x=>x.innerText.trim()).join(',')"))
    print("D2 eng html:", b.js("document.querySelector('.d-eng')?.innerHTML"))
    print("D3 eng b style:", b.js("(() => { const el = document.querySelector('.d-eng b'); if(!el) return null; const c = getComputedStyle(el); return [c.fontFamily.slice(0,30), c.fontStyle, c.color, c.backgroundColor, c.fontSize, el.getBoundingClientRect().width|0].join(' | '); })()"))
    print("D4 wf chips:", b.js("Array.from(document.querySelectorAll('.wf-chip')).map(x=>x.innerText.replace(/\\n/g,' ')).join(' ; ')"))
    print("D5 exam blocks:", b.js("document.querySelectorAll('.exam-block').length"), "|", b.js("document.querySelector('.exam-block')?.innerText.replace(/\\n/g,' | ').slice(0,160)"))
    b.shot("62-detail-access")
    b.js("document.querySelector('.detail-body').scrollTop = 400"); time.sleep(0.25)
    b.shot("63-detail-access-2")
    # close
    b.click('.modal-close'); time.sleep(0.3)
    print("D6 modal closed:", b.js("document.querySelector('#modalRoot').innerHTML.length === 0"))

    # ---------- 3. export / import ----------
    b.click('[data-act="go"][data-view="settings"]'); time.sleep(0.5)
    b.click('[data-act="exportData"]'); time.sleep(0.6)
    print("E1 export toast:", b.js("document.querySelector('#toastRoot')?.innerText.replace(/\\n/g,' ')"))
    # craft backup and import
    backup = {
        "app": "cixi", "v": 1, "level": "cet4",
        "progress": {
            "cet4": {"p": {"0": {"s": 3, "n": 1, "r": 1, "f": 0, "w": 0, "t": 1700000000000},
                            "1": {"s": 1, "n": 1, "r": 0, "f": 0, "w": 1, "t": 1700000000000}},
                      "daily": {"2026-12-30": 5}, "sessions": [], "totals": {"r": 1, "f": 0, "w": 1}},
            "cet6": {"p": {}, "daily": {}, "sessions": [], "totals": {"r": 0, "f": 0, "w": 0}}
        }
    }
    js = "(function(){ const dt = new DataTransfer(); dt.items.add(new File([%s], 'bak.json', {type:'application/json'})); const inp = document.querySelector('#importFile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', {bubbles:true})); })()" % json.dumps(json.dumps(backup))
    b.js(js); time.sleep(0.6)
    print("E2 import confirm:", b.js("document.querySelector('.modal h3')?.textContent"), "|", b.js("document.querySelector('.confirm-body')?.innerText.slice(0,80)"))
    b.shot("64-import-confirm")
    b.click('[data-act="confirmYes"]'); time.sleep(0.6)
    print("E3 after import:", b.js("JSON.stringify(JSON.parse(localStorage.getItem('cixi.v1')).progress.cet4.totals)"), "| p keys:", b.js("Object.keys(JSON.parse(localStorage.getItem('cixi.v1')).progress.cet4.p).join(',')"), "| daily:", b.js("JSON.stringify(JSON.parse(localStorage.getItem('cixi.v1')).progress.cet4.daily)"), "| cet6 p:", b.js("Object.keys(JSON.parse(localStorage.getItem('cixi.v1')).progress.cet6.p).length"))
    print("E4 toast:", b.js("document.querySelector('#toastRoot')?.innerText.replace(/\\n/g,' ')"))
    # invalid file
    b.js("(function(){ const dt = new DataTransfer(); dt.items.add(new File(['not json at all'], 'bad.json', {type:'application/json'})); const inp = document.querySelector('#importFile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', {bubbles:true})); })()")
    time.sleep(0.5)
    print("E5 bad json toast:", b.js("document.querySelector('#toastRoot')?.innerText.replace(/\\n/g,' ')"), "| confirm shown:", b.js("!!document.querySelector('.modal h3')"))
    b.js("(function(){ const dt = new DataTransfer(); dt.items.add(new File(['{\"foo\":1}'], 'x.json', {type:'application/json'})); const inp = document.querySelector('#importFile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', {bubbles:true})); })()")
    time.sleep(0.5)
    print("E6 wrong shape toast:", b.js("document.querySelector('#toastRoot')?.innerText.replace(/\\n/g,' ')"), "| confirm shown:", b.js("!!document.querySelector('.modal h3')"))
    print("   errors:", b.errors())

    # ---------- 4. card back without sentences ----------
    b.click('[data-act="setLevel"][data-level="cet4"]'); time.sleep(0.4)
    b.click('[data-act="go"][data-view="home"]'); time.sleep(0.5)
    print("S0 back home:", b.js("document.querySelector('.eyebrow')?.innerText"), "|", b.js("Array.from(document.querySelectorAll('.stat .s-num')).map(x=>x.innerText.replace(/\\n|\\s+/g,' ')).join(' / ')"))
    b.click('[data-act="homeSet"][data-field="scope"][data-val="all"]'); time.sleep(0.3)
    b.click('[data-act="homeSet"][data-field="tier"][data-val="all"]'); time.sleep(0.3)
    b.click('[data-act="homeSet"][data-field="order"][data-val="alpha"]'); time.sleep(0.3)
    b.click('[data-act="homeSet"][data-field="mode"][data-val="flash"]'); time.sleep(0.3)
    b.click('[data-act="homeSet"][data-field="count"][data-val="30"]'); time.sleep(0.3)
    b.click('[data-act="start"]'); time.sleep(0.6)
    found = None
    for i in range(30):
        b.press("space"); time.sleep(0.3)
        sup = b.js("Array.from(document.querySelectorAll('.support .sup-title')).map(x=>x.innerText.trim()).join(',')")
        w = b.js("document.querySelector('.word')?.textContent")
        if i < 5:
            print("S%d word=%s support=[%s]" % (i, w, sup))
        if "例句" not in sup and "短语" not in sup:
            found = w
            print("S* sparse card:", w, "support=[", sup, "]")
            b.shot("65-sparse-card")
            break
        b.press("3"); time.sleep(0.3)
    if not found:
        print("S* no sparse card within 30 alpha words")
    b.press("esc"); time.sleep(0.3)
    if b.js("!!document.querySelector('.modal h3')"):
        b.click('[data-act="confirmYes"]'); time.sleep(0.4)
    print("   errors:", b.errors())
finally:
    b.close()
