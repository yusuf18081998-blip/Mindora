"""Gemini kaliti ishlayaptimi - kichik test (vaqtinchalik fayl)."""
import json
import urllib.request
import urllib.error
from pathlib import Path

env = {}
for line in Path(".env.local").read_text(encoding="utf-8").splitlines():
    line = line.strip()
    if line.startswith("#") or "=" not in line:
        continue
    k, v = line.split("=", 1)
    env[k.strip()] = v.strip()

key = env.get("GEMINI_API_KEY", "")
model = env.get("GEMINI_MODEL", "")

for m in ["gemini-2.0-flash", "gemini-flash-latest", "gemini-2.5-flash", model]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={key}"
    body = json.dumps({"contents": [{"parts": [{"text": "Say hi in one word"}]}]}).encode()
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            data = json.loads(r.read())
        text = data["candidates"][0]["content"]["parts"][0]["text"]
        print(f"OK   {m}: {text.strip()[:80]}")
    except urllib.error.HTTPError as e:
        print(f"FAIL {m}: HTTP {e.code} {e.read().decode()[:220]}")
    except Exception as e:
        print(f"FAIL {m}: {type(e).__name__} {e}")
