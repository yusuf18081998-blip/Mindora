import type { Metadata, Viewport } from "next";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth";
import { PwaRegister } from "@/components/pwa";

export const metadata: Metadata = {
  title: "Mendora — o'quv va AI yordamchi platforma",
  description:
    "O'quvchilar, talabalar va o'qituvchilar uchun AI yordamida slayd, referat, test va jonli sinf o'yinlari.",
  manifest: "/manifest.webmanifest",
  applicationName: "Mendora",
  appleWebApp: {
    capable: true,
    title: "Mendora",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#4f46e5",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz">
      <body className="min-h-screen">
        <PwaRegister />
        <I18nProvider>
          <AuthProvider>{children}</AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
