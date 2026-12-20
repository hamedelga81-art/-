import PptxGenJS from 'pptxgenjs';
import blueprintBgUrl from '../assets/images/ppt_blueprint_bg_1797700794241.jpg';
import heroIsometricUrl from '../assets/images/ppt_hero_isometric_1797700793299.jpg';
import type { PresentationSlide, SlideIconName } from '../constants/presentationSlides';
import {
  renderGradientIconPng,
  renderTimelineNodePng,
  urlToDataUrl,
} from './pptIcons';

const COLORS = {
  bgFallback: '081A27',
  cardFill: '0F293A',
  cardBorderSubtle: '2E5C70',
  cardBorderMint: '5EEAD4',
  white: 'FFFFFF',
  mint: '5EEAD4',
  coral: 'F27C6D',
  body: 'BDD4DF',
  subtle: '7DA1B2',
};

const FONT = 'Arial';

export async function exportPresentationPptx(slides: PresentationSlide[]): Promise<void> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.author = 'KENAN STORE';
  pptx.company = 'KENAN STORE';
  pptx.subject = 'خريطة الطريق والتقنيات المستخدمة في متجر KENAN STORE';
  pptx.title = 'KENAN STORE — Presentation';
  pptx.rtlMode = true;

  // Preload full-bleed artwork and crisp gradient icons in parallel
  const [heroBgData, blueprintBgData, nodeCoral, nodeMint, nodeSlate] =
    await Promise.all([
      urlToDataUrl(heroIsometricUrl),
      urlToDataUrl(blueprintBgUrl),
      renderTimelineNodePng('coral'),
      renderTimelineNodePng('mint'),
      renderTimelineNodePng('slate'),
    ]);

  const uniqueIcons = new Set<SlideIconName>();
  slides.forEach((slide) => {
    slide.timeline?.forEach((t) => uniqueIcons.add(t.icon));
    slide.cards?.forEach((c) => uniqueIcons.add(c.icon));
    slide.portals?.forEach((p) => uniqueIcons.add(p.icon));
  });

  const gradientIconMap = new Map<SlideIconName, string>();
  const silverIconMap = new Map<SlideIconName, string>();
  const mintIconMap = new Map<SlideIconName, string>();

  await Promise.all(
    Array.from(uniqueIcons).map(async (iconName) => {
      const [grad, silver, mint] = await Promise.all([
        renderGradientIconPng(iconName, 'gradient'),
        renderGradientIconPng(iconName, 'silver'),
        renderGradientIconPng(iconName, 'mint'),
      ]);
      gradientIconMap.set(iconName, grad);
      silverIconMap.set(iconName, silver);
      mintIconMap.set(iconName, mint);
    }),
  );

  slides.forEach((slide) => {
    const s = pptx.addSlide();
    s.background = { color: COLORS.bgFallback };
    s.addNotes(slide.speakerNotes);

    if (slide.layout === 'hero') {
      // Full-bleed isometric illustration matching the reference cover
      s.addImage({
        data: heroBgData,
        x: 0,
        y: 0,
        w: 10,
        h: 5.625,
      });

      // Clean subtle top brand title
      s.addText(slide.title, {
        x: 0.6,
        y: 0.24,
        w: 8.8,
        h: 0.56,
        fontFace: FONT,
        fontSize: 28,
        bold: true,
        color: COLORS.white,
        align: 'center',
        charSpacing: 3,
      });

      if (slide.subtitle) {
        s.addText(slide.subtitle, {
          x: 0.6,
          y: 5.04,
          w: 8.8,
          h: 0.36,
          fontFace: FONT,
          fontSize: 12.5,
          bold: true,
          color: COLORS.mint,
          align: 'center',
          charSpacing: 1,
        });
      }
      return;
    }

    // Full-bleed midnight-teal grid blueprint background
    s.addImage({
      data: blueprintBgData,
      x: 0,
      y: 0,
      w: 10,
      h: 5.625,
    });

    // Centered bold white Arabic title
    s.addText(slide.title, {
      x: 0.5,
      y: 0.52,
      w: 9.0,
      h: 0.78,
      fontFace: FONT,
      fontSize: 34,
      bold: true,
      color: COLORS.white,
      align: 'center',
      rtlMode: true,
    });

    // Centered glowing mint subtitle
    if (slide.subtitle) {
      s.addText(slide.subtitle, {
        x: 0.6,
        y: 1.28,
        w: 8.8,
        h: 0.44,
        fontFace: FONT,
        fontSize: 18,
        bold: true,
        color: COLORS.mint,
        align: 'center',
        rtlMode: true,
      });
    }

    if (slide.layout === 'roadmap' && slide.timeline) {
      const nodes = slide.timeline;
      const lineY = 3.28;
      const firstCenter = 1.25;
      const lastCenter = 8.75;
      const stepX = (lastCenter - firstCenter) / (nodes.length - 1);

      // Glowing horizontal mint line connecting all 5 nodes
      s.addShape('line', {
        x: firstCenter,
        y: lineY,
        w: lastCenter - firstCenter,
        h: 0,
        line: { color: COLORS.mint, width: 3 },
      });

      // Small mint dots midway between consecutive nodes
      for (let i = 0; i < nodes.length - 1; i += 1) {
        const dotX = firstCenter + i * stepX + stepX / 2 - 0.08;
        s.addShape('ellipse', {
          x: dotX,
          y: lineY - 0.08,
          w: 0.16,
          h: 0.16,
          fill: { color: COLORS.mint },
          line: { color: COLORS.mint, width: 0 },
        });
      }

      // Render RTL order (index 0 on far right)
      nodes.forEach((node, idx) => {
        const cx = lastCenter - idx * stepX;

        // Icon above node
        const iconData = silverIconMap.get(node.icon);
        if (iconData) {
          s.addImage({
            data: iconData,
            x: cx - 0.42,
            y: 1.98,
            w: 0.84,
            h: 0.84,
          });
        }

        // Glowing circular ring node
        const nodeImg =
          node.ring === 'coral'
            ? nodeCoral
            : node.ring === 'mint'
              ? nodeMint
              : nodeSlate;
        s.addImage({
          data: nodeImg,
          x: cx - 0.42,
          y: lineY - 0.42,
          w: 0.84,
          h: 0.84,
        });

        // Two-line label below node
        s.addText(`${node.line1}\n${node.line2}`, {
          x: cx - 0.92,
          y: 3.92,
          w: 1.84,
          h: 0.92,
          fontFace: FONT,
          fontSize: 16,
          bold: true,
          color: COLORS.white,
          align: 'center',
          valign: 'top',
          rtlMode: true,
        });
      });
    } else if (slide.layout === 'step-cards' && slide.cards) {
      const cards = slide.cards;
      const cardW = 2.74;
      const cardH = 2.42;
      const gap = 0.42;
      const totalW = cards.length * cardW + (cards.length - 1) * gap;
      const startX = (10 - totalW) / 2;
      const cardY = 2.02;

      // Render RTL order (index 0 on the right, index 1 center highlighted, index 2 on the left)
      cards.forEach((card, idx) => {
        const x = startX + (cards.length - 1 - idx) * (cardW + gap);
        const isHighlight = Boolean(card.highlight);

        s.addShape('roundRect', {
          x,
          y: cardY,
          w: cardW,
          h: cardH,
          rectRadius: 0.22,
          fill: { color: COLORS.cardFill, transparency: 14 },
          line: {
            color: isHighlight ? COLORS.cardBorderMint : COLORS.cardBorderSubtle,
            width: isHighlight ? 2 : 1.25,
          },
        });

        // Crisp gradient or silver icon centered inside card
        const iconData = isHighlight
          ? gradientIconMap.get(card.icon)
          : idx === 0
            ? gradientIconMap.get(card.icon)
            : silverIconMap.get(card.icon);

        if (iconData) {
          s.addImage({
            data: iconData,
            x: x + cardW / 2 - 0.46,
            y: cardY + 0.34,
            w: 0.92,
            h: 0.92,
          });
        }

        // Bold white card title
        s.addText(card.title, {
          x: x + 0.16,
          y: cardY + 1.38,
          w: cardW - 0.32,
          h: 0.44,
          fontFace: FONT,
          fontSize: 18,
          bold: true,
          color: COLORS.white,
          align: 'center',
          rtlMode: true,
        });

        // Short secondary description
        s.addText(card.detail, {
          x: x + 0.16,
          y: cardY + 1.84,
          w: cardW - 0.32,
          h: 0.44,
          fontFace: FONT,
          fontSize: 12.5,
          color: COLORS.body,
          align: 'center',
          valign: 'top',
          rtlMode: true,
        });

        // Glowing mint left-arrow connecting RTL cards
        if (idx < cards.length - 1) {
          s.addText('←', {
            x: x - gap,
            y: cardY + cardH / 2 - 0.26,
            w: gap,
            h: 0.52,
            fontFace: FONT,
            fontSize: 24,
            bold: true,
            color: COLORS.mint,
            align: 'center',
            valign: 'middle',
          });
        }
      });

      // Bottom coral-outlined pill takeaway
      if (slide.tip) {
        const pillW = 5.4;
        const pillH = 0.5;
        const pillX = (10 - pillW) / 2;
        const pillY = 4.78;
        s.addShape('roundRect', {
          x: pillX,
          y: pillY,
          w: pillW,
          h: pillH,
          rectRadius: 0.25,
          fill: { color: '13212D', transparency: 15 },
          line: { color: COLORS.coral, width: 1.75 },
        });
        s.addText(slide.tip, {
          x: pillX + 0.2,
          y: pillY,
          w: pillW - 0.4,
          h: pillH,
          fontFace: FONT,
          fontSize: 13.5,
          bold: true,
          color: COLORS.white,
          align: 'center',
          valign: 'middle',
          rtlMode: true,
        });
      }
    } else if (slide.layout === 'auth-split' && slide.portals) {
      const cardW = 4.15;
      const cardH = 2.66;
      const gap = 0.5;
      const startX = (10 - (cardW * 2 + gap)) / 2;
      const cardY = 1.9;

      // Render RTL order: Customer on right (idx 0), Admin on left (idx 1)
      slide.portals.forEach((portal, idx) => {
        const x = startX + (1 - idx) * (cardW + gap);
        const isCoral = portal.accent === 'coral';
        const borderColor = isCoral ? COLORS.coral : COLORS.mint;

        // Outer glowing portal window frame
        s.addShape('roundRect', {
          x,
          y: cardY,
          w: cardW,
          h: cardH,
          rectRadius: 0.18,
          fill: { color: COLORS.cardFill, transparency: 12 },
          line: { color: borderColor, width: 1.75 },
        });

        // Route badge on left & access badge on right
        s.addText(portal.route, {
          x: x + 0.24,
          y: cardY + 0.18,
          w: 1.6,
          h: 0.26,
          fontFace: FONT,
          fontSize: 10.5,
          bold: true,
          color: isCoral ? COLORS.coral : COLORS.mint,
          align: 'left',
        });

        s.addText(portal.badge, {
          x: x + cardW - 1.84,
          y: cardY + 0.18,
          w: 1.6,
          h: 0.26,
          fontFace: FONT,
          fontSize: 10.5,
          bold: true,
          color: COLORS.body,
          align: 'right',
          rtlMode: true,
        });

        // Icon + title row
        const iconData = isCoral
          ? gradientIconMap.get(portal.icon)
          : mintIconMap.get(portal.icon);
        if (iconData) {
          s.addImage({
            data: iconData,
            x: x + cardW - 0.72,
            y: cardY + 0.52,
            w: 0.46,
            h: 0.46,
          });
        }
        s.addText(portal.title, {
          x: x + 0.24,
          y: cardY + 0.52,
          w: cardW - 1.06,
          h: 0.46,
          fontFace: FONT,
          fontSize: 17,
          bold: true,
          color: COLORS.white,
          align: 'right',
          valign: 'middle',
          rtlMode: true,
        });

        // Input field mock: Email
        s.addShape('roundRect', {
          x: x + 0.24,
          y: cardY + 1.08,
          w: cardW - 0.48,
          h: 0.34,
          rectRadius: 0.08,
          fill: { color: '081A27' },
          line: { color: '2E5C70', width: 1 },
        });
        s.addText('البريد الإلكتروني', {
          x: x + 0.36,
          y: cardY + 1.08,
          w: cardW - 0.72,
          h: 0.34,
          fontFace: FONT,
          fontSize: 10.5,
          color: COLORS.subtle,
          align: 'right',
          valign: 'middle',
          rtlMode: true,
        });

        // Input field mock: Password
        s.addShape('roundRect', {
          x: x + 0.24,
          y: cardY + 1.49,
          w: cardW - 0.48,
          h: 0.34,
          rectRadius: 0.08,
          fill: { color: '081A27' },
          line: { color: '2E5C70', width: 1 },
        });
        s.addText('••••••••••', {
          x: x + 0.36,
          y: cardY + 1.49,
          w: cardW - 0.72,
          h: 0.34,
          fontFace: FONT,
          fontSize: 11,
          color: COLORS.subtle,
          align: 'right',
          valign: 'middle',
        });

        // Action button
        s.addShape('roundRect', {
          x: x + 0.24,
          y: cardY + 1.92,
          w: cardW - 0.48,
          h: 0.38,
          rectRadius: 0.1,
          fill: { color: isCoral ? 'D95D4F' : '149B8E' },
          line: { color: borderColor, width: 0 },
        });
        s.addText(portal.buttonLabel, {
          x: x + 0.24,
          y: cardY + 1.92,
          w: cardW - 0.48,
          h: 0.38,
          fontFace: FONT,
          fontSize: 11.5,
          bold: true,
          color: COLORS.white,
          align: 'center',
          valign: 'middle',
          rtlMode: true,
        });

        // Short security/scope note
        s.addText(portal.note, {
          x: x + 0.2,
          y: cardY + 2.34,
          w: cardW - 0.4,
          h: 0.26,
          fontFace: FONT,
          fontSize: 9.5,
          color: COLORS.body,
          align: 'center',
          valign: 'middle',
          rtlMode: true,
        });
      });

      if (slide.tip) {
        const pillW = 5.8;
        const pillH = 0.5;
        const pillX = (10 - pillW) / 2;
        const pillY = 4.78;
        s.addShape('roundRect', {
          x: pillX,
          y: pillY,
          w: pillW,
          h: pillH,
          rectRadius: 0.25,
          fill: { color: '13212D', transparency: 15 },
          line: { color: COLORS.coral, width: 1.75 },
        });
        s.addText(slide.tip, {
          x: pillX + 0.2,
          y: pillY,
          w: pillW - 0.4,
          h: pillH,
          fontFace: FONT,
          fontSize: 13.5,
          bold: true,
          color: COLORS.white,
          align: 'center',
          valign: 'middle',
          rtlMode: true,
        });
      }
    }
  });

  await pptx.writeFile({ fileName: 'KENAN-STORE-Presentation.pptx' });
}
