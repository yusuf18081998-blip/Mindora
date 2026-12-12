import { jsPDF } from "jspdf";
import type { Deck, StudyDoc } from "@/lib/types";
import { styleOf } from "@/lib/export/pptx";

/** Hex rangni canvas uchun tayyorlash */
const c = (value: string) => `#${value.replace("#", "")}`;

/** Matnni belgilangan kenglikka bo'lib, qatorlarga ajratadi */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Slaydlarni PDF qilib yuklab beradi.
 * Har bir slayd canvas'da chiziladi va rasm sifatida PDFga qo'shiladi —
 * shuning uchun lotin, kirill va boshqa harflar ham to'g'ri chiqadi.
 */
export async function exportDeckPdf(deck: Deck) {
  const style = styleOf(deck.styleId);
  const W = 1280;
  const H = 720;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas ishlamadi");

  const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [W, H] });

  deck.slides.forEach((slide, index) => {
    // orqa fon
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, c(style.pptxBg));
    grad.addColorStop(1, c(style.pptxAccent));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fillRect(0, 0, W, H);

    // aksent chiziq
    ctx.fillStyle = c(style.pptxAccent);
    ctx.fillRect(0, 0, 10, H);

    const isTitle = slide.layout === "title" || slide.layout === "closing";
    const margin = 90;

    ctx.fillStyle = c(style.pptxText);
    ctx.font = `bold ${isTitle ? 62 : 44}px system-ui, sans-serif`;
    let y = isTitle ? H / 2 - 60 : 120;
    wrap(ctx, slide.title, W - margin * 2).forEach((line) => {
      ctx.fillText(line, margin, y);
      y += isTitle ? 74 : 56;
    });

    if (isTitle && slide.subtitle) {
      ctx.fillStyle = c(style.pptxAccent);
      ctx.font = "26px system-ui, sans-serif";
      ctx.fillText(slide.subtitle, margin, y + 6);
      y += 50;
    }

    ctx.font = "26px system-ui, sans-serif";
    ctx.fillStyle = c(style.pptxText);
    slide.bullets.forEach((bullet) => {
      const lines = wrap(ctx, bullet, W - margin * 2 - 40);
      ctx.fillStyle = c(style.pptxAccent);
      ctx.beginPath();
      ctx.arc(margin + 6, y - 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c(style.pptxText);
      lines.forEach((line) => {
        ctx.fillText(line, margin + 26, y);
        y += 34;
      });
      y += 12;
    });

    ctx.fillStyle = c(style.pptxAccent);
    ctx.font = "18px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${index + 1} / ${deck.slides.length}`, W - margin, H - 40);
    ctx.textAlign = "left";

    const img = canvas.toDataURL("image/jpeg", 0.92);
    if (index > 0) pdf.addPage([W, H], "landscape");
    pdf.addImage(img, "JPEG", 0, 0, W, H);
  });

  pdf.save(`${deck.topic.slice(0, 50) || "mendora-slayd"}.pdf`);
}

/** Brauzerning "PDF sifatida saqlash" oynasini ochish (hujjatlar uchun) */
export function printHtml(title: string, bodyHtml: string) {
  const frame = document.createElement("iframe");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);

  const doc = frame.contentDocument;
  if (!doc) return;

  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
  <style>
    @page { size: A4; margin: 22mm 18mm; }
    body { font-family: "Times New Roman", Georgia, serif; font-size: 13pt; line-height: 1.7; color: #111; }
    h1 { font-size: 18pt; text-align: center; margin-bottom: 4px; }
    .meta { text-align: center; font-size: 11pt; color: #555; margin-bottom: 26px; }
    h2 { font-size: 14pt; margin: 22px 0 8px; }
    p { text-align: justify; margin: 0 0 10px; text-indent: 28px; }
    ul { margin: 0 0 10px 22px; }
    ol.refs { margin-left: 18px; }
  </style></head><body>${bodyHtml}</body></html>`);
  doc.close();

  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 1500);
  };
}

/** Hujjatni chop etish oynasiga tayyorlash */
export function docToHtml(doc: StudyDoc): string {
  const sections = doc.sections
    .map((s) => {
      const paragraphs = s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
      const bullets = s.bullets?.length
        ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
        : "";
      return `<h2>${escapeHtml(s.heading)}</h2>${paragraphs}${bullets}`;
    })
    .join("");

  const refs = doc.sections.some((s) => /adabiyot|литерат|reference/i.test(s.heading))
    ? ""
    : `<h2>Foydalanilgan adabiyotlar</h2><ol class="refs">${doc.references
        .map((r) => `<li>${escapeHtml(r)}</li>`)
        .join("")}</ol>`;

  return `<h1>${escapeHtml(doc.topic)}</h1>
  <div class="meta">${escapeHtml(doc.author)} · ${escapeHtml(doc.place)} · ${escapeHtml(doc.year)}</div>
  ${sections}${refs}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
