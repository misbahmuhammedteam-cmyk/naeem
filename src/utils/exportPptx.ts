import PptxGenJS from 'pptxgenjs';
import { SLIDES } from '../data/talkData';
import { SLIDE_THEMES } from '../data/slideThemes';
import type { LanguageMode } from '../types/presentation';

export async function exportPresentationPptx(lang: LanguageMode = 'dual') {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'Qibla & the Sphere';
  pptx.title = 'Qibla & the Sphere — Spherical Trigonometry Presentation';
  pptx.subject = 'How spherical trigonometry solves the Qibla direction';

  for (const slideData of SLIDES) {
    const theme = SLIDE_THEMES[slideData.themeKey];
    const slide = pptx.addSlide();
    slide.background = { color: theme.pptxBgHex };

    // Accent bar along bottom
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 5.45,
      w: 10,
      h: 0.17,
      fill: { color: theme.pptxAccentHex },
    });

    // Kicker
    slide.addText(`${slideData.chapter.toUpperCase()}  ·  QIBLA & THE SPHERE`, {
      x: 0.65,
      y: 0.45,
      w: 8.7,
      h: 0.35,
      fontSize: 11,
      bold: true,
      color: theme.pptxAccentHex,
      fontFace: 'DM Sans',
    });

    // Title
    const titleText =
      lang === 'ml'
        ? slideData.title.ml
        : lang === 'en'
        ? slideData.title.en
        : `${slideData.title.en}\n${slideData.title.ml}`;

    slide.addText(titleText, {
      x: 0.65,
      y: 0.85,
      w: 8.7,
      h: 1.05,
      fontSize: lang === 'dual' ? 24 : 30,
      bold: true,
      color: 'FFFFFF',
      fontFace: 'Outfit',
    });

    // Lead paragraph
    const leadText = lang === 'ml' ? slideData.lead.ml : slideData.lead.en;
    slide.addText(leadText, {
      x: 0.65,
      y: 1.98,
      w: 8.7,
      h: 0.6,
      fontSize: 14,
      color: theme.pptxSubTextHex,
      fontFace: 'DM Sans',
    });

    // Bullet cards
    let yCursor = 2.72;
    for (const b of slideData.bullets) {
      const label =
        lang === 'ml' ? b.label.ml : lang === 'en' ? b.label.en : `${b.label.en} (${b.label.ml})`;
      const detail = lang === 'ml' ? b.detail.ml : b.detail.en;

      slide.addShape(pptx.ShapeType.roundRect, {
        x: 0.65,
        y: yCursor,
        w: b.metric ? 7.0 : 8.7,
        h: 0.56,
        rectRadius: 0.08,
        fill: { color: 'FFFFFF', transparency: 88 },
        line: { color: theme.pptxAccentHex, width: 0.6, transparency: 60 },
      });

      slide.addText(
        [
          { text: `${label}: `, options: { bold: true, color: 'FFFFFF' } },
          { text: detail, options: { color: theme.pptxSubTextHex } },
        ],
        {
          x: 0.82,
          y: yCursor + 0.05,
          w: b.metric ? 6.65 : 8.35,
          h: 0.46,
          fontSize: 11.5,
          valign: 'middle',
          fontFace: 'DM Sans',
        }
      );

      if (b.metric) {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 7.8,
          y: yCursor,
          w: 1.55,
          h: 0.56,
          rectRadius: 0.08,
          fill: { color: theme.pptxAccentHex, transparency: 80 },
          line: { color: theme.pptxAccentHex, width: 0.8 },
        });
        slide.addText(b.metric, {
          x: 7.8,
          y: yCursor,
          w: 1.55,
          h: 0.56,
          fontSize: 12.5,
          bold: true,
          align: 'center',
          valign: 'middle',
          color: theme.pptxAccentHex,
          fontFace: 'IBM Plex Mono',
        });
      }

      yCursor += 0.66;
    }

    // Speaker notes matching the exact PDF text + English cue
    slide.addNotes(`${slideData.speakerNote.ml}\n\n—\n${slideData.speakerNote.en}`);
  }

  await pptx.writeFile({ fileName: 'Qibla_and_the_Sphere_Presentation.pptx' });
}
