import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import type { SampleDocumentDef } from './sampleData.ts';

export async function generateSampleDocxBuffer(docDef: SampleDocumentDef): Promise<Buffer> {
  const fontName =
    docDef.languageCode === 'kn'
      ? 'Noto Sans Kannada'
      : docDef.languageCode === 'hi'
      ? 'Noto Sans Devanagari'
      : 'Georgia';

  const children: Paragraph[] = [];

  // Formal centered header lines
  docDef.headerLines.forEach((line, idx) => {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: {
          before: idx === 0 ? 100 : 40,
          after: idx === docDef.headerLines.length - 1 ? 260 : 60,
        },
        border:
          idx === docDef.headerLines.length - 1
            ? {
                bottom: {
                  color: '0B1629',
                  size: 12,
                  style: BorderStyle.SINGLE,
                  space: 8,
                },
              }
            : undefined,
        children: [
          new TextRun({
            text: line,
            bold: idx === 0,
            italics: idx === 1,
            size: idx === 0 ? 30 : idx === 1 ? 18 : 20,
            color: idx === 0 ? '0B1629' : idx === 1 ? '8A5A12' : '334155',
            font: fontName,
          }),
        ],
      })
    );
  });

  // Numbered legal sections
  for (const section of docDef.sections) {
    children.push(
      new Paragraph({
        spacing: { before: 220, after: 100 },
        children: [
          new TextRun({
            text: section.heading,
            bold: true,
            size: 24,
            color: '0B1629',
            font: fontName,
          }),
        ],
      })
    );

    for (const para of section.paragraphs) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: { before: 40, after: 120, line: 340 },
          children: [
            new TextRun({
              text: para,
              size: 22,
              color: '1E293B',
              font: fontName,
            }),
          ],
        })
      );
    }
  }

  // Signature block
  children.push(
    new Paragraph({
      spacing: { before: 320, after: 120 },
      border: {
        top: {
          color: 'CBD5E1',
          size: 6,
          style: BorderStyle.SINGLE,
          space: 8,
        },
      },
      children: [
        new TextRun({
          text: docDef.signatureLines[0] || '',
          italics: true,
          size: 21,
          color: '334155',
          font: fontName,
        }),
      ],
    })
  );

  for (const sig of docDef.signatureLines.slice(1)) {
    children.push(
      new Paragraph({
        spacing: { before: 180, after: 80 },
        children: [
          new TextRun({
            text: sig,
            size: 21,
            color: '0B1629',
            font: fontName,
          }),
        ],
      })
    );
  }

  const doc = new Document({
    creator: 'Legal AI — Sample Educational Template',
    title: docDef.title,
    description: docDef.description,
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1080,
              right: 1080,
              bottom: 1080,
              left: 1080,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
