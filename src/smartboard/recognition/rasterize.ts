import type { Stroke } from "../board/types";
import { paintStroke, strokeBounds, unionRects } from "../ink/draw";

/**
 * Renders strokes to a PNG (black ink on white) for the recognizer.
 * Vision models read dark-on-light best, whatever theme the board is using.
 */
export function rasterize(strokes: Stroke[], maxSide = 900, pad = 24): string {
  const box = unionRects(strokes.map(strokeBounds));
  if (!box) return "";
  const scale = Math.min(3, (maxSide - 2 * pad) / Math.max(box.w, box.h, 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(64, Math.ceil(box.w * scale + 2 * pad));
  canvas.height = Math.max(64, Math.ceil(box.h * scale + 2 * pad));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, pad - box.x * scale, pad - box.y * scale);
  for (const s of strokes) paintStroke(ctx, { ...s, color: "#000", kind: "pen" }, "light");
  return canvas.toDataURL("image/png");
}
