import type { Deck, Slide } from "@/lib/types";
import { SLIDE_STYLES, type SlideStyle } from "@/lib/slide-styles";

/** Slayd uslubini id bo'yicha topish */
export function styleOf(id: string): SlideStyle {
  return SLIDE_STYLES.find((s) => s.id === id) || SLIDE_STYLES[0];
}

const hex = (value: string) => value.replace("#", "");

/**
 * Slaydlarni PPTX (PowerPoint) faylga aylantirib, brauzerga yuklab beradi.
 * "pptxgenjs" kutubxonasi faqat brauzerda kerak bo'lgani uchun dinamik import qilinadi.
 */
export async function exportDeckPptx(deck: Deck, author = "Mendora") {
  const PptxGenJS = (await import("pptxgenjs")).default;
  const style = styleOf(deck.styleId);
  const pptx = new PptxGenJS();

  pptx.layout = "LAYOUT_16x9";
  pptx.author = author;
  pptx.title = deck.topic;
  pptx.subject = deck.audience;

  deck.slides.forEach((slide: Slide, index) => {
    const s = pptx.addSlide();
    s.background = { color: hex(style.pptxBg) };

    // chap tomondagi aksent chizig'i
    s.addShape("rect", {
      x: 0,
      y: 0,
      w: 0.18,
      h: 5.63,
      fill: { color: hex(style.pptxAccent) },
    });

    const isTitle = slide.layout === "title" || slide.layout === "closing";

    s.addText(slide.title, {
      x: 0.7,
      y: isTitle ? 1.7 : 0.55,
      w: 8.6,
      h: isTitle ? 1.6 : 1.0,
      fontSize: isTitle ? 40 : 28,
      bold: true,
      color: hex(style.pptxText),
      valign: "middle",
    });

    if (isTitle && slide.subtitle) {
      s.addText(slide.subtitle, {
        x: 0.7,
        y: 3.1,
        w: 8.6,
        h: 0.8,
        fontSize: 16,
        color: hex(style.pptxAccent),
      });
    }

    if (slide.bullets.length > 0) {
      s.addText(
        slide.bullets.map((b) => ({ text: b, options: { bullet: true } })),
        {
          x: 0.8,
          y: isTitle ? 3.6 : 1.75,
          w: 8.3,
          h: 3.2,
          fontSize: 16,
          color: hex(style.pptxText),
          lineSpacingMultiple: 1.3,
        }
      );
    }

    if (slide.notes) s.addNotes(slide.notes);

    s.addText(`${index + 1} / ${deck.slides.length}`, {
      x: 8.2,
      y: 5.05,
      w: 1.2,
      h: 0.35,
      fontSize: 10,
      color: hex(style.pptxAccent),
      align: "right",
    });
  });

  const safe = deck.topic.replace(/[\\/:*?"<>|]+/g, " ").slice(0, 60).trim();
  await pptx.writeFile({ fileName: `${safe || "mendora-slayd"}.pptx` });
}
