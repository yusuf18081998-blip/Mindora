/**
 * Yuklab olinadigan fayllarning manzillari.
 *
 * Muammo: .exe va .tar.gz fayllari juda katta (120 MB). Bepul bulutga
 * (Vercel) bunday katta faylni qo'yib bo'lmaydi. Shuning uchun ularni
 * alohida bepul joyga (masalan GitHub Releases) yuklab, manzilini
 * .env.local ga yozamiz:
 *
 *   NEXT_PUBLIC_APK_URL=https://...
 *   NEXT_PUBLIC_WIN_URL=https://...
 *   NEXT_PUBLIC_LINUX_URL=https://...
 *
 * Agar yozilmasa — loyihadagi public papkasidagi fayl ishlatiladi
 * (kompyuterda ishlaganda shu holat bo'ladi).
 */
export const DOWNLOADS = {
  android: process.env.NEXT_PUBLIC_APK_URL || "/Mendora.apk",
  windows: process.env.NEXT_PUBLIC_WIN_URL || "/downloads/Mendora-Setup-1.0.0.exe",
  linux: process.env.NEXT_PUBLIC_LINUX_URL || "/downloads/Mendora-1.0.0-x64.tar.gz",
};
