import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { MARK_PATH } from "@racesetup/brand/constants";

const INK = rgb(0x11 / 255, 0x13 / 255, 0x15 / 255);
const GRAPHITE = rgb(0x34 / 255, 0x38 / 255, 0x3d / 255);
const MUTED = rgb(0.42, 0.44, 0.47);
const LIME = rgb(0xb7 / 255, 0xf0 / 255, 0);
const WHITE = rgb(1, 1, 1);
const ZEBRA = rgb(0.955, 0.96, 0.965);
const LINE = rgb(0.85, 0.86, 0.87);

const A4: [number, number] = [595.28, 841.89];
const M = 40;

/** Las fuentes estándar PDF usan WinAnsi: sustituimos caracteres no representables. */
export function sanitize(s: string): string {
  return s
    .replace(/[→⇒]/g, "->")
    .replace(/[−–]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/…/g, "...")
    .replace(/\*\*/g, "")
    .replace(/[^\x20-\x7E -ÿ€—•°±·]/g, "?");
}

export class Report {
  doc!: PDFDocument;
  page!: PDFPage;
  font!: PDFFont;
  bold!: PDFFont;
  mono!: PDFFont;
  y = 0;
  private pageNo = 0;

  constructor(private title: string, private subtitle: string) {}

  static async create(title: string, subtitle: string) {
    const r = new Report(title, subtitle);
    r.doc = await PDFDocument.create();
    r.doc.setTitle(`RACESETUP · ${title}`);
    r.doc.setProducer("RACESETUP");
    r.doc.setCreator("RACESETUP");
    r.font = await r.doc.embedFont(StandardFonts.Helvetica);
    r.bold = await r.doc.embedFont(StandardFonts.HelveticaBold);
    r.mono = await r.doc.embedFont(StandardFonts.Courier);
    r.newPage();
    return r;
  }

  newPage() {
    this.page = this.doc.addPage(A4);
    this.pageNo++;
    const [w, h] = A4;
    this.page.drawRectangle({ x: 0, y: h - 70, width: w, height: 70, color: INK });
    this.page.drawRectangle({ x: 0, y: h - 73, width: w, height: 3, color: LIME });
    // Isotipo
    this.page.drawRectangle({ x: M, y: h - 56, width: 40, height: 40, color: INK, borderColor: GRAPHITE, borderWidth: 1 });
    const k = 40 / 48;
    this.page.drawSvgPath(MARK_PATH, { x: M, y: h - 16, scale: k, borderColor: LIME, borderWidth: 3 });
    this.page.drawCircle({ x: M + 22 * k, y: h - 16 - 15 * k, size: 2.2, color: WHITE });
    this.page.drawText("RACE", { x: M + 52, y: h - 42, size: 20, font: this.bold, color: WHITE });
    this.page.drawText("SETUP", { x: M + 52 + this.bold.widthOfTextAtSize("RACE", 20), y: h - 42, size: 20, font: this.bold, color: LIME });
    const t = sanitize(this.title.toUpperCase());
    this.page.drawText(t, { x: w - M - this.bold.widthOfTextAtSize(t, 10), y: h - 34, size: 10, font: this.bold, color: WHITE });
    const st = sanitize(this.subtitle);
    this.page.drawText(st, { x: w - M - this.font.widthOfTextAtSize(st, 8.5), y: h - 48, size: 8.5, font: this.font, color: rgb(0.7, 0.72, 0.74) });
    // Pie
    const foot = sanitize(`Generado con RACESETUP · ${new Date().toLocaleDateString("es-ES")} · Página ${this.pageNo}`);
    this.page.drawLine({ start: { x: M, y: 34 }, end: { x: w - M, y: 34 }, thickness: 0.5, color: LINE });
    this.page.drawText(foot, { x: M, y: 22, size: 7.5, font: this.font, color: MUTED });
    const disc = "Datos registrados por el usuario. No constituye recomendación técnica.";
    this.page.drawText(disc, { x: w - M - this.font.widthOfTextAtSize(disc, 7.5), y: 22, size: 7.5, font: this.font, color: MUTED });
    this.y = h - 100;
  }

  ensure(space: number) {
    if (this.y - space < 50) this.newPage();
  }

  heading(text: string) {
    this.ensure(40);
    this.y -= 6;
    this.page.drawRectangle({ x: M, y: this.y - 3, width: 3, height: 14, color: LIME });
    this.page.drawText(sanitize(text.toUpperCase()), { x: M + 9, y: this.y, size: 11, font: this.bold, color: INK });
    this.y -= 20;
  }

  wrap(text: string, size: number, maxWidth: number, font = this.font): string[] {
    const lines: string[] = [];
    for (const para of sanitize(text).split(/\n/)) {
      let line = "";
      for (const word of para.split(/\s+/)) {
        const test = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(test, size) > maxWidth && line) {
          lines.push(line);
          line = word;
        } else line = test;
      }
      lines.push(line);
    }
    return lines;
  }

  paragraph(text: string, size = 9.5, color = GRAPHITE) {
    const lines = this.wrap(text, size, A4[0] - 2 * M);
    for (const l of lines) {
      this.ensure(size + 4);
      this.page.drawText(l, { x: M, y: this.y, size, font: this.font, color });
      this.y -= size + 4;
    }
    this.y -= 4;
  }

  /** Rejilla de pares etiqueta/valor en columnas */
  keyValues(pairs: [string, string][], cols = 3) {
    const colW = (A4[0] - 2 * M) / cols;
    for (let i = 0; i < pairs.length; i += cols) {
      this.ensure(30);
      for (let c = 0; c < cols && i + c < pairs.length; c++) {
        const [k, v] = pairs[i + c];
        const x = M + c * colW;
        this.page.drawText(sanitize(k.toUpperCase()), { x, y: this.y, size: 6.8, font: this.bold, color: MUTED });
        this.page.drawText(sanitize(v).slice(0, 48), { x, y: this.y - 12, size: 10, font: this.bold, color: INK });
      }
      this.y -= 30;
    }
  }

  table(head: string[], rows: string[][], widths?: number[], opts: { monoCols?: number[]; highlightRow?: number } = {}) {
    const total = A4[0] - 2 * M;
    const w = widths ?? head.map(() => total / head.length);
    const scale = total / w.reduce((a, b) => a + b, 0);
    const cw = w.map((x) => x * scale);
    const rowH = 16;
    const drawHead = () => {
      this.ensure(rowH * 2);
      this.page.drawRectangle({ x: M, y: this.y - 5, width: total, height: rowH, color: INK });
      let x = M + 5;
      head.forEach((h, i) => {
        this.page.drawText(sanitize(h.toUpperCase()), { x, y: this.y, size: 7, font: this.bold, color: WHITE });
        x += cw[i];
      });
      this.y -= rowH;
    };
    drawHead();
    rows.forEach((row, ri) => {
      if (this.y - rowH < 50) {
        this.newPage();
        drawHead();
      }
      if (ri === opts.highlightRow) this.page.drawRectangle({ x: M, y: this.y - 5, width: total, height: rowH, color: rgb(0.93, 0.99, 0.78) });
      else if (ri % 2 === 1) this.page.drawRectangle({ x: M, y: this.y - 5, width: total, height: rowH, color: ZEBRA });
      let x = M + 5;
      row.forEach((cell, i) => {
        const font = opts.monoCols?.includes(i) ? this.mono : this.font;
        let text = sanitize(cell ?? "");
        while (text.length > 1 && font.widthOfTextAtSize(text, 8.5) > cw[i] - 8) text = text.slice(0, -2) + ".";
        this.page.drawText(text, { x, y: this.y, size: 8.5, font, color: INK });
        x += cw[i];
      });
      this.y -= rowH;
    });
    this.y -= 10;
  }

  notesBox(label: string, height = 110) {
    this.ensure(height + 20);
    this.page.drawText(sanitize(label.toUpperCase()), { x: M, y: this.y, size: 7, font: this.bold, color: MUTED });
    this.y -= 8;
    this.page.drawRectangle({ x: M, y: this.y - height, width: A4[0] - 2 * M, height, borderColor: LINE, borderWidth: 1 });
    for (let ly = this.y - 20; ly > this.y - height; ly -= 18) {
      this.page.drawLine({ start: { x: M + 8, y: ly }, end: { x: A4[0] - M - 8, y: ly }, thickness: 0.3, color: LINE });
    }
    this.y -= height + 14;
  }

  async save(): Promise<Uint8Array> {
    return this.doc.save();
  }
}
