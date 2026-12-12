import type { DocKind, DocSection, Lang, Slide, SlideLayout } from "@/lib/types";
import { uid } from "@/lib/utils";

/* ============================ TIL PAKETLARI ============================ */

interface Pack {
  subtitle: (audience: string) => string;
  sections: string[];
  closingTitle: string;
  closingBullets: (topic: string) => string[];
  bullets: ((topic: string, i: number) => string[])[];
  notes: (title: string, topic: string, audience: string) => string;
  visual: (i: number) => string;
  intro: (topic: string) => string[];
  body: (heading: string, topic: string) => string[];
  conclusion: (topic: string) => string[];
  references: (topic: string) => string[];
}

const packs: Record<Lang, Pack> = {
  uz: {
    subtitle: (a) => (a ? `Auditoriya: ${a}` : "O'quv taqdimoti"),
    sections: [
      "Kirish: mavzu nima uchun muhim",
      "Asosiy tushunchalar va ta'riflar",
      "Tarixiy rivojlanish va shakllanishi",
      "Nazariy asoslar",
      "Amaliy misollar va qo'llanish",
      "Tahlil: imkoniyatlar va cheklovlar",
      "Zamonaviy yondashuvlar",
      "Asosiy raqamlar va statistika",
      "Muammolar va yechim yo'llari",
      "Kelajak istiqbollari",
      "Mavzuga oid qiziqarli faktlar",
      "Xulosa fikrlar",
    ],
    closingTitle: "Xulosa va savollar",
    closingBullets: (t) => [
      `«${t}» mavzusining asosiy g'oyalari takrorlandi`,
      "Kalit xulosalar: muhimlik, amaliy qo'llanish, kelajak",
      "Savollaringiz bormi?",
    ],
    bullets: [
      (t) => [
        `«${t}» — mavzuning mohiyati va asosiy g'oyasi`,
        "Nega bu mavzu bugun muhim?",
        "Hayotiy misol va kundalik bog'lanish",
        "Muhokama uchun savol",
      ],
      (t) => [
        "Kalit atamalar va ularning sodda izohi",
        `${t} bo'yicha 3 asosiy fakt`,
        "Amaliy qo'llanish sohalari",
        "Taqqoslash: afzallik va kamchilik",
      ],
      (t) => [
        "Muammo: nimasi qiyin?",
        "Yechim yo'llari va tavsiyalar",
        `${t} bo'yicha amaliy maslahat`,
        "Nazorat savoli: nima esda qoldi?",
      ],
      (t) => [
        "Mavzu bo'yicha asosiy raqamlar",
        "Tadqiqot va manbalar haqida qisqacha",
        `${t} bo'yicha xulosa kuzatuvi`,
        "Keyingi qadam: nimani o'rganish kerak?",
      ],
    ],
    notes: (title, topic, audience) =>
      `Bu slaydda «${title}» haqida gapiring (45–60 soniya). Mavzu: ${topic}. Auditoriya: ${
        audience || "o'quvchilar"
      }. Bitta hayotiy misol keltiring va auditoriyaga savol bering.`,
    visual: (i) =>
      [
        "Chapda matn, o'ngda katta ikonka",
        "To'liq fon rasm + yarim shaffof matn paneli",
        "Markazda katta raqam/statistika va izoh",
        "Ikki ustun: muammo | yechim",
      ][i % 4],
    intro: (t) => [
      `Ushbu ishda «${t}» mavzusi o'rganiladi. Mavzuning dolzarbligi shundaki, u zamonaviy ta'lim va amaliy faoliyatda muhim o'rin tutadi.`,
      `Ishning maqsadi — ${t} bo'yicha nazariy bilimlarni jamlash va amaliy tavsiyalar ishlab chiqish. Vazifalar: adabiyotlarni o'rganish, asosiy tushunchalarni tahlil qilish va xulosalar shakllantirish.`,
      `Tadqiqot davomida ilmiy manbalar, darsliklar va amaliy kuzatuvlar asos qilib olindi.`,
    ],
    body: (h, t) => [
      `«${h}» bo'limida ${t} bo'yicha nazariy va amaliy jihatlar ko'rib chiqiladi. Mavzu doirasidagi asosiy tushunchalar tizimlashtirildi.`,
      `Tahlil natijasida ${t} bilan bog'liq uch asosiy omil aniqlandi: tizimlilik, amaliy qo'llanish va nazorat. Har bir omil bo'yicha misollar keltirildi.`,
      `Kuzatuvlar shuni ko'rsatadiki, mavzuni chuqur o'zlashtirish uchun nazariy bilim amaliyot bilan mustahkamlanishi zarur.`,
    ],
    conclusion: (t) => [
      `Xulosa qilib aytganda, «${t}» mavzusi nazariy va amaliy jihatdan muhim. Ish doirasida qo'yilgan maqsad va vazifalar bajarildi.`,
      `Mavzu bo'yicha quyidagi tavsiyalar ilgari suriladi: tizimli o'rganish, amaliy mashqlar va doimiy nazorat. Keyingi ishlarda mavzuning amaliy qismini chuqurlashtirish mumkin.`,
    ],
    references: (t) => [
      "O'zbekiston Respublikasining «Ta'lim to'g'risida»gi Qonuni. — Toshkent, 2020.",
      `«${t}» mavzusi bo'yicha ilmiy maqolalar to'plami. — Toshkent: Fan nashriyoti, 2023.`,
      "R. Karimov. Ta'lim texnologiyalari asoslari. — Toshkent: O'qituvchi, 2022.",
      `«${t}»: amaliy qo'llanma / tuzuvchi M. Aliyeva. — Toshkent, 2024.`,
      "www.ziyonet.uz — ZiyoNET ta'lim portali (murojaat sanasi: 2025).",
    ],
  },
  ru: {
    subtitle: (a) => (a ? `Аудитория: ${a}` : "Учебная презентация"),
    sections: [
      "Введение: почему тема важна",
      "Основные понятия и определения",
      "История и развитие",
      "Теоретические основы",
      "Практические примеры",
      "Анализ: возможности и ограничения",
      "Современные подходы",
      "Цифры и статистика",
      "Проблемы и пути решения",
      "Перспективы",
      "Интересные факты",
      "Итоговые выводы",
    ],
    closingTitle: "Выводы и вопросы",
    closingBullets: (t) => [
      `Повторили ключевые идеи темы «${t}»`,
      "Главные выводы: важность, применение, будущее",
      "Есть вопросы?",
    ],
    bullets: [
      (t) => [
        `«${t}» — суть и главная идея`,
        "Почему тема важна сегодня?",
        "Пример из жизни",
        "Вопрос для обсуждения",
      ],
      (t) => [
        "Ключевые термины и простое объяснение",
        `Три главных факта о ${t}`,
        "Сферы применения",
        "Сравнение: плюсы и минусы",
      ],
      (t) => [
        "Проблема: что сложно?",
        "Пути решения и советы",
        `Практический совет по теме ${t}`,
        "Контрольный вопрос",
      ],
      (t) => [
        "Главные цифры по теме",
        "Источники и исследования",
        "Вывод и наблюдение",
        "Следующий шаг",
      ],
    ],
    notes: (title, topic, audience) =>
      `На этом слайде расскажите о «${title}» (45–60 секунд). Тема: ${topic}. Аудитория: ${
        audience || "ученики"
      }. Приведите пример из жизни и задайте вопрос.`,
    visual: (i) => ["Текст слева, иконка справа", "Фон-фото + панель текста", "Большая цифра в центре", "Две колонки: проблема | решение"][i % 4],
    intro: (t) => [
      `В данной работе рассматривается тема «${t}». Актуальность темы обусловлена её значением в современном образовании и практике.`,
      `Цель работы — обобщить теоретические знания по теме ${t} и разработать практические рекомендации.`,
      `В ходе исследования использованы научные источники, учебники и практические наблюдения.`,
    ],
    body: (h, t) => [
      `В разделе «${h}» рассматриваются теоретические и практические аспекты темы ${t}. Основные понятия систематизированы.`,
      `В результате анализа выделены три ключевых фактора: системность, практическое применение и контроль.`,
      `Наблюдения показывают, что теория должна закрепляться практикой.`,
    ],
    conclusion: (t) => [
      `Таким образом, тема «${t}» важна как в теории, так и на практике. Цель работы достигнута.`,
      `Рекомендации: системное изучение, практические задания и постоянный контроль.`,
    ],
    references: (t) => [
      "Закон Республики Узбекистан «Об образовании». — Ташкент, 2020.",
      `Сборник научных статей по теме «${t}». — Ташкент: Фан, 2023.`,
      "Р. Каримов. Основы образовательных технологий. — Ташкент, 2022.",
      "www.ziyonet.uz — образовательный портал (дата обращения: 2025).",
    ],
  },
  en: {
    subtitle: (a) => (a ? `Audience: ${a}` : "Study presentation"),
    sections: [
      "Introduction: why this topic matters",
      "Key concepts and definitions",
      "History and development",
      "Theoretical background",
      "Practical examples",
      "Analysis: strengths and limits",
      "Modern approaches",
      "Numbers and statistics",
      "Problems and solutions",
      "Future outlook",
      "Interesting facts",
      "Final conclusions",
    ],
    closingTitle: "Conclusions & questions",
    closingBullets: (t) => [
      `We reviewed the key ideas of “${t}”`,
      "Main takeaways: importance, application, future",
      "Any questions?",
    ],
    bullets: [
      (t) => [
        `“${t}” — the core idea`,
        "Why does it matter today?",
        "A real-life example",
        "Question for discussion",
      ],
      (t) => [
        "Key terms explained simply",
        `Three main facts about ${t}`,
        "Where it is applied",
        "Compare: pros and cons",
      ],
      (t) => ["The challenge", "Possible solutions", `Practical tip on ${t}`, "Quick check question"],
      (t) => ["Key numbers", "Sources and research", "Main observation", "Next step"],
    ],
    notes: (title, topic, audience) =>
      `On this slide talk about “${title}” (45–60 seconds). Topic: ${topic}. Audience: ${
        audience || "students"
      }. Give one real-life example and ask a question.`,
    visual: (i) => ["Text left, big icon right", "Full-bleed image + text panel", "Big number in the center", "Two columns: problem | solution"][i % 4],
    intro: (t) => [
      `This paper explores the topic “${t}”. Its relevance comes from its role in modern education and practice.`,
      `The aim is to summarise theory on ${t} and to suggest practical recommendations.`,
      `Scientific sources, textbooks and practical observations were used in the research.`,
    ],
    body: (h, t) => [
      `The section “${h}” covers theoretical and practical aspects of ${t}. Key concepts were systematised.`,
      `The analysis highlights three key factors: consistency, practical use and control.`,
      `Observations show that theory must be reinforced with practice.`,
    ],
    conclusion: (t) => [
      `In conclusion, “${t}” is important both in theory and practice. The aim of the paper was achieved.`,
      `Recommendations: systematic study, practical tasks and regular feedback.`,
    ],
    references: (t) => [
      "Law of the Republic of Uzbekistan “On Education”. — Tashkent, 2020.",
      `Collection of research papers on “${t}”. — Tashkent: Fan, 2023.`,
      "R. Karimov. Foundations of educational technology. — Tashkent, 2022.",
      "www.ziyonet.uz — education portal (accessed 2025).",
    ],
  },
};

export function getPack(lang: Lang): Pack {
  return packs[lang] ?? packs.uz;
}

/* ============================== SLAYD REJA ============================== */

export interface OutlineItem {
  title: string;
  layout: SlideLayout;
}

const LAYOUT_CYCLE: SlideLayout[] = ["bullets", "two-col", "bullets", "stats", "quote", "bullets"];

export function mockSlideOutline(
  topic: string,
  count: number,
  lang: Lang,
  audience: string,
): { title: string; subtitle: string; items: OutlineItem[] } {
  const pack = getPack(lang);
  const safeCount = Math.min(25, Math.max(5, count));
  const inner = safeCount - 2; // sarlavha + xulosa
  const items: OutlineItem[] = [];
  items.push({ title: topic, layout: "title" });
  for (let i = 0; i < inner; i++) {
    items.push({
      title: pack.sections[i % pack.sections.length],
      layout: LAYOUT_CYCLE[i % LAYOUT_CYCLE.length],
    });
  }
  items.push({ title: pack.closingTitle, layout: "closing" });
  return { title: topic, subtitle: pack.subtitle(audience), items };
}

export function mockSlides(
  topic: string,
  outline: OutlineItem[],
  lang: Lang,
  audience: string,
): Slide[] {
  const pack = getPack(lang);
  return outline.map((item, index) => {
    const isTitle = item.layout === "title" || index === 0;
    const isClosing = item.layout === "closing";
    const bullets = isTitle
      ? [pack.subtitle(audience), lang === "uz" ? "Mendora AI yordamida tayyorlandi" : lang === "ru" ? "Подготовлено с Mendora AI" : "Prepared with Mendora AI"]
      : isClosing
        ? pack.closingBullets(topic)
        : pack.bullets[index % pack.bullets.length](topic, index);
    return {
      id: uid("slide"),
      title: item.title,
      subtitle: isTitle ? pack.subtitle(audience) : undefined,
      bullets,
      layout: isTitle ? "title" : isClosing ? "closing" : item.layout,
      notes: pack.notes(item.title, topic, audience),
      visual: pack.visual(index),
    };
  });
}

/* ============================== REFERAT ============================== */

export function mockDocOutline(topic: string, kind: DocKind, lang: Lang): string[] {
  const uz = {
    intro: "Kirish",
    ch1: `I bob. «${topic}» mavzusining nazariy asoslari`,
    p11: "1.1. Asosiy tushunchalar va ta'riflar",
    p12: "1.2. Mavzuning o'rganilganlik darajasi",
    ch2: `II bob. «${topic}» bo'yicha amaliy tahlil`,
    p21: "2.1. Tahlil metodikasi",
    p22: "2.2. Natijalar va muhokama",
    ch3: "III bob. Taklif va tavsiyalar",
    concl: "Xulosa",
    refs: "Foydalanilgan adabiyotlar ro'yxati",
  };
  const ru = {
    intro: "Введение",
    ch1: `Глава I. Теоретические основы темы «${topic}»`,
    p11: "1.1. Основные понятия и определения",
    p12: "1.2. Степень изученности темы",
    ch2: `Глава II. Практический анализ темы «${topic}»`,
    p21: "2.1. Методика анализа",
    p22: "2.2. Результаты и обсуждение",
    ch3: "Глава III. Предложения и рекомендации",
    concl: "Заключение",
    refs: "Список использованной литературы",
  };
  const en = {
    intro: "Introduction",
    ch1: `Chapter I. Theoretical background of “${topic}”`,
    p11: "1.1. Key concepts and definitions",
    p12: "1.2. Literature review",
    ch2: `Chapter II. Practical analysis of “${topic}”`,
    p21: "2.1. Research method",
    p22: "2.2. Results and discussion",
    ch3: "Chapter III. Suggestions and recommendations",
    concl: "Conclusion",
    refs: "References",
  };
  const p = lang === "ru" ? ru : lang === "en" ? en : uz;

  if (kind === "esse" || kind === "tezis") {
    return lang === "ru"
      ? [p.intro, "Основная часть", "Аргументы и примеры", p.concl]
      : lang === "en"
        ? [p.intro, "Main body", "Arguments and examples", p.concl]
        : ["Kirish", "Asosiy qism", "Dalillar va misollar", "Xulosa"];
  }

  if (kind === "kurs") return [p.intro, p.ch1, p.p11, p.p12, p.ch2, p.p21, p.p22, p.ch3, p.concl, p.refs];
  return [p.intro, p.ch1, p.p11, p.p12, p.ch2, p.p21, p.p22, p.concl, p.refs];
}

export function mockDocument(
  topic: string,
  outline: string[],
  kind: DocKind,
  lang: Lang,
): { sections: DocSection[]; references: string[] } {
  const pack = getPack(lang);
  const introKey = pack.intro(topic)[0].slice(0, 0); // faqat tilni aniqlash uchun
  void introKey;

  const isIntro = (h: string) => /^(kirish|введение|introduction)/i.test(h.trim());
  const isConcl = (h: string) => /^(xulosa|заключение|conclusion)/i.test(h.trim());
  const isRefs = (h: string) => /(adabiyot|литератур|reference)/i.test(h);

  const sections: DocSection[] = [];
  outline.forEach((heading) => {
    if (isRefs(heading)) return;
    if (isIntro(heading)) {
      sections.push({ id: uid("sec"), heading, paragraphs: pack.intro(topic) });
    } else if (isConcl(heading)) {
      sections.push({ id: uid("sec"), heading, paragraphs: pack.conclusion(topic) });
    } else {
      const bullets =
        kind === "tezis"
          ? [
              lang === "ru" ? "Тезис 1: актуальность темы" : lang === "en" ? "Thesis 1: relevance of the topic" : "Tezis 1: mavzuning dolzarbligi",
              lang === "ru" ? "Тезис 2: практическая значимость" : lang === "en" ? "Thesis 2: practical value" : "Tezis 2: amaliy ahamiyati",
              lang === "ru" ? "Тезис 3: выводы" : lang === "en" ? "Thesis 3: conclusions" : "Tezis 3: xulosalar",
            ]
          : undefined;
      sections.push({
        id: uid("sec"),
        heading,
        paragraphs: pack.body(heading, topic),
        bullets,
      });
    }
  });

  return { sections, references: pack.references(topic) };
}
