"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { 
  Smartphone, 
  Monitor, 
  Apple, 
  Download, 
  QrCode, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Zap,
  Globe,
  Chrome,
  Copy,
  Share2,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { InstallAppButton } from "@/components/pwa";
import { DOWNLOADS } from "@/lib/download-urls";

const PLATFORMS = [
  {
    id: "web",
    name: { uz: "Web (brauzer)", en: "Web (browser)", ru: "Web (браузер)" },
    icon: Chrome,
    file: "/home",
    status: "online",
    description: {
      uz: "Hech narsa yuklamasdan, to'g'ridan-to'g'ri brauzerda ishlaydi",
      en: "Works right in the browser, no download",
      ru: "Работает прямо в браузере, без скачивания",
    },
    step: {
      uz: "«Brauzerda ochish» tugmasini bosing — tamom!",
      en: "Press «Open in browser» — done!",
      ru: "Нажмите «Открыть в браузере» — готово!",
    },
  },
  {
    id: "android",
    name: { uz: "Android", en: "Android", ru: "Android" },
    icon: Smartphone,
    file: DOWNLOADS.android,
    status: "available",
    description: { uz: "Telefon va planshetlar uchun", en: "For phones & tablets", ru: "Для телефонов" },
    step: { uz: "APK faylni yuklab oling", en: "Download the APK file", ru: "Скачайте APK" },
  },
  {
    id: "windows",
    name: { uz: "Windows", en: "Windows", ru: "Windows" },
    icon: Monitor,
    file: DOWNLOADS.windows,
    status: "available",
    description: { uz: "Kompyuter uchun o'rnatuvchi (.exe)", en: "Installer for PC (.exe)", ru: "Установщик для ПК (.exe)" },
    step: { uz: "Setup faylni ishga tushiring", en: "Run the setup file", ru: "Запустите установщик" },
  },
  {
    id: "mac",
    name: { uz: "macOS", en: "macOS", ru: "macOS" },
    icon: Apple,
    file: "#desktop",
    status: "web",
    description: { uz: "Brauzerdan o'rnatiladi (PWA)", en: "Install from browser (PWA)", ru: "Через браузер (PWA)" },
    step: { uz: "Safari: Fayl → «Dock'ga qo'shish»", en: "Safari: File → Add to Dock", ru: "Safari: Файл → В Dock" },
  },
  {
    id: "linux",
    name: { uz: "Linux", en: "Linux", ru: "Linux" },
    icon: Globe,
    file: DOWNLOADS.linux,
    status: "available",
    description: { uz: "Linux uchun tayyor ilova (.tar.gz)", en: "Ready app for Linux (.tar.gz)", ru: "Готовое приложение для Linux (.tar.gz)" },
    step: { uz: "Arxivni ochib, Mendora faylini ishga tushiring", en: "Extract and run the Mendora file", ru: "Распакуйте и запустите Mendora" },
  },
];

export default function DownloadPage() {
  const { t } = useI18n();
  const [device, setDevice] = useState<"mobile" | "desktop">("desktop");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");

  useEffect(() => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    setDevice(isMobile ? "mobile" : "desktop");

    const url = window.location.origin + "/Mendora.apk";
    setDownloadUrl(url);

    // QR-kodni o'zimiz yasaymiz (tashqi saytga bog'liq emas)
    QRCode.toDataURL(url, { width: 512, margin: 2, color: { dark: "#0f172a", light: "#ffffff" } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(""));
  }, []);

  const handleCopy = async () => {
    // 1-usul: zamonaviy API. 2-usul (zaxira): yashirin textarea.
    try {
      await navigator.clipboard.writeText(downloadUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = downloadUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {}
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Mendora",
          text: "Mendora ilovasini yuklab oling!",
          url: downloadUrl,
        });
      } catch {}
    } else {
      handleCopy();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white pt-16 pb-24 lg:pt-32 lg:pb-40">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50/50 to-transparent" />
        <div className="container relative mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-bold text-brand-700 mb-6 animate-fade-in">
            <Zap className="h-4 w-4 fill-brand-500" />
            <span>{t("app.tagline")}</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-ink-900 sm:text-6xl mb-6 animate-fade-in">
            {t("app.name")} <br />
            <span className="text-brand-600">Har qanday qurilmada</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-ink-500 mb-10 animate-fade-in">
            O'qishni osonlashtiruvchi AI yordamchingizni hoziroq yuklab oling va imkoniyatlardan bahramand bo'ling.
          </p>

          <div className="flex flex-wrap justify-center gap-4 animate-fade-in">
            <a 
              href={DOWNLOADS.android} 
              download
              className="flex items-center gap-2 rounded-full bg-brand-600 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-brand-200 hover:bg-brand-700 transition-all hover:scale-105"
            >
              <Download className="h-5 w-5" />
              {device === "mobile" ? "Hozir yuklab olish (APK)" : "Android (APK)"}
            </a>
            <a
              href={DOWNLOADS.windows}
              download
              className="flex items-center gap-2 rounded-full bg-ink-900 px-8 py-4 text-lg font-bold text-white shadow-lg hover:bg-ink-700 transition-all hover:scale-105"
            >
              <Monitor className="h-5 w-5" />
              Windows (.exe)
            </a>
            <a
              href={DOWNLOADS.linux}
              download
              className="flex items-center gap-2 rounded-full bg-white border border-ink-200 px-8 py-4 text-lg font-bold text-ink-700 hover:bg-ink-50 transition-all hover:scale-105"
            >
              <Globe className="h-5 w-5" />
              Linux (.tar.gz)
            </a>
            <a
              href="/home"
              className="flex items-center gap-2 rounded-full bg-emerald-600 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all hover:scale-105"
            >
              <Chrome className="h-5 w-5" />
              Web (brauzerda)
            </a>
            <a 
              href="#platforms"
              className="flex items-center gap-2 rounded-full bg-white border border-ink-200 px-8 py-4 text-lg font-bold text-ink-700 hover:bg-ink-50 transition-all"
            >
              Barcha versiyalar
            </a>
          </div>
          {device === "mobile" && (
            <p className="mt-4 text-sm font-medium text-brand-600 animate-fade-in">
              ✓ Qurilmangiz aniqlandi: Android — tugmani bosing!
            </p>
          )}
        </div>
      </section>

      {/* Platforms Grid */}
      <section id="platforms" className="container mx-auto px-4 -mt-16 relative z-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {PLATFORMS.map((platform) => (
            <div 
              key={platform.id}
              className={cn(
                "group relative overflow-hidden rounded-3xl border bg-white p-8 transition-all duration-300",
                platform.status === "available" || platform.status === "web" || platform.status === "online"
                  ? "border-ink-200 shadow-card hover:shadow-pop hover:-translate-y-1" 
                  : "border-ink-100 bg-ink-50/50 opacity-75"
              )}
            >
              <div className={cn(
                "mb-6 flex h-14 w-14 items-center justify-center rounded-2xl transition-colors",
                platform.status === "available" || platform.status === "web" || platform.status === "online" ? "bg-brand-50 text-brand-600" : "bg-ink-100 text-ink-400"
              )}>
                <platform.icon className="h-7 w-7" />
              </div>
              
              <h3 className="text-xl font-bold text-ink-900">{platform.name.uz}</h3>
              <p className="mt-2 text-sm text-ink-500">{platform.description.uz}</p>

              {platform.status === "available" ? (
                <a 
                  href={platform.file} 
                  download
                  className="mt-6 flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  Hozir yuklab olish <ArrowRight className="h-4 w-4" />
                </a>
              ) : platform.status === "online" ? (
                <a
                  href={platform.file}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
                >
                  Brauzerda ochish <ArrowRight className="h-4 w-4" />
                </a>
              ) : platform.status === "web" ? (
                <a
                  href="#desktop"
                  className="mt-6 flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  O'rnatish yo'li <ArrowRight className="h-4 w-4" />
                </a>
              ) : (
                <span className="mt-6 inline-block text-xs font-bold uppercase tracking-wider text-ink-400">
                  Tez orada...
                </span>
              )}

              {(platform.status === "web" || platform.status === "online") && (
                <p className="mt-2 text-xs leading-relaxed text-ink-400">{platform.step.uz}</p>
              )}

              {platform.status === "coming-soon" && (
                <div className="absolute top-4 right-4">
                  <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-bold text-ink-500">
                    SOON
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Desktop (Windows / macOS / Linux) — PWA o'rnatish */}
      <section id="desktop" className="container mx-auto px-4 pt-24">
        <div className="rounded-[3rem] border border-ink-200 bg-white p-8 md:p-14 shadow-card">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Windows · macOS · Linux
              </span>
              <h2 className="mt-4 text-3xl font-extrabold text-ink-900 sm:text-4xl">
                Kompyuterga <span className="text-brand-600">bir bosishda</span> o'rnatish
              </h2>
              <p className="mt-4 text-ink-500">
                Mendora brauzeringiz orqali o'rnatiladi (PWA texnologiyasi): ish stolida o'z ikonkasi bilan
                alohida oynada ochiladi. Yuklab olish va virus tekshiruvi shart emas.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <InstallAppButton />
                <a
                  href="#platforms"
                  className="text-sm font-bold text-ink-500 underline decoration-ink-200 underline-offset-4 hover:text-ink-700"
                >
                  Mobil versiya (APK)
                </a>
              </div>
              <p className="mt-3 text-xs text-ink-400">
                Tugma bosilmasa — brauzeringiz o'rnatishni hozircha qo'llab-quvvatlamayapti. Quyidagi qadamlarni bajaring.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  icon: Monitor,
                  title: "Windows (Chrome yoki Edge)",
                  steps: "O'ng yuqoridagi «⋮» yoki «…» menyu → «Ilovani o'rnatish» / «Install app».",
                },
                {
                  icon: Apple,
                  title: "macOS (Safari 17+)",
                  steps: "Menyudan «Fayl» → «Dock'ga qo'shish» (Add to Dock). Chrome'da: «⋮» → «Install».",
                },
                {
                  icon: Globe,
                  title: "Linux (Chrome / Chromium)",
                  steps: "Manzil qatoridagi o'rnatish belgisini bosing yoki «⋮» → «Install app».",
                },
              ].map((item) => (
                <div key={item.title} className="flex gap-4 rounded-2xl border border-ink-100 bg-ink-50/60 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600 shadow-sm">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-ink-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-ink-500">{item.steps}</p>
                  </div>
                </div>
              ))}
              <p className="pt-1 text-xs text-ink-400">
                Eslatma: Windows (.exe) va Linux (.tar.gz) tayyor fayllar yuqoridagi kartochkalardan yuklab olinadi.
                macOS uchun hozircha shu PWA versiya ishlatiladi.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QR Code & Smart Section */}
      <section className="container mx-auto px-4 py-24">
        <div className="rounded-[3rem] bg-ink-900 p-8 md:p-16 text-white overflow-hidden relative">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-brand-600/20 blur-[120px] rounded-full" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-96 h-96 bg-fuchsia-600/20 blur-[120px] rounded-full" />

          <div className="grid lg:grid-cols-2 gap-16 items-center relative z-10">
            <div>
              <h2 className="text-3xl font-extrabold sm:text-4xl mb-6">
                Kompyuterda ko'ryapsizmi? <br />
                <span className="text-brand-400">Telefoningizga o'tkazing!</span>
              </h2>
              <p className="text-lg text-ink-300 mb-8">
                QR-kodni skanerlang va Mendora ilovasini bir zumda telefoningizga o'rnating. 
                Hamma narsa juda oson!
              </p>
              
              <div className="space-y-4">
                {[
                  { icon: ShieldCheck, text: "Xavfsiz va ishonchli yuklash" },
                  { icon: Zap, text: "Tezkor o'rnatish" },
                  { icon: CheckCircle2, text: "Barcha funksiyalar to'liq" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-ink-200">
                    <item.icon className="h-5 w-5 text-brand-400" />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="relative p-6 bg-white rounded-[2.5rem] shadow-2xl">
                {qrDataUrl ? (
                  <img 
                    src={qrDataUrl}
                    alt="QR Code to download Mendora"
                    className="w-48 h-48 sm:w-64 sm:h-64"
                  />
                ) : (
                  <div className="w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center text-ink-400">
                    <QrCode className="h-16 w-16 animate-pulse" />
                  </div>
                )}
                <div className="absolute -bottom-4 -right-4 bg-brand-600 text-white p-3 rounded-2xl shadow-lg">
                  <QrCode className="h-6 w-6" />
                </div>
              </div>
              <p className="mt-8 text-sm text-ink-400 font-medium">
                Skanerlash uchun kamerangizdan foydalaning
              </p>
              
              {/* Copy & Share buttons */}
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 px-5 py-2.5 text-sm font-bold text-white transition-all border border-white/20"
                >
                  {copied ? <Check className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Nusxalandi!" : "Havolani nusxalash"}
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 rounded-full bg-brand-600 hover:bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition-all"
                >
                  <Share2 className="h-4 w-4" />
                  Do'stga yuborish
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer-like info */}
      <footer className="container mx-auto px-4 text-center pb-12">
        <p className="text-ink-400 text-sm">
          © {new Date().getFullYear()} Mendora AI. Barcha huquqlar himoyalangan.
        </p>
      </footer>
    </div>
  );
}
