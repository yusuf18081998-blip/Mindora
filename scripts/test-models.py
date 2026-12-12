"""Qaysi Gemini modellari hozir javob beryapti - kichik test (vaqtinchalik)."""
import json
import time
import urllib.error
import urllib.request
from pathlib import Path

env = {}
for line in Path(".env.local").read_text(encoding="utf-8").splitlines():
    line = line.strip()
    if line and not line.startswith("#") and "=" in line:
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip()

key = env["GEMINI_API_KEY"]

prompt = 'Mavzu: Suv. FAQAT JSON: {"title":"...","items":[{"title":"a"}]}'
body = json.dumps(
    {
        "systemInstruction": {"parts": [{"text": "Faqat JSON qaytar."}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.7, "responseMimeType": "application/json"},
    }
).encode()

models = [
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
]

for m in models:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={key}"
    req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json"})
    t = time.time()
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.loads(r.read())
        parts = data["candidates"][0]["content"]["parts"]
        txt = "".join(p.get("text", "") for p in parts)
        print(f"OK   {m:28} {round(time.time() - t, 1)}s  {txt[:60]}".replace("\n", " "))
    except urllib.error.HTTPError as e:
        print(f"FAIL {m:28} HTTP {e.code}  {e.read().decode()[:100]}")
    except Exception as e:
        print(f"FAIL {m:28} {type(e).__name__} {e}")
