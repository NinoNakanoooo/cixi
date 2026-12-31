import os, sys, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from browser import Browser, ROOT

URL = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")
b = Browser(width=1440, height=960)
try:
    b.goto(URL, 2.2)
    b.click('[data-act="onboardStart"]'); time.sleep(0.5)
    b.press("esc"); time.sleep(0.4)
    # ---------- quiz ----------
    b.click('[data-act="homeSet"][data-field="mode"][data-val="quiz"]'); time.sleep(0.3)
    b.click('[data-act="homeSet"][data-field="count"][data-val="30"]'); time.sleep(0.3)
    b.click('[data-act="start"]'); time.sleep(0.6)
    print("Q1:", b.js("document.querySelector('.quiz-q')?.textContent"), "| word:", b.js("document.querySelector('.word')?.textContent"), "| opts:", b.js("document.querySelectorAll('.quiz-opt').length"))
    print("   options:", b.js("Array.from(document.querySelectorAll('.opt-text')).map(x=>x.textContent).join(' || ').slice(0,260)"))
    b.shot("20-quiz-question")
    w_before = b.js("document.querySelector('.word').textContent")
    b.press("1"); time.sleep(0.35)
    res = b.js("document.querySelector('.quiz-result')?.className + ' | ' + document.querySelector('.quiz-result')?.innerText.replace(/\\n/g,' ')")
    print("Q2 after answer 1:", res)
    print("   correct shown:", b.js("document.querySelector('.quiz-opt.correct .opt-text')?.textContent"), "| chosen classes:", b.js("Array.from(document.querySelectorAll('.quiz-opt')).map(x=>x.className.replace('quiz-opt','').trim()).join(',')"))
    b.shot("21-quiz-answered")
    # undo should restore question
    b.press("z"); time.sleep(0.3)
    print("Q3 undo -> answered false:", b.js("document.querySelectorAll('.quiz-opt:disabled').length"), "| word same:", b.js("document.querySelector('.word').textContent") == w_before)
    # answer correctly via reading the correct option text? click options until result ok (undo if wrong)
    for i in range(4):
        w = b.js("document.querySelector('.word').textContent")
        b.press(str(i + 1)); time.sleep(0.3)
        ok = b.js("!!document.querySelector('.quiz-result.ok')")
        print("Q4 try option", i + 1, "word", w, "->", "ok" if ok else "no")
        if ok:
            break
        b.press("z"); time.sleep(0.25)
    b.shot("22-quiz-correct")
    time.sleep(1.1)
    print("Q5 auto advanced:", b.js("document.querySelector('.word')?.textContent") != w_before, "| answered reset:", b.js("document.querySelectorAll('.quiz-opt:disabled').length"))
    # exit
    b.press("esc"); time.sleep(0.3)
    print("Q6 exit confirm:", b.js("document.querySelector('.modal h3')?.textContent"))
    b.click('[data-act="confirmYes"]'); time.sleep(0.4)
    print("Q7 home:", b.js("!!document.querySelector('.start-panel')"), "| errors:", b.errors())

    # ---------- library ----------
    b.click('[data-act="go"][data-view="library"]'); time.sleep(0.5)
    print("L1 rows:", b.js("document.querySelectorAll('#libList .word-row').length"), "| count:", b.js("document.querySelector('#libCount')?.innerText"))
    b.shot("30-library")
    b.js("(() => { const i = document.querySelector('#libSearch'); i.value = 'cancel'; i.dispatchEvent(new Event('input', {bubbles:true})); })()")
    time.sleep(0.4)
    print("L2 search cancel:", b.js("document.querySelector('#libCount')?.innerText"), "| rows:", b.js("Array.from(document.querySelectorAll('#libList .word-row .w-word')).map(x=>x.textContent).join(',')"))
    b.shot("31-library-search")
    b.click('#libList .word-row'); time.sleep(0.5)
    print("L3 detail:", b.js("document.querySelector('.detail-word')?.textContent"), "| sections:", b.js("Array.from(document.querySelectorAll('.detail-body h4')).map(x=>x.innerText).join(',')"), "| footer btns:", b.js("Array.from(document.querySelectorAll('.detail-foot .btn')).map(x=>x.innerText).join(',')"))
    b.shot("32-detail")
    b.click('.detail-foot .btn[data-s="3"]'); time.sleep(0.4)
    print("L4 marked: active:", b.js("document.querySelector('.detail-foot .btn.on')?.innerText"), "| head pill:", b.js("document.querySelector('.detail-head .status-pill')?.innerText"))
    print("   errors:", b.errors())
    b.click('.detail-foot .btn[data-s="2"]'); time.sleep(0.3)
    b.click('[data-act="closeModal"]'); time.sleep(0.4)
    print("L5 after close, row status:", b.js("document.querySelector('#libList .word-row')?.getAttribute('data-s')"), "| modal gone:", b.js("!document.querySelector('.modal')"))
    b.js("(() => { const c = document.querySelector('[data-act=\"libClearQ\"]'); c && c.click(); })()"); time.sleep(0.4)
    print("L6 clear search rows:", b.js("document.querySelectorAll('#libList .word-row').length"), "| count:", b.js("document.querySelector('#libCount')?.innerText"))
    # filter tier + status weak
    b.click('[data-act="libSet"][data-field="status"][data-val="weak"]'); time.sleep(0.4)
    print("L7 weak filter:", b.js("document.querySelector('#libCount')?.innerText"), "| statuses:", b.js("Array.from(document.querySelectorAll('#libList .status-pill')).map(x=>x.innerText).join(',')"))
    b.click('[data-act="libSet"][data-field="letter"][data-val="c"]'); time.sleep(0.35)
    print("L8 letter c + weak:", b.js("document.querySelector('#libCount')?.innerText"), "| words:", b.js("Array.from(document.querySelectorAll('#libList .w-word')).map(x=>x.textContent).join(',')"))
    b.click('[data-act="libClearAll"]'); time.sleep(0.35)
    print("L9 clearAll:", b.js("document.querySelector('#libCount')?.innerText"))
    print("   errors:", b.errors())

    # ---------- notebook ----------
    b.click('[data-act="go"][data-view="notebook"]'); time.sleep(0.5)
    print("N1 notebook:", b.js("document.querySelector('.nb-stat')?.innerText.replace(/\\n/g,' ')"), "| rows:", b.js("document.querySelectorAll('.word-list .word-row').length"))
    b.shot("33-notebook")
    if b.js("document.querySelectorAll('.word-list .word-row').length"):
        b.click('.nb-check'); time.sleep(0.4)
        print("N2 after markKnown:", b.js("document.querySelector('.nb-stat')?.innerText.replace(/\\n/g,' ')"), "| rows:", b.js("document.querySelectorAll('.word-list .word-row').length"))
    # start weak drill flash
    b.click('[data-act="startWeak"][data-mode="quiz"]'); time.sleep(0.5)
    print("N3 weak quiz:", b.js("document.querySelector('.drill-title')?.innerText.replace(/\\n/g,' | ')"), "|", b.js("document.querySelector('.drill-count')?.innerText"))
    b.press("esc"); time.sleep(0.3)
    if b.js("!!document.querySelector('.modal h3')"):
        b.click('[data-act="confirmYes"]'); time.sleep(0.5)
    print("   at:", b.js("document.querySelector('.view-head h1')?.innerText"))

    # ---------- stats ----------
    b.click('[data-act="go"][data-view="stats"]'); time.sleep(0.5)
    print("S1 donut:", b.js("document.querySelector('.donut-center')?.innerText.replace(/\\n/g,' ')"), "| legends:", b.js("Array.from(document.querySelectorAll('.legend-row')).map(x=>x.innerText.replace(/\\n/g,' ')).join(' | ')"))
    print("S2 kpis:", b.js("Array.from(document.querySelectorAll('.kpi')).map(x=>x.innerText.replace(/\\n/g,' ')).join(' || ')"))
    print("S3 heat cells:", b.js("document.querySelectorAll('.hm-cell').length"), "| sessions:", b.js("document.querySelectorAll('.session').length"))
    print("   errors:", b.errors())
    b.shot("34-stats", full=True)

    # ---------- settings ----------
    b.click('[data-act="go"][data-view="settings"]'); time.sleep(0.5)
    print("T1 settings panels:", b.js("Array.from(document.querySelectorAll('.set-panel h2')).map(x=>x.innerText.trim()).join(', ')"))
    b.shot("35-settings", full=True)
    b.click('[data-act="setTheme"][data-val="dark"]'); time.sleep(0.5)
    print("T2 theme:", b.js("document.documentElement.getAttribute('data-theme')"))
    b.click('[data-act="go"][data-view="home"]'); time.sleep(0.5)
    b.shot("36-home-dark")
    b.click('[data-act="go"][data-view="stats"]'); time.sleep(0.5)
    b.shot("37-stats-dark", full=True)
    b.click('[data-act="go"][data-view="home"]'); time.sleep(0.4)
    b.click('[data-act="setTheme"][data-val="light"]') if b.js("!!document.querySelector('[data-act=\"setTheme\"]')") else None
    print("   errors:", b.errors())
finally:
    b.close()
