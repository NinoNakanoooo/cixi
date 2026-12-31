#!/usr/bin/env python3
"""Build the compact word database for 词隙 from raw sources.

Sources
-------
* data_raw/<book>/...json  – six wordbooks (definitions, examples, phrases,
  synonyms, derivatives, mnemonics, exam questions)
* data_raw/youdao_ec.jsonl – complete concise definitions fetched from Youdao
* data_raw/en_50k.txt      – corpus frequency list used for grading (分级)

Output: build/data.json  (and build/data.js wrapper for inspection)
"""
import json
import os
import re
import sys
import collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RAW = os.path.join(ROOT, "data_raw")
OUT_DIR = os.path.join(ROOT, "build")
os.makedirs(OUT_DIR, exist_ok=True)

BOOKS = collections.OrderedDict([
    ("CET4_2", ("1524052539052_CET4luan_2", "CET4luan_2.json")),
    ("CET4_3", ("cet4_3", "CET4_3.json")),
    ("CET4_1", ("1521164649209_CET4_1", "CET4_1.json")),
    ("CET6_2", ("1524052554766_CET6_2", "CET6_2.json")),
    ("CET6_3", ("1521164633851_CET6_3", "CET6_3.json")),
    ("CET6_1", ("1521164668667_CET6_1", "CET6_1.json")),
])
BOOK_RANK = {b: i for i, b in enumerate(BOOKS)}
CET4_BOOKS = {"CET4_2", "CET4_3", "CET4_1"}
CET6_BOOKS = {"CET6_2", "CET6_3", "CET6_1"}

TIER_NAMES = ["高频核心", "中频进阶", "低频拔高"]

STOP_WORDS = set("""i me my myself we our ours ourselves you your yours yourself yourselves he him his himself
she her hers herself it its itself they them their theirs themselves what which who whom whose this that these those
am is are was were be been being have has had having do does did doing done a an the and but if or because as until
while of at by for with about against between into through during before after above below to from up down in out on
off over under again further then once here there when where why how all any both each few more most other some such
no nor not only own same so than too very can could will would shall should may might must ought need dare one two
three four five six seven eight nine ten first second third yes oh hello hi ok okay mr mrs ms dr""".split())


def load_books():
    by_word = collections.defaultdict(dict)
    for book, (folder, fname) in BOOKS.items():
        path = os.path.join(RAW, folder, fname)
        for line in open(path, encoding="utf-8"):
            line = line.strip().rstrip(",")
            if not line:
                continue
            if line.startswith("["):
                line = line[1:]
            if line.endswith("]"):
                line = line[:-1]
            if not line:
                continue
            rec = json.loads(line)
            w = rec["headWord"].strip().lower()
            by_word[w][book] = rec["content"]["word"]["content"]
    return by_word


def load_youdao():
    path = os.path.join(RAW, "youdao_ec.jsonl")
    out = {}
    if not os.path.exists(path):
        return out
    for line in open(path, encoding="utf-8"):
        try:
            r = json.loads(line)
        except Exception:
            continue
        if r.get("trs"):
            out[r["w"].lower()] = r
    return out


def load_freq():
    freq = {}
    for i, line in enumerate(open(os.path.join(RAW, "en_50k.txt"), encoding="utf-8")):
        parts = line.split()
        if len(parts) == 2 and parts[0] not in freq:
            freq[parts[0]] = i + 1
    return freq


def clean_space(s):
    if not s:
        return ""
    s = s.replace("\u3000", " ").replace("\xa0", " ")
    return re.sub(r"\s+", " ", s).strip()


PAREN_RE = re.compile(r"（[^（）]*）|\([^()]*\)")
TAG_RE = re.compile(r"<[^<>]*>|【[^【】]*】")
CJK = r"\u3400-\u4dbf\u4e00-\u9fff"


def clean_cn(s):
    s = clean_space(s)
    s = re.sub(r"\[[^\[\]]{1,10}\]\s*", "", s)  # domain labels such as [园艺]
    s = re.sub(rf"(?<=[{CJK}，；、：])\s+(?=[{CJK}，；、：])", "", s)
    return s


def strip_name_senses(cn):
    """Remove dictionary proper-name notes like （Deal）（美）迪尔（人名）."""
    segs = [x.strip() for x in re.split(r"[；;]", cn) if x.strip()]
    out, drop_next = [], False
    for seg in segs:
        if "人名" in seg or "姓氏" in seg:
            drop_next = True
            continue
        if drop_next:
            drop_next = False
            continue
        out.append(seg)
    return "；".join(out)


def _keep_paren(m):
    """Keep short, simple glosses like （人） or （钱）; drop long explanatory notes."""
    inner = m.group(0)[1:-1].strip()
    if 0 < len(inner) <= 4 and not re.search(r"[，；、,;]", inner):
        return m.group(0)
    return ""


def shorten_cn(cn, max_pos=24, max_senses=2):
    """Compress one dictionary line (without its POS prefix) into a short gloss."""
    s = TAG_RE.sub("", cn)
    s = PAREN_RE.sub(_keep_paren, s)
    s = s.replace("……", "…").strip()
    senses = []
    for raw in re.split(r"[；;]", s):
        c = raw.strip(" ，,、;；")
        if not c:
            continue
        if len(c) > 16:
            parts = [p.strip() for p in re.split(r"(?<=，)", c) if p.strip()]
            acc = ""
            for p in parts:
                cand = acc + p
                if acc and len(cand.rstrip("，")) > 16:
                    break
                acc = cand
                if len(acc.rstrip("，")) >= 11:
                    break
            c = acc.rstrip("，")
        if not c:
            continue
        if any(c in e or e in c for e in senses):
            continue
        senses.append(c)
    if not senses:
        return ""
    out = ""
    for i, c in enumerate(senses):
        if i >= max_senses:
            break
        if not out:
            out = c
        elif len(out) + 1 + len(c) <= max_pos:
            out += "；" + c
        else:
            break
    return out


def parse_defs_from_youdao(trs, max_lines=6, max_total=64, max_pos=24):
    full, short = [], []
    pos_index = {}
    for line in trs:
        line = clean_space(line)
        if not line or line.startswith("【名】"):
            continue
        m = re.match(r"^([a-zA-Z]{1,7}\.)\s*(.+)$", line)
        if not m:
            continue
        pos = m.group(1).rstrip(".").lower()
        cn = strip_name_senses(clean_cn(m.group(2)))
        if not cn or cn in ("", "无"):
            continue
        if pos in pos_index:
            # merge repeated POS lines (e.g. could, nine) but keep it bounded
            i = pos_index[pos]
            existing = full[i][1]
            if cn not in existing and len(existing) + len(cn) < 420:
                full[i][1] = existing + "；" + cn
            continue
        if len(full) >= max_lines:
            continue
        pos_index[pos] = len(full)
        full.append([pos, cn])
    total = 0
    for pos, cn in full:
        if len(short) >= 4:
            break
        sh = shorten_cn(cn, max_pos=max_pos, max_senses=2)
        if not sh:
            continue
        if short and total + len(sh) + 1 > max_total:
            break
        short.append([pos, sh])
        total += len(sh) + 1
    return full, short


def norm_phone(s):
    s = clean_space(s or "").strip("/").strip()
    s = s.replace("'", "ˈ")
    return s


def pick_primary(entries):
    def score(item):
        book, ct = item
        trs = ct.get("trans") or []
        s = 3.0 * len(trs) + 0.08 * sum(len(t.get("tranCn", "")) for t in trs)
        s += 0.5 * min(len((ct.get("sentence") or {}).get("sentences") or []), 3)
        s += 0.25 * min(len((ct.get("phrase") or {}).get("phrases") or []), 6)
        s += 0.3 * min(len((ct.get("syno") or {}).get("synos") or []), 3)
        s += 0.2 * min(len((ct.get("relWord") or {}).get("rels") or []), 3)
        s += 0.6 if ct.get("remMethod") else 0
        s += 0.8 * len(ct.get("exam") or [])
        s -= 0.05 * BOOK_RANK[book]
        return s

    return max(entries.items(), key=score)


def has_cjk(s):
    return any("\u4e00" <= ch <= "\u9fff" for ch in s)


def collect_sentences(entries):
    seen = set()
    pool = []
    for book, ct in sorted(entries.items(), key=lambda kv: BOOK_RANK[kv[0]]):
        for s in (ct.get("sentence") or {}).get("sentences") or []:
            en = clean_space(s.get("sContent"))
            cn = clean_space(s.get("sCn"))
            if not en or not cn or not has_cjk(cn):
                continue
            if not (22 <= len(en) <= 150):
                continue
            key = en.lower()
            if key in seen:
                continue
            seen.add(key)
            pool.append((en, cn, book))
    return pool


def choose_sentences(pool, word, n=2):
    stem = word[: max(4, min(len(word), 6))]
    scored = []
    for i, (en, cn, book) in enumerate(pool):
        low = en.lower()
        score = 0.0
        if stem in low:
            score += 2.0
        if 35 <= len(en) <= 105:
            score += 1.0
        if en[0].isupper():
            score += 0.2
        if en.count("(") + en.count("（") > 0:
            score -= 0.4
        if BOOK_RANK[book] in (0, 3, 1, 4):
            score += 0.3
        scored.append((-score, i, en, cn))
    scored.sort()
    return [[en, cn] for _, _, en, cn in scored[:n]]


def collect_phrases(entries, primary_book):
    order = [primary_book] + [b for b in BOOKS if b != primary_book]
    out, seen = [], set()
    for book in order:
        ct = entries.get(book)
        if not ct:
            continue
        for p in (ct.get("phrase") or {}).get("phrases") or []:
            en = clean_space(p.get("pContent"))
            cn = clean_space(p.get("pCn"))
            if not en or not cn or not has_cjk(cn):
                continue
            key = en.lower()
            if key in seen or len(en) > 28:
                continue
            seen.add(key)
            out.append([en, cn])
            if len(out) >= 5:
                return out
    return out


def collect_synos(entries, primary_book):
    order = [primary_book] + [b for b in BOOKS if b != primary_book]
    for book in order:
        ct = entries.get(book)
        if not ct:
            continue
        synos = (ct.get("syno") or {}).get("synos") or []
        out = []
        for g in synos:
            pos = clean_space(g.get("pos"))
            cn = clean_space(re.sub(r"\[[^\]]*\]", "", g.get("tran") or ""))
            words = []
            for h in g.get("hwds") or []:
                w = clean_space(h.get("w"))
                if w and w.lower() not in [x.lower() for x in words]:
                    words.append(w)
            if not words:
                continue
            out.append([pos, clean_cn(cn), " / ".join(words[:4])])
            if len(out) >= 2:
                break
        if out:
            return out
    return []


def collect_rels(entries, primary_book):
    order = [primary_book] + [b for b in BOOKS if b != primary_book]
    for book in order:
        ct = entries.get(book)
        if not ct:
            continue
        rels = (ct.get("relWord") or {}).get("rels") or []
        out = []
        for g in rels:
            pos = clean_space(g.get("pos"))
            items = []
            for h in g.get("words") or []:
                hw = clean_space(h.get("hwd"))
                tr = clean_space(re.sub(r"\s+", " ", h.get("tran") or ""))
                if not hw:
                    continue
                tr_short = shorten_cn(tr, max_pos=14, max_senses=2)
                items.append(f"{hw} {tr_short}".strip())
            if not items:
                continue
            out.append([pos, "；".join(items[:2])])
            if len(out) >= 2:
                break
        if out:
            return out
    return []


def collect_mnemonic(entries, primary_book):
    order = [primary_book] + [b for b in BOOKS if b != primary_book]
    for book in order:
        ct = entries.get(book)
        if not ct:
            continue
        val = clean_space((ct.get("remMethod") or {}).get("val"))
        if val:
            if len(val) > 78:
                val = val[:77] + "…"
            return val
    return ""


def collect_exams(entries, primary_book, n=2):
    order = [primary_book] + [b for b in BOOKS if b != primary_book]
    out, seen = [], set()
    for book in order:
        ct = entries.get(book)
        if not ct:
            continue
        for e in ct.get("exam") or []:
            q = clean_space(e.get("question"))
            ans = e.get("answer") or {}
            choices = [clean_space(c.get("choice")) for c in (e.get("choices") or [])]
            choices = [c for c in choices if c]
            idx = ans.get("rightIndex")
            expl = clean_space(ans.get("explain"))
            if not q or len(choices) < 2 or not isinstance(idx, int) or not (1 <= idx <= len(choices)):
                continue
            if q in seen:
                continue
            seen.add(q)
            out.append([q, choices, idx - 1, expl])
            if len(out) >= n:
                return out
    return out


def collect_eng(entries, primary_book, n=2):
    order = [primary_book] + [b for b in BOOKS if b != primary_book]
    out, seen = [], set()
    for book in order:
        ct = entries.get(book)
        if not ct:
            continue
        for t in ct.get("trans") or []:
            en = clean_space(t.get("tranOther"))
            pos = clean_space(t.get("pos"))
            if not en:
                continue
            key = en.lower()
            if key in seen:
                continue
            seen.add(key)
            if len(en) > 96:
                en = en[:95].rstrip() + "…"
            out.append([pos, en])
            if len(out) >= n:
                return out
    return out


def fallback_defs(entries, primary_book):
    order = [primary_book] + [b for b in BOOKS if b != primary_book]
    full, short = [], []
    seen = set()
    for book in order:
        ct = entries.get(book)
        if not ct:
            continue
        for t in ct.get("trans") or []:
            pos = clean_space(t.get("pos")).rstrip(".").lower()
            cn = clean_cn(t.get("tranCn"))
            if not cn:
                continue
            key = (pos, cn)
            if key in seen:
                continue
            seen.add(key)
            full.append([pos, cn])
            if len(short) < 4:
                sh = shorten_cn(cn, max_pos=30)
                if sh:
                    short.append([pos, sh])
    return full[:6], short


def build():
    by_word = load_books()
    youdao = load_youdao()
    freq = load_freq()
    print(f"words={len(by_word)} youdao={len(youdao)}", flush=True)

    words = []
    ids = {}
    missing_youdao = []

    for w in sorted(by_word):
        entries = by_word[w]
        primary_book, primary_ct = pick_primary(entries)
        yd = youdao.get(w)

        # --- definitions -------------------------------------------------
        defs_full, defs_short = [], []
        if yd and yd.get("trs"):
            defs_full, defs_short = parse_defs_from_youdao(yd["trs"])
        if not defs_full:
            defs_full, defs_short = fallback_defs(entries, primary_book)
            missing_youdao.append(w)

        # --- phonetics ---------------------------------------------------
        uk = norm_phone((yd or {}).get("uk")) or norm_phone(primary_ct.get("ukphone"))
        us = norm_phone((yd or {}).get("us")) or norm_phone(primary_ct.get("usphone"))
        if not uk and us:
            uk = us
        if not us and uk:
            us = uk

        sents = choose_sentences(collect_sentences(entries), w, n=2)
        phrases = collect_phrases(entries, primary_book)
        synos = collect_synos(entries, primary_book)
        rels = collect_rels(entries, primary_book)
        mnem = collect_mnemonic(entries, primary_book)
        exams = collect_exams(entries, primary_book, n=2)
        wfs = []
        for item in (yd or {}).get("wfs") or []:
            if len(item) == 2 and item[0] and item[1]:
                wfs.append([clean_space(item[0]), clean_space(item[1])])
            if len(wfs) >= 4:
                break
        eng = collect_eng(entries, primary_book, n=3)

        rec = [w, uk, us, defs_short, defs_full, eng, sents, phrases, synos, rels, mnem, exams, wfs]
        ids[w] = len(words)
        words.append(rec)

    # --- decks & grading --------------------------------------------------
    def rank_of(w):
        return freq.get(w, 10**9)

    def split_tiers(ws):
        """Three frequency tiers over content words; function words close tier 1."""
        content = sorted([w for w in ws if w not in STOP_WORDS], key=lambda x: (rank_of(x), x))
        func = sorted([w for w in ws if w in STOP_WORDS], key=lambda x: (rank_of(x), x))
        n = len(content)
        a, b = n // 3, (2 * n) // 3
        return [content[:a] + func, content[a:b], content[b:]]

    cet4_words = [w for w, e in by_word.items() if set(e) & CET4_BOOKS]
    cet6_words = [w for w, e in by_word.items() if set(e) & CET6_BOOKS]
    cet4_set = set(cet4_words)

    decks = {}
    for key, ws in (("cet4", cet4_words), ("cet6", cet6_words)):
        tiers = split_tiers(ws)
        decks[key] = [[ids[w] for w in tier] for tier in tiers]
        for ti, tier in enumerate(tiers):
            print(key, "tier", ti + 1, len(tier), "first:", tier[:8], "last:", tier[-4:])

    meta = {
        "version": "1.0.0",
        "totalWords": len(words),
        "tiers": [
            {"name": TIER_NAMES[0], "desc": "最常出现的高频词，优先过筛。"},
            {"name": TIER_NAMES[1], "desc": "常考的中频词，查缺补漏的主战场。"},
            {"name": TIER_NAMES[2], "desc": "生僻、易忘的拔高词，过筛混个脸熟。"},
        ],
        "levels": {
            "cet4": {"name": "四级", "en": "CET-4", "total": len(cet4_words),
                     "tiers": [len(t) for t in decks["cet4"]]},
            "cet6": {"name": "六级", "en": "CET-6", "total": len(cet6_words),
                     "tiers": [len(t) for t in decks["cet6"]],
                     "new": len([w for w in cet6_words if w not in cet4_set])},
        },
    }

    data = {"meta": meta, "words": words, "decks": decks}
    out_json = os.path.join(OUT_DIR, "data.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

    print("meta:", json.dumps(meta, ensure_ascii=False))
    print("missing youdao defs:", len(missing_youdao), missing_youdao[:20])
    print("data.json size:", round(os.path.getsize(out_json) / 1024 / 1024, 2), "MB")
    stats = {
        "no_short": sum(1 for r in words if not r[3]),
        "no_full": sum(1 for r in words if not r[4]),
        "no_phone": sum(1 for r in words if not r[1]),
        "no_sent": sum(1 for r in words if not r[6]),
        "no_phrase": sum(1 for r in words if not r[7]),
        "no_syno": sum(1 for r in words if not r[8]),
        "no_rel": sum(1 for r in words if not r[9]),
        "no_mnem": sum(1 for r in words if not r[10]),
        "no_exam": sum(1 for r in words if not r[11]),
        "no_wfs": sum(1 for r in words if not r[12]),
        "avg_short_chars": round(sum(len(c) for r in words for _, c in r[3]) / max(1, len(words)), 1),
    }
    print("coverage:", json.dumps(stats, ensure_ascii=False))


if __name__ == "__main__":
    build()
