import type { LiveQuestion, QuestionSet, TestQuestion, TestSet } from "@/lib/types";

/** Qisqa yozish uchun yordamchi funksiyalar */
const q = (
  id: string,
  text: string,
  options: string[],
  correct: number,
  explanation: string,
): TestQuestion => ({ id, text, options, correct, explanation });

const lq = (id: string, text: string, options: string[], correct: number): LiveQuestion => ({
  id,
  text,
  options,
  correct,
});

/* ============================ DTM / TESTLAR ============================ */

export const TEST_SETS: TestSet[] = [
  {
    id: "math-2025",
    subject: "Matematika",
    year: "2025",
    minutes: 15,
    questions: [
      q("m1", "2x + 5 = 15 tenglamada x nechaga teng?", ["2", "5", "10", "7"], 1,
        "2x = 15 - 5 = 10, demak x = 10 : 2 = 5."),
      q("m2", "(a + b)² formulasi qanday yoyiladi?", ["a² + b²", "a² + 2ab + b²", "a² - 2ab + b²", "2a + 2b"], 1,
        "Kvadrat yig'indi: (a + b)² = a² + 2ab + b²."),
      q("m3", "3, 6, 12, 24, ... ketma-ketlikning keyingi hadi nechaga teng?", ["36", "48", "30", "44"], 1,
        "Har bir had oldingisidan 2 marta katta: 24 × 2 = 48."),
      q("m4", "To'g'ri burchakli uchburchakda katetlar 3 va 4. Gipotenuza necha?", ["5", "6", "7", "12"], 0,
        "Pifagor teoremasi: √(3² + 4²) = √25 = 5."),
      q("m5", "20 sonining 15% i nechaga teng?", ["2", "3", "4", "5"], 1,
        "20 × 0,15 = 3."),
      q("m6", "x² - 9 = 0 tenglamaning ildizlari?", ["±3", "±9", "3", "9"], 0,
        "x² = 9, demak x = ±3 (ikkita ildiz bor)."),
    ],
  },
  {
    id: "english-2025",
    subject: "Ingliz tili",
    year: "2025",
    minutes: 15,
    questions: [
      q("e1", "Choose the correct form: She ___ to school every day.", ["go", "goes", "going", "gone"], 1,
        "Uchinchi shaxs birlikda (she/he/it) fe'lga -s qo'shiladi: goes."),
      q("e2", "Past Simple: They ___ a film yesterday.", ["watch", "watched", "watching", "watches"], 1,
        "Yesterday — o'tgan zamon belgisi, shuning uchun watched."),
      q("e3", "What is the synonym of 'important'?", ["tiny", "significant", "boring", "slow"], 1,
        "Significant = muhim, ahamiyatli."),
      q("e4", "Choose the correct preposition: I am interested ___ biology.", ["on", "at", "in", "for"], 2,
        "Interested in — qo'zg'almas birikma: interested in + ot/fe'l."),
      q("e5", "Present Perfect: I ___ my homework already.", ["finish", "finished", "have finished", "finishing"], 2,
        "Already so'zi Present Perfect (have/has + V3) bilan ishlatiladi."),
      q("e6", "The opposite of 'increase' is ...", ["rise", "grow", "decrease", "expand"], 2,
        "Increase — oshmoq; decrease — kamaymoq."),
    ],
  },
  {
    id: "physics-2025",
    subject: "Fizika",
    year: "2025",
    minutes: 15,
    questions: [
      q("p1", "Jism 10 m/s tezlik bilan 5 sekund yurdi. Bosib o'tgan yo'l?", ["2 m", "15 m", "50 m", "5 m"], 2,
        "S = v · t = 10 × 5 = 50 m."),
      q("p2", "Nyutonning ikkinchi qonuni qanday yoziladi?", ["F = m / a", "F = m · a", "F = a / m", "F = m + a"], 1,
        "Kuch = massa × tezlanish, ya'ni F = ma."),
      q("p3", "Erkin tushish tezlanishi taxminan nechaga teng?", ["1,6 m/s²", "9,8 m/s²", "20 m/s²", "0 m/s²"], 1,
        "Yer yuzida g ≈ 9,8 m/s²."),
      q("p4", "Quvvat qanday formula bilan topiladi?", ["N = A · t", "N = A / t", "N = t / A", "N = m · g"], 1,
        "Quvvat = bajarilgan ish / vaqt: N = A / t."),
      q("p5", "Elektr toki qaysi qonun bilan hisoblanadi (U = I · R)?", ["Om qonuni", "Nyuton qonuni", "Paskal qonuni", "Arximed qonuni"], 0,
        "Om qonuni: kuchlanish = tok kuchi × qarshilik."),
    ],
  },
  {
    id: "biology-2025",
    subject: "Biologiya",
    year: "2025",
    minutes: 15,
    questions: [
      q("b1", "Hujayraning energiya markazi qaysi organoid?", ["Ribosoma", "Mitoxondriya", "Yadro", "Vakuola"], 1,
        "Mitoxondriyada nafas olish jarayonida ATF sintezlanadi."),
      q("b2", "Fotosintez qaysi organoidda kechadi?", ["Xloroplast", "Yadrocha", "Lizosoma", "Sitoplazma"], 0,
        "Xloroplast tarkibidagi xlorofill yorug'lik energiyasini yutadi."),
      q("b3", "Qonning suyuq qismi qanday ataladi?", ["Plazma", "Trombosit", "Leykotsit", "Eritrotsit"], 0,
        "Qon plazmasi — qonning suyuq qismi (taxminan 55%)."),
      q("b4", "DNK qanday azotli asoslarni o'z ichiga olmaydi?", ["Adenin", "Timin", "Uratsil", "Guanin"], 2,
        "Uratsil RNKda uchraydi, DNKda esa timin bo'ladi."),
      q("b5", "Yurak necha kamerali organdir (inson)?", ["2", "3", "4", "5"], 2,
        "Inson yuragi 4 kamerali: 2 bo'lmacha va 2 qorincha."),
    ],
  },
  {
    id: "history-2025",
    subject: "Tarix",
    year: "2025",
    minutes: 15,
    questions: [
      q("h1", "O'zbekiston Mustaqillik kuni qachon nishonlanadi?", ["1 sentabr", "8 dekabr", "1 yanvar", "9 may"], 0,
        "1991-yil 1-sentabrda O'zbekiston Respublikasi mustaqilligi e'lon qilindi."),
      q("h2", "Amir Temur davlati poytaxti qaysi shahar edi?", ["Buxoro", "Samarqand", "Xiva", "Toshkent"], 1,
        "Amir Temur davlati poytaxti — Samarqand."),
      q("h3", "Buyuk ipak yo'li asosan qaysi maqsadda ishlatilgan?", ["Harbiy yurishlar", "Savdo va madaniyat almashinuvi", "Faqat ziyorat", "Qishloq xo'jaligi"], 1,
        "Buyuk ipak yo'li savdo, hunarmandchilik va madaniyatlar almashinuvini ta'minlagan."),
      q("h4", "Al-Xorazmiy qaysi fanlarga hissa qo'shgan?", ["Faqat tibbiyot", "Matematika va astronomiya", "Faqat she'riyat", "Geologiya"], 1,
        "Al-Xorazmiy algebra va algoritm tushunchalariga asos solgan."),
      q("h5", "O'zbekiston Konstitutsiyasi qaysi yilda qabul qilingan?", ["1989", "1991", "1992", "1995"], 2,
        "O'zbekiston Respublikasi Konstitutsiyasi 1992-yil 8-dekabrda qabul qilingan."),
    ],
  },
  {
    id: "it-2025",
    subject: "Informatika",
    year: "2025",
    minutes: 15,
    questions: [
      q("i1", "1 kilobayt necha baytga teng?", ["100", "1000", "1024", "512"], 2,
        "1 KB = 1024 bayt (ikkilik tizimda)."),
      q("i2", "HTML nima uchun ishlatiladi?", ["Ma'lumotlar bazasi", "Veb sahifa tuzilishi", "Rasm tahrirlash", "Operatsion tizim"], 1,
        "HTML — veb sahifaning tuzilishini (matn, sarlavha, rasm) belgilaydi."),
      q("i3", "Kodda takrorlanuvchi amalni qaysi operator bajaradi?", ["if", "for", "let", "class"], 1,
        "for — sikl (takrorlash) operatori."),
      q("i4", "Ikkilik sanoqda 101 soni o'nlikda nechaga teng?", ["3", "4", "5", "6"], 2,
        "1×4 + 0×2 + 1×1 = 5."),
      q("i5", "Ma'lumotlar bazasida yozuvlarni tanlash uchun qaysi buyruq ishlatiladi?", ["SELECT", "PRINT", "OPEN", "DELETE ALL"], 0,
        "SELECT — jadvaldan ma'lumot tanlab olish buyrug'i."),
    ],
  },
];

/* ======================= JONLI SINF SAVOLLARI ======================= */

export const QUESTION_SETS: QuestionSet[] = [
  {
    id: "live-math",
    title: "Matematika: tez hisob",
    subject: "Matematika",
    questions: [
      lq("lm1", "7 × 8 = ?", ["54", "56", "58", "64"], 1),
      lq("lm2", "144 sonining kvadrat ildizi?", ["10", "11", "12", "14"], 2),
      lq("lm3", "25% of 80 = ?", ["15", "20", "25", "40"], 1),
      lq("lm4", "Uchburchak burchaklari yig'indisi?", ["90°", "180°", "270°", "360°"], 1),
      lq("lm5", "x + 12 = 30, x = ?", ["12", "18", "24", "42"], 1),
      lq("lm6", "5! (besh faktorial) = ?", ["25", "60", "120", "625"], 2),
    ],
  },
  {
    id: "live-english",
    title: "Ingliz tili: so'z boyligi",
    subject: "Ingliz tili",
    questions: [
      lq("le1", "Choose the correct: He ___ a doctor.", ["are", "is", "am", "be"], 1),
      lq("le2", "What is the opposite of 'hot'?", ["warm", "cold", "dry", "soft"], 1),
      lq("le3", "Plural of 'child' is ...", ["childs", "childes", "children", "childrens"], 2),
      lq("le4", "I ___ in Tashkent since 2015.", ["live", "lived", "have lived", "living"], 2),
      lq("le5", "'Quickly' is an ...", ["noun", "adjective", "adverb", "verb"], 2),
      lq("le6", "Which word means 'foydali'?", ["useless", "useful", "huge", "quiet"], 1),
    ],
  },
  {
    id: "live-it",
    title: "Informatika: asoslar",
    subject: "Informatika",
    questions: [
      lq("li1", "CPU nima vazifani bajaradi?", ["Rasm chiqaradi", "Hisoblash va boshqarish", "Faqat saqlaydi", "Internet beradi"], 1),
      lq("li2", "Qaysi biri dasturlash tili?", ["Python", "HTML rang", "Wi-Fi", "RAM"], 0),
      lq("li3", "1 GB necha MB?", ["100", "512", "1024", "2048"], 2),
      lq("li4", "CSS nima uchun kerak?", ["Tuzilish", "Dizayn va ranglar", "Ma'lumot saqlash", "Server ishlatish"], 1),
      lq("li5", "Algoritm bu ...", ["kompyuter turi", "aniq qadamlar ketma-ketligi", "dasturlash tili", "xotira hajmi"], 1),
      lq("li6", "Ikkilik sanoq tizimida nechta raqam bor?", ["2", "8", "10", "16"], 0),
    ],
  },
  {
    id: "live-history",
    title: "Tarix: O'zbekiston",
    subject: "Tarix",
    questions: [
      lq("lh1", "O'zbekiston mustaqilligi qaysi yilda e'lon qilingan?", ["1989", "1990", "1991", "1992"], 2),
      lq("lh2", "Samarqanddagi mashhur maydon nomi?", ["Registon", "Chorsu", "Ark", "Ichan Qal'a"], 0),
      lq("lh3", "Al-Xorazmiy qaysi fan bilan mashhur?", ["Algebra", "Tibbiyot", "Musiqa", "Geologiya"], 0),
      lq("lh4", "Buyuk ipak yo'li qayerdan boshlangan (asosan)?", ["Xitoy", "Misr", "Rim", "Hindiston"], 0),
      lq("lh5", "O'zbekiston Konstitutsiyasi qaysi yilda qabul qilingan?", ["1990", "1991", "1992", "1993"], 2),
      lq("lh6", "Amir Temur saltanati poytaxti?", ["Buxoro", "Samarqand", "Xiva", "Shahrisabz"], 1),
    ],
  },
  {
    id: "live-bio",
    title: "Biologiya: tirik organizm",
    subject: "Biologiya",
    questions: [
      lq("lb1", "Fotosintez uchun nima zarur?", ["Qorong'ilik", "Yorug'lik va suv", "Faqat kislorod", "Temir"], 1),
      lq("lb2", "Hujayraning irsiy axboroti qayerda saqlanadi?", ["Yadro", "Membrana", "Sitoplazma", "Vakuola"], 0),
      lq("lb3", "Qon orqali kislorod tashiydigan hujayra?", ["Leykotsit", "Eritrotsit", "Trombosit", "Neyron"], 1),
      lq("lb4", "O'simliklar qaysi gazni yutadi?", ["Kislorod", "Azot", "Karbonat angidrid", "Vodorod"], 2),
      lq("lb5", "Inson tanasida nechta suyak bor (kattalarda)?", ["106", "206", "306", "156"], 1),
    ],
  },
];
