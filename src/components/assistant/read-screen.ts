/*
 * How the AI assistant "sees" the page:
 * - readScreen(): the text the student can see right now, with KaTeX formulas turned back
 *   into their TeX source and typed answers included. Cheap, private, no permission needed.
 * - captureScreen(): a real screenshot of this tab (the browser asks the student first),
 *   for canvases, drawings, graphs and pictures that have no text.
 * - fileToJpeg(): a photo or pasted picture, shrunk to a size the model reads well.
 */

const BLOCK = /^(P|LI|H[1-6]|DIV|SECTION|ARTICLE|HEADER|FOOTER|TR|TD|TH|BR|LABEL|BUTTON|FIGCAPTION|DT|DD|BLOCKQUOTE|PRE|FIELDSET|LEGEND)$/;
const SKIP = "script,style,noscript,template,svg,canvas,video,audio,iframe,[data-assistant],[hidden],.sr-only";

const tidy = (parts: string[]) =>
  parts
    .join("")
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n\s*/g, "\n")
    .trim();

export type ScreenText = { url: string; title: string; text: string; selection: string };

/** The text visible on screen (the whole main area when little is visible), at most `maxChars`. */
export function readScreen(maxChars = 7000): ScreenText {
  const root = document.getElementById("main") ?? document.querySelector("main") ?? document.body;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const visible: string[] = [];
  const all: string[] = [];

  const inView = (el: Element | null) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  };
  const push = (text: string, el: Element | null) => {
    all.push(text);
    if (inView(el)) visible.push(text);
  };

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
      const el = node as Element;
      if (el.matches(SKIP)) return NodeFilter.FILTER_REJECT;
      // A KaTeX formula: read its TeX source instead of the glyph soup.
      if (el.classList.contains("katex")) {
        const tex = el.querySelector('annotation[encoding="application/x-tex"]')?.textContent?.trim();
        if (tex) push(` $${tex}$ `, el);
        return NodeFilter.FILTER_REJECT;
      }
      if (el.getAttribute("aria-hidden") === "true") return NodeFilter.FILTER_REJECT;
      if (typeof el.checkVisibility === "function" && !el.checkVisibility()) return NodeFilter.FILTER_REJECT;
      // What the student typed into an answer box.
      if ((el instanceof HTMLInputElement && /^(text|number|search|)$/.test(el.type)) || el instanceof HTMLTextAreaElement) {
        if (el.value.trim()) push(` [answer box: ${el.value.trim()}] `, el);
        return NodeFilter.FILTER_REJECT;
      }
      if (BLOCK.test(el.tagName)) {
        all.push("\n");
        visible.push("\n");
      }
      return NodeFilter.FILTER_SKIP; // not the element itself, but do look inside
    },
  });

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    if (text.trim()) push(text, node.parentElement);
  }

  const seen = tidy(visible);
  const text = (seen.length >= 80 ? seen : tidy(all)).slice(0, maxChars);
  return { url: location.pathname, title: document.title, text, selection: "" };
}

/** Text the student has highlighted on the page (read before focus moves into the chat). */
export function readSelection(): string {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return "";
  const anchor = selection.anchorNode instanceof Element ? selection.anchorNode : selection.anchorNode?.parentElement;
  if (anchor?.closest("[data-assistant]")) return "";
  return selection.toString().replace(/\s+/g, " ").trim().slice(0, 1500);
}

/** Draws an image into a JPEG data URL, longest side at most `max` px (Claude reads up to ~1568 px). */
function toJpeg(source: CanvasImageSource, width: number, height: number, max = 1568): string {
  const scale = Math.min(1, max / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#ffffff"; // transparent PNGs would turn black in a JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export async function fileToJpeg(file: Blob): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    return toJpeg(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

export const canCaptureScreen = () => typeof navigator !== "undefined" && typeof navigator.mediaDevices?.getDisplayMedia === "function";

/**
 * A screenshot of the current tab. The browser asks the student to share it first.
 * `hide` runs once sharing starts, so the chat panel can get out of the picture; `show` runs after.
 */
export async function captureScreen(hide: () => void, show: () => void): Promise<string> {
  const media = await navigator.mediaDevices.getDisplayMedia({
    video: { displaySurface: "browser" },
    audio: false,
    // Chromium hints: offer this tab first, don't offer switching tabs mid-share.
    preferCurrentTab: true,
    selfBrowserSurface: "include",
    surfaceSwitching: "exclude",
  } as DisplayMediaStreamOptions);
  try {
    hide();
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.srcObject = media;
    await video.play();
    await new Promise((resolve) => setTimeout(resolve, 400)); // let the panel leave the frame
    return toJpeg(video, video.videoWidth, video.videoHeight);
  } finally {
    media.getTracks().forEach((track) => track.stop());
    show();
  }
}
