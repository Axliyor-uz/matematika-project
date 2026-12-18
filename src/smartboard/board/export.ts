import { paintStroke, strokeBounds, unionRects } from "../ink/draw";
import { resolveColor, type Page, type Theme } from "./types";
import { drawPlot } from "../widgets/plotter";
import { parseEquation } from "../math/parse";

const BG = { dark: "#1b2a26", light: "#fbfaf6" } as const;

/** Draws the whole page (all ink and widgets, not just the visible part) to a canvas. */
export function renderPage(page: Page, theme: Theme, scale = 2): HTMLCanvasElement {
  const rects = [
    ...page.strokes.map(strokeBounds),
    ...page.widgets.map((w) => ({ x: w.x, y: w.y, w: w.w, h: w.h })),
  ];
  const box = unionRects(rects) ?? { x: 0, y: 0, w: 400, h: 300 };
  const pad = 40;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((box.w + 2 * pad) * scale);
  canvas.height = Math.ceil((box.h + 2 * pad) * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = BG[theme];
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (pad - box.x) * scale, (pad - box.y) * scale);

  for (const s of page.strokes) paintStroke(ctx, s, theme);

  for (const w of page.widgets) {
    if (w.type === "text") {
      ctx.fillStyle = resolveColor(w.color, theme);
      ctx.font = `${w.size}px sans-serif`;
      ctx.textBaseline = "top";
      w.text.split("\n").forEach((line, i) => ctx.fillText(line, w.x, w.y + i * w.size * 1.3));
    } else if (w.type === "graph") {
      const off = document.createElement("canvas");
      off.width = w.w * scale;
      off.height = w.h * scale;
      const values = Object.fromEntries(Object.entries(w.params).map(([n, p]) => [n, p.value]));
      const curves = w.equations.flatMap((e) => {
        try {
          const fn = parseEquation(e.source);
          return [{ fn: (x: number) => fn.evaluate(x, values), color: e.color, relation: fn.relation, visible: e.visible }];
        } catch {
          return [];
        }
      });
      drawPlot(off.getContext("2d")!, { width: w.w, height: w.h, dpr: scale, view: w.view, curves, marks: [], hoverX: null, theme });
      ctx.strokeStyle = theme === "dark" ? "rgba(255,255,255,.2)" : "rgba(0,0,0,.2)";
      ctx.lineWidth = 1;
      ctx.drawImage(off, w.x, w.y, w.w, w.h);
      ctx.strokeRect(w.x, w.y, w.w, w.h);
    } else {
      // 3D view: copy what the WebGL canvas currently shows (it keeps its drawing buffer for this).
      const gl = document.querySelector<HTMLCanvasElement>(`[data-widget-id="${w.id}"] canvas`);
      ctx.strokeStyle = theme === "dark" ? "rgba(255,255,255,.2)" : "rgba(0,0,0,.2)";
      ctx.strokeRect(w.x, w.y, w.w, w.h);
      if (gl && gl.width > 0) {
        const ratio = Math.min(w.w / gl.width, w.h / gl.height);
        ctx.drawImage(gl, w.x + (w.w - gl.width * ratio) / 2, w.y + (w.h - gl.height * ratio) / 2, gl.width * ratio, gl.height * ratio);
      }
    }
  }
  return canvas;
}

export const toPngBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png"))), "image/png"));

/**
 * One-page PDF: the board as a JPEG image placed on a page of the same proportions.
 * Hand-written PDF (header, 5 objects, xref table) so no library is needed.
 */
export async function toPdfBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const jpeg = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("jpeg"))), "image/jpeg", 0.92));
  const data = new Uint8Array(await jpeg.arrayBuffer());
  const W = canvas.width, H = canvas.height;
  // Page size in points: scale so the longer side is 842 pt (A4 landscape length).
  const k = 842 / Math.max(W, H);
  const [pw, ph] = [Math.round(W * k), Math.round(H * k)];
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === "string" ? enc.encode(chunk) : chunk;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (n: number, body: string, stream?: Uint8Array) => {
    offsets[n] = length;
    push(`${n} 0 obj\n${body}`);
    if (stream) { push("\nstream\n"); push(stream); push("\nendstream"); }
    push("\nendobj\n");
  };
  push("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  object(4, `<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${data.length} >>`, data);
  const content = enc.encode(`q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`);
  object(5, `<< /Length ${content.length} >>`, content);
  const xref = length;
  push(`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}

export function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
