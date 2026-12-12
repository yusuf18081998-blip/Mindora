import type { StudyDoc } from "@/lib/types";

/**
 * Hujjatni Word (DOCX) faylga aylantirib yuklab beradi.
 * "docx" kutubxonasi bilan avtomatik sahifa, sarlavha va ro'yxatlar yasaladi.
 */
export async function exportDocDocx(doc: StudyDoc) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = await import(
    "docx"
  );

  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({ text: doc.topic, bold: true, size: 32, font: "Times New Roman" }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 360 },
      children: [
        new TextRun({
          text: `${doc.author} · ${doc.place} · ${doc.year}`,
          size: 22,
          color: "555555",
          font: "Times New Roman",
        }),
      ],
    }),
  ];

  for (const section of doc.sections) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
        children: [
          new TextRun({ text: section.heading, bold: true, size: 28, font: "Times New Roman" }),
        ],
      })
    );

    for (const paragraph of section.paragraphs) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { after: 140, line: 360 },
          indent: { firstLine: 480 },
          children: [new TextRun({ text: paragraph, size: 24, font: "Times New Roman" })],
        })
      );
    }

    for (const bullet of section.bullets || []) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 80 },
          children: [new TextRun({ text: bullet, size: 24, font: "Times New Roman" })],
        })
      );
    }
  }

  const hasRefs = doc.sections.some((s) => /adabiyot|литерат|reference/i.test(s.heading));
  if (!hasRefs && doc.references.length > 0) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
        children: [
          new TextRun({
            text: "Foydalanilgan adabiyotlar",
            bold: true,
            size: 28,
            font: "Times New Roman",
          }),
        ],
      })
    );
    doc.references.forEach((ref, i) => {
      children.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({ text: `${i + 1}. ${ref}`, size: 24, font: "Times New Roman" })],
        })
      );
    });
  }

  const file = new Document({
    creator: "Mendora",
    title: doc.topic,
    styles: {
      default: {
        document: { run: { font: "Times New Roman", size: 24 } },
      },
    },
    sections: [
      {
        properties: {
          page: { margin: { top: 1134, right: 850, bottom: 1134, left: 1134 } },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(file);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${doc.topic.slice(0, 50) || "mendora-hujjat"}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
