# Mendorani bepul bulutga chiqarish (Vercel + Upstash + GitHub Releases)

Bu qo'llanma **bepul** xizmatlardan foydalanadi. Hammasi uchun karta kerak emas.

Nima uchun aynan shular:

| Ehtiyoj | Bepul xizmat | Nega shu |
| --- | --- | --- |
| Saytni internetga chiqarish | **Vercel Hobby** | Next.js uchun eng oson, bepul |
| Jonli o'yin xonalari (baza) | **Upstash Redis** | Bepul, serverless uchun mos |
| Katta fayllar (120 MB) | **GitHub Releases** | Bepul, fayl hajmi katta |
| AI | **Gemini** (bepul limit) yoki OpenAI | allaqachon kodda bor |

---

## 1-qadam. Kodni GitHub'ga yuklash

1. github.com da hisob oching.
2. Yangi **repository** yarating (nomi: `mendora`), "Private" tanlasangiz ham bo'ladi.
3. Loyiha papkasida terminalda:

```powershell
git init
git add .
git commit -m "Mendora 1.0"
git remote add origin https://github.com/FOYDALANUVCHI/mendora.git
git push -u origin main
```

`git` — kodni saqlab boradigan tizim. `push` esa kodni GitHub'ga yuboradi.

> `.env.local` fayli `.gitignore` ichida, shuning uchun kalitlar GitHub'ga tushmaydi. Bu **to'g'ri**.

## 2-qadam. Katta fayllarni GitHub Releases'ga qo'yish

`public/downloads` ichidagi 120 MB fayllarni Vercel qabul qilmaydi (limit 100 MB).

1. GitHub'da repo → **Releases** → **Draft a new release**.
2. Tag: `v1.0.0` deb yozing.
3. `Mendora-Setup-1.0.0.exe`, `Mendora-1.0.0-x64.tar.gz`, `Mendora.apk` fayllarini sudrab tashlang.
4. **Publish release** bosing.
5. Har bir faylga o'ng tugma → "Copy link". Manzil shunday bo'ladi:
   `https://github.com/FOYDALANUVCHI/mendora/releases/download/v1.0.0/Mendora-Setup-1.0.0.exe`

Shu fayllarni `public/downloads` dan **o'chirib qo'ysangiz** loyiha yengil bo'ladi.
(O'chirsangiz, `.env` dagi manzillarni albatta yozing, aks holda havola buziladi.)

## 3-qadam. Upstash Redis (bepul baza)

1. upstash.com → ro'yxatdan o'ting → **Create Database** → Free rejimi.
2. Database ichida **REST API** bo'limi → `UPSTASH_REDIS_REST_URL` va `UPSTASH_REDIS_REST_TOKEN` ni nusxalang.

Bularsiz jonli o'yin faqat bitta serverda ishlaydi, bulutda esa buziladi.
Shuning uchun bu **majburiy**.

## 4-qadam. Vercel'ga deploy

1. vercel.com → **Sign in with GitHub**.
2. **Add New** → **Project** → `mendora` reposini tanlang → **Import**.
3. **Environment Variables** bo'limiga `.env.local` dagi hamma kalitlarni qo'shing:

```
AI_PROVIDER=gemini
GEMINI_API_KEY=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
NEXT_PUBLIC_APK_URL=https://github.com/.../Mendora.apk
NEXT_PUBLIC_WIN_URL=https://github.com/.../Mendora-Setup-1.0.0.exe
NEXT_PUBLIC_LINUX_URL=https://github.com/.../Mendora-1.0.0-x64.tar.gz
```

4. **Deploy** bosing. 2-3 daqiqadan keyin manzil chiqadi: `https://mendora.vercel.app`

## 5-qadam. Tekshirish

- `https://SIZNING-SAYT.vercel.app` — bosh sahifa ochiladi
- `/download` — yuklab olish havolalari ishlaydi
- Jonli o'yin: bitta brauzerda xona yarating, ikkinchisida (telefonda) kod bilan kiring

## Muhim eslatmalar

- **Bepul rejada cheklovlar bor**: Vercel Hobby faqat shaxsiy/o'quv loyihalari uchun; Upstash bepul limiti oyiga ma'lum miqdorda so'rov.
- **Domen**: `*.vercel.app` bepul. O'z domeningiz bo'lsa, Vercel → Settings → Domains.
- **Build:** `npm run build` ni faqat `npm run dev` to'xtatilganda ishlating, aks holda `.next` papkasi buziladi.
- Yangilanish: `git push` qilsangiz Vercel o'zi qayta deploy qiladi.
