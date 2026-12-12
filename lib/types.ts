export type Lang = "uz" | "ru" | "en";

export type SlideLayout =
  | "title"
  | "bullets"
  | "two-col"
  | "quote"
  | "stats"
  | "closing";

export interface Slide {
  id: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  layout: SlideLayout;
  notes: string;
  visual: string;
}

export interface Deck {
  id: string;
  kind: "slides";
  topic: string;
  styleId: string;
  language: Lang;
  audience: string;
  slides: Slide[];
  createdAt: string;
}

export type DocKind = "referat" | "mustaqil" | "kurs" | "esse" | "tezis";

export interface DocSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface StudyDoc {
  id: string;
  kind: "document";
  docType: DocKind;
  topic: string;
  language: Lang;
  author: string;
  place: string;
  year: string;
  sections: DocSection[];
  references: string[];
  createdAt: string;
}

export interface TestQuestion {
  id: string;
  text: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface TestSet {
  id: string;
  subject: string;
  year: string;
  minutes: number;
  questions: TestQuestion[];
}

export interface LiveQuestion {
  id: string;
  text: string;
  options: string[];
  correct: number;
}

export interface QuestionSet {
  id: string;
  title: string;
  subject: string;
  questions: LiveQuestion[];
}

export type LibraryItem = Deck | StudyDoc;

export interface LibraryEntry {
  id: string;
  type: "slides" | "document";
  title: string;
  createdAt: string;
  item: LibraryItem;
}
