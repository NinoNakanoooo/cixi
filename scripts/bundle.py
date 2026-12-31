#!/usr/bin/env python3
"""Bundle CSS + JS + compressed data into one standalone HTML file."""
import base64
import gzip
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "src")
OUT = os.path.join(ROOT, "词隙-四六级速刷.html")

html = open(os.path.join(SRC, "index.html"), encoding="utf-8").read()
css = open(os.path.join(SRC, "styles.css"), encoding="utf-8").read()
js = open(os.path.join(SRC, "app.js"), encoding="utf-8").read()
data = open(os.path.join(ROOT, "build", "data.json"), "rb").read()

b64 = base64.b64encode(gzip.compress(data, 9)).decode("ascii")

assert "/*__CSS__*/" in html and "/*__JS__*/" in html and "__DATA_B64__" in html
out = html.replace("/*__CSS__*/", css).replace("/*__JS__*/", js).replace("__DATA_B64__", b64)
with open(OUT, "w", encoding="utf-8", newline="\n") as f:
    f.write(out)
print("built", OUT, round(os.path.getsize(OUT) / 1024 / 1024, 2), "MB")
