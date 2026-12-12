/** @type {import('next').NextConfig} */
const isStatic = process.env.STATIC_BUILD === "1";

const nextConfig = {
  reactStrictMode: true,
  // .exe / .tar.gz / .apk fayllar brauzerda ochilmasdan, to'g'ridan-to'g'ri yuklanadi
  async headers() {
    return [
      {
        source: "/downloads/:path*",
        headers: [
          { key: "Content-Disposition", value: "attachment" },
        ],
      },
      {
        source: "/Mendora.apk",
        headers: [
          { key: "Content-Disposition", value: "attachment" },
        ],
      },
    ];
  },
  // STATIC_BUILD=1 bo'lganda Next oddiy HTML/CSS/JS fayllar chiqaradi.
  // Bu fayllar APK (Capacitor) ichiga solinadi va ilova internetsiz ham ochiladi.
  ...(isStatic ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
