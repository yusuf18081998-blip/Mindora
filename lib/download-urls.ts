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
// Bulutga (Vercel) chiqqanda mahalliy fayllar saytda bo'lmaydi,
// shuning uchun standart (zaxira) manzil sifatida GitHub Releases ishlatiladi.
const GITHUB_RELEASE =
  "https://github.com/yusuf18081998-blip/Mindora/releases/download/v1.0.0";

export const DOWNLOADS = {
  android: process.env.NEXT_PUBLIC_APK_URL || `${GITHUB_RELEASE}/Mendora.apk`,
  windows:
    process.env.NEXT_PUBLIC_WIN_URL || `${GITHUB_RELEASE}/Mendora-Setup-1.0.0.exe`,
  linux:
    process.env.NEXT_PUBLIC_LINUX_URL ||
    `${GITHUB_RELEASE}/Mendora-1.0.0-x64.tar.gz`,
};
