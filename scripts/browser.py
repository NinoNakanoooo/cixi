#!/usr/bin/env python3
"""Tiny Chrome DevTools Protocol harness used to test 词隙 in headless Edge."""
import base64
import json
import os
import subprocess
import sys
import time
import urllib.request

import websocket

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, "build", "shots")
os.makedirs(SHOTS, exist_ok=True)


class Browser:
    def __init__(self, port=9412, width=1440, height=960, fresh=True, profile="edge-profile"):
        self.port = port
        self.fresh = fresh
        import uuid
        self.profile = os.path.join(ROOT, "build", "profiles", (profile if not fresh else "p") + "-" + uuid.uuid4().hex[:8])
        os.makedirs(self.profile, exist_ok=True)
        args = [EDGE, "--headless=new", f"--remote-debugging-port={port}", f"--user-data-dir={self.profile}",
                "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars",
                "--disable-extensions", "--mute-audio", f"--window-size={width},{height}", "about:blank"]
        self.proc = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        ws_url = None
        for _ in range(80):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/json", timeout=1) as r:
                    targets = json.load(r)
                pages = [t for t in targets if t.get("type") == "page"]
                if pages:
                    ws_url = pages[0]["webSocketDebuggerUrl"]
                    break
            except Exception:
                time.sleep(0.25)
        if not ws_url:
            raise RuntimeError("cannot connect to Edge")
        self.ws = websocket.create_connection(ws_url, timeout=20, suppress_origin=True)
        self.id = 0
        self.events = []
        self.send("Page.enable")
        self.send("Runtime.enable")
        self.send("Log.enable")
        self.resize(width, height)

    def send(self, method, params=None, timeout=20):
        self.id += 1
        mid = self.id
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params or {}}))
        end = time.time() + timeout
        while time.time() < end:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == mid:
                if "error" in msg:
                    raise RuntimeError(f"{method}: {msg['error']}")
                return msg.get("result", {})
            self.events.append(msg)
        raise TimeoutError(method)

    def drain(self, wait=0.2):
        self.ws.settimeout(wait)
        try:
            while True:
                self.events.append(json.loads(self.ws.recv()))
        except Exception:
            pass
        self.ws.settimeout(20)

    def errors(self):
        self.drain(0.1)
        out = []
        for ev in self.events:
            m = ev.get("method")
            if m == "Runtime.exceptionThrown":
                d = ev["params"]["exceptionDetails"]
                out.append("EXC: " + (d.get("exception", {}).get("description") or d.get("text", ""))[:600])
            elif m == "Log.entryAdded" and ev["params"]["entry"].get("level") == "error":
                out.append("LOG: " + ev["params"]["entry"].get("text", "")[:300])
            elif m == "Runtime.consoleAPICalled" and ev["params"].get("type") == "error":
                out.append("CONSOLE: " + " ".join(str(a.get("value", a.get("description", ""))) for a in ev["params"]["args"])[:400])
        self.events = [e for e in self.events if e.get("method") not in ("Runtime.exceptionThrown", "Log.entryAdded", "Runtime.consoleAPICalled")]
        return out

    def goto(self, url, wait=1.2):
        self.send("Page.navigate", {"url": url})
        time.sleep(wait)
        self.drain(0.2)

    def js(self, expr):
        r = self.send("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        if "exceptionDetails" in r:
            d = r["exceptionDetails"]
            raise RuntimeError("JS error: " + json.dumps(d, ensure_ascii=False)[:500])
        return r.get("result", {}).get("value")

    def click(self, selector):
        r = self.js("(() => { const el = document.querySelector(%s); if(!el) return 'MISSING'; el.click(); return 'OK'; })()" % json.dumps(selector))
        if r != "OK":
            raise RuntimeError("click missing: " + selector)
        time.sleep(0.25)

    def click_act(self, act, extra=""):
        sel = f'[data-act="{act}"]' + extra
        self.click(sel)

    def key(self, key, code=None, vk=None, text=None):
        code = code or key
        params = {"key": key, "code": code}
        if vk:
            params["windowsVirtualKeyCode"] = vk
            params["nativeVirtualKeyCode"] = vk
        if text:
            params["text"] = text
        self.send("Input.dispatchKeyEvent", dict(params, type="keyDown"))
        self.send("Input.dispatchKeyEvent", dict(params, type="keyUp"))
        time.sleep(0.22)

    def press(self, k):
        table = {
            "space": (" ", "Space", 32, " "), "enter": ("Enter", "Enter", 13, "\r"), "esc": ("Escape", "Escape", 27, None),
            "left": ("ArrowLeft", "ArrowLeft", 37, None), "up": ("ArrowUp", "ArrowUp", 38, None), "right": ("ArrowRight", "ArrowRight", 39, None),
            "backspace": ("Backspace", "Backspace", 8, None), "?": ("?", "Slash", 191, "?"),
        }
        if k in table:
            self.key(*table[k])
        elif len(k) == 1:
            if k.isdigit():
                self.key(k, "Digit" + k, ord(k), k)
            elif k.isalpha():
                self.key(k, "Key" + k.upper(), ord(k.upper()), k)
            else:
                self.key(k, k, 0, k)
        else:
            self.key(k)

    def resize(self, width, height, mobile=False, dpr=1):
        params = {"width": width, "height": height, "deviceScaleFactor": dpr, "mobile": mobile}
        self.send("Emulation.setDeviceMetricsOverride", params)

    def shot(self, name, full=False, clip=None):
        params = {"format": "png", "captureBeyondViewport": bool(full)}
        if clip:
            params["clip"] = clip
        r = self.send("Page.captureScreenshot", params)
        path = os.path.join(SHOTS, name + ".png")
        open(path, "wb").write(base64.b64decode(r["data"]))
        return path

    def clear_storage(self):
        self.js("localStorage.clear()")

    def close(self):
        try:
            self.ws.close()
        except Exception:
            pass
        try:
            self.proc.terminate()
        except Exception:
            pass
        time.sleep(0.3)
        if self.fresh:
            import shutil
            shutil.rmtree(self.profile, ignore_errors=True)


if __name__ == "__main__":
    b = Browser()
    path = "file:///" + os.path.join(ROOT, "词隙-四六级速刷.html").replace("\\", "/")
    b.goto(path, 2.0)
    print("title:", b.js("document.title"))
    print("main text:", (b.js("document.querySelector('#main').innerText") or "")[:200])
    print("errors:", b.errors())
    print(b.shot("00-onboard"))
    b.close()
