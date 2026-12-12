import type { Lang } from "@/lib/types";

/** Til bo'yicha qisqa lug'at */
const L = (lang: Lang, uz: string, ru: string, en: string) =>
  lang === "ru" ? ru : lang === "en" ? en : uz;

export interface IeltsError {
  text: string;
  fix: string;
  type: string;
}

export interface IeltsResult {
  band: number;
  words: number;
  sentences: number;
  criteria: { name: string; band: number; comment: string }[];
  errors: IeltsError[];
  tips: string[];
}

/** IELTS Writing tekshiruvchisi (AI kaliti bo'lmasa ishlatiladi) */
export function mockIelts(essay: string, lang: Lang): IeltsResult {
  const text = essay.trim();
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const sentences = text ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
  const avg = sentences ? Math.round(words / sentences) : 0;

  const checks: { re: RegExp; fix: string; type: string }[] = [
    { re: /\bi\b/g, fix: "I", type: L(lang, "Bosh harf", "Заглавная буква", "Capital letter") },
    { re: /\b(dont|doesnt|didnt|isnt|cant|wont)\b/gi, fix: "don't / doesn't / can't", type: L(lang, "Apostrof", "Апостроф", "Apostrophe") },
    { re: /\ba lot of\b/gi, fix: "many / much / a great deal of", type: L(lang, "Akademik leksika", "Академическая лексика", "Academic lexis") },
    { re: /\bvery very\b/gi, fix: "extremely", type: L(lang, "Takror", "Повтор", "Repetition") },
    { re: /\bthere is many\b/gi, fix: "there are many", type: L(lang, "Grammatika", "Грамматика", "Grammar") },
    { re: /\bpeople is\b/gi, fix: "people are", type: L(lang, "Grammatika", "Грамматика", "Grammar") },
    { re: /\bI think\b/g, fix: "In my view / From my perspective", type: L(lang, "Leksik boylik", "Лексическое разнообразие", "Lexical variety") },
  ];

  const errors: IeltsError[] = [];
  for (const c of checks) {
    const m = text.match(c.re);
    if (m) errors.push({ text: m[0], fix: c.fix, type: c.type });
  }
  const longSentences = text.split(/[.!?]+/).filter((s) => s.trim().split(/\s+/).length > 30).length;
  if (longSentences > 0) {
    errors.push({
      text: `${longSentences} ${L(lang, "juda uzun gap", "очень длинных предложений", "very long sentences")}`,
      fix: L(lang, "Uzun gaplarni ikkiga bo'ling", "Разделите длинные предложения", "Split long sentences"),
      type: L(lang, "O'qilishi", "Читаемость", "Readability"),
    });
  }

  let band = 5;
  if (words >= 150) band += 0.5;
  if (words >= 250) band += 0.5;
  if (words > 320) band -= 0.5;
  if (avg >= 12 && avg <= 22) band += 0.5;
  if (avg > 30) band -= 0.5;
  band -= Math.min(1.5, errors.length * 0.25);
  band = Math.max(3.5, Math.min(8, Math.round(band * 2) / 2));

  const criteria = [
    {
      name: L(lang, "Vazifani bajarish", "Выполнение задачи", "Task achievement"),
      band: Math.max(3.5, band - (words < 250 ? 1 : 0)),
      comment: L(
        lang,
        words < 250 ? "So'z soni 250 tadan kam — bu ballni pasaytiradi." : "Mavzu yopilgan, dalillar yetarli.",
        words < 250 ? "Меньше 250 слов — балл снижается." : "Тема раскрыта, аргументов достаточно.",
        words < 250 ? "Under 250 words — this lowers the score." : "The topic is covered with enough arguments."
      ),
    },
    {
      name: L(lang, "Bog'lanish", "Связность", "Coherence"),
      band,
      comment: L(lang, "Abzatslar va bog'lovchi so'zlar ishlatilgan.", "Абзацы и связки использованы.", "Paragraphs and linkers are used."),
    },
    {
      name: L(lang, "Leksik boylik", "Лексика", "Lexical resource"),
      band: Math.max(3.5, band - (errors.some((e) => e.type.includes("лексик") || e.type.includes("Lexical")) ? 0.5 : 0)),
      comment: L(lang, "Sinonim va akademik so'zlarni ko'paytiring.", "Увеличьте число синонимов.", "Add more synonyms and academic words."),
    },
    {
      name: L(lang, "Grammatika", "Грамматика", "Grammar range"),
      band: Math.max(3.5, band - Math.min(1, errors.length * 0.2)),
      comment: L(lang, "Turli gap tuzilmalarini sinab ko'ring.", "Пробуйте разные структуры предложений.", "Try a wider range of sentence structures."),
    },
  ];

  const tips = [
    L(lang, "Kirish, 2 ta asosiy abzats va xulosa — jami 4 abzats yozing.", "Напишите 4 абзаца: вступление, 2 основных, вывод.", "Write 4 paragraphs: intro, two body paragraphs, conclusion."),
    L(lang, "Har bir fikrga misol qo'shing (For example, ...).", "Добавьте пример к каждой мысли (For example, ...).", "Support each idea with an example (For example, ...)."),
    L(lang, "However, Moreover, Consequently kabi bog'lovchilardan foydalaning.", "Используйте связки However, Moreover, Consequently.", "Use linkers such as However, Moreover, Consequently."),
  ];

  return { band, words, sentences, criteria, errors, tips };
}

export interface SolutionResult {
  answer: string;
  steps: { title: string; body: string }[];
  tip: string;
}

/** Masala yechuvchi (bosqichma-bosqich) */
export function mockSolution(problem: string, lang: Lang): SolutionResult {
  const clean = problem.trim();
  const expr = clean.replace(/×/g, "*").replace(/÷/g, "/").replace(/,/g, ".").match(/[-+*/().0-9\s]{3,}/);

  if (expr) {
    const candidate = expr[0].trim();
    if (/^[-+*/().0-9\s]+$/.test(candidate) && /[0-9]/.test(candidate)) {
      try {
        const value = Number(new Function(`return (${candidate});`)());
        if (Number.isFinite(value)) {
          return {
            answer: `${candidate} = ${Math.round(value * 1000) / 1000}`,
            steps: [
              {
                title: L(lang, "1-qadam. Ifodani o'qish", "Шаг 1. Читаем выражение", "Step 1. Read the expression"),
                body: L(lang, `Berilgan ifoda: ${candidate}`, `Дано выражение: ${candidate}`, `Given expression: ${candidate}`),
              },
              {
                title: L(lang, "2-qadam. Amallar tartibi", "Шаг 2. Порядок действий", "Step 2. Order of operations"),
                body: L(
                  lang,
                  "Avval qavs ichidagi amallar, keyin ko'paytirish/bo'lish, oxirida qo'shish/ayirish bajariladi.",
                  "Сначала действия в скобках, затем умножение/деление, в конце сложение/вычитание.",
                  "First brackets, then multiplication/division, finally addition/subtraction."
                ),
              },
              {
                title: L(lang, "3-qadam. Hisoblash", "Шаг 3. Вычисление", "Step 3. Calculate"),
                body: `${candidate} = ${Math.round(value * 1000) / 1000}`,
              },
            ],
            tip: L(lang, "Javobni taxminiy baholash bilan tekshirib ko'ring.", "Проверяйте ответ оценкой.", "Check the answer with an estimation."),
          };
        }
      } catch {
        /* hisoblab bo'lmadi — pastdagi umumiy yechim ishlatiladi */
      }
    }
  }

  return {
    answer: L(lang, "Masalani bosqichlarga bo'lib yechish tavsiya etiladi.", "Задачу нужно решать по шагам.", "Solve the problem step by step."),
    steps: [
      {
        title: L(lang, "1-qadam. Berilganlar", "Шаг 1. Дано", "Step 1. Given"),
        body: L(lang, `Masala sharti: «${clean}». Nimani topish kerakligini yozib oling.`, `Условие: «${clean}». Запишите, что нужно найти.`, `Problem: “${clean}”. Write down what you must find.`),
      },
      {
        title: L(lang, "2-qadam. Formula yoki qoida", "Шаг 2. Формула", "Step 2. Formula"),
        body: L(lang, "Masalaga mos formula/qoidani tanlang va o'zgaruvchilarni belgilang.", "Выберите подходящую формулу и обозначения.", "Choose the matching formula and define the variables."),
      },
      {
        title: L(lang, "3-qadam. Hisoblash", "Шаг 3. Расчёт", "Step 3. Calculation"),
        body: L(lang, "Qiymatlarni formulaga qo'ying va birliklarni kuzatib boring.", "Подставьте значения и следите за единицами.", "Substitute the values and track the units."),
      },
      {
        title: L(lang, "4-qadam. Tekshirish", "Шаг 4. Проверка", "Step 4. Check"),
        body: L(lang, "Natijani teskari amal bilan yoki baholash usulida tekshirib ko'ring.", "Проверьте результат обратным действием.", "Verify the result with the reverse operation."),
      },
    ],
    tip: L(lang, "Yozib chiqing: har bir qadam izohli bo'lsa, xatoni topish oson.", "Пишите каждый шаг с пояснением.", "Write each step with a short comment."),
  };
}

/** Testdagi xatoni tushuntirish */
export function mockExplain(question: string, correct: string, chosen: string, lang: Lang): string {
  return L(
    lang,
    `Savol: «${question}». Siz tanlagan javob: «${chosen}» — bu noto'g'ri. To'g'ri javob: «${correct}». Sabab: bu savolda asosiy tushunchani aniq bilish kerak, chalg'ituvchi variantlar o'xshash ko'rinadi. Yechish yo'li: 1) savoldagi kalit so'zni belgilang; 2) ta'rifni eslang; 3) variantlarni birma-bir tekshiring. Keyingi safar avval o'zingiz yechib, keyin javobni solishtiring.`,
    `Вопрос: «${question}». Ваш ответ: «${chosen}» — неверно. Верный ответ: «${correct}». Причина: нужно точно знать основное понятие, варианты похожи. Как решать: 1) отметьте ключевое слово; 2) вспомните определение; 3) проверьте варианты по очереди.`,
    `Question: “${question}”. Your answer: “${chosen}” is wrong. The correct answer is “${correct}”. Reason: the key concept must be known exactly, and the options look similar. How to solve: 1) underline the key word; 2) recall the definition; 3) check each option.`
  );
}

export interface TeacherResult {
  title: string;
  blocks: { heading: string; items: string[] }[];
}

/** O'qituvchilar uchun materiallar */
export function mockTeacher(
  mode: "lesson" | "test" | "worksheet",
  subject: string,
  topic: string,
  lang: Lang,
  grade: string
): TeacherResult {
  if (mode === "test") {
    return {
      title: `${subject} · ${topic} — ${L(lang, "test", "тест", "test")} (${grade})`,
      blocks: [
        {
          heading: L(lang, "Savollar", "Вопросы", "Questions"),
          items: [
            `1. «${topic}» ${L(lang, "mavzusining asosiy tushunchasi nima?", "— что является основным понятием?", "— what is the main concept?")}`,
            `2. ${L(lang, "Quyidagilardan qaysi biri to'g'ri?", "Что из перечисленного верно?", "Which of the following is correct?")}`,
            `3. ${L(lang, "Misolda qaysi qoida qo'llanadi?", "Какое правило применяется?", "Which rule applies?")}`,
            `4. ${L(lang, "Xatoni toping va tuzating.", "Найдите и исправьте ошибку.", "Find and fix the mistake.")}`,
            `5. ${L(lang, "Mavzuni hayotiy misol bilan tushuntiring.", "Объясните на бытовом примере.", "Explain with a real-life example.")}`,
          ],
        },
        {
          heading: L(lang, "Javoblar kaliti", "Ключ ответов", "Answer key"),
          items: [
            `1. ${L(lang, "asosiy ta'rif", "основное определение", "main definition")}`,
            `2. ${L(lang, "2-variant", "вариант 2", "option 2")}`,
            `3. ${L(lang, "tegishli qoida nomi", "название правила", "the rule name")}`,
            `4. ${L(lang, "tuzatilgan jumla", "исправленное предложение", "corrected sentence")}`,
            `5. ${L(lang, "o'quvchi javobi izoh bilan baholanadi", "ответ оценивается с пояснением", "student answer graded with explanation")}`,
          ],
        },
      ],
    };
  }

  if (mode === "worksheet") {
    return {
      title: `${subject} · ${topic} — ${L(lang, "tarqatma varaq", "раздатка", "worksheet")}`,
      blocks: [
        { heading: L(lang, "1-mashq. Bo'sh joyni to'ldiring", "Задание 1. Заполните пропуск", "Task 1. Fill the gap"), items: [`«${topic}» — bu ______ .`] },
        { heading: L(lang, "2-mashq. Juftlang", "Задание 2. Сопоставьте", "Task 2. Match"), items: [L(lang, "Atama ↔ ta'rif jadvalini to'ldiring.", "Заполните таблицу «термин ↔ определение».", "Complete the term–definition table.")] },
        { heading: L(lang, "3-mashq. Qisqa javob", "Задание 3. Краткий ответ", "Task 3. Short answer"), items: [L(lang, `«${topic}» bo'yicha 3 ta fakt yozing.`, `Напишите 3 факта по теме «${topic}».`, `Write 3 facts about “${topic}”.`)] },
      ],
    };
  }

  return {
    title: `${subject} · ${topic} — ${L(lang, "dars konspekti", "план урока", "lesson plan")} (${grade})`,
    blocks: [
      {
        heading: L(lang, "Dars maqsadi", "Цель урока", "Lesson goal"),
        items: [
          L(lang, `${topic} bo'yicha asosiy tushunchalarni o'zlashtirish.`, `Освоить основные понятия по теме «${topic}».`, `Master the core ideas of “${topic}”.`),
          L(lang, "Mavzuni amaliy misolda qo'llash.", "Применить тему на практике.", "Apply the topic to a practical case."),
        ],
      },
      {
        heading: L(lang, "Dars bosqichlari (45 daqiqa)", "Этапы урока (45 минут)", "Lesson stages (45 min)"),
        items: [
          L(lang, "5 daq. Tashkiliy qism va savol-javob.", "5 мин. Оргмомент и опрос.", "5 min. Warm-up and questions."),
          L(lang, "10 daq. Yangi mavzu tushuntirish.", "10 мин. Новая тема.", "10 min. New topic explanation."),
          L(lang, "15 daq. Guruh ishi / mashq.", "15 мин. Групповая работа.", "15 min. Group work / practice."),
          L(lang, "10 daq. Mustahkamlash: test yoki o'yin.", "10 мин. Закрепление: тест или игра.", "10 min. Consolidation: quiz or game."),
          L(lang, "5 daq. Uyga vazifa va baholash.", "5 мин. Домашнее задание.", "5 min. Homework and grading."),
        ],
      },
      {
        heading: L(lang, "Baholash mezonlari", "Критерии оценивания", "Assessment criteria"),
        items: [
          L(lang, "Amaliy mashq — 60%.", "Практика — 60%.", "Practice — 60%."),
          L(lang, "Faollik va savol-javob — 40%.", "Активность — 40%.", "Participation — 40%."),
        ],
      },
    ],
  };
}
