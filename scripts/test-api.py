"""Barcha API'larni tekshirish: haqiqiy AI javob berdimi yoki demo (mock) mi?"""
import json
import urllib.request

BASE = "http://localhost:3000"


def call(path, payload=None):
    url = BASE + path
    if payload is None:
        req = urllib.request.Request(url)
    else:
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json"},
        )
    with urllib.request.urlopen(req, timeout=180) as r:
        return r.status, json.loads(r.read())


def check(name, path, payload):
    try:
        status, data = call(path, payload)
        src = data.get("source", "-")
        err = data.get("error")
        print(f"{name:12} HTTP {status} source={src} error={err}")
        if src == "mock":
            print("             reason =", data.get("reason"))
    except Exception as e:
        print(f"{name:12} XATO: {type(e).__name__} {e}")


status, st = call("/api/ai/status")
print("status   ", st)

check("slides", "/api/ai/slides", {"mode": "outline", "topic": "Quyosh sistemasi", "count": 6, "lang": "uz"})
check("document", "/api/ai/document", {"mode": "outline", "topic": "Suv aylanishi", "docType": "referat", "lang": "uz"})
check("ielts", "/api/ai/tools", {
    "action": "ielts",
    "lang": "uz",
    "essay": " ".join(["Internet has changed the way students study every single day in many countries."] * 5),
})
check("solution", "/api/ai/tools", {"action": "solution", "lang": "uz", "problem": "2x + 5 = 17 tenglamani yech"})
check("explain", "/api/ai/tools", {"action": "explain", "lang": "uz", "question": "2+2 nechchi?", "correct": "4", "chosen": "5"})
check("teacher", "/api/ai/tools", {"action": "teacher", "lang": "uz", "mode": "lesson", "subject": "Matematika", "topic": "Kasrlar", "grade": "6-sinf"})
