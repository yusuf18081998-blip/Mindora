export interface TrueFalseItem {
  id: string;
  text: string;
  answer: boolean;
  note: string;
}

export const TRUE_FALSE: TrueFalseItem[] = [
  { id: "tf1", text: "1 kilometr = 1000 metr", answer: true, note: "1 km = 1000 m." },
  { id: "tf2", text: "Yer Quyosh atrofida aylanadi", answer: true, note: "Bir yilda to'liq aylanadi." },
  { id: "tf3", text: "Suvning qaynash temperaturasi 90 °C", answer: false, note: "100 °C (normal sharoitda)." },
  { id: "tf4", text: "Python — dasturlash tili", answer: true, note: "Ha, 1991-yilda yaratilgan." },
  { id: "tf5", text: "Uchburchakning burchaklari yig'indisi 360°", answer: false, note: "180°." },
  { id: "tf6", text: "DNKda uratsil uchraydi", answer: false, note: "Uratsil RNKda bo'ladi." },
  { id: "tf7", text: "O'zbekiston poytaxti — Toshkent", answer: true, note: "1991-yildan poytaxt." },
  { id: "tf8", text: "2⁵ = 32", answer: true, note: "2×2×2×2×2 = 32." },
  { id: "tf9", text: "Ingliz tilida 'children' — birlik son", answer: false, note: "Ko'plik: child → children." },
  { id: "tf10", text: "Fotosintez qorong'ilikda kechadi", answer: false, note: "Yorug'lik kerak." },
  { id: "tf11", text: "0,5 = 50%", answer: true, note: "0,5 × 100 = 50%." },
  { id: "tf12", text: "HTML — ma'lumotlar bazasi tili", answer: false, note: "HTML — sahifa tuzilishi tili." },
  { id: "tf13", text: "Yorug'lik suvda havodagidan tezroq tarqaladi", answer: false, note: "Suvda sekinroq." },
  { id: "tf14", text: "1 bayt = 8 bit", answer: true, note: "Standart o'lchov." },
  { id: "tf15", text: "Al-Xorazmiy algebra faniga asos solgan olimlardan", answer: true, note: "'Al-jabr' asari bilan mashhur." },
];

export interface MatchPair {
  id: string;
  term: string;
  definition: string;
}

export const MATCH_PAIRS: MatchPair[] = [
  { id: "mp1", term: "Mitoxondriya", definition: "Hujayraning energiya ishlab chiqaruvchi organoidi" },
  { id: "mp2", term: "Fotosintez", definition: "O'simliklarning yorug'lik bilan organik modda hosil qilishi" },
  { id: "mp3", term: "Algoritm", definition: "Masalani yechishning aniq qadamlar ketma-ketligi" },
  { id: "mp4", term: "Konstitutsiya", definition: "Davlatning asosiy qonuni" },
  { id: "mp5", term: "Om qonuni", definition: "U = I · R bog'lanishi" },
  { id: "mp6", term: "Gipotenuza", definition: "To'g'ri burchak qarshisidagi tomon" },
  { id: "mp7", term: "Plazma", definition: "Qonning suyuq qismi" },
  { id: "mp8", term: "Bit", definition: "Axborotning eng kichik o'lchov birligi" },
];

/** Tez matematika uchun tasodifiy sodda misol */
export function randomMathTask(): { text: string; answer: number } {
  const type = Math.floor(Math.random() * 4);
  const a = 2 + Math.floor(Math.random() * 19);
  const b = 2 + Math.floor(Math.random() * 19);
  if (type === 0) return { text: `${a} + ${b} = ?`, answer: a + b };
  if (type === 1) {
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    return { text: `${big} − ${small} = ?`, answer: big - small };
  }
  if (type === 2) {
    const x = 2 + Math.floor(Math.random() * 11);
    const y = 2 + Math.floor(Math.random() * 9);
    return { text: `${x} × ${y} = ?`, answer: x * y };
  }
  const y = 2 + Math.floor(Math.random() * 9);
  const res = 2 + Math.floor(Math.random() * 9);
  return { text: `${y * res} ÷ ${y} = ?`, answer: res };
}

/** Ism bo'yicha barqaror "raqib" javob ehtimoli (0.55 - 0.85) */
export function aiAccuracy(name: string): number {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return 0.55 + (sum % 31) / 100;
}
