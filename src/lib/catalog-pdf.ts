import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import { uploadDir } from './db';
import { formatMoney, truncate } from './format';
import type { Settings } from './settings';
import type { Catalog, Product } from './types';

const C = {
  ink: '#0A0A0B',
  charcoal: '#1A1A1D',
  bone: '#F3F0E8',
  bone2: '#E7E2D7',
  bone3: '#D6D0C2',
  muted: '#8C877C',
  text: '#3D3D44',
  red: '#E10600',
};
const W = 595.28;
const H = 841.89;
const M = 44;

type Doc = PDFKit.PDFDocument;
interface Fonts {
  display: string;
  displayBlack: string;
  body: string;
  bodyBold: string;
}

function registerFonts(doc: Doc): Fonts {
  const base = path.join(process.cwd(), 'node_modules', '@fontsource');
  try {
    // pdfkit/fontkit cannot subset WOFF2 files, so the WOFF builds are used here.
    doc.registerFont('Display', path.join(base, 'barlow-condensed', 'files', 'barlow-condensed-latin-700-normal.woff'));
    doc.registerFont('DisplayBlack', path.join(base, 'barlow-condensed', 'files', 'barlow-condensed-latin-800-normal.woff'));
    doc.registerFont('Body', path.join(base, 'inter', 'files', 'inter-latin-400-normal.woff'));
    doc.registerFont('BodyBold', path.join(base, 'inter', 'files', 'inter-latin-600-normal.woff'));
    return { display: 'Display', displayBlack: 'DisplayBlack', body: 'Body', bodyBold: 'BodyBold' };
  } catch (err) {
    console.warn('[catalog] Custom fonts unavailable, falling back to Helvetica.', err);
    return {
      display: 'Helvetica-Bold',
      displayBlack: 'Helvetica-Bold',
      body: 'Helvetica',
      bodyBold: 'Helvetica-Bold',
    };
  }
}

function background(doc: Doc, color: string) {
  doc.save().rect(0, 0, W, H).fill(color).restore();
}

function wordmark(doc: Doc, fonts: Fonts, x: number, y: number, size: number, color = C.bone) {
  doc
    .font(fonts.displayBlack)
    .fontSize(size)
    .fillColor(color)
    .text('GAABA', x, y, { lineBreak: false, characterSpacing: size * 0.015 });
  doc
    .font(fonts.display)
    .fontSize(size * 0.34)
    .fillColor(C.red)
    .text('SPORT', x + 2, y + size * 0.98, { lineBreak: false, characterSpacing: size * 0.2 });
}

function header(doc: Doc, fonts: Fonts, title: string) {
  doc.save().rect(0, 0, W, 58).fill(C.ink).restore();
  wordmark(doc, fonts, M, 15, 24);
  doc
    .font(fonts.display)
    .fontSize(11)
    .fillColor('#B5AE9F')
    .text(title.toUpperCase(), W - M - 260, 23, { width: 260, align: 'right', characterSpacing: 2, lineBreak: false });
}

function footer(doc: Doc, fonts: Fonts, page: number) {
  doc.save().rect(M, H - 46, W - M * 2, 0.5).fill(C.bone3).restore();
  doc.font(fonts.body).fontSize(7.5).fillColor(C.muted).text('GAABA SPORT — TRAIN HARD. FIGHT STRONG.', M, H - 36, { lineBreak: false });
  doc.font(fonts.display).fontSize(10).fillColor(C.ink).text(String(page).padStart(2, '0'), W - M - 40, H - 38, {
    width: 40,
    align: 'right',
    lineBreak: false,
  });
}

function cover(doc: Doc, fonts: Fonts, catalog: Catalog, settings: Settings) {
  background(doc, C.ink);
  doc.save().rect(0, 0, 14, H).fill(C.red).restore();
  wordmark(doc, fonts, M + 12, 64, 76);
  doc.save().rect(M + 12, 236, 56, 3).fill(C.red).restore();

  doc
    .font(fonts.display)
    .fontSize(56)
    .fillColor(C.bone)
    .text(catalog.title.toUpperCase(), M + 12, 280, { width: W - M * 2 - 24, lineGap: -2 });
  doc
    .font(fonts.body)
    .fontSize(11)
    .fillColor('#B5AE9F')
    .text(catalog.description, M + 12, doc.y + 16, { width: 380, lineGap: 4 });

  doc
    .font(fonts.display)
    .fontSize(22)
    .fillColor(C.bone)
    .text(settings.brand.tagline.toUpperCase(), M + 12, H - 152, { characterSpacing: 1.5, lineBreak: false });
  const month = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  doc
    .font(fonts.body)
    .fontSize(9)
    .fillColor(C.muted)
    .text(`Version ${catalog.version || '1.0'}  ·  ${month}`, M + 12, H - 118, { lineBreak: false });
  doc
    .font(fonts.body)
    .fontSize(9)
    .fillColor(C.muted)
    .text(`${settings.contact.email}  ·  ${settings.contact.phone}`, M + 12, H - 102, { lineBreak: false });
}

function intro(doc: Doc, fonts: Fonts, catalog: Catalog, settings: Settings, mode: 'retail' | 'wholesale' | 'sale') {
  background(doc, C.bone);
  doc.save().rect(0, 0, W, 168).fill(C.ink).restore();
  wordmark(doc, fonts, M, 44, 44);
  doc
    .font(fonts.display)
    .fontSize(15)
    .fillColor(C.bone)
    .text(`${catalog.version || '2026'} COLLECTION`, M, 126, { characterSpacing: 3, lineBreak: false });

  let y = 210;
  doc.font(fonts.display).fontSize(30).fillColor(C.ink).text('BUILT FOR FIGHTERS', M, y);
  y = doc.y + 10;
  doc
    .font(fonts.body)
    .fontSize(10)
    .fillColor(C.text)
    .text(settings.brand.short_description, M, y, { width: W - M * 2, lineGap: 4 });
  y = doc.y + 26;

  const standards = [
    ['Materials', 'Full-grain leather, high-density foams and reinforced stitching in every piece that takes impact.'],
    ['Testing', 'Each product is used in real camps before it ships. If it does not hold up in the gym, it does not launch.'],
    ['Protection', 'Gloves are built to be worn with wraps. Safety thumbs, locked cuffs and honest padding come as standard.'],
  ];
  for (const [title, text] of standards) {
    doc.save().rect(M, y + 3, 3, 26).fill(C.red).restore();
    doc.font(fonts.display).fontSize(14).fillColor(C.ink).text(title.toUpperCase(), M + 14, y, { characterSpacing: 1 });
    doc.font(fonts.body).fontSize(9).fillColor(C.text).text(text, M + 14, doc.y + 2, { width: W - M * 2 - 14, lineGap: 3 });
    y = doc.y + 16;
  }

  y += 8;
  doc.save().rect(M, y, W - M * 2, 0.5).fill(C.bone3).restore();
  y += 22;
  doc.font(fonts.display).fontSize(22).fillColor(C.ink).text(mode === 'wholesale' ? 'TRADE TERMS' : 'HOW TO ORDER', M, y);
  y = doc.y + 10;
  const steps =
    mode === 'wholesale'
      ? [
          'Minimum order: 12 units per SKU, mixed categories welcome.',
          `Trade pricing shown is ${settings.system.wholesale_discount}% below retail. Volume tiers available on request.`,
          'Lead time: 7–14 working days from order confirmation. Custom branding available on case quantities.',
        ]
      : [
          'Order online at gaabasport.com or message us on WhatsApp for sizing advice.',
          'Orders placed before 2 PM ship the same working day with tracked delivery.',
          `Free shipping on orders over ${formatMoney(settings.shipping.free_threshold, settings.brand.currency)}.`,
        ];
  steps.forEach((step, i) => {
    doc.font(fonts.display).fontSize(16).fillColor(C.red).text(`0${i + 1}`, M, y, { lineBreak: false });
    doc.font(fonts.body).fontSize(9).fillColor(C.text).text(step, M + 30, y + 3, { width: W - M * 2 - 30, lineGap: 3 });
    y = doc.y + 10;
  });

  footer(doc, fonts, 2);
}

function drawProduct(
  doc: Doc,
  fonts: Fonts,
  product: Product,
  x: number,
  y: number,
  settings: Settings,
  mode: 'retail' | 'wholesale' | 'sale',
) {
  const imgSize = 216;
  doc.save().roundedRect(x, y, imgSize, imgSize, 4).fill(C.bone2).restore();
  const rel = product.images?.[0];
  const abs = rel ? path.join(uploadDir(), rel) : '';
  if (abs && fs.existsSync(abs)) {
    try {
      doc.image(abs, x + 12, y + 12, { fit: [imgSize - 24, imgSize - 24], align: 'center', valign: 'center' });
    } catch {
      // Ignore unreadable images and leave the placeholder box.
    }
  } else {
    doc
      .font(fonts.display)
      .fontSize(64)
      .fillColor(C.bone3)
      .text(product.name.slice(0, 2).toUpperCase(), x, y + imgSize / 2 - 30, { width: imgSize, align: 'center' });
  }

  const tx = x + imgSize + 22;
  const tw = W - M - tx;
  let ty = y - 2;
  doc.font(fonts.display).fontSize(23).fillColor(C.ink).text(product.name.toUpperCase(), tx, ty, { width: tw, lineGap: -1 });
  ty = doc.y + 3;
  if (product.subtitle) {
    doc.font(fonts.body).fontSize(8.5).fillColor(C.muted).text(product.subtitle, tx, ty, { width: tw, lineGap: 2 });
    ty = doc.y + 5;
  }
  doc
    .font(fonts.bodyBold)
    .fontSize(7)
    .fillColor(C.muted)
    .text(`SKU ${product.sku}${product.category_name ? `  ·  ${product.category_name.toUpperCase()}` : ''}`, tx, ty, {
      width: tw,
      characterSpacing: 0.6,
    });
  ty = doc.y + 8;

  const currency = settings.brand.currency;
  if (mode === 'wholesale') {
    const trade = product.price * (1 - (settings.system.wholesale_discount || 0) / 100);
    doc.font(fonts.display).fontSize(20).fillColor(C.red).text(formatMoney(trade, currency), tx, ty, { lineBreak: false });
    doc
      .font(fonts.body)
      .fontSize(8)
      .fillColor(C.muted)
      .text(`Trade price · RRP ${formatMoney(product.price, currency)} · MOQ 12`, tx + doc.widthOfString(formatMoney(trade, currency)) + 10, ty + 7, {
        width: tw - 110,
      });
    ty += 28;
  } else if (product.sale_price && product.sale_price < product.price) {
    const saleText = formatMoney(product.sale_price, currency);
    doc.font(fonts.display).fontSize(22).fillColor(C.red).text(saleText, tx, ty, { lineBreak: false });
    const sw = doc.widthOfString(saleText);
    const wasText = formatMoney(product.price, currency);
    doc.font(fonts.body).fontSize(9).fillColor(C.muted).text(wasText, tx + sw + 10, ty + 9, { lineBreak: false });
    const wasW = doc.widthOfString(wasText);
    doc
      .save()
      .rect(tx + sw + 10, ty + 14, wasW, 0.7)
      .fill(C.muted)
      .restore();
    ty += 30;
  } else {
    doc.font(fonts.display).fontSize(22).fillColor(C.ink).text(formatMoney(product.price, currency), tx, ty, { lineBreak: false });
    ty += 28;
  }

  for (const spec of (product.specs || []).slice(0, 6)) {
    doc.font(fonts.bodyBold).fontSize(7.5).fillColor(C.ink).text(`${spec.label}:`, tx, ty, { continued: true });
    doc.font(fonts.body).fillColor(C.text).text(` ${spec.value}`, { width: tw });
    ty = doc.y + 1.5;
  }
  ty += 5;
  if (product.description) {
    doc
      .font(fonts.body)
      .fontSize(8)
      .fillColor(C.text)
      .text(truncate(product.description, 250), tx, ty, { width: tw, lineGap: 2.5 });
  }
}

function productPage(
  doc: Doc,
  fonts: Fonts,
  catalog: Catalog,
  products: Product[],
  page: number,
  settings: Settings,
  mode: 'retail' | 'wholesale' | 'sale',
) {
  background(doc, C.bone);
  header(doc, fonts, catalog.title);
  let y = 86;
  for (const product of products) {
    drawProduct(doc, fonts, product, M, y, settings, mode);
    y += 352;
  }
  footer(doc, fonts, page);
}

function closing(doc: Doc, fonts: Fonts, catalog: Catalog, settings: Settings, page: number) {
  background(doc, C.ink);
  doc.save().rect(0, 0, 14, H).fill(C.red).restore();
  wordmark(doc, fonts, M + 12, 70, 52);
  let y = 240;
  doc.font(fonts.display).fontSize(34).fillColor(C.bone).text('ORDER OR ASK A QUESTION', M + 12, y, { width: W - M * 2 - 24 });
  y = doc.y + 18;
  const lines = [
    ['Web', 'gaabasport.com'],
    ['Email', settings.contact.email],
    ['Phone', settings.contact.phone],
    ['WhatsApp', `+${settings.contact.whatsapp}`],
    ['Address', `${settings.contact.address}, ${settings.contact.city}, ${settings.contact.country}`],
    ['Hours', settings.contact.hours],
  ];
  for (const [label, value] of lines) {
    doc.font(fonts.display).fontSize(12).fillColor(C.red).text(label.toUpperCase(), M + 12, y, { width: 90, characterSpacing: 1.5 });
    doc.font(fonts.body).fontSize(10).fillColor(C.bone).text(value, M + 112, y + 1, { width: W - M * 2 - 112 });
    y = doc.y + 12;
  }
  y += 20;
  doc
    .font(fonts.body)
    .fontSize(8.5)
    .fillColor('#B5AE9F')
    .text(
      'Prices and specifications are correct at the time of publication and may change without notice. Product colours may vary slightly from printed and screen representations. Boxing equipment should be used with hand wraps and under qualified supervision.',
      M + 12,
      y,
      { width: W - M * 2 - 24, lineGap: 3 },
    );
  doc
    .font(fonts.display)
    .fontSize(18)
    .fillColor(C.bone)
    .text(settings.brand.tagline.toUpperCase(), M + 12, H - 96, { characterSpacing: 1.5 });
  doc.font(fonts.display).fontSize(10).fillColor(C.muted).text(`${catalog.title.toUpperCase()}  ·  ${String(page).padStart(2, '0')}`, M + 12, H - 70, {
    characterSpacing: 2,
  });
}

export interface CatalogPdfResult {
  filePath: string;
  fileName: string;
  fileSize: number;
  pageCount: number;
}

/** Renders a branded PDF catalog and writes it into the upload directory. */
export async function generateCatalogPdf(
  catalog: Catalog,
  products: Product[],
  settings: Settings,
  mode: 'retail' | 'wholesale' | 'sale' = 'retail',
): Promise<CatalogPdfResult> {
  const fileName = `${catalog.slug}.pdf`;
  const filePath = `catalogs/${fileName}`;
  const absDir = path.join(uploadDir(), 'catalogs');
  fs.mkdirSync(absDir, { recursive: true });

  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    info: {
      Title: `${settings.brand.name} — ${catalog.title}`,
      Author: settings.brand.name,
      Subject: catalog.description,
      Keywords: 'boxing, gloves, combat sports, catalog, Gaaba Sport',
    },
  });
  const fonts = registerFonts(doc);
  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  cover(doc, fonts, catalog, settings);
  doc.addPage();
  intro(doc, fonts, catalog, settings, mode);

  const perPage = 2;
  let page = 3;
  for (let i = 0; i < products.length; i += perPage) {
    doc.addPage();
    productPage(doc, fonts, catalog, products.slice(i, i + perPage), page, settings, mode);
    page += 1;
  }

  doc.addPage();
  closing(doc, fonts, catalog, settings, page);
  doc.end();

  const buffer = await done;
  const tmp = path.join(absDir, `${fileName}.tmp`);
  fs.writeFileSync(tmp, buffer);
  fs.renameSync(tmp, path.join(absDir, fileName));

  return { filePath, fileName, fileSize: buffer.length, pageCount: page };
}
