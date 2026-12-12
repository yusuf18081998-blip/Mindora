/**
 * Slayd dizayn uslublari.
 * Har bir uslubda:
 *  - bg / panel / text / muted: brauzerda ko'rsatish uchun Tailwind klasslari
 *  - pptxBg / pptxText / pptxAccent: PPTX (PowerPoint) fayli uchun HEX ranglar
 */
export interface SlideStyle {
  id: string;
  name: Record<"uz" | "ru" | "en", string>;
  bg: string;
  panel: string;
  text: string;
  muted: string;
  bar: string;
  pptxBg: string;
  pptxText: string;
  pptxAccent: string;
}

export const SLIDE_STYLES: SlideStyle[] = [
  {
    id: "aurora",
    name: { uz: "Aurora", ru: "Аврора", en: "Aurora" },
    bg: "bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500",
    panel: "bg-white/12",
    text: "text-white",
    muted: "text-white/75",
    bar: "bg-white",
    pptxBg: "312E81",
    pptxText: "FFFFFF",
    pptxAccent: "A5B4FC",
  },
  {
    id: "midnight",
    name: { uz: "Tungi osmon", ru: "Полночь", en: "Midnight" },
    bg: "bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900",
    panel: "bg-white/10",
    text: "text-white",
    muted: "text-white/70",
    bar: "bg-cyan-300",
    pptxBg: "0F172A",
    pptxText: "F8FAFC",
    pptxAccent: "67E8F9",
  },
  {
    id: "sunset",
    name: { uz: "Quyosh botishi", ru: "Закат", en: "Sunset" },
    bg: "bg-gradient-to-br from-orange-500 via-rose-500 to-purple-600",
    panel: "bg-white/15",
    text: "text-white",
    muted: "text-white/80",
    bar: "bg-amber-200",
    pptxBg: "7C2D12",
    pptxText: "FFFFFF",
    pptxAccent: "FDBA74",
  },
  {
    id: "forest",
    name: { uz: "Yashil vodi", ru: "Изумруд", en: "Forest" },
    bg: "bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700",
    panel: "bg-white/12",
    text: "text-white",
    muted: "text-white/75",
    bar: "bg-emerald-200",
    pptxBg: "064E3B",
    pptxText: "FFFFFF",
    pptxAccent: "6EE7B7",
  },
  {
    id: "ocean",
    name: { uz: "Okean", ru: "Океан", en: "Ocean" },
    bg: "bg-gradient-to-br from-sky-600 via-blue-700 to-indigo-800",
    panel: "bg-white/12",
    text: "text-white",
    muted: "text-white/75",
    bar: "bg-sky-200",
    pptxBg: "0C4A6E",
    pptxText: "FFFFFF",
    pptxAccent: "7DD3FC",
  },
  {
    id: "sand",
    name: { uz: "Qumli sahro", ru: "Песок", en: "Sand" },
    bg: "bg-gradient-to-br from-amber-100 via-orange-100 to-rose-100",
    panel: "bg-white/60",
    text: "text-ink-900",
    muted: "text-ink-600",
    bar: "bg-amber-500",
    pptxBg: "FEF3C7",
    pptxText: "1E293B",
    pptxAccent: "B45309",
  },
  {
    id: "graphite",
    name: { uz: "Grafit", ru: "Графит", en: "Graphite" },
    bg: "bg-gradient-to-br from-zinc-800 via-zinc-900 to-neutral-800",
    panel: "bg-white/10",
    text: "text-white",
    muted: "text-white/70",
    bar: "bg-lime-300",
    pptxBg: "27272A",
    pptxText: "FAFAFA",
    pptxAccent: "BEF264",
  },
];

export function getStyle(id: string): SlideStyle {
  return SLIDE_STYLES.find((s) => s.id === id) ?? SLIDE_STYLES[0];
}
