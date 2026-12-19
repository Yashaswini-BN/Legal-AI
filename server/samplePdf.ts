import fs from 'node:fs';
import PDFDocument from 'pdfkit';
import type { SampleDocumentDef } from './sampleData.ts';

const FONT_DIR = '/usr/share/fonts/truetype/noto';

const FONT_PATHS = {
  enRegular: `${FONT_DIR}/NotoSerif-Regular.ttf`,
  enBold: `${FONT_DIR}/NotoSerif-Bold.ttf`,
  enItalic: `${FONT_DIR}/NotoSerif-Italic.ttf`,
  latinSansRegular: `${FONT_DIR}/NotoSans-Regular.ttf`,
  latinSansBold: `${FONT_DIR}/NotoSans-Bold.ttf`,
  knRegular: `${FONT_DIR}/NotoSansKannada-Regular.ttf`,
  knBold: `${FONT_DIR}/NotoSansKannada-Bold.ttf`,
  hiRegular: `${FONT_DIR}/NotoSansDevanagari-Regular.ttf`,
  hiBold: `${FONT_DIR}/NotoSansDevanagari-Bold.ttf`,
} as const;

export function getSamplePdfFileName(docDef: SampleDocumentDef): string {
  return docDef.fileName.replace(/\.docx$/i, '.pdf');
}

function registerIfExists(doc: PDFKit.PDFDocument, name: string, filePath: string): boolean {
  if (fs.existsSync(filePath)) {
    doc.registerFont(name, filePath);
    return true;
  }
  return false;
}

interface FontSet {
  primaryRegular: string;
  primaryBold: string;
  primaryItalic: string;
  latinRegular: string;
  latinBold: string;
}

function resolveFonts(doc: PDFKit.PDFDocument, lang: SampleDocumentDef['languageCode']): FontSet {
  const hasEnRegular = registerIfExists(doc, 'en-reg', FONT_PATHS.enRegular);
  const hasEnBold = registerIfExists(doc, 'en-bold', FONT_PATHS.enBold);
  const hasEnItalic = registerIfExists(doc, 'en-italic', FONT_PATHS.enItalic);
  const hasLatinRegular = registerIfExists(doc, 'latin-reg', FONT_PATHS.latinSansRegular);
  const hasLatinBold = registerIfExists(doc, 'latin-bold', FONT_PATHS.latinSansBold);

  const latinRegular = hasLatinRegular ? 'latin-reg' : hasEnRegular ? 'en-reg' : 'Helvetica';
  const latinBold = hasLatinBold ? 'latin-bold' : hasEnBold ? 'en-bold' : 'Helvetica-Bold';

  if (lang === 'kn') {
    const hasKnReg = registerIfExists(doc, 'kn-reg', FONT_PATHS.knRegular);
    const hasKnBold = registerIfExists(doc, 'kn-bold', FONT_PATHS.knBold);
    return {
      primaryRegular: hasKnReg ? 'kn-reg' : latinRegular,
      primaryBold: hasKnBold ? 'kn-bold' : latinBold,
      primaryItalic: hasKnReg ? 'kn-reg' : latinRegular,
      latinRegular,
      latinBold,
    };
  }

  if (lang === 'hi') {
    const hasHiReg = registerIfExists(doc, 'hi-reg', FONT_PATHS.hiRegular);
    const hasHiBold = registerIfExists(doc, 'hi-bold', FONT_PATHS.hiBold);
    return {
      primaryRegular: hasHiReg ? 'hi-reg' : latinRegular,
      primaryBold: hasHiBold ? 'hi-bold' : latinBold,
      primaryItalic: hasHiReg ? 'hi-reg' : latinRegular,
      latinRegular,
      latinBold,
    };
  }

  return {
    primaryRegular: hasEnRegular ? 'en-reg' : 'Times-Roman',
    primaryBold: hasEnBold ? 'en-bold' : 'Times-Bold',
    primaryItalic: hasEnItalic ? 'en-italic' : 'Times-Italic',
    latinRegular: hasEnRegular ? 'en-reg' : 'Times-Roman',
    latinBold: hasEnBold ? 'en-bold' : 'Times-Bold',
  };
}

function drawTextWithFallback(
  doc: PDFKit.PDFDocument,
  text: string,
  options: {
    lang: SampleDocumentDef['languageCode'];
    fonts: FontSet;
    bold?: boolean;
    italic?: boolean;
    fontSize: number;
    color: string;
    align?: 'left' | 'center' | 'right' | 'justify';
    lineGap?: number;
    width?: number;
  }
): void {
  const { lang, fonts, bold, italic, fontSize, color, align = 'left', lineGap = 4, width } = options;
  const primaryFont = bold
    ? fonts.primaryBold
    : italic
    ? fonts.primaryItalic
    : fonts.primaryRegular;

  doc.fillColor(color).fontSize(fontSize);

  // English uses one serif font cleanly.
  if (lang === 'en') {
    doc.font(primaryFont).text(text, { align, lineGap, ...(width ? { width } : {}) });
    return;
  }

  // Noto Indic fonts omit ASCII A-Z/a-z glyphs; split strictly on Latin words so
  // English terms like "Security", "Deposit", "UPI", etc. never render as blank boxes.
  const segments = text.split(/([A-Za-z]+)/).filter((part) => part.length > 0);
  if (segments.length <= 1) {
    const isLatin = /^[A-Za-z]+$/.test(text);
    const fontName = isLatin ? (bold ? fonts.latinBold : fonts.latinRegular) : primaryFont;
    doc.font(fontName).text(text, { align, lineGap, ...(width ? { width } : {}) });
    return;
  }

  const latinFont = bold ? fonts.latinBold : fonts.latinRegular;
  segments.forEach((seg, idx) => {
    const isLast = idx === segments.length - 1;
    const isLatin = /^[A-Za-z]+$/.test(seg);
    doc.font(isLatin ? latinFont : primaryFont).text(seg, {
      continued: !isLast,
      ...(idx === 0 ? { align, ...(width ? { width } : {}) } : {}),
      lineGap,
    });
  });
}

export async function generateSamplePdfBuffer(docDef: SampleDocumentDef): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 64, bottom: 68, left: 58, right: 58 },
      bufferPages: true,
      info: {
        Title: docDef.title,
        Author: 'Legal AI — Sample Educational Template',
        Subject: `${docDef.category} (${docDef.languageName})`,
        Keywords: `legal, template, sample, ${docDef.languageName.toLowerCase()}, ${docDef.category.toLowerCase()}`,
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', (err) => reject(err));

    const fonts = resolveFonts(doc, docDef.languageCode);
    const pageWidth = doc.page.width;
    const contentWidth = pageWidth - doc.page.margins.left - doc.page.margins.right;
    const isEnglish = docDef.languageCode === 'en';

    // Top formal accent bar above title on page 1
    const startX = doc.page.margins.left;
    const topBarY = doc.page.margins.top - 18;
    doc.save();
    doc.fillColor('#0B1629').rect(startX, topBarY, contentWidth, 2.5).fill();
    doc.fillColor('#C5A059').rect(startX, topBarY + 4.5, contentWidth, 1).fill();
    doc.restore();

    // Subtle document classification ribbon label
    doc
      .fillColor('#0D6E68')
      .font(fonts.latinBold)
      .fontSize(7.5)
      .text(`${docDef.category.toUpperCase()}  ·  ${docDef.languageName.toUpperCase()}  ·  EDUCATIONAL SAMPLE`, {
        align: 'center',
        lineGap: 6,
      });

    doc.moveDown(0.35);

    // Formal centered header lines
    docDef.headerLines.forEach((line, idx) => {
      const isTitle = idx === 0;
      const isSubtitle = idx === 1;
      drawTextWithFallback(doc, line, {
        lang: docDef.languageCode,
        fonts,
        bold: isTitle,
        italic: isSubtitle,
        fontSize: isTitle ? (isEnglish ? 15.5 : 15) : isSubtitle ? 8.5 : 9.5,
        color: isTitle ? '#0B1629' : isSubtitle ? '#8A5A12' : '#334155',
        align: 'center',
        lineGap: isTitle ? 5 : 4,
      });
      doc.moveDown(isTitle ? 0.25 : 0.2);
    });

    // Divider below header block
    const ruleY = doc.y + 4;
    doc.save();
    doc.strokeColor('#0B1629').lineWidth(1).moveTo(startX, ruleY).lineTo(startX + contentWidth, ruleY).stroke();
    doc.strokeColor('#CBD5E1').lineWidth(0.5).moveTo(startX, ruleY + 3).lineTo(startX + contentWidth, ruleY + 3).stroke();
    doc.restore();
    doc.y = ruleY + 18;

    // Numbered legal sections
    for (const section of docDef.sections) {
      // Avoid orphan section headings near the bottom margin
      if (doc.y > doc.page.height - doc.page.margins.bottom - 95) {
        doc.addPage();
      }

      drawTextWithFallback(doc, section.heading, {
        lang: docDef.languageCode,
        fonts,
        bold: true,
        fontSize: isEnglish ? 11.2 : 11,
        color: '#0B1629',
        align: 'left',
        lineGap: 3,
      });
      doc.moveDown(0.28);

      for (const para of section.paragraphs) {
        drawTextWithFallback(doc, para, {
          lang: docDef.languageCode,
          fonts,
          fontSize: isEnglish ? 9.8 : 9.6,
          color: '#1E293B',
          align: isEnglish ? 'justify' : 'left',
          lineGap: isEnglish ? 4.2 : 5,
        });
        doc.moveDown(0.45);
      }

      doc.moveDown(0.25);
    }

    // Signature block — keep together if close to bottom
    if (doc.y > doc.page.height - doc.page.margins.bottom - 140) {
      doc.addPage();
    }

    doc.moveDown(0.6);
    const sigRuleY = doc.y;
    doc.save();
    doc
      .strokeColor('#C5A059')
      .lineWidth(0.8)
      .moveTo(startX, sigRuleY)
      .lineTo(startX + contentWidth, sigRuleY)
      .stroke();
    doc.restore();
    doc.y = sigRuleY + 12;

    docDef.signatureLines.forEach((sigLine, idx) => {
      drawTextWithFallback(doc, sigLine, {
        lang: docDef.languageCode,
        fonts,
        italic: idx === 0,
        fontSize: 9.5,
        color: idx === 0 ? '#334155' : '#0B1629',
        align: 'left',
        lineGap: 4,
      });
      doc.moveDown(idx === 0 ? 0.65 : 0.75);
    });

    // Running footer + page borders across every page
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      const savedBottomMargin = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;

      // Subtle hairline header on continuation pages
      if (i > range.start) {
        doc.save();
        doc
          .strokeColor('#CBD5E1')
          .lineWidth(0.5)
          .moveTo(startX, 38)
          .lineTo(startX + contentWidth, 38)
          .stroke();
        doc
          .fillColor('#64748B')
          .font(fonts.latinRegular)
          .fontSize(7.5)
          .text(
            `${docDef.category} · ${docDef.languageName} · Sample Educational Template`,
            startX,
            25,
            { width: contentWidth, align: 'left', lineBreak: false }
          );
        doc.restore();
      }

      // Footer rule + educational note + page number
      const footerRuleY = doc.page.height - 46;
      doc.save();
      doc
        .strokeColor('#CBD5E1')
        .lineWidth(0.6)
        .moveTo(startX, footerRuleY)
        .lineTo(startX + contentWidth, footerRuleY)
        .stroke();

      doc
        .fillColor('#64748B')
        .font(fonts.latinRegular)
        .fontSize(7.5)
        .text(
          'Educational sample template for testing only — not legal advice or an executed document.',
          startX,
          footerRuleY + 8,
          { width: contentWidth - 90, align: 'left', lineBreak: false }
        );

      doc
        .fillColor('#0B1629')
        .font(fonts.latinBold)
        .fontSize(7.5)
        .text(`Page ${i + 1} of ${range.count}`, startX + contentWidth - 85, footerRuleY + 8, {
          width: 85,
          align: 'right',
          lineBreak: false,
        });
      doc.restore();

      doc.page.margins.bottom = savedBottomMargin;
    }

    doc.end();
  });
}
