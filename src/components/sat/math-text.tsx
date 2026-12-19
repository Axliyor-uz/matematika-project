import "katex/dist/katex.min.css";
import katex from "katex";
import { cn } from "@/lib/cn";

/** Splits "Solve $x + 1 = 2$ for \$5" into text and math parts. `\$` is a literal dollar sign. */
function split(source: string) {
  const parts: { math: boolean; text: string }[] = [];
  let math = false;
  let buf = "";
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === "\\" && source[i + 1] === "$") {
      buf += math ? "\\$" : "$";
      i++;
    } else if (ch === "$") {
      if (buf) parts.push({ math, text: buf });
      buf = "";
      math = !math;
    } else buf += ch;
  }
  if (buf) parts.push({ math, text: buf });
  return parts;
}

const cache = new Map<string, string>();
function render(tex: string) {
  let html = cache.get(tex);
  if (html === undefined) {
    html = katex.renderToString(tex, { throwOnError: false, strict: false });
    cache.set(tex, html);
  }
  return html;
}

/** Text with inline math between `$…$`, rendered with KaTeX. */
export function MathText({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("[&_.katex]:text-[1.06em]", className)}>
      {split(text).map((part, i) =>
        part.math ? (
          <span key={i} dangerouslySetInnerHTML={{ __html: render(part.text) }} />
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </span>
  );
}
