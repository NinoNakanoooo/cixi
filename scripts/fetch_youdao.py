#!/usr/bin/env python3
"""Fetch concise full definitions for the CET word list from Youdao's public jsonapi.

Reads the deduped word list (all words in the merged wordbooks) and stores
what we need from Youdao's `ec` dictionary: phonetics, word forms, POS lines
and exam tags. Results are appended to data_raw/youdao_ec.jsonl so the job can
resume.
"""
import json
import os
import random
import sys
import threading
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(os.path.dirname(HERE), "data_raw")
OUT = os.path.join(RAW, "youdao_ec.jsonl")
WORDS_FILE = os.path.join(RAW, "all_words.txt")

if not os.path.exists(WORDS_FILE):
    sys.exit("missing data_raw/all_words.txt")
words = [w.strip() for w in open(WORDS_FILE, encoding="utf-8") if w.strip()]

done = set()
if os.path.exists(OUT):
    for line in open(OUT, encoding="utf-8"):
        try:
            done.add(json.loads(line)["w"])
        except Exception:
            pass
todo = [w for w in words if w not in done]
print(f"total={len(words)} done={len(done)} todo={len(todo)}", flush=True)

lock = threading.Lock()
outf = open(OUT, "a", encoding="utf-8")
counter = {"ok": 0, "fail": 0, "none": 0}
start = time.time()


def parse_ec(raw):
    d = json.loads(raw)
    ec = d.get("ec") or {}
    wards = ec.get("word") or []
    if not wards:
        return None
    wd = wards[0]
    trs = []
    for g in wd.get("trs", []):
        for tr in g.get("tr", []):
            for i in tr.get("l", {}).get("i", []):
                if isinstance(i, str) and i.strip():
                    trs.append(i.strip())
    wfs = []
    for g in wd.get("wfs", []):
        wf = g.get("wf", {})
        if wf.get("name") and wf.get("value"):
            wfs.append([wf["name"], wf["value"]])
    return {
        "w": None,
        "uk": (wd.get("ukphone") or "").strip(),
        "us": (wd.get("usphone") or "").strip(),
        "trs": trs,
        "wfs": wfs,
        "exam": ec.get("exam_type") or [],
    }


def fetch(word):
    url = "https://dict.youdao.com/jsonapi?q=" + urllib.parse.quote(word)
    last_err = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
                    "Referer": "https://dict.youdao.com/",
                },
            )
            with urllib.request.urlopen(req, timeout=25) as r:
                raw = r.read().decode("utf-8", "ignore")
            if not raw.lstrip().startswith("{"):
                raise ValueError("non-json response: " + raw[:80])
            rec = parse_ec(raw)
            if rec is None:
                return {"w": word, "trs": []}
            rec["w"] = word
            return rec
        except Exception as e:  # noqa
            last_err = e
            time.sleep(0.8 * (attempt + 1) + random.random() * 0.5)
    return {"w": word, "error": str(last_err)[:120]}


def work(word):
    rec = fetch(word)
    with lock:
        outf.write(json.dumps(rec, ensure_ascii=False) + "\n")
        if "error" in rec:
            counter["fail"] += 1
        elif not rec.get("trs"):
            counter["none"] += 1
        else:
            counter["ok"] += 1
        n = counter["ok"] + counter["fail"] + counter["none"]
        if n % 100 == 0:
            outf.flush()
            el = time.time() - start
            rate = n / el if el else 0
            print(
                f"{n}/{len(todo)} ok={counter['ok']} none={counter['none']} fail={counter['fail']} "
                f"{rate:.1f}/s eta={(len(todo)-n)/max(rate,0.01)/60:.1f}min",
                flush=True,
            )


with ThreadPoolExecutor(max_workers=12) as ex:
    list(ex.map(work, todo))
outf.flush()
outf.close()
print("FINISHED", counter, f"{time.time()-start:.1f}s", flush=True)
